package model

import (
	"time"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

// ─────────────────────────────────────────────────────────────
// Portfolio — top-level grouping of assets per client
// ─────────────────────────────────────────────────────────────

type Portfolio struct {
	ID           uuid.UUID      `gorm:"type:uuid;primaryKey"`
	CompanyID    uuid.UUID      `gorm:"type:uuid;not null;index:idx_portfolios_company"`
	ClientID     uuid.UUID      `gorm:"type:uuid;not null;index:idx_portfolios_client"`
	Name         string         `gorm:"not null;default:'Main Portfolio'"`
	BaseCurrency string         `gorm:"type:char(3);not null;default:'THB'"`
	IsActive     bool           `gorm:"not null;default:true"`
	CreatedAt    time.Time
	UpdatedAt    time.Time
	DeletedAt    gorm.DeletedAt `gorm:"index"`
}

func (p *Portfolio) BeforeCreate(tx *gorm.DB) error {
	if p.ID == uuid.Nil {
		p.ID = uuid.New()
	}
	now := time.Now().UTC()
	p.CreatedAt = now
	p.UpdatedAt = now
	return nil
}

// ─────────────────────────────────────────────────────────────
// PortfolioAsset — individual asset holding (upgraded from aum.go)
// ─────────────────────────────────────────────────────────────

type PortfolioAssetV2 struct {
	ID          uuid.UUID       `gorm:"type:uuid;primaryKey"`
	CompanyID   uuid.UUID       `gorm:"type:uuid;not null;index"`
	PortfolioID uuid.UUID       `gorm:"type:uuid;not null;index"`
	ClientID    uuid.UUID       `gorm:"type:uuid;not null;index"`
	AssetCode   string          `gorm:"type:varchar(50);not null"`
	Quantity    decimal.Decimal `gorm:"type:numeric(18,4);not null"`
	Price       decimal.Decimal `gorm:"type:numeric(18,4);not null"`
	Currency    string          `gorm:"type:char(3);not null"`
	UpdatedAt   time.Time       `gorm:"autoUpdateTime"`
}

func (a *PortfolioAssetV2) TableName() string { return "portfolio_assets" }

func (a *PortfolioAssetV2) BeforeCreate(tx *gorm.DB) error {
	if a.ID == uuid.Nil {
		a.ID = uuid.New()
	}
	return nil
}
