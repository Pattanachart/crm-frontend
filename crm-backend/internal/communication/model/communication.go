package model

import (
	"errors"
	"time"

	"github.com/google/uuid"
)

// ─────────────────────────────────────────────────────────────
// CommunicationLog — Immutable 360° timeline record
// ─────────────────────────────────────────────────────────────

type CommChannel string
type CommDirection string

const (
	ChannelEmail              CommChannel = "EMAIL"
	ChannelSMS                CommChannel = "SMS"
	ChannelCall               CommChannel = "CALL"
	ChannelSystemNotification CommChannel = "SYSTEM_NOTIFICATION"
	ChannelLine               CommChannel = "LINE"

	DirectionInbound  CommDirection = "INBOUND"
	DirectionOutbound CommDirection = "OUTBOUND"
)

// CommunicationLog is an IMMUTABLE append-only record.
// No UpdatedAt. No DeletedAt. No gorm.Model.
// REVOKE UPDATE, DELETE is enforced at DB layer (migration 000005).
type CommunicationLog struct {
	ID        uuid.UUID     `gorm:"type:uuid;primaryKey"`
	CompanyID uuid.UUID     `gorm:"type:uuid;not null;index;uniqueIndex:idx_comm_logs_company_request,priority:1"`
	ClientID  uuid.UUID     `gorm:"type:uuid;not null;index:idx_comm_logs_client_sent"`
	SentBy    *uuid.UUID    `gorm:"type:uuid"`

	// Link to Task (optional — for 360° view)
	TaskID    *uuid.UUID    `gorm:"type:uuid;index"`

	Channel   CommChannel   `gorm:"type:comm_channel_enum;not null"`
	Subject   string
	Body      string        `gorm:"not null"`
	// HIGH-2 FIX: Direction uses comm_direction_enum (was TEXT+CHECK — weaker enforcement)
	Direction CommDirection `gorm:"type:comm_direction_enum;not null;default:'OUTBOUND'"`
	IsRead    bool          `gorm:"not null;default:false"`

	// 🔥 Idempotency key — prevents duplicate email/SMS in async retry scenarios. NOW NOT NULL!
	RequestID uuid.UUID     `gorm:"type:uuid;not null;uniqueIndex:idx_comm_logs_company_request,priority:2"`

	SentAt    time.Time     `gorm:"index:idx_comm_logs_client_sent,priority:2,sort:desc"`
	CreatedAt time.Time
}

func (c *CommunicationLog) BeforeCreate(tx interface{}) error {
	if c.ID == uuid.Nil {
		c.ID = uuid.New()
	}
	if c.RequestID == uuid.Nil {
		return errors.New("request_id (idempotency key) is statically required for exact-once delivery")
	}
	now := time.Now().UTC()
	if c.SentAt.IsZero() {
		c.SentAt = now
	}
	c.CreatedAt = now
	return nil
}

// ─────────────────────────────────────────────────────────────
// DTOs
// ─────────────────────────────────────────────────────────────

type CreateCommLogRequest struct {
	Channel   CommChannel   `json:"channel" binding:"required"`
	Subject   string        `json:"subject"`
	Body      string        `json:"body" binding:"required"`
	Direction CommDirection `json:"direction"`
	TaskID    *uuid.UUID    `json:"task_id"`
	RequestID uuid.UUID     `json:"request_id" binding:"required"` // Strict Idempotency
}

type CommLogResponse struct {
	ID        uuid.UUID     `json:"id"`
	ClientID  uuid.UUID     `json:"client_id"`
	SentBy    *uuid.UUID    `json:"sent_by,omitempty"`
	TaskID    *uuid.UUID    `json:"task_id,omitempty"`
	Channel   CommChannel   `json:"channel"`
	Subject   string        `json:"subject,omitempty"`
	Body      string        `json:"body"`
	Direction CommDirection `json:"direction"`
	IsRead    bool          `json:"is_read"`
	SentAt    time.Time     `json:"sent_at"`
}

func MapCommLogToResponse(l *CommunicationLog) *CommLogResponse {
	return &CommLogResponse{
		ID:        l.ID,
		ClientID:  l.ClientID,
		SentBy:    l.SentBy,
		TaskID:    l.TaskID,
		Channel:   l.Channel,
		Subject:   l.Subject,
		Body:      l.Body,
		Direction: l.Direction,
		IsRead:    l.IsRead,
		SentAt:    l.SentAt,
	}
}
