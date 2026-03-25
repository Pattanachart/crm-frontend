package server

import (
	"context"
	"net/http"
	"runtime/debug"
	"strings"
	"sync"
	"time"

	"crm-backend/internal/auth/service"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"
	"golang.org/x/time/rate"
)

// GetRealIP extracts the true client IP from Cloudflare/CDN headers before falling back to Gin's router IP
func GetRealIP(c *gin.Context) string {
	// 1. Trust Edge Security Layer (Cloudflare) first — Cannot be spoofed if proxy is properly configured
	if cfIP := c.GetHeader("CF-Connecting-IP"); cfIP != "" {
		return cfIP
	}
	// 2. Standard Reverse Proxy generic header
	if realIP := c.GetHeader("X-Real-IP"); realIP != "" {
		return realIP
	}
	// 3. Fallback to router IP (often internal PaaS IP like Render)
	return c.ClientIP()
}

// requestIDKeyType is an unexported zero-size struct used as a context key.
// This pattern guarantees zero collision risk — no other package can reference this type.
type requestIDKeyType struct{}

var requestIDKey = requestIDKeyType{}

// SetRequestID stores the request ID into a context (encapsulated, type-safe)
func SetRequestID(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, requestIDKey, id)
}

// GetRequestID retrieves the request ID from a context (safe, no raw cast needed)
func GetRequestID(ctx context.Context) (string, bool) {
	id, ok := ctx.Value(requestIDKey).(string)
	return id, ok
}

// RequestIDMiddleware generates and injects a unique Request ID
func RequestIDMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		requestID := uuid.New().String()
		c.Set("request_id", requestID)
		c.Header("X-Request-ID", requestID)

		// Context Propagation (using encapsulated helper)
		ctx := SetRequestID(c.Request.Context(), requestID)
		c.Request = c.Request.WithContext(ctx)

		c.Next()
	}
}

// TimeoutMiddleware sets a configurable deadline for every incoming request
func TimeoutMiddleware(timeout time.Duration) gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), timeout)
		defer cancel()
		c.Request = c.Request.WithContext(ctx)
		c.Next()
	}
}

// SecurityHeadersMiddleware adds financial-grade security headers API-wide
func SecurityHeadersMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
		c.Header("X-Frame-Options", "DENY")
		c.Header("X-Content-Type-Options", "nosniff")
		c.Header("Content-Security-Policy", "default-src 'self'; script-src 'self'")
		c.Header("Referrer-Policy", "strict-origin-when-cross-origin")
		c.Header("Permissions-Policy", "geolocation=(), microphone=(), camera=()")
		c.Next()
	}
}

// RecoveryMiddleware gracefully handles panics, avoiding server crash and leaking errors
func RecoveryMiddleware(logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		defer func() {
			if err := recover(); err != nil {
				reqID := c.GetString("request_id")
				logger.Error("panic recovered",
					zap.String("request_id", reqID),
					zap.Any("error", err),
					zap.ByteString("stack", debug.Stack()),
				)

				// abort with 500 AppError
				JSONError(c, New("INTERNAL_ERROR", "unexpected error", http.StatusInternalServerError))
				c.Abort()
			}
		}()
		c.Next()
	}
}

// ==================== Generic IP Rate Limiter (DRY) ====================

type ipVisitor struct {
	limiter  *rate.Limiter
	lastSeen time.Time
}

// IPRateLimiter is a reusable, testable, struct-based rate limiter
type IPRateLimiter struct {
	visitors map[string]*ipVisitor
	mu       sync.RWMutex
	rps      rate.Limit
	burst    int
	message  string
	stop     chan struct{}
}

// NewIPRateLimiter creates a new rate limiter instance (no global state)
func NewIPRateLimiter(rps rate.Limit, burst int, message string) *IPRateLimiter {
	rl := &IPRateLimiter{
		visitors: make(map[string]*ipVisitor),
		rps:      rps,
		burst:    burst,
		message:  message,
		stop:     make(chan struct{}),
	}
	// Background cleanup goroutine (with graceful shutdown support)
	go func() {
		ticker := time.NewTicker(time.Minute)
		defer ticker.Stop()
		for {
			select {
			case <-ticker.C:
				rl.mu.Lock()
				for ip, v := range rl.visitors {
					if time.Since(v.lastSeen) > 10*time.Minute {
						delete(rl.visitors, ip)
					}
				}
				rl.mu.Unlock()
			case <-rl.stop:
				return
			}
		}
	}()
	return rl
}

