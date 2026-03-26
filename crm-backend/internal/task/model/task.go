package model

import (
	"errors"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// ─────────────────────────────────────────────────────────────
// Task — Advisor action items linked to a client
// ─────────────────────────────────────────────────────────────

type TaskStatus string
type TaskPriority string

const (
	TaskStatusPending    TaskStatus = "PENDING"
	TaskStatusInProgress TaskStatus = "IN_PROGRESS"
	TaskStatusDone       TaskStatus = "DONE"
	TaskStatusCancelled  TaskStatus = "CANCELLED"

	PriorityLow    TaskPriority = "LOW"
	PriorityMedium TaskPriority = "MEDIUM"
	PriorityHigh   TaskPriority = "HIGH"
)

type Task struct {
	ID             uuid.UUID    `gorm:"type:uuid;primaryKey"`
	CompanyID      uuid.UUID    `gorm:"type:uuid;not null;index:idx_tasks_company;uniqueIndex:idx_tasks_company_idempotency,priority:1"`
	ClientID       uuid.UUID    `gorm:"type:uuid;not null;index:idx_tasks_client"`
	AssignedTo     *uuid.UUID   `gorm:"type:uuid;index:idx_tasks_assignee"`
	CreatedBy      uuid.UUID    `gorm:"type:uuid;not null"`
	Title          string       `gorm:"not null"`
	Description    string
	Status         TaskStatus   `gorm:"type:task_status_enum;not null;default:'PENDING'"`
	Priority       TaskPriority `gorm:"type:priority_enum;not null;default:'MEDIUM'"`
	DueDate        *time.Time
	CompletedAt    *time.Time

	// 🔥 Idempotency key prevents duplicate task creation from event-driven workers. NOW NOT NULL!
	IdempotencyKey uuid.UUID    `gorm:"type:uuid;not null;uniqueIndex:idx_tasks_company_idempotency,priority:2"`

	CreatedAt      time.Time
	UpdatedAt      time.Time
	DeletedAt      gorm.DeletedAt `gorm:"index"`
}

func (t *Task) BeforeCreate(tx *gorm.DB) error {
	if t.ID == uuid.Nil {
		t.ID = uuid.New()
	}
	if t.IdempotencyKey == uuid.Nil {
		return errors.New("idempotency_key is statically required for fintech event safety")
	}
	now := time.Now().UTC()
	t.CreatedAt = now
	t.UpdatedAt = now
	return nil
}

// ─────────────────────────────────────────────────────────────
// Task DTOs
// ─────────────────────────────────────────────────────────────

type CreateTaskRequest struct {
	Title          string       `json:"title" binding:"required,min=2,max=200"`
	Description    string       `json:"description"`
	Status         TaskStatus   `json:"status"`
	Priority       TaskPriority `json:"priority"`
	DueDate        *time.Time   `json:"due_date"`
	AssignedTo     *uuid.UUID   `json:"assigned_to"`
	IdempotencyKey uuid.UUID    `json:"idempotency_key" binding:"required"` // Strict Idempotency
}

type UpdateTaskRequest struct {
	Title       *string       `json:"title"`
	Description *string       `json:"description"`
	Status      *TaskStatus   `json:"status"`
	Priority    *TaskPriority `json:"priority"`
	DueDate     *time.Time    `json:"due_date"`
	AssignedTo  *uuid.UUID    `json:"assigned_to"`
}

type TaskResponse struct {
	ID          uuid.UUID    `json:"id"`
	CompanyID   uuid.UUID    `json:"company_id"`
	ClientID    uuid.UUID    `json:"client_id"`
	AssignedTo  *uuid.UUID   `json:"assigned_to,omitempty"`
	CreatedBy   uuid.UUID    `json:"created_by"`
	Title       string       `json:"title"`
	Description string       `json:"description"`
	Status      TaskStatus   `json:"status"`
	Priority    TaskPriority `json:"priority"`
	DueDate     *time.Time   `json:"due_date,omitempty"`
	CompletedAt *time.Time   `json:"completed_at,omitempty"`
	CreatedAt   time.Time    `json:"created_at"`
	UpdatedAt   time.Time    `json:"updated_at"`
}

func MapTaskToResponse(t *Task) *TaskResponse {
	return &TaskResponse{
		ID:          t.ID,
		CompanyID:   t.CompanyID,
		ClientID:    t.ClientID,
		AssignedTo:  t.AssignedTo,
		CreatedBy:   t.CreatedBy,
		Title:       t.Title,
		Description: t.Description,
		Status:      t.Status,
		Priority:    t.Priority,
		DueDate:     t.DueDate,
		CompletedAt: t.CompletedAt,
		CreatedAt:   t.CreatedAt,
		UpdatedAt:   t.UpdatedAt,
	}
}
