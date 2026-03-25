package model

import (
	"encoding/json"
	"time"

	"crm-backend/internal/common/types"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

type Client struct {
	ID          uuid.UUID       `gorm:"type:uuid;primaryKey"`
	CompanyID   uuid.UUID       `gorm:"type:uuid;not null;index"`
	FullName    string          `gorm:"index"`
	AUM         decimal.Decimal `gorm:"type:numeric;index:idx_advisor_aum,priority:2,sort:desc;index:idx_client_aum_desc,sort:desc"`
	AUMTier     string          `gorm:"index"`
	AUMLastUpdatedAt *time.Time 
	RiskProfile string
	DateOfBirth *types.DateOnly `gorm:"type:date"`
	AdvisorID   uuid.UUID       `gorm:"type:uuid;index:idx_advisor_aum,priority:1"` // 🔥 Ownership for IDOR protection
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

// ClientAuditLog handles compliance tracking of financial entity mutations
type ClientAuditLog struct {
	ID        uuid.UUID       `gorm:"type:uuid;primaryKey"`
	CompanyID uuid.UUID       `gorm:"type:uuid;not null;index"`
	ClientID  uuid.UUID       `gorm:"type:uuid;index"`
	ChangedBy uuid.UUID       `gorm:"type:uuid;index"`
	Action    string          `gorm:"type:varchar(50);not null"`
	OldData   json.RawMessage `gorm:"type:jsonb"`
	NewData   json.RawMessage `gorm:"type:jsonb"`
	CreatedAt time.Time
}

func (l *ClientAuditLog) BeforeCreate(tx *gorm.DB) (err error) {
	if l.ID == uuid.Nil {
		l.ID = uuid.New()
	}
	l.CreatedAt = time.Now().UTC()
	return nil
}
