package server

import (
	"net/http"

	appdb "crm-backend/internal/common/db"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// InjectTenantMiddleware extracts company_id from the validated JWT claim
// and stores it in the Go context for RLS enforcement.
//
// MUST be placed AFTER RequireAuth (which validates the JWT and populates
// the "company_id" Gin context key from the claims).
//
// Chain:
//
//	RequireAuth → InjectTenantMiddleware → [your handler]
//                                           └→ db.WithTenantTx(ctx, ...)
func InjectTenantMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// company_id is set by RequireAuth after JWT parse
		companyIDStr, exists := c.Get("company_id")
		if !exists || companyIDStr == "" {
			JSONError(c, New("UNAUTHORIZED", "Tenant context is missing", http.StatusUnauthorized))
			c.Abort()
			return
		}

		companyID, err := uuid.Parse(companyIDStr.(string))
		if err != nil || companyID == uuid.Nil {
			JSONError(c, New("UNAUTHORIZED", "Invalid tenant identifier", http.StatusUnauthorized))
			c.Abort()
			return
		}

		// Inject into Go context (not Gin context) so it flows through to Repository layer
		ctx := appdb.WithCompanyID(c.Request.Context(), companyID)
		c.Request = c.Request.WithContext(ctx)

		c.Next()
	}
}
