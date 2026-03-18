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

// RequestIDMiddleware generates and injects a unique Request ID
func RequestIDMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		requestID := uuid.New().String()
		c.Set("request_id", requestID)
		c.Header("X-Request-ID", requestID)

		// Context Propagation
		ctx := context.WithValue(c.Request.Context(), "request_id", requestID)
		c.Request = c.Request.WithContext(ctx)

		c.Next()
	}
}

// TimeoutMiddleware sets a 5-second deadline for every incoming request
func TimeoutMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
		defer cancel()
		c.Request = c.Request.WithContext(ctx)
		c.Next()
	}
}

// SecurityHeadersMiddleware adds crucial security headers API-wide
func SecurityHeadersMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
		c.Header("X-Frame-Options", "DENY")
		c.Header("X-Content-Type-Options", "nosniff")
		c.Header("Content-Security-Policy", "default-src 'self'")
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

type visitor struct {
	limiter  *rate.Limiter
	lastSeen time.Time
}

var (
	visitors = make(map[string]*visitor)
	mu       sync.RWMutex
	initOnce sync.Once
)

// RateLimiterMiddleware protects endpoints from being overwhelmed globally
func RateLimiterMiddleware() gin.HandlerFunc {
	initOnce.Do(func() {
		// Cleanup memory every minute
		go func() {
			for {
				time.Sleep(time.Minute)
				mu.Lock()
				for ip, v := range visitors {
					if time.Since(v.lastSeen) > 10*time.Minute {
						delete(visitors, ip)
					}
				}
				mu.Unlock()
			}
		}()
	})

	return func(c *gin.Context) {
		ip := c.ClientIP()
		
		mu.RLock()
		v, exists := visitors[ip]
		mu.RUnlock()

		if !exists {
			mu.Lock()
			// Must double check existence to avoid race conditions with multiple threads
			if v, exists = visitors[ip]; !exists {
				v = &visitor{
					// Allows 1 request per 0.6s (100 per minute), burst of 10
					limiter: rate.NewLimiter(rate.Every(time.Minute/100), 10),
				}
				visitors[ip] = v
			}
			mu.Unlock()
		}

		// Update lastSeen (MUST BE LOCKED)
		mu.Lock()
		v.lastSeen = time.Now()
		mu.Unlock()

		if !v.limiter.Allow() {
			JSONError(c, New("RATE_LIMIT_EXCEEDED", "too many requests", http.StatusTooManyRequests))
			c.Abort()
			return
		}

		c.Next()
	}
}

// LoggerMiddleware enhances default logging with structural tracing
func LoggerMiddleware(logger *zap.Logger) gin.HandlerFunc {
	return func(c *gin.Context) {
		// 🕒 Start time
		start := time.Now()
		
		// Process request
		c.Next()
		
		reqID := c.GetString("request_id")
		// 📉 Calculate Latency
		latency := time.Since(start)
		path := c.Request.URL.Path
		status := c.Writer.Status()
		
		// 🏥 Smart Health Filter (The "Silent Success, Loud Failure" Rule)
		if (path == "/api/v1/health" || path == "/api/v1/ready") && status < 400 {
			return
		}
		
		// 📡 Structured Log with Latency ("Performance Pulse")
		// 🛡️ The "Sacred Logs" Rule: Always log Errors independently of global sampling levels
		if status >= 400 {
			logger.Error("request failed",
				zap.String("request_id", reqID),
				zap.Int("status", status),
				zap.Duration("latency", latency),
				zap.Int("size", c.Writer.Size()), // 🔥 เพิ่ม Size
				zap.String("method", c.Request.Method),
				zap.String("path", path),
				zap.String("ip", c.ClientIP()),
				zap.String("user_agent", c.Request.UserAgent()), // 🔥 เพิ่ม User-Agent
			)
			return
		}

		logger.Info("request handled",
			zap.String("request_id", reqID),
			zap.Int("status", status),
			zap.Duration("latency", latency),
			zap.Int("size", c.Writer.Size()), // 🔥 เพิ่ม Size
			zap.String("method", c.Request.Method),
			zap.String("path", path),
			zap.String("ip", c.ClientIP()),
			zap.String("user_agent", c.Request.UserAgent()), // 🔥 เพิ่ม User-Agent
		)
	}
}

// RequireAuth extracts and validates the JWT Access Token
func RequireAuth(jwtSvc *service.JWTService) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" || !strings.HasPrefix(authHeader, "Bearer ") {
			JSONError(c, New("UNAUTHORIZED", "Missing or invalid authorization header", http.StatusUnauthorized))
			c.Abort()
			return
		}

		tokenStr := strings.TrimPrefix(authHeader, "Bearer ")
		claims, err := jwtSvc.ParseToken(tokenStr, "access")
		if err != nil {
			// No detail leak per requirements
			JSONError(c, New("UNAUTHORIZED", "Invalid or expired token", http.StatusUnauthorized))
			c.Abort()
			return
		}

		// Inject stateless attributes
		c.Set("user_id", claims.Sub)
		c.Set("permissions", claims.Permissions)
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

type authVisitor struct {
	limiter  *rate.Limiter
	lastSeen time.Time
}

var (
	authVisitors = make(map[string]*authVisitor)
	authMu       sync.RWMutex
	authInitOnce sync.Once
)

// AuthRateLimiter is specifically for /auth/login (5 req/min per IP)
func AuthRateLimiter() gin.HandlerFunc {
	authInitOnce.Do(func() {
		go func() {
			for {
				time.Sleep(time.Minute)
				authMu.Lock()
				for ip, v := range authVisitors {
					if time.Since(v.lastSeen) > 10*time.Minute {
						delete(authVisitors, ip)
					}
				}
				authMu.Unlock()
			}
		}()
	})

	return func(c *gin.Context) {
		ip := c.ClientIP()
		authMu.RLock()
		v, exists := authVisitors[ip]
		authMu.RUnlock()

		if !exists {
			authMu.Lock()
			if v, exists = authVisitors[ip]; !exists {
				// 5 requests per minute
				v = &authVisitor{
					limiter: rate.NewLimiter(rate.Every(time.Minute/5), 5),
				}
				authVisitors[ip] = v
			}
			authMu.Unlock()
		}

		authMu.Lock()
		v.lastSeen = time.Now()
		authMu.Unlock()

		if !v.limiter.Allow() {
			JSONError(c, New("RATE_LIMIT_EXCEEDED", "too many login attempts", http.StatusTooManyRequests))
			c.Abort()
			return
		}

		c.Next()
	}
}
