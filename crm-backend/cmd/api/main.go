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
	"crm-backend/internal/client/repository"
	"crm-backend/internal/client/service"
	"crm-backend/internal/common/config"
	"crm-backend/internal/common/db"
	"crm-backend/internal/common/server"

	authHandler "crm-backend/internal/auth/handler"
	authModel "crm-backend/internal/auth/model"
	authRepo "crm-backend/internal/auth/repository"
	authSvc "crm-backend/internal/auth/service"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
)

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
	defer zlog.Sync()

	// Load configuration
	cfg, err := config.LoadConfig()
	if err != nil {
		zlog.Fatal("Failed to load config", zap.Error(err))
	}

	// Initialize DB (retry + circuit breaker included)
	gormDB := db.NewConnection(cfg.DatabaseURL, zlog)

	// Optional: AutoMigrate auth models just for completion safety on Day 6
	gormDB.AutoMigrate(
		&authModel.Role{},
		&authModel.Permission{},
		&authModel.RolePermission{},
		&authModel.User{},
		&authModel.RefreshToken{},
		&authModel.AuthAuditLog{},
	)

	// Circuit Breaker
	cb := db.NewCircuitBreaker()

	// Initialize Repository
	clientRepo := repository.NewClientRepository(gormDB, cb)
	authRepository := authRepo.NewAuthRepository(gormDB)

	// Initialize Service Layer (Day 3 Business Brain)
	clientService := service.NewClientService(clientRepo, zlog)

	// Define JWT Secret from env (Strict enforcement for Production)
	jwtSecret := os.Getenv("JWT_SECRET")
	if jwtSecret == "" {
		zlog.Fatal("CRITICAL: JWT_SECRET environment variable is required but not set")
	}

	// Initialize Secure Auth Service & Engine
	keyManager := authSvc.NewKeyManager("v1", []byte(jwtSecret))
	jwtService := authSvc.NewJWTService(keyManager)
	authService := authSvc.NewAuthService(authRepository, jwtService, zlog)

	// Initialize API Delivery Layer (Day 4 Handler)
	clientHandler := handler.NewClientHandler(clientService, zlog)
	authenticationHandler := authHandler.NewAuthHandler(authService, zlog)

	// Initialize Gin engine
	router := gin.New()

	// 🔥 ป้องกัน IP Spoofing (X-Forwarded-For Bypass)
	// ปิดการไว้ใจ Proxy ทั้งหมด (ถ้า Deploy บน Cloud/AWS ค่อยใส่ IP LoadBalancer)
	router.SetTrustedProxies(nil)

	// Add Strict Middlewares Pipeline
	router.Use(server.RecoveryMiddleware(zlog))
	router.Use(server.RequestIDMiddleware())
	router.Use(server.LoggerMiddleware(zlog))
	router.Use(server.TimeoutMiddleware())
	router.Use(server.SecurityHeadersMiddleware())
	router.Use(server.RateLimiterMiddleware())

	// Add CORS middleware properly for Nuxt 3 Frontend
	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000"}, // Nuxt Frontend Port
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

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

		// Client Entity Routes (Secured under RBAC + Request Auth)
		reqAuthContext := v1.Group("/")
		reqAuthContext.Use(server.RequireAuth(jwtService))
		{
			// Example of RBAC implementation: only users with 'client:write' can create
			reqAuthContext.POST("/clients", server.RequirePermission("client:write"), clientHandler.Create)
			reqAuthContext.GET("/clients", server.RequirePermission("client:read"), clientHandler.List)
		}
		
		// Auth Routes
		authGroup := v1.Group("/auth")
		{
			authGroup.POST("/login", server.AuthRateLimiter(), authenticationHandler.Login)
			authGroup.POST("/refresh", authenticationHandler.Refresh) // No auth required for refresh

			// Stateful logout requiring previous auth login mapping
			authGroup.POST("/logout", server.RequireAuth(jwtService), authenticationHandler.Logout)
			authGroup.POST("/logout/all", server.RequireAuth(jwtService), authenticationHandler.LogoutAll)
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

	// The context is used to inform the server it has 5 seconds to finish
	// the request it is currently handling
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		zlog.Fatal("Server forced to shutdown", zap.Error(err))
	}

	zlog.Info("Server exiting")
}
