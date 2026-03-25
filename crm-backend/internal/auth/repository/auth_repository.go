package repository

import (
	"context"
	"errors"
	"time"

	"crm-backend/internal/auth/model"

	"github.com/google/uuid"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var (
	ErrUserNotFound  = errors.New("user not found")
	ErrTokenNotFound = errors.New("token not found")
)

type AuthRepository interface {
	GetUserByEmail(ctx context.Context, email string) (*model.User, error)
	GetUserByID(ctx context.Context, id uuid.UUID) (*model.User, error)
	UpdateLoginAttempts(ctx context.Context, userID uuid.UUID, fail bool) (int, error)
	ManageSessionLimit(ctx context.Context, userID uuid.UUID, maxSessions int) error
	FindRefreshTokenByHash(ctx context.Context, hash string) (*model.RefreshToken, error)
	RotateRefreshToken(ctx context.Context, oldHash string, newToken *model.RefreshToken) error
	RevokeToken(ctx context.Context, tokenHash string) error
	RevokeAllTokens(ctx context.Context, userID uuid.UUID) error
	LogEvent(ctx context.Context, log *model.AuthAuditLog) error
	GetRoleNameAndPermissions(ctx context.Context, roleID uuid.UUID) (string, []string, error)
	CreateRefreshToken(ctx context.Context, token *model.RefreshToken) error
}

type authRepository struct {
	db *gorm.DB
}

func NewAuthRepository(db *gorm.DB) AuthRepository {
	return &authRepository{db: db}
}

func (r *authRepository) GetUserByEmail(ctx context.Context, email string) (*model.User, error) {
	var user model.User
	// RLS BYPASS: We must use a Security Definer function because 'users' table 
	// forces RLS and current_company_id() throws an exception if the context is empty.
	res := r.db.WithContext(ctx).Raw("SELECT * FROM auth_get_user_by_email(?)", email).Scan(&user)
	if res.Error != nil {
		return nil, res.Error
	}
	if res.RowsAffected == 0 {
		return nil, ErrUserNotFound
	}
	
	return &user, nil
}

func (r *authRepository) GetUserByID(ctx context.Context, id uuid.UUID) (*model.User, error) {
	var user model.User
	err := r.db.WithContext(ctx).Where("id = ?", id).First(&user).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrUserNotFound
		}
		return nil, err
	}
	return &user, nil
}

func (r *authRepository) UpdateLoginAttempts(ctx context.Context, userID uuid.UUID, fail bool) (int, error) {
	var attempts int
	err := r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var user model.User
		// 🔥 Pessimistic Locking (FOR UPDATE)
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).Where("id = ?", userID).First(&user).Error; err != nil {
			return err
		}

		if fail {
			user.FailedLoginAttempts += 1
			if user.FailedLoginAttempts >= 5 {
				now := time.Now().Add(15 * time.Minute)
				user.LockedUntil = &now
			}
			attempts = user.FailedLoginAttempts
		} else {
			user.FailedLoginAttempts = 0
			user.LockedUntil = nil
			attempts = 0
		}

		return tx.Save(&user).Error
	})
	return attempts, err
}

func (r *authRepository) CreateRefreshToken(ctx context.Context, token *model.RefreshToken) error {
	return r.db.WithContext(ctx).Create(token).Error
}

// 🔥 9. Context-aware DB Calls ตลอดทั้งไฟล์
func (r *authRepository) ManageSessionLimit(ctx context.Context, userID uuid.UUID, maxSessions int) error {
	var count int64
	r.db.WithContext(ctx).Model(&model.RefreshToken{}).
		Where("user_id = ? AND revoked = ?", userID, false).Count(&count)

	if count >= int64(maxSessions) {
		var oldestToken model.RefreshToken
		if err := r.db.WithContext(ctx).
			Where("user_id = ? AND revoked = ?", userID, false).
			Order("created_at asc").First(&oldestToken).Error; err == nil {
			r.db.WithContext(ctx).Model(&oldestToken).Update("revoked", true)
		}
	}
	return nil
}

func (r *authRepository) FindRefreshTokenByHash(ctx context.Context, hash string) (*model.RefreshToken, error) {
	var token model.RefreshToken
	err := r.db.WithContext(ctx).Where("token_hash = ?", hash).First(&token).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrTokenNotFound
		}
		return nil, err
	}
	return &token, nil
}

// 🔥 4. Transaction ในการ Rotate (ถ้า Insert พัง ต้องไม่ Revoke ของเก่า) + FOR UPDATE (Row level lock)
func (r *authRepository) RotateRefreshToken(ctx context.Context, oldHash string, newToken *model.RefreshToken) error {
	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var currentToken model.RefreshToken
		if err := tx.Raw(`
			SELECT revoked FROM refresh_tokens 
			WHERE token_hash = ? 
			FOR UPDATE
		`, oldHash).Scan(&currentToken).Error; err != nil {
			return err
		}

		// 🔥 🔴 DOUBLE CHECK AFTER ACQUIRING LOCK to prevent concurrent refresh attacks bypass
		if currentToken.Revoked {
			return errors.New("concurrent refresh bypass prevented: token already revoked")
		}

		// 1. Revoke ของเก่า
		if err := tx.Model(&model.RefreshToken{}).
			Where("token_hash = ?", oldHash).
			Update("revoked", true).Error; err != nil {
			return err
		}
		// 2. Insert ของใหม่
		if err := tx.Create(newToken).Error; err != nil {
			return err // Rollback ทันทีถ้า Insert พัง
		}
		return nil
	})
}

func (r *authRepository) RevokeToken(ctx context.Context, tokenHash string) error {
	return r.db.WithContext(ctx).Model(&model.RefreshToken{}).
		Where("token_hash = ?", tokenHash).Update("revoked", true).Error
}

func (r *authRepository) RevokeAllTokens(ctx context.Context, userID uuid.UUID) error {
	return r.db.WithContext(ctx).Model(&model.RefreshToken{}).
		Where("user_id = ?", userID).Update("revoked", true).Error
}

func (r *authRepository) LogEvent(ctx context.Context, log *model.AuthAuditLog) error {
	return r.db.WithContext(ctx).Create(log).Error
}

// GetRoleNameAndPermissions to load RBAC claims statically
func (r *authRepository) GetRoleNameAndPermissions(ctx context.Context, roleID uuid.UUID) (string, []string, error) {
	var role model.Role
	err := r.db.WithContext(ctx).First(&role, "id = ?", roleID).Error
	if err != nil {
		return "", nil, err
	}

	var permissions []string
	err = r.db.WithContext(ctx).Table("permissions").
		Select("permissions.name").
		Joins("JOIN role_permissions ON role_permissions.permission_id = permissions.id").
		Where("role_permissions.role_id = ?", roleID).
		Pluck("name", &permissions).Error

	return role.Name, permissions, err
}
