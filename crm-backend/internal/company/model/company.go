package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// Company is the root tenant entity.
// Every user, client, and business record is scoped to a company.
type Company struct {
	ID        uuid.UUID      `gorm:"type:uuid;primaryKey"`
	Name      string         `gorm:"not null"`
	Slug      string         `gorm:"uniqueIndex;not null"` // e.g. "wealth360"
	IsActive  bool           `gorm:"not null;default:true"`
	CreatedAt time.Time
	UpdatedAt time.Time
	DeletedAt gorm.DeletedAt `gorm:"index"`
}

func (c *Company) BeforeCreate(tx *gorm.DB) error {
	if c.ID == uuid.Nil {
		c.ID = uuid.New()
	}
	now := time.Now().UTC()
	c.CreatedAt = now
	c.UpdatedAt = now
	return nil
}

// DefaultCompanyID is used only during migration backfill — not in production logic.
var DefaultCompanyID = uuid.MustParse("00000000-0000-0000-0000-000000000001")
