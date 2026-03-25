package repository

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"crm-backend/internal/client/model"
	appdb "crm-backend/internal/common/db"

	"github.com/google/uuid"
	"github.com/shopspring/decimal"
	"github.com/sony/gobreaker"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var (
	ErrClientNotFound     = errors.New("client not found")
	ErrServiceUnavailable = errors.New("service unavailable")
)

// ClientRepository defines the data-access contract for the client domain.
// Every method that touches tenant data MUST run inside WithTenantTx so that
// PostgreSQL RLS is activated via set_config('app.current_company', ..., true).
type ClientRepository interface {
	Create(ctx context.Context, client *model.Client) error
	Update(ctx context.Context, client *model.Client) error
	CreateAuditLog(ctx context.Context, log *model.ClientAuditLog) error
	FindAll(ctx context.Context, advisorID uuid.UUID, userRole string, limit int, offset int) ([]model.Client, int64, error)
	GetByID(ctx context.Context, clientID uuid.UUID) (*model.Client, error)
	GetByIDWithLock(ctx context.Context, clientID uuid.UUID) (*model.Client, error)

	GetPortfolioAssets(ctx context.Context, clientID uuid.UUID) ([]model.PortfolioAsset, error)
	UpsertAUMHistory(ctx context.Context, history *model.ClientAUMHistory) error
	UpdateClientAUM(ctx context.Context, clientID uuid.UUID, totalBaseAUM decimal.Decimal, newSegment string) error

	GetClientAUMHistory(ctx context.Context, clientID uuid.UUID) ([]model.ClientAUMHistory, error)
	GetAUMTrend(ctx context.Context, advisorID uuid.UUID, userRole string, days int) ([]model.DateSum, error)
	GetTopClients(ctx context.Context, advisorID uuid.UUID, userRole string, limit int, offset int) ([]model.Client, error)
	GetLastAUMDate(ctx context.Context) (time.Time, error)

	WithTx(tx *gorm.DB) ClientRepository
	ExecuteTx(ctx context.Context, fn func(txRepo ClientRepository) error) error
}

type clientRepository struct {
	db *gorm.DB
	cb *gobreaker.CircuitBreaker
}

func NewClientRepository(db *gorm.DB, cb *gobreaker.CircuitBreaker) ClientRepository {
	return &clientRepository{db: db, cb: cb}
}

// ─────────────────────────────────────────────────────────────
// Transaction helpers
// ─────────────────────────────────────────────────────────────

func (r *clientRepository) WithTx(tx *gorm.DB) ClientRepository {
	return &clientRepository{db: tx, cb: r.cb}
}

// ExecuteTx provides an encapsulated UnitOfWork wrapper.
// CRITICAL-3 FIX: Now uses appdb.WithTenantTx so that SET LOCAL
// is called before any query in the transaction, activating RLS.
func (r *clientRepository) ExecuteTx(ctx context.Context, fn func(txRepo ClientRepository) error) error {
	return appdb.WithTenantTx(ctx, r.db, func(tx *gorm.DB) error {
		txRepo := r.WithTx(tx)
		return fn(txRepo)
	})
}

// cbWrap executes fn inside the circuit breaker, mapping CB errors to domain errors.
func (r *clientRepository) cbWrap(fn func() (interface{}, error)) (interface{}, error) {
	res, err := r.cb.Execute(fn)
	if err != nil {
		if errors.Is(err, gobreaker.ErrOpenState) {
			return nil, ErrServiceUnavailable
		}
		return nil, err
	}
	return res, nil
}

// ─────────────────────────────────────────────────────────────
// READ OPERATIONS — all wrapped in WithTenantTx (CRITICAL-3 fix)
// ─────────────────────────────────────────────────────────────

