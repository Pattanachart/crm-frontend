package model

import (
	"time"

	"crm-backend/internal/common/types"

	"github.com/shopspring/decimal"
)

// CreateClientRequest handles the data transfer for creating a new client
type CreateClientRequest struct {
	FullName    string          `json:"full_name" binding:"required,min=2,max=100"`
	AUM         decimal.Decimal `json:"aum" binding:"required"`
	RiskProfile string          `json:"risk_profile" binding:"required,oneof=Conservative Moderate Aggressive"`
	DateOfBirth *types.DateOnly   `json:"date_of_birth,omitempty"`
}

// UpdateClientRequest handles data mutation requests mapping directly to fields allowed to change
type UpdateClientRequest struct {
	AUM         *decimal.Decimal `json:"aum,omitempty"`
	RiskProfile *string          `json:"risk_profile,omitempty" binding:"omitempty,oneof=Conservative Moderate Aggressive"`
}

type AUMHistoryResponse struct {
	Date       string          `json:"date"`
	Currency   string          `json:"currency"`
	Amount     decimal.Decimal `json:"amount"`
	BaseAmount decimal.Decimal `json:"base_amount"`
}

type AUMTrendResponse struct {
	Date     string          `json:"date"`
	TotalAUM decimal.Decimal `json:"total_aum"`
}

type DateSum struct {
	AUMDate   time.Time       `gorm:"column:aum_date"`
	TotalBase decimal.Decimal `gorm:"column:total_base"`
}

// ClientResponse handles the data transfer for sending client data to the API
type ClientResponse struct {
	ID          string          `json:"id"`
	FullName    string          `json:"full_name"`
	AUM         decimal.Decimal `json:"aum"`
	AUMTier     string          `json:"aum_tier"`
	AUMLastUpdatedAt *time.Time `json:"aum_last_updated_at"`
	RiskProfile string          `json:"risk_profile"`
	DateOfBirth *types.DateOnly   `json:"date_of_birth,omitempty"`
	CreatedAt   time.Time       `json:"created_at"`
	UpdatedAt   time.Time       `json:"updated_at"`
}

// MapToResponse converts the internal Client entity to the API-safe ClientResponse DTO
func MapToResponse(c *Client) *ClientResponse {
	if c == nil {
		return nil
	}
	return &ClientResponse{
		ID:          c.ID.String(),
		FullName:         c.FullName,
		AUM:              c.AUM,
		AUMTier:          c.AUMTier,
		AUMLastUpdatedAt: c.AUMLastUpdatedAt,
		RiskProfile:      c.RiskProfile,
		DateOfBirth: c.DateOfBirth,
		CreatedAt:   c.CreatedAt,
		UpdatedAt:   c.UpdatedAt,
	}
}
