package service

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

// 🔥 1. Key Manager (Support KID & Key Rotation)
type KeyManager struct {
	keys      map[string][]byte
	activeKID string
}

func NewKeyManager(kid string, secret []byte) *KeyManager {
	return &KeyManager{
		keys:      map[string][]byte{kid: secret},
		activeKID: kid,
	}
}

type CustomClaims struct {
	Sub         string   `json:"sub"`
	Role        string   `json:"role"`
	Permissions []string `json:"permissions"`
	Type        string   `json:"type"`        // "access" หรือ "refresh"
	DeviceHash  string   `json:"device_hash"` // 🔥 Device Binding (User-Agent Hash)
	CompanyID   string   `json:"company_id"` // 🔥 Tenant claim for RLS
	jwt.RegisteredClaims
}

type JWTService struct {
	km *KeyManager
}

func NewJWTService(km *KeyManager) *JWTService {
	return &JWTService{km: km}
}

func (s *JWTService) GenerateAccessToken(userID uuid.UUID, companyID uuid.UUID, role string, permissions []string, userAgent string) (string, error) {
	claims := CustomClaims{
		Sub:         userID.String(),
		Role:        role,
		Permissions: permissions,
		Type:        "access",             // 🔥 Token Type
		DeviceHash:  HashToken(userAgent), // 🔥 Bind UA
		CompanyID:   companyID.String(),   // 🔥 Tenant Claim for RLS
		RegisteredClaims: jwt.RegisteredClaims{
			Issuer:    "wealth360-auth",
			Audience:  jwt.ClaimStrings{"wealth360-app"},
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(15 * time.Minute)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			ID:        uuid.New().String(),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	token.Header["kid"] = s.km.activeKID // แทรก KID

	return token.SignedString(s.km.keys[s.km.activeKID])
}

// 🔥 2. SHA-256 สำหรับ Refresh Token (เร็วระดับ Millisecond)
func HashToken(token string) string {
	h := sha256.Sum256([]byte(token))
	return hex.EncodeToString(h[:])
}

func (s *JWTService) ParseToken(tokenString string, expectedType string) (*CustomClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &CustomClaims{}, func(t *jwt.Token) (interface{}, error) {
		kid, ok := t.Header["kid"].(string)
		if !ok {
			return nil, errors.New("missing kid in token header")
		}
		secret, exists := s.km.keys[kid]
		if !exists {
			return nil, errors.New("unknown kid")
		}
		return secret, nil
	}, jwt.WithLeeway(1*time.Minute), jwt.WithValidMethods([]string{"HS256"})) // 🔥 Clock Skew + ป้องกัน 'alg=none' & RS256 Attack

	if err != nil {
		return nil, err
	}

	claims, ok := token.Claims.(*CustomClaims)
	if !ok || !token.Valid {
		return nil, errors.New("invalid token claims")
	}

	// 🔥 5 & 6. Validation ชั้นสุดยอด (Type, Issuer, Audience)
	if claims.Type != expectedType {
		return nil, errors.New("invalid token type")
	}
	if claims.Issuer != "wealth360-auth" {
		return nil, errors.New("invalid issuer")
	}

	hasAud := false
	for _, aud := range claims.Audience {
		if aud == "wealth360-app" {
			hasAud = true
			break
		}
	}
	if !hasAud {
		return nil, errors.New("invalid audience")
	}

	return claims, nil
}
