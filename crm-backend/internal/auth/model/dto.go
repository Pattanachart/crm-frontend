package model

import "github.com/golang-jwt/jwt/v5"

// LoginRequest defines client credentials
type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=8"`
}

// TokenResponse specifies what the client gets
type TokenResponse struct {
	AccessToken string `json:"access_token"`
	// RefreshToken is returned strictly via HttpOnly cookie
}

// Claims encapsulates STRICT JWT structure including RBAC logic
type Claims struct {
	Role        string   `json:"role"`
	Permissions []string `json:"permissions"`
	Type        string   `json:"type"` // "access" or "refresh"

	jwt.RegisteredClaims
}
