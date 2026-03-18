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

// ClientResponse handles the data transfer for sending client data to the API
type ClientResponse struct {
	ID          string          `json:"id"`
	FullName    string          `json:"full_name"`
	AUM         decimal.Decimal `json:"aum"`
	AUMTier     string          `json:"aum_tier"`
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
		FullName:    c.FullName,
		AUM:         c.AUM,
		AUMTier:     c.AUMTier,
		RiskProfile: c.RiskProfile,
		DateOfBirth: c.DateOfBirth,
		CreatedAt:   c.CreatedAt,
		UpdatedAt:   c.UpdatedAt,
	}
}
