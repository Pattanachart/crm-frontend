package model

import (
	"time"
	"github.com/google/uuid"
)

// User represents a system identity
type User struct {
	ID                  uuid.UUID `gorm:"type:uuid;primaryKey"`
	Email               string    `gorm:"uniqueIndex"`
	PasswordHash        string
	RoleID              uuid.UUID
	IsActive            bool
	FailedLoginAttempts int
	LockedUntil         *time.Time
}

// RefreshToken stores stateful rotation context for session control
type RefreshToken struct {
	ID        uuid.UUID `gorm:"type:uuid;primaryKey"`
	UserID    uuid.UUID `gorm:"index"`
	TokenHash string    `gorm:"index"`
	ExpiresAt time.Time

	Revoked    bool
	ReplacedBy *uuid.UUID

	IPAddress string
	UserAgent string

	CreatedAt time.Time
}

// AuthAuditLog handles compliance tracking of IAM events
type AuthAuditLog struct {
	ID        uuid.UUID `gorm:"type:uuid;primaryKey"`
	UserID    *uuid.UUID `gorm:"index"`
	Event     string
	IPAddress string
	UserAgent string
	RequestID string
	CreatedAt time.Time
}

// Role defines the authorization group name
type Role struct {
	ID   uuid.UUID `gorm:"type:uuid;primaryKey"`
	Name string    `gorm:"uniqueIndex"`
}

// Permission specifies atomic features (e.g. "client:read")
type Permission struct {
	ID   uuid.UUID `gorm:"type:uuid;primaryKey"`
	Name string    `gorm:"uniqueIndex"`
}

// RolePermission creates a many-to-many junction
type RolePermission struct {
	RoleID       uuid.UUID `gorm:"primaryKey"`
	PermissionID uuid.UUID `gorm:"primaryKey"`
}
