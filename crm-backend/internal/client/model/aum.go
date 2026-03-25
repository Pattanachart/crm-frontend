package model

import (
	"time"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

// PortfolioAsset represents the raw investment holdings of a client
type PortfolioAsset struct {
	ID        uuid.UUID       `gorm:"type:uuid;primaryKey"`
	ClientID  uuid.UUID       `gorm:"type:uuid;index;not null"`
	AssetCode string          `gorm:"type:varchar(50);not null"`
	Quantity  decimal.Decimal `gorm:"type:numeric(18,4);not null"`
	Price     decimal.Decimal `gorm:"type:numeric(18,4);not null"`
	Currency  string          `gorm:"type:char(3);not null"`
	UpdatedAt time.Time       `gorm:"autoUpdateTime"`
}

func (a *PortfolioAsset) BeforeCreate(tx *gorm.DB) (err error) {
	if a.ID == uuid.Nil {
		a.ID = uuid.New()
	}
	return nil
}

// ClientAUMHistory tracks the snapshot over time (Fact Table)
type ClientAUMHistory struct {
	ID           uuid.UUID       `gorm:"type:uuid;primaryKey"`
	ClientID     uuid.UUID       `gorm:"type:uuid;uniqueIndex:idx_client_date_currency;index:idx_client_date,priority:1;not null"`
	
	// advisor_id is snapshot at time of AUM calculation (immutable)
	// Do NOT retroactively update this if the client changes advisors.
	AdvisorID    uuid.UUID       `gorm:"type:uuid;index:idx_advisor_date,priority:1;not null"` 
	
	AUMDate      time.Time       `gorm:"type:date;uniqueIndex:idx_client_date_currency;index:idx_client_date,priority:2,sort:desc;index:idx_advisor_date,priority:2,sort:desc;index:idx_aum_date;not null"`
	Currency     string          `gorm:"type:char(3);uniqueIndex:idx_client_date_currency;not null"`
	AUMAmount    decimal.Decimal `gorm:"type:numeric(18,2);not null"`
	FXRate       decimal.Decimal `gorm:"type:numeric(10,4);not null;default:1.0"` // 🔥 Auditable Historic FX Rate
	BaseCurrency string          `gorm:"type:char(3);default:'THB';not null"`
	BaseAmount   decimal.Decimal `gorm:"type:numeric(18,2);not null"`
	CreatedAt    time.Time       `gorm:"autoCreateTime"`
	UpdatedAt    time.Time       `gorm:"autoUpdateTime"` // Needed for Safe Upserts!
}

func (h *ClientAUMHistory) BeforeCreate(tx *gorm.DB) (err error) {
	if h.ID == uuid.Nil {
		h.ID = uuid.New()
	}
	h.CreatedAt = time.Now().UTC()
	return nil
}
