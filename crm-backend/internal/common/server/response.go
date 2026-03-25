package server

import "github.com/gin-gonic/gin"

// PaginationMeta holds pagination information
type PaginationMeta struct {
	CurrentPage  int   `json:"current_page"`
	PerPage      int   `json:"per_page"`
	TotalRecords int64 `json:"total_records"`
	TotalPages   int   `json:"total_pages"`
}

// APIResponse represents a standard, predictable API response structure
type APIResponse struct {
	Data       interface{}     `json:"data,omitempty"`
	Meta       interface{}     `json:"meta,omitempty"` // Extra dashboard analytics state context
	Error      *AppError       `json:"error,omitempty"`
	Pagination *PaginationMeta `json:"pagination,omitempty"`
	RequestID  string          `json:"request_id"`
}

// JSONSuccess sends a standardized successful response with dynamic status code
func JSONSuccess(c *gin.Context, status int, data interface{}) {
	reqID := c.GetString("request_id")
	c.JSON(status, APIResponse{
		Data:      data,
		RequestID: reqID,
	})
}

// JSONSuccessWithMeta sends a standardized successful response containing extra meta
func JSONSuccessWithMeta(c *gin.Context, status int, data interface{}, meta interface{}) {
	reqID := c.GetString("request_id")
	c.JSON(status, APIResponse{
		Data:      data,
		Meta:      meta,
		RequestID: reqID,
	})
}

// JSONPaginatedSuccess sends a standardized successful response with pagination metadata
func JSONPaginatedSuccess(c *gin.Context, status int, data interface{}, meta *PaginationMeta) {
	reqID := c.GetString("request_id")
	c.JSON(status, APIResponse{
		Data:       data,
		Pagination: meta,
		RequestID:  reqID,
	})
}

// JSONError sends a standardized error response
func JSONError(c *gin.Context, appErr *AppError) {
	reqID := c.GetString("request_id")
	appErr.RequestID = reqID // Inject RequestID securely
	c.JSON(appErr.HTTPStatus, APIResponse{
		Error:     appErr,
		RequestID: reqID,
	})
}
