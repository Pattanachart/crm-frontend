package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// User represents a system identity (one per company member).
// HIGH-1 FIX: Added DeletedAt for soft delete — financial regulation
// requires 7-year retention of user records (PDPA, SEC Thailand).
type User struct {
	ID                  uuid.UUID      `gorm:"type:uuid;primaryKey"`
	Email               string         `gorm:"index"` // Global index removed — composite per tenant enforced by migration 000004
	PasswordHash        string
	RoleID              uuid.UUID
	CompanyID           uuid.UUID      `gorm:"type:uuid;not null;index"` // 🔥 Tenant identifier for RLS
	IsActive            bool
	FailedLoginAttempts int
	LockedUntil         *time.Time
	CreatedAt           time.Time
	UpdatedAt           time.Time
	DeletedAt           gorm.DeletedAt `gorm:"index"` // HIGH-1: soft delete for compliance
}

// RefreshToken stores stateful rotation context for session control.
// HIGH-5 FIX: Added CompanyID — allows dead-tenant token invalidation
// and tenant-scoped cleanup on company termination.
//
// NOTE: refresh_tokens does NOT use RLS because FindRefreshTokenByHash
// must work pre-auth (before the tenant context is known). Security
// is enforced at the app layer in auth_service.Refresh().
type RefreshToken struct {
	ID        uuid.UUID  `gorm:"type:uuid;primaryKey"`
	UserID    uuid.UUID  `gorm:"index"`
	CompanyID uuid.UUID  `gorm:"type:uuid;not null;index:idx_refresh_tokens_company"` // HIGH-5
	TokenHash string     `gorm:"index"`
	ExpiresAt time.Time

	Revoked    bool
	ReplacedBy *uuid.UUID

	IPAddress string
	UserAgent string

	CreatedAt time.Time
}

// AuthAuditLog handles compliance tracking of IAM events (immutable).
type AuthAuditLog struct {
	ID        uuid.UUID  `gorm:"type:uuid;primaryKey"`
	UserID    *uuid.UUID `gorm:"index"`
	CompanyID *uuid.UUID `gorm:"type:uuid;index"` // nullable for pre-auth events (e.g. login failures with unknown user)
	Event     string
	IPAddress string
	UserAgent string
	RequestID string
	CreatedAt time.Time
	// ✅ No UpdatedAt — auth audit logs are immutable compliance records
}

// Role defines the authorization group name (global, not tenant-scoped).
// NOTE: Unique constraint on `name` is managed by SQL migration 000003.
// DO NOT add gorm:"uniqueIndex" here — it causes AutoMigrate to attempt
// creating a duplicate constraint (uni_roles_name) which fails at startup.
type Role struct {
	ID   uuid.UUID `gorm:"type:uuid;primaryKey"`
	Name string    `gorm:"type:varchar(255);not null"`
}

// Permission specifies atomic features (e.g. "client:read").
// NOTE: Unique constraint on `name` is managed by SQL migration 000003.
// DO NOT add gorm:"uniqueIndex" here — same reason as Role above.
type Permission struct {
	ID   uuid.UUID `gorm:"type:uuid;primaryKey"`
	Name string    `gorm:"type:varchar(255);not null"`
}

// RolePermission creates a many-to-many junction
type RolePermission struct {
	RoleID       uuid.UUID `gorm:"primaryKey"`
	PermissionID uuid.UUID `gorm:"primaryKey"`
}
