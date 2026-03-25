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
	case errors.Is(err, service.ErrClientNotFound):
		return server.New("NOT_FOUND", "ไม่พบข้อมูลลูกค้า หรือคุณไม่มีสิทธิ์เข้าถึง", http.StatusNotFound)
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

// Create godoc
// @Summary      Create a new client
// @Description  Register a new wealth management client with automatic AUM tiering
// @Tags         clients
// @Accept       json
// @Produce      json
// @Param        client  body      model.CreateClientRequest  true  "Client Data"
// @Success      201     {object}  server.APIResponse{data=model.ClientResponse}
// @Failure      400     {object}  server.APIResponse
// @Security     BearerAuth
// @Router       /clients [post]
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

// List godoc
// @Summary      List all clients
// @Description  Get a paginated list of wealth management clients
// @Tags         clients
// @Produce      json
// @Param        page    query     int  false  "Page number" default(1)
// @Param        limit   query     int  false  "Page limit" default(10)
// @Success      200     {object}  server.APIResponse{data=[]model.ClientResponse,pagination=server.PaginationMeta}
// @Failure      500     {object}  server.APIResponse
// @Security     BearerAuth
// @Router       /clients [get]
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

	// 🔒 Security: Extract user_id and role to enforce IDOR + RBAC protection
	userIDStr := c.GetString("user_id")
	userRole := c.GetString("role")
	advisorID, err := uuid.Parse(userIDStr)
	if err != nil {
		h.logger.Error("invalid user ID format in context", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, server.New("UNAUTHORIZED", "Invalid user context", http.StatusUnauthorized))
		return
	}

	res, totalRecords, err := h.svc.ListClients(c.Request.Context(), advisorID, userRole, page, limit)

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

// Get godoc
// @Summary      Get a client by ID
// @Description  Get a single wealth management client by UUID, protected by Ownership checks
// @Tags         clients
// @Produce      json
// @Param        id      path      string  true  "Client UUID"
// @Success      200     {object}  server.APIResponse{data=model.ClientResponse}
// @Failure      404     {object}  server.APIResponse
// @Security     BearerAuth
// @Router       /clients/{id} [get]
func (h *ClientHandler) Get(c *gin.Context) {
	reqID := c.GetString("request_id")
	clientIDStr := c.Param("id")

	clientID, err := uuid.Parse(clientIDStr)
	if err != nil {
		h.logger.Warn("invalid client ID format", zap.String("request_id", reqID), zap.String("client_id", clientIDStr))
		server.JSONError(c, server.New("INVALID_REQUEST", "รหัสลูกค้าไม่ถูกต้อง", http.StatusBadRequest))
		return
	}

	userIDStr := c.GetString("user_id")
	userRole := c.GetString("role")
	advisorID, err := uuid.Parse(userIDStr)
	if err != nil {
		h.logger.Error("invalid user ID format in context", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, server.New("UNAUTHORIZED", "Invalid user context", http.StatusUnauthorized))
		return
	}

	res, err := h.svc.GetClientByID(c.Request.Context(), clientID, advisorID, userRole)
	if err != nil {
		h.logger.Error("failed to get client", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, mapServiceError(err))
		return
	}

	h.logger.Info("client successfully retrieved", zap.String("request_id", reqID))
	server.JSONSuccess(c, http.StatusOK, res)
}

// Update godoc
// @Summary      Update a client
// @Description  Update client AUM or Risk Profile (with automatic Audit Trail)
// @Tags         clients
// @Accept       json
// @Produce      json
// @Param        id      path      string  true  "Client UUID"
// @Param        client  body      model.UpdateClientRequest  true  "Client Data updates"
// @Success      200     {object}  server.APIResponse{data=model.ClientResponse}
// @Failure      400     {object}  server.APIResponse
// @Security     BearerAuth
// @Router       /clients/{id} [put]
func (h *ClientHandler) Update(c *gin.Context) {
	reqID := c.GetString("request_id")
	clientIDStr := c.Param("id")

	clientID, err := uuid.Parse(clientIDStr)
	if err != nil {
		server.JSONError(c, server.New("INVALID_REQUEST", "รหัสลูกค้าไม่ถูกต้อง", http.StatusBadRequest))
		return
	}

	var req model.UpdateClientRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		server.JSONError(c, server.MapError(err))
		return
	}

	userIDStr := c.GetString("user_id")
	userRole := c.GetString("role")
	advisorID, _ := uuid.Parse(userIDStr)

	res, err := h.svc.UpdateClient(c.Request.Context(), clientID, &req, advisorID, userRole)
	if err != nil {
		h.logger.Error("failed to update client", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, mapServiceError(err))
		return
	}

	h.logger.Info("client successfully updated", zap.String("request_id", reqID))
	server.JSONSuccess(c, http.StatusOK, res)
}