// GetByID retrieves a single client within the current tenant scope.
// WithTenantTx ensures SET LOCAL runs before the query, activating RLS.
func (r *clientRepository) GetByID(ctx context.Context, clientID uuid.UUID) (*model.Client, error) {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	var client model.Client
	err := appdb.WithTenantTx(ctx, r.db, func(tx *gorm.DB) error {
		_, err := r.cbWrap(func() (interface{}, error) {
			return nil, tx.Where("id = ?", clientID).First(&client).Error
		})
		if err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return ErrClientNotFound
			}
			return err
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	return &client, nil
}

// GetByIDWithLock acquires a pessimistic row-lock (SELECT FOR UPDATE).
// Must only be called inside an existing ExecuteTx transaction — the lock
// is already within the tenant-scoped transaction started by ExecuteTx.
func (r *clientRepository) GetByIDWithLock(ctx context.Context, clientID uuid.UUID) (*model.Client, error) {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	// r.db here is the *transaction* DB injected via WithTx — no new WithTenantTx needed.
	var client model.Client
	_, err := r.cbWrap(func() (interface{}, error) {
		err := r.db.WithContext(ctx).
			Clauses(clause.Locking{Strength: "UPDATE"}).
			First(&client, "id = ?", clientID).Error
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrClientNotFound
		}
		return nil, err
	})
	if err != nil {
		return nil, err
	}
	return &client, nil
}

// FindAll returns a paginated, tenant-scoped list of clients with RBAC filtering.
func (r *clientRepository) FindAll(ctx context.Context, advisorID uuid.UUID, userRole string, limit int, offset int) ([]model.Client, int64, error) {
	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	type result struct {
		clients []model.Client
		count   int64
	}

	var out result
	err := appdb.WithTenantTx(ctx, r.db, func(tx *gorm.DB) error {
		_, cbErr := r.cbWrap(func() (interface{}, error) {
			// COUNT query (scoped by RLS + RBAC)
			countQ := tx.Model(&model.Client{})
			if userRole != "ADMIN" {
				countQ = countQ.Where("advisor_id = ?", advisorID)
			}
			if err := countQ.Count(&out.count).Error; err != nil {
				return nil, err
			}

			// FETCH query
			fetchQ := tx.Order("created_at DESC").Limit(limit).Offset(offset)
			if userRole != "ADMIN" {
				fetchQ = fetchQ.Where("advisor_id = ?", advisorID)
			}
			return nil, fetchQ.Find(&out.clients).Error
		})
		return cbErr
	})
	if err != nil {
		return nil, 0, err
	}
	return out.clients, out.count, nil
}

// ─────────────────────────────────────────────────────────────
// WRITE OPERATIONS — called from ExecuteTx (already in tenant tx)
// ─────────────────────────────────────────────────────────────

func (r *clientRepository) Create(ctx context.Context, client *model.Client) error {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	_, err := r.cbWrap(func() (interface{}, error) {
		return nil, r.db.WithContext(ctx).Create(client).Error
	})
	return err
}

func (r *clientRepository) Update(ctx context.Context, client *model.Client) error {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	_, err := r.cbWrap(func() (interface{}, error) {
		return nil, r.db.WithContext(ctx).Save(client).Error
	})
	return err
}

func (r *clientRepository) CreateAuditLog(ctx context.Context, log *model.ClientAuditLog) error {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	_, err := r.cbWrap(func() (interface{}, error) {
		return nil, r.db.WithContext(ctx).Create(log).Error
	})
	return err
}

// ─────────────────────────────────────────────────────────────
// AUM / PORTFOLIO OPERATIONS
// ─────────────────────────────────────────────────────────────

// GetPortfolioAssets — called inside ExecuteTx (already tenant-scoped).
func (r *clientRepository) GetPortfolioAssets(ctx context.Context, clientID uuid.UUID) ([]model.PortfolioAsset, error) {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	res, err := r.cbWrap(func() (interface{}, error) {
		var assets []model.PortfolioAsset
		err := r.db.WithContext(ctx).Where("client_id = ?", clientID).Find(&assets).Error
		return assets, err
	})
	if err != nil {
		return nil, err
	}
	return res.([]model.PortfolioAsset), nil
}

// UpsertAUMHistory — called inside ExecuteTx (already tenant-scoped).
func (r *clientRepository) UpsertAUMHistory(ctx context.Context, history *model.ClientAUMHistory) error {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	_, err := r.cbWrap(func() (interface{}, error) {
		// 🔥 Idempotency: ON CONFLICT updates amounts, never duplicates
		return nil, r.db.WithContext(ctx).Clauses(clause.OnConflict{
			Columns:   []clause.Column{{Name: "client_id"}, {Name: "aum_date"}, {Name: "currency"}},
			DoUpdates: clause.AssignmentColumns([]string{"aum_amount", "fx_rate", "base_amount", "updated_at"}),
		}).Create(history).Error
	})
	return err
}

