package model

import (
	"time"

	"crm-backend/internal/common/types"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

type Client struct {
	ID          uuid.UUID       `gorm:"type:uuid;primaryKey"`
	FullName    string          `gorm:"index"`
	AUM         decimal.Decimal `gorm:"type:numeric"`
	AUMTier     string          `gorm:"index"`
	RiskProfile string
	DateOfBirth *types.DateOnly `gorm:"type:date"`
	AdvisorID   uuid.UUID       `gorm:"type:uuid;index"` // 🔥 Ownership for IDOR protection
	CreatedAt   time.Time
	UpdatedAt   time.Time
	DeletedAt   gorm.DeletedAt `gorm:"index"`
}

func (c *Client) BeforeCreate(tx *gorm.DB) (err error) {
	if c.ID == uuid.Nil {
		c.ID = uuid.New()
	}

	// Force UTC
	c.CreatedAt = time.Now().UTC()
	c.UpdatedAt = time.Now().UTC()

	return nil
}
