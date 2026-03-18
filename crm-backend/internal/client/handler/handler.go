package handler

import (
	"errors"
	"fmt"
	"math"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"

	"crm-backend/internal/client/model"
	"crm-backend/internal/client/service"
	"crm-backend/internal/common/server"
)

// ClientHandler handles HTTP requests for clients
type ClientHandler struct {
	svc    service.ClientService
	logger *zap.Logger
}

// NewClientHandler initializes a new ClientHandler
func NewClientHandler(svc service.ClientService, logger *zap.Logger) *ClientHandler {
	return &ClientHandler{
		svc:    svc,
		logger: logger,
	}
}

// mapServiceError safely maps internal domain errors to HTTP client errors
func mapServiceError(err error) *server.AppError {
	switch {
	case errors.Is(err, service.ErrInvalidAUM):
		return server.New("INVALID_AUM", "ระดับเงินลงทุนไม่ถูกต้อง หรือห้ามติดลบ", http.StatusBadRequest)
	case errors.Is(err, service.ErrMissingFields):
		return server.New("MISSING_FIELDS", "กรุณากรอกข้อมูลให้ครบถ้วน", http.StatusBadRequest)
	default:
		// Attempt standard MapError fallback
		appErr := server.MapError(err)
		if appErr.Code == "INTERNAL_ERROR" {
			// fallback generic internal message in Thai if we prefer, but for strict standard let's rely on MapError
			return appErr
		}
		return appErr
	}
}

// Create handles the POST /clients route
func (h *ClientHandler) Create(c *gin.Context) {
	reqID := c.GetString("request_id")
	var req model.CreateClientRequest

	// Validation mapping from JSON format rules (Binding)
	if err := c.ShouldBindJSON(&req); err != nil {
		h.logger.Warn("invalid request payload", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, server.MapError(err))
		return
	}

	userIDStr := c.GetString("user_id")
	advisorID, _ := uuid.Parse(userIDStr)

	// Delegate to Business Brain (Service Layer) via Context
	res, err := h.svc.CreateClient(c.Request.Context(), &req, advisorID)
	if err != nil {
		h.logger.Error("failed to create client", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, mapServiceError(err))
		return
	}

	h.logger.Info("client successfully created", zap.String("request_id", reqID))

	// Return generalized success wrapper with 201 Created
	server.JSONSuccess(c, http.StatusCreated, res)
}

// List handles the GET /clients route
func (h *ClientHandler) List(c *gin.Context) {
	reqID := c.GetString("request_id")

	// Parse pagination query parameters
	pageStr := c.DefaultQuery("page", "1")
	limitStr := c.DefaultQuery("limit", "10")

	// Simple string parsing to int without extra import overhead if they provide silly strings we just let strconv fail and default it
	page := 1
	fmt.Sscanf(pageStr, "%d", &page)
	limit := 10
	fmt.Sscanf(limitStr, "%d", &limit)

	// Enforce pagination boundaries at the front door
	if limit < 1 {
		limit = 1
	}
	if limit > 100 {
		limit = 100
	}

	res, totalRecords, err := h.svc.ListClients(c.Request.Context(), page, limit)
	if err != nil {
		h.logger.Error("failed to list clients", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, mapServiceError(err))
		return
	}

	h.logger.Info("clients successfully listed", zap.String("request_id", reqID))

	// Math logic for pagination calculation using Ceil
	totalPages := int(math.Ceil(float64(totalRecords) / float64(limit)))

	if totalPages < 1 {
		totalPages = 1
	}

	meta := &server.PaginationMeta{
		CurrentPage:  page,
		PerPage:      limit,
		TotalRecords: totalRecords,
		TotalPages:   totalPages,
	}

	// Return generalized success wrapper with 200 OK
	server.JSONPaginatedSuccess(c, http.StatusOK, res, meta)
}