// UpdateClientAUM — called inside ExecuteTx (already tenant-scoped).
func (r *clientRepository) UpdateClientAUM(ctx context.Context, clientID uuid.UUID, totalBaseAUM decimal.Decimal, newSegment string) error {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	_, err := r.cbWrap(func() (interface{}, error) {
		return nil, r.db.WithContext(ctx).
			Model(&model.Client{}).
			Where("id = ?", clientID).
			Updates(map[string]interface{}{
				"aum":                 totalBaseAUM,
				"aum_tier":            newSegment,
				"aum_last_updated_at": time.Now().UTC(),
			}).Error
	})
	return err
}

// ─────────────────────────────────────────────────────────────
// ANALYTICS OPERATIONS — all wrapped in WithTenantTx
// ─────────────────────────────────────────────────────────────

func (r *clientRepository) GetClientAUMHistory(ctx context.Context, clientID uuid.UUID) ([]model.ClientAUMHistory, error) {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	var histories []model.ClientAUMHistory
	err := appdb.WithTenantTx(ctx, r.db, func(tx *gorm.DB) error {
		_, cbErr := r.cbWrap(func() (interface{}, error) {
			return nil, tx.
				Select("aum_date, currency, aum_amount, base_amount").
				Where("client_id = ?", clientID).
				Order("aum_date ASC").
				Find(&histories).Error
		})
		return cbErr
	})
	if err != nil {
		return nil, err
	}
	return histories, nil
}

func (r *clientRepository) GetAUMTrend(ctx context.Context, advisorID uuid.UUID, userRole string, days int) ([]model.DateSum, error) {
	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	var trends []model.DateSum
	err := appdb.WithTenantTx(ctx, r.db, func(tx *gorm.DB) error {
		_, cbErr := r.cbWrap(func() (interface{}, error) {
			loc, locErr := time.LoadLocation("Asia/Bangkok")
			if locErr != nil {
				loc = time.FixedZone("ICT", 7*3600)
			}
			startDate := time.Now().In(loc).Truncate(24 * time.Hour).AddDate(0, 0, -days)

			q := tx.Model(&model.ClientAUMHistory{}).
				Select("aum_date, SUM(base_amount) as total_base").
				Where("aum_date >= ?", startDate).
				Group("aum_date").
				Order("aum_date ASC")

			// 🔒 RBAC guard (RLS already scopes to tenant; this scopes to advisor)
			if userRole != "ADMIN" {
				q = q.Where("advisor_id = ?", advisorID)
			}

			return nil, q.Find(&trends).Error
		})
		return cbErr
	})
	if err != nil {
		return nil, err
	}
	return trends, nil
}

func (r *clientRepository) GetTopClients(ctx context.Context, advisorID uuid.UUID, userRole string, limit int, offset int) ([]model.Client, error) {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	var clients []model.Client
	err := appdb.WithTenantTx(ctx, r.db, func(tx *gorm.DB) error {
		_, cbErr := r.cbWrap(func() (interface{}, error) {
			q := tx.Order("aum DESC").Limit(limit).Offset(offset)
			if userRole != "ADMIN" {
				q = q.Where("advisor_id = ?", advisorID)
			}
			return nil, q.Find(&clients).Error
		})
		return cbErr
	})
	if err != nil {
		return nil, err
	}
	return clients, nil
}

// GetLastAUMDate returns the most recent AUM snapshot date WITHIN the current tenant.
// CRITICAL-3 + HIGH-4 FIX: Now runs inside WithTenantTx so RLS filters to company_id.
// Previously this returned MAX(aum_date) across ALL tenants — leaking metadata.
func (r *clientRepository) GetLastAUMDate(ctx context.Context) (time.Time, error) {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	var lastDate time.Time
	err := appdb.WithTenantTx(ctx, r.db, func(tx *gorm.DB) error {
		_, cbErr := r.cbWrap(func() (interface{}, error) {
			var result sql.NullTime
			err := tx.Model(&model.ClientAUMHistory{}).
				Select("MAX(aum_date)").
				Scan(&result).Error
			if err != nil {
				return nil, err
			}
			if !result.Valid {
				// Table is empty for this tenant → return now
				lastDate = time.Now().UTC()
			} else {
				lastDate = result.Time
			}
			return nil, nil
		})
		return cbErr
	})
	if err != nil {
		return time.Now().UTC(), err
	}
	return lastDate, nil
}

// FindAllResult is an internal struct used to pass both slice and count
// through the circuit breaker's single interface{} return value.
type FindAllResult struct {
	Clients []model.Client
	Count   int64
}
