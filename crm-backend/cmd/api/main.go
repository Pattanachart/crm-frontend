package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"crm-backend/internal/client/handler"
	clientModel "crm-backend/internal/client/model"
	"crm-backend/internal/client/repository"
	"crm-backend/internal/client/service"
	"crm-backend/internal/common/config"
	"crm-backend/internal/common/db"
	"crm-backend/internal/common/server"

	authHandler "crm-backend/internal/auth/handler"
	authModel "crm-backend/internal/auth/model"
	authRepo "crm-backend/internal/auth/repository"
	authSvc "crm-backend/internal/auth/service"

	_ "crm-backend/docs" // 🔥 Swagger docs

	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
	"golang.org/x/time/rate"
)

// @title           Wealth360 CRM API
// @version         1.0
// @description     Enterprise-grade CRM Backend for Wealth Management.
// @contact.name    Green (Principal Architect)
// @contact.email   green@wealth360.com

// @securityDefinitions.apikey BearerAuth
// @in header
// @name Authorization

// @host      localhost:8080
// @BasePath  /api/v1
func main() {
	// Enable standard log flags
	log.SetFlags(log.LstdFlags | log.Lshortfile)

	// Initialize Zap logger explicitly with advanced Sampling (Log Volume Control)
	// ป้องกัน IO Bottleneck จาก Log Spikes เวลายิง 66k Requests
	zapConfig := zap.NewProductionConfig()
	zapConfig.Sampling = &zap.SamplingConfig{
		Initial:    100, // Log the first 100 identical messages per second
		Thereafter: 100, // Then sample 1 out of every 100 messages
	}
	zlog, err := zapConfig.Build()
	if err != nil {
		log.Fatal("Could not initialize Zap logger")
	}
	// zlog.Sync() flushes the buffer before exit.
	// The error is intentionally discarded: on Linux/macOS writing to /dev/stdout
	// returns "invalid argument" which is harmless but noisy.
	defer func() { _ = zlog.Sync() }()

	// Load configuration
	cfg, err := config.LoadConfig()
	if err != nil {
		zlog.Fatal("Failed to load config", zap.Error(err))
	}

	// Fail-fast: validate all critical environment variables up-front.
	// Better to crash loudly at startup than silently fail at runtime.
	if cfg.DatabaseURL == "" {
		zlog.Fatal("CRITICAL: DATABASE_URL environment variable is required but not set")
	}
	if cfg.JWTSecret == "" {
		zlog.Fatal("CRITICAL: JWT_SECRET environment variable is required but not set")
	}

	// Initialize DB (retry + circuit breaker included)
	gormDB := db.NewConnection(cfg.DatabaseURL, zlog)

	// Optional: AutoMigrate auth models just for completion safety on Day 6
	gormDB.AutoMigrate(
		&clientModel.Client{},
		&authModel.Role{},
		&authModel.Permission{},
		&authModel.RolePermission{},
		&authModel.User{},
		&authModel.RefreshToken{},
		&authModel.AuthAuditLog{},
		&clientModel.ClientAuditLog{}, // 🔥 AutoMigrate the new domain entity tracking table
	)

	// Circuit Breaker
	cb := db.NewCircuitBreaker()

	// Initialize Repository
	clientRepo := repository.NewClientRepository(gormDB, cb)
	authRepository := authRepo.NewAuthRepository(gormDB)

	// Initialize Service Layer (Day 3 Business Brain)
	clientService := service.NewClientService(clientRepo, zlog)
	analyticsService := service.NewAnalyticsService(clientRepo, zlog)

	// Initialize Secure Auth Service & Engine
	// JWT_SECRET is already validated above via Fail-fast check
	keyManager := authSvc.NewKeyManager("v1", []byte(cfg.JWTSecret))
	jwtService := authSvc.NewJWTService(keyManager)
	authService := authSvc.NewAuthService(authRepository, jwtService, zlog)

	// Initialize API Delivery Layer (Day 4 Handler)
	clientHandler := handler.NewClientHandler(clientService, zlog)
	analyticsHandler := handler.NewAnalyticsHandler(analyticsService, zlog)
	authenticationHandler := authHandler.NewAuthHandler(authService, zlog)

	// Set Gin mode based on Env
	if cfg.Env == "production" {
		gin.SetMode(gin.ReleaseMode)
	}
	
	// Initialize Gin engine
	router := gin.New()

	// 🌐 Root Endpoint — Render health probe + API consumers discovery
	// Returns service metadata so anyone hitting / knows what they're talking to.
	router.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"service":     "wealth360-api",
			"version":     "1.0.0",
			"status":      "running",
			"environment": cfg.Env,
			"docs":        "/swagger/index.html",
			"health":      "/api/v1/health",
		})
	})

	// 🔥 ป้องกัน IP Spoofing (X-Forwarded-For Bypass)
	// ปิดการไว้ใจ Proxy ทั้งหมด (ถ้า Deploy บน Cloud/AWS ค่อยใส่ IP LoadBalancer)
	router.SetTrustedProxies(nil)

	// Initialize Rate Limiters (struct-based, testable, DRY)
	globalLimiter := server.NewIPRateLimiter(rate.Every(time.Minute/100), 10, "too many requests")

	authLimiter := server.NewIPRateLimiter(rate.Every(time.Minute/5), 5, "too many login attempts")

	// Add Strict Middlewares Pipeline
	// ⚠️  ORDER MATTERS:
	// Recovery → RequestID → Logger →
	// CORS (must be before any Abort-capable middleware so error responses carry CORS headers) →
	// Timeout → SecurityHeaders → RateLimiter
	router.Use(server.RecoveryMiddleware(zlog))
	router.Use(server.RequestIDMiddleware())
	router.Use(server.LoggerMiddleware(zlog))

	// CORS must be registered BEFORE Rate Limiter and Timeout.
	// If Rate Limiter aborts with 429, Browser needs CORS headers to read the error response.
	router.Use(cors.New(cors.Config{
		AllowOrigins: []string{cfg.FrontendURL}, // Dynamic Origin (Cloudflare)
		AllowMethods: []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders: []string{
			"Origin",
			"Content-Type",
			"Authorization",
			"X-CSRF-Token", // Required by CSRFMiddleware
			"X-Request-ID", // Required for tracing
		},
		AllowCredentials: true, // ALREADY CONFIGURED (Required for cookies)
	}))

	// 🔥 Extra Security Layer: Strict Origin Validation
	router.Use(server.OriginMiddleware(cfg.FrontendURL))

	router.Use(server.TimeoutMiddleware(5 * time.Second))
	router.Use(server.SecurityHeadersMiddleware())
	router.Use(globalLimiter.Middleware())

	// 🔥 Swagger UI Route
	router.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))

	// API Groups
	v1 := router.Group("/api/v1")
	{
		v1.GET("/health", func(c *gin.Context) {
			err := db.HealthCheck(gormDB)
			dbStatus := "UP"
			if err != nil {
				dbStatus = "DOWN"
				zlog.Error("Database health check failed", zap.Error(err))
			}

			stats := db.GetStats(gormDB)

			statusCode := http.StatusOK
			if dbStatus == "DOWN" {
				statusCode = http.StatusServiceUnavailable
			}

			c.JSON(statusCode, gin.H{
				"status":  "UP",
				"service": "wealth360-api",
				"database": gin.H{
					"status": dbStatus,
					"stats":  stats,
				},
			})
		})

		v1.GET("/ready", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{"status": "ready"})
		})

		// Business API Routes: require Auth + Tenant + CSRF protection
		reqAuthContext := v1.Group("/")
		reqAuthContext.Use(server.RequireAuth(jwtService))
		reqAuthContext.Use(server.InjectTenantMiddleware()) // 🔥 Inject company_id for RLS
		reqAuthContext.Use(server.CSRFMiddleware())
		{
			// Legacy Client Management Base
			reqAuthContext.POST("/clients", server.RequirePermission("client:write"), clientHandler.Create)
			reqAuthContext.GET("/clients", server.RequirePermission("client:read"), clientHandler.List)
			reqAuthContext.GET("/clients/:id", server.RequirePermission("client:read"), clientHandler.Get)
			reqAuthContext.PUT("/clients/:id", server.RequirePermission("client:write"), clientHandler.Update)

			// Advanced OLAP / Analytics Domain
			reqAuthContext.GET("/clients/:id/aum/history", server.RequirePermission("client:read"), analyticsHandler.GetClientAUMHistory)
			
			analyticsGroup := reqAuthContext.Group("/analytics")
			{
				analyticsGroup.GET("/aum-trend", server.RequirePermission("client:read"), analyticsHandler.GetAUMTrend)
				analyticsGroup.GET("/top-clients", server.RequirePermission("client:read"), analyticsHandler.GetTopClients)
			}
		}

		// Auth Routes: login/refresh do NOT need CSRF (they ISSUE the tokens)
		authGroup := v1.Group("/auth")
		{
			authGroup.POST("/login", authLimiter.Middleware(), authenticationHandler.Login)
			authGroup.POST("/refresh", authenticationHandler.Refresh)

			// Logout mutates state -> requires Auth + CSRF
			authProtected := authGroup.Group("/")
			authProtected.Use(server.RequireAuth(jwtService))
			authProtected.Use(server.CSRFMiddleware())
			{
				authProtected.POST("/logout", authenticationHandler.Logout)
				authProtected.POST("/logout/all", authenticationHandler.LogoutAll)
			}
		}
	}

	// Setup HTTP server
	srv := &http.Server{
		Addr:    ":" + cfg.Port,
		Handler: router,
	}

	// Run server in a goroutine
	go func() {
		zlog.Info("Starting server", zap.String("port", cfg.Port))
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			zlog.Fatal("Server listen failed", zap.Error(err))
		}
	}()

	// Graceful Shutdown
	quit := make(chan os.Signal, 1)
	// kill (no param) default send syscall.SIGTERM
	// kill -2 is syscall.SIGINT
	// kill -9 is syscall.SIGKILL but can't be caught, so don't need add it
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	zlog.Info("Shutting down server...")

	// Cleanup background goroutines (prevent memory leak)
	globalLimiter.Shutdown()
	authLimiter.Shutdown()

	// The context is used to inform the server it has 5 seconds to finish
	// the request it is currently handling
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		zlog.Fatal("Server forced to shutdown", zap.Error(err))
	}

	zlog.Info("Server exiting")
}
