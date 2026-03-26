package service

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"time"

	"crm-backend/internal/auth/model"
	"crm-backend/internal/auth/repository"

	"github.com/google/uuid"
	"go.uber.org/zap"
	"golang.org/x/crypto/bcrypt"
)

var (
	ErrInvalidCredentials = errors.New("invalid email or password")
	ErrAccountLocked      = errors.New("account is temporarily locked")
	ErrAccountInactive    = errors.New("account is not active")
	ErrSecurityBreach     = errors.New("security breach detected: token reuse")
)

type AuthService interface {
	Login(ctx context.Context, req *model.LoginRequest, ip, userAgent, requestID string) (*model.TokenResponse, string, error)
	Refresh(ctx context.Context, refreshTokenStr, ip, userAgent, requestID string) (*model.TokenResponse, string, error)
	Logout(ctx context.Context, refreshTokenStr, ip, userAgent, requestID string) error
	LogoutAll(ctx context.Context, userID uuid.UUID, requestID string) error
}

type authService struct {
	repo       repository.AuthRepository
	jwtService *JWTService
	logger     *zap.Logger
}

func NewAuthService(repo repository.AuthRepository, jwtService *JWTService, logger *zap.Logger) AuthService {
	return &authService{
		repo:       repo,
		jwtService: jwtService,
		logger:     logger,
	}
}

// asyncLogEvent writes the audit log asynchronously using context.WithoutCancel to guarantee execution even if the client disconnects.
func (s *authService) asyncLogEvent(ctx context.Context, auditLog *model.AuthAuditLog) {
	// Defend against context cancellation (Hit & Run Attack)
	logCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 2*time.Second)

	go func() {
		defer cancel()
		if err := s.repo.LogEvent(logCtx, auditLog); err != nil {
			s.logger.Error("CRITICAL: Failed to write audit log", zap.Error(err))
		}
	}()
}

func generateRandomOpaqueToken() string {
	b := make([]byte, 32)
	rand.Read(b)
	return hex.EncodeToString(b)
}

func (s *authService) Login(ctx context.Context, req *model.LoginRequest, ip, userAgent, requestID string) (*model.TokenResponse, string, error) {
	user, err := s.repo.GetUserByEmail(ctx, req.Email)
	if err != nil {
		s.asyncLogEvent(ctx, &model.AuthAuditLog{
			UserID:    nil,
			Event:     model.EventLoginFailed,
			IPAddress: ip,
			UserAgent: userAgent,
			RequestID: requestID,
		})
		// 🔥 TRICK: ป้องกัน Account Enumeration / Timing Attack
		// ถ่วงเวลา Hash รหัสให้ช้าเท่ากับเจอ User จริงๆ
		bcrypt.CompareHashAndPassword([]byte("$2a$12$DUMMYHASHDUMMYHASHDUMMYHASHDUMMYHASHDUMMYHASHDUMMYHA"), []byte(req.Password))
		return nil, "", ErrInvalidCredentials
	}

	if !user.IsActive {
		return nil, "", ErrAccountInactive
	}

	if user.LockedUntil != nil && user.LockedUntil.After(time.Now()) {
		return nil, "", ErrAccountLocked
	}

	// Verify Password
	err = bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password))
	if err != nil {
		attempts, _ := s.repo.UpdateLoginAttempts(ctx, user.ID, true)
		if attempts >= 5 {
			s.asyncLogEvent(ctx, &model.AuthAuditLog{
				UserID:    &user.ID,
				Event:     model.EventAccountLocked,
				IPAddress: ip,
				UserAgent: userAgent,
				RequestID: requestID,
			})
			return nil, "", ErrAccountLocked
		}
		s.asyncLogEvent(ctx, &model.AuthAuditLog{
			UserID:    &user.ID,
			Event:     model.EventLoginFailed,
			IPAddress: ip,
			UserAgent: userAgent,
			RequestID: requestID,
		})
		return nil, "", ErrInvalidCredentials
	}

	// Success
	s.repo.UpdateLoginAttempts(ctx, user.ID, false)
	s.repo.ManageSessionLimit(ctx, user.ID, 3)

	roleName, permissions, err := s.repo.GetRoleNameAndPermissions(ctx, user.RoleID)
	if err != nil {
		return nil, "", err
	}

	accessToken, err := s.jwtService.GenerateAccessToken(user.ID, user.CompanyID, roleName, permissions, userAgent)
	if err != nil {
		return nil, "", err
	}

	rawRefreshToken := generateRandomOpaqueToken()
	hashedRefresh := HashToken(rawRefreshToken)

	dbRefresh := &model.RefreshToken{
		ID:        uuid.New(),
		UserID:    user.ID,
		CompanyID: user.CompanyID, // 🔥 HIGH-5: bind token to tenant
		TokenHash: hashedRefresh,
		ExpiresAt: time.Now().Add(7 * 24 * time.Hour),
		IPAddress: ip,
		UserAgent: userAgent,
		CreatedAt: time.Now(),
	}

	err = s.repo.CreateRefreshToken(ctx, dbRefresh)
	if err != nil {
		return nil, "", err
	}

	s.asyncLogEvent(ctx, &model.AuthAuditLog{
		UserID:    &user.ID,
		Event:     model.EventLoginSuccess,
		IPAddress: ip,
		UserAgent: userAgent,
		RequestID: requestID,
	})

	return &model.TokenResponse{AccessToken: accessToken}, rawRefreshToken, nil
}

