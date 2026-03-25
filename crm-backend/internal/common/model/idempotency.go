package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/datatypes"
)

type IdempotencyStatus string

const (
	IdempotencyStatusInProgress IdempotencyStatus = "IN_PROGRESS"
	IdempotencyStatusCompleted  IdempotencyStatus = "COMPLETED"
	IdempotencyStatusFailed     IdempotencyStatus = "FAILED"
)

// IdempotencyKey manages exact-once delivery and API reply caching (Stripe-style).
// It decouples idempotency checks from table-specific constraints and allows for
// Safe Retry: Returning a cached 200/201 response payload instead of a 409 Conflict.
type IdempotencyKey struct {
	ID             uuid.UUID         `gorm:"type:uuid;primaryKey;default:gen_random_uuid()"`
	CompanyID      uuid.UUID         `gorm:"type:uuid;not null;uniqueIndex:idx_idempotency_company_key,priority:1"`
	IdempotencyKey uuid.UUID         `gorm:"type:uuid;not null;uniqueIndex:idx_idempotency_company_key,priority:2"`
	
	ActionPath      string           `gorm:"type:varchar(255);not null"`
	RequestHash     string           `gorm:"type:varchar(255);not null"`
	
	ResponseCode    *int             
	ResponsePayload datatypes.JSON   `gorm:"type:jsonb"`
	
	Status          IdempotencyStatus `gorm:"type:varchar(50);not null;default:'IN_PROGRESS'"`
	
	ExpiresAt       time.Time        `gorm:"index:idx_idempotency_expires_at;not null"`
	CreatedAt       time.Time
	UpdatedAt       time.Time
}
