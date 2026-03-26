package handler

import (
	"errors"
	"net/http"

	"crm-backend/internal/auth/model"
	"crm-backend/internal/auth/service"
	"crm-backend/internal/common/server"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"
)

type AuthHandler struct {
	svc    service.AuthService
	logger *zap.Logger
}

func NewAuthHandler(svc service.AuthService, logger *zap.Logger) *AuthHandler {
	return &AuthHandler{
		svc:    svc,
		logger: logger,
	}
}

func mapAuthError(err error) *server.AppError {
	switch {
	case errors.Is(err, service.ErrInvalidCredentials), errors.Is(err, service.ErrAccountLocked), errors.Is(err, service.ErrAccountInactive):
		return server.New("UNAUTHORIZED", "Invalid credentials or account locked", http.StatusUnauthorized)
	case errors.Is(err, service.ErrSecurityBreach):
		return server.New("SECURITY_BREACH", "Security breach detected", http.StatusForbidden)
	default:
		return server.MapError(err)
	}
}

// Login handles POST /auth/login
func (h *AuthHandler) Login(c *gin.Context) {
	reqID := c.GetString("request_id")
	ip := server.GetRealIP(c)
	userAgent := c.Request.UserAgent()

	var req model.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		h.logger.Warn("invalid login payload", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, server.MapError(err))
		return
	}

	res, refreshToken, err := h.svc.Login(c.Request.Context(), &req, ip, userAgent, reqID)
	if err != nil {
		server.JSONError(c, mapAuthError(err))
		return
	}

	// BFF Pattern: Cookie Storage and CSRF
	// MUST be SameSiteNoneMode for Cross-Site deployment (Frontend on Cloudflare, API on Render)
	c.SetSameSite(http.SameSiteNoneMode)
	// 1. Refresh Token (Secure, HttpOnly)
	c.SetCookie("refresh_token", refreshToken, 7*24*60*60, "/api/v1/auth", "", true, true)
	// 2. Access Token (Secure, HttpOnly)
	c.SetCookie("access_token", res.AccessToken, 15*60, "/api/v1", "", true, true)
	// 3. CSRF Token (Secure, Readable by Frontend JS)
	csrfToken := uuid.New().String()
	// Path "/" is required so frontend JS on any page (e.g. /dashboard) can read via document.cookie
	// access_token & refresh_token keep restricted paths for security (sent only to /api/v1/*)
	c.SetCookie("csrf_token", csrfToken, 15*60, "/", "", true, false)

	// Hide Access Token from JS Memory (XSS Protection)
	res.AccessToken = "HIDDEN_IN_COOKIE"

	server.JSONSuccess(c, http.StatusOK, res)
}

// Refresh handles POST /auth/refresh
func (h *AuthHandler) Refresh(c *gin.Context) {
	reqID := c.GetString("request_id")
	ip := server.GetRealIP(c)
	userAgent := c.Request.UserAgent()

	refreshTokenStr, err := c.Cookie("refresh_token")
	if err != nil {
		h.logger.Warn("refresh token missing", zap.String("request_id", reqID))
		server.JSONError(c, server.New("UNAUTHORIZED", "Missing refresh token", http.StatusUnauthorized))
		return
	}

	res, newRefresh, err := h.svc.Refresh(c.Request.Context(), refreshTokenStr, ip, userAgent, reqID)
	if err != nil {
		h.logger.Warn("token refresh failed", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, mapAuthError(err))
		return
	}

	// BFF Pattern: Update all cookies
	// MUST be SameSiteNoneMode for Cross-Site deployment
	c.SetSameSite(http.SameSiteNoneMode)
	c.SetCookie("refresh_token", newRefresh, 7*24*60*60, "/api/v1/auth", "", true, true)
	c.SetCookie("access_token", res.AccessToken, 15*60, "/api/v1", "", true, true)
	csrfToken := uuid.New().String()
	c.SetCookie("csrf_token", csrfToken, 15*60, "/", "", true, false)

	res.AccessToken = "HIDDEN_IN_COOKIE"

	server.JSONSuccess(c, http.StatusOK, res)
}

// Logout revokes the current HTTP-only refresh token session
func (h *AuthHandler) Logout(c *gin.Context) {
	reqID := c.GetString("request_id")
	ip := server.GetRealIP(c)
	userAgent := c.Request.UserAgent()
	
	refreshTokenStr, err := c.Cookie("refresh_token")
	if err == nil {
		_ = h.svc.Logout(c.Request.Context(), refreshTokenStr, ip, userAgent, reqID)
	}

	// Clear Cookies
	c.SetSameSite(http.SameSiteNoneMode)
	c.SetCookie("refresh_token", "", -1, "/api/v1/auth", "", true, true)
	c.SetCookie("access_token", "", -1, "/api/v1", "", true, true)
	c.SetCookie("csrf_token", "", -1, "/", "", true, false)

	server.JSONSuccess(c, http.StatusOK, map[string]string{"message": "logged out securely"})
}

// LogoutAll revokes ALL refresh tokens using the authenticated context user
func (h *AuthHandler) LogoutAll(c *gin.Context) {
	reqID := c.GetString("request_id")
	userIDStr := c.GetString("user_id") // Inserted by RequireAuth middleware

	if userIDStr == "" {
		server.JSONError(c, server.New("UNAUTHORIZED", "User context missing", http.StatusUnauthorized))
		return
	}

	userID, err := uuid.Parse(userIDStr)
	if err != nil {
		server.JSONError(c, server.New("UNAUTHORIZED", "Invalid User context", http.StatusUnauthorized))
		return
	}

	err = h.svc.LogoutAll(c.Request.Context(), userID, reqID)
	if err != nil {
		h.logger.Error("failed to logout all", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, mapAuthError(err))
		return
	}

	// Clear local cookies too
	c.SetSameSite(http.SameSiteNoneMode)
	c.SetCookie("refresh_token", "", -1, "/api/v1/auth", "", true, true)
	c.SetCookie("access_token", "", -1, "/api/v1", "", true, true)
	c.SetCookie("csrf_token", "", -1, "/", "", true, false)

	server.JSONSuccess(c, http.StatusOK, map[string]string{"message": "all active sessions revoked"})
}