// Shutdown stops the background cleanup goroutine (call during graceful shutdown)
func (rl *IPRateLimiter) Shutdown() {
	close(rl.stop)
}

// Middleware returns a gin.HandlerFunc that enforces the rate limit
func (rl *IPRateLimiter) Middleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		ip := GetRealIP(c)

		rl.mu.RLock()
		v, exists := rl.visitors[ip]
		rl.mu.RUnlock()

		if !exists {
			rl.mu.Lock()
			// Double-check after acquiring write lock
			if v, exists = rl.visitors[ip]; !exists {
				v = &ipVisitor{
					limiter: rate.NewLimiter(rl.rps, rl.burst),
				}
				rl.visitors[ip] = v
			}
			rl.mu.Unlock()
		}

		rl.mu.Lock()
		v.lastSeen = time.Now()
		rl.mu.Unlock()

		if !v.limiter.Allow() {
			JSONError(c, New("RATE_LIMIT_EXCEEDED", rl.message, http.StatusTooManyRequests))
			c.Abort()
			return
		}

		c.Next()
	}
}

// ==================== Logger Context Injection ====================

// loggerKeyType is an unexported zero-size struct used as a context key for logger.
type loggerKeyType struct{}

var loggerKey = loggerKeyType{}

// InjectLogger stores a request-scoped logger into a context
func InjectLogger(ctx context.Context, logger *zap.Logger) context.Context {
	return context.WithValue(ctx, loggerKey, logger)
}

// GetLogger retrieves the request-scoped logger from a context.
// Falls back to the global zap logger if not found.
func GetLogger(ctx context.Context) *zap.Logger {
	if l, ok := ctx.Value(loggerKey).(*zap.Logger); ok {
		return l
	}
	return zap.L()
}

// LoggerMiddleware enhances default logging with structural tracing
// and injects a request-scoped logger into the context for downstream use.
func LoggerMiddleware(logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		// 🕒 Start time
		start := time.Now()

		// Create request-scoped logger with pre-attached request_id
		reqID := c.GetString("request_id")
		reqLogger := logger.With(zap.String("request_id", reqID))

		// Inject into context for downstream layers (Service, Repository)
		ctx := InjectLogger(c.Request.Context(), reqLogger)
		c.Request = c.Request.WithContext(ctx)

		// Process request
		c.Next()

		// 📉 Calculate Latency
		latency := time.Since(start)
		path := c.Request.URL.Path
		status := c.Writer.Status()

		// 🏥 Smart Health Filter (The "Silent Success, Loud Failure" Rule)
		if (path == "/api/v1/health" || path == "/api/v1/ready") && status < 400 {
			return
		}

		// Common log fields
		fields := []zap.Field{
			zap.Int("status", status),
			zap.Duration("latency", latency),
			zap.Int("size", c.Writer.Size()),
			zap.String("method", c.Request.Method),
			zap.String("path", path),
			zap.String("ip", GetRealIP(c)),
			zap.String("user_agent", c.Request.UserAgent()),
		}

		// 🛡️ The "Sacred Logs" Rule: Always log Errors independently of global sampling
		if status >= 400 {
			reqLogger.Error("request failed", fields...)
			return
		}

		reqLogger.Info("request handled", fields...)
	}
}