func (s *authService) Refresh(ctx context.Context, cookieToken, ip, userAgent, requestID string) (*model.TokenResponse, string, error) {
	// 1. Hash Opaque Token ด้วย SHA-256
	tokenHash := HashToken(cookieToken)
	dbToken, err := s.repo.FindRefreshTokenByHash(ctx, tokenHash)
	if err != nil {
		return nil, "", errors.New("missing or invalid refresh token")
	}

	// 🔥 THE KILL SWITCH (Replay Attack Guard)
	if dbToken.Revoked {
		s.repo.RevokeAllTokens(ctx, dbToken.UserID)
		s.asyncLogEvent(ctx, &model.AuthAuditLog{
			UserID:    &dbToken.UserID,
			Event:     model.EventSuspiciousAction,
			IPAddress: ip,
			UserAgent: userAgent,
			RequestID: requestID,
		})
		return nil, "", ErrSecurityBreach
	}

	user, err := s.repo.GetUserByID(ctx, dbToken.UserID)
	if err != nil {
		return nil, "", errors.New("user not found for token")
	}

	// 🔥 HIGH-5: Dead-Tenant Guard
	// Verify the token still belongs to the same active tenant.
	// Prevents refresh tokens from terminated tenants being reused.
	if dbToken.CompanyID != user.CompanyID {
		s.repo.RevokeAllTokens(ctx, dbToken.UserID)
		s.asyncLogEvent(ctx, &model.AuthAuditLog{
			UserID:    &dbToken.UserID,
			Event:     model.EventSuspiciousAction,
			IPAddress: ip,
			UserAgent: userAgent,
			RequestID: requestID,
		})
		return nil, "", ErrSecurityBreach
	}
	if !user.IsActive || user.DeletedAt.Valid {
		// User has been soft-deleted or deactivated — revoke all sessions
		s.repo.RevokeAllTokens(ctx, dbToken.UserID)
		return nil, "", ErrAccountLocked
	}

	roleName, permissions, err := s.repo.GetRoleNameAndPermissions(ctx, user.RoleID)
	if err != nil {
		roleName, permissions, _ = s.repo.GetRoleNameAndPermissions(ctx, user.ID) // Fallback due to relation
	}

	// Valid Rotation!
	rawNewRefresh := generateRandomOpaqueToken()
	newHash := HashToken(rawNewRefresh)
	newDBToken := &model.RefreshToken{
		ID:         uuid.New(),
		UserID:     dbToken.UserID,
		CompanyID:  user.CompanyID, // 🔥 HIGH-5: carry tenant into rotated token
		TokenHash:  newHash,
		ExpiresAt:  time.Now().Add(7 * 24 * time.Hour),
		IPAddress:  ip,
		UserAgent:  userAgent,
		ReplacedBy: &dbToken.ID,
		CreatedAt:  time.Now(),
	}

	if err := s.repo.RotateRefreshToken(ctx, tokenHash, newDBToken); err != nil {
		return nil, "", err
	}

	newAccessToken, err := s.jwtService.GenerateAccessToken(dbToken.UserID, user.CompanyID, roleName, permissions, userAgent)
	if err != nil {
		return nil, "", err
	}

	s.asyncLogEvent(ctx, &model.AuthAuditLog{
		UserID:    &dbToken.UserID,
		Event:     model.EventTokenRefresh,
		IPAddress: ip,
		UserAgent: userAgent,
		RequestID: requestID,
	})

	return &model.TokenResponse{AccessToken: newAccessToken}, rawNewRefresh, nil
}

func (s *authService) Logout(ctx context.Context, cookieToken, ip, userAgent, requestID string) error {
	tokenHash := HashToken(cookieToken)
	dbToken, err := s.repo.FindRefreshTokenByHash(ctx, tokenHash)
	if err == nil && !dbToken.Revoked {
		err = s.repo.RevokeToken(ctx, tokenHash)
		if err == nil {
			s.asyncLogEvent(ctx, &model.AuthAuditLog{
				UserID:    &dbToken.UserID,
				Event:     model.EventLogout,
				IPAddress: ip,
				UserAgent: userAgent,
				RequestID: requestID,
			})
		}
		return err
	}
	
	return nil
}

func (s *authService) LogoutAll(ctx context.Context, userID uuid.UUID, requestID string) error {
	err := s.repo.RevokeAllTokens(ctx, userID)
	s.asyncLogEvent(ctx, &model.AuthAuditLog{
		UserID:    &userID,
		Event:     model.EventLogout,
		IPAddress: "ALL",
		UserAgent: "LogoutAll",
		RequestID: requestID,
	})
	return err
}
