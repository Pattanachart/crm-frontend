package handler

import (
	"net/http"
	"strconv"
	"time"

	"crm-backend/internal/client/service"
	"crm-backend/internal/common/server"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"
)

type AnalyticsHandler struct {
	svc    service.AnalyticsService
	logger *zap.Logger
}

func NewAnalyticsHandler(svc service.AnalyticsService, logger *zap.Logger) *AnalyticsHandler {
	return &AnalyticsHandler{svc: svc, logger: logger}
}

// GetClientAUMHistory returns time-series data for a single client
func (h *AnalyticsHandler) GetClientAUMHistory(c *gin.Context) {
	reqID := c.GetString("request_id")
	clientIDStr := c.Param("id")

	clientID, err := uuid.Parse(clientIDStr)
	if err != nil {
		server.JSONError(c, server.New("INVALID_REQUEST", "รหัสลูกค้าไม่ถูกต้อง", http.StatusBadRequest))
		return
	}

	userIDStr := c.GetString("user_id")
	userRole := c.GetString("role")
	advisorID, _ := uuid.Parse(userIDStr)

	res, lastUpdated, err := h.svc.GetClientAUMHistory(c.Request.Context(), clientID, advisorID, userRole)
	if err != nil {
		h.logger.Error("failed to get aum history", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, server.MapError(err))
		return
	}

	server.JSONSuccessWithMeta(c, http.StatusOK, res, gin.H{
		"last_updated": lastUpdated.Format(time.RFC3339),
		"count":        len(res),
	})
}

// GetAUMTrend returns the global or advisor-scoped AUM growth trend
func (h *AnalyticsHandler) GetAUMTrend(c *gin.Context) {
	reqID := c.GetString("request_id")
	daysStr := c.DefaultQuery("days", "30")
	days, _ := strconv.Atoi(daysStr)

	userIDStr := c.GetString("user_id")
	userRole := c.GetString("role")
	advisorID, _ := uuid.Parse(userIDStr)

	res, lastUpdated, err := h.svc.GetAUMTrend(c.Request.Context(), advisorID, userRole, days)
	if err != nil {
		h.logger.Error("failed to get aum trend", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, server.MapError(err))
		return
	}

	server.JSONSuccessWithMeta(c, http.StatusOK, res, gin.H{
		"last_updated": lastUpdated.Format(time.RFC3339),
		"count":        len(res),
		"days_scope":   days,
	})
}

// GetTopClients returns a descending list of clients by AUM amount
func (h *AnalyticsHandler) GetTopClients(c *gin.Context) {
	reqID := c.GetString("request_id")
	limitStr := c.DefaultQuery("limit", "10")
	limit, _ := strconv.Atoi(limitStr)
	offsetStr := c.DefaultQuery("offset", "0")
	offset, _ := strconv.Atoi(offsetStr)

	userIDStr := c.GetString("user_id")
	userRole := c.GetString("role")
	advisorID, _ := uuid.Parse(userIDStr)

	res, lastUpdated, err := h.svc.GetTopClients(c.Request.Context(), advisorID, userRole, limit, offset)
	if err != nil {
		h.logger.Error("failed to get top clients", zap.String("request_id", reqID), zap.Error(err))
		server.JSONError(c, server.MapError(err))
		return
	}

	server.JSONSuccessWithMeta(c, http.StatusOK, res, gin.H{
		"last_updated": lastUpdated.Format(time.RFC3339),
		"count":        len(res),
		"limit":        limit,
		"offset":       offset,
	})
}