// RequireAuth extracts and validates the JWT Access Token (BFF Pattern + Header Fallback)
func RequireAuth(jwtSvc *service.JWTService) gin.HandlerFunc {
	return func(c *gin.Context) {
		var tokenStr string

		// 1. Try extracting from HttpOnly Cookie (BFF Pattern - PRIMARY)
		cookieStr, err := c.Cookie("access_token")
		if err == nil && cookieStr != "" {
			tokenStr = cookieStr
		} else {
			// 2. Fallback to Authorization Header (Swagger/Postman convenience)
			// RFC 7235: Bearer scheme is case-insensitive
			authHeader := c.GetHeader("Authorization")
			if authHeader != "" {
				if strings.HasPrefix(strings.ToLower(authHeader), "bearer ") {
					tokenStr = authHeader[7:] // trim first 7 chars e.g. "Bearer " or "bearer "
				} else {
					tokenStr = authHeader
				}
			}
		}

		if tokenStr == "" {
			JSONError(c, New("UNAUTHORIZED", "Missing authorization", http.StatusUnauthorized))
			c.Abort()
			return
		}
		claims, err := jwtSvc.ParseToken(tokenStr, "access")
		if err != nil {
			// No detail leak per requirements
			JSONError(c, New("UNAUTHORIZED", "Invalid or expired token", http.StatusUnauthorized))
			c.Abort()
			return
		}

		// 🔥 Security Upgrade: Device Binding (User-Agent Validation)
		currentDeviceHash := service.HashToken(c.Request.UserAgent())
		if claims.DeviceHash != currentDeviceHash {
			JSONError(c, New("UNAUTHORIZED", "Security breach: device mismatch (possible token theft)", http.StatusUnauthorized))
			c.Abort()
			return
		}

		// Inject stateless attributes
		c.Set("user_id", claims.Sub)
		c.Set("role", claims.Role)             // 🔥 Inject Role for RBAC checks downstream
		c.Set("permissions", claims.Permissions)
		c.Set("company_id", claims.CompanyID) // 🔥 Tenant claim for RLS middleware
		c.Next()
	}
}

// RequirePermission enforces stateless RBAC from JWT Claims
func RequirePermission(required string) gin.HandlerFunc {
	return func(c *gin.Context) {
		permissionsRaw, exists := c.Get("permissions")
		if !exists {
			JSONError(c, New("FORBIDDEN", "No permissions found", http.StatusForbidden))
			c.Abort()
			return
		}

		permissions, ok := permissionsRaw.([]string)
		if !ok {
			JSONError(c, New("FORBIDDEN", "Invalid permission format", http.StatusForbidden))
			c.Abort()
			return
		}

		// Stateless lookup
		hasPermission := false
		for _, p := range permissions {
			if p == required {
				hasPermission = true
				break
			}
		}

		if !hasPermission {
			JSONError(c, New("FORBIDDEN", "You do not have permission to perform this action", http.StatusForbidden))
			c.Abort()
			return
		}

		c.Next()
	}
}

// (AuthRateLimiter and RateLimiterMiddleware are now consolidated into IPRateLimiter above)

// CSRFMiddleware protects against Cross-Site Request Forgery (Double Submit Cookie Pattern).
// Apply only to specific route groups that require it — NOT as a global middleware.
func CSRFMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		method := c.Request.Method
		// Skip for safe REST methods (idempotent reads never mutate state)
		if method == "GET" || method == "OPTIONS" || method == "HEAD" {
			c.Next()
			return
		}

		cookieToken, err := c.Cookie("csrf_token")
		if err != nil || cookieToken == "" {
			JSONError(c, New("FORBIDDEN", "CSRF cookie missing", http.StatusForbidden))
			c.Abort()
			return
		}

		headerToken := c.GetHeader("X-CSRF-Token")
		if headerToken == "" || headerToken != cookieToken {
			JSONError(c, New("FORBIDDEN", "CSRF token mismatch", http.StatusForbidden))
			c.Abort()
			return
		}

		c.Next()
	}
}

// OriginMiddleware strictly validates the Origin header against the allowed frontend URL (Defense-in-Depth against CSRF/Abuse)
func OriginMiddleware(allowedOrigin string) gin.HandlerFunc {
	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")

		// If Origin is present, it MUST match exactly.
		// (Note: Some valid requests like server-to-server or initial page loads might lack Origin but we apply this to API routes)
		if origin != "" && origin != allowedOrigin {
			JSONError(c, New("FORBIDDEN", "Forbidden: Invalid Origin", http.StatusForbidden))
			c.Abort()
			return
		}

		c.Next()
	}
}
