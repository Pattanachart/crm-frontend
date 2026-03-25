package db

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// setTenantLocal sets the PostgreSQL session-local variable for RLS using
// a parameterized set_config() call (no string interpolation — SQL-injection safe).
// set_config(key, value, is_local=true) is equivalent to SET LOCAL and is
// automatically reverted when the transaction ends.
func setTenantLocal(tx *gorm.DB, companyID uuid.UUID) error {
	return tx.Exec(
		"SELECT set_config('app.current_company', ?, true)",
		companyID.String(),
	).Error
}

// ─────────────────────────────────────────────────────────────
// RLS Context Key (type-safe, no string collision)
// ─────────────────────────────────────────────────────────────

type rlsKeyType struct{}

var rlsKey = rlsKeyType{}

// ErrMissingCompanyID is returned when a tenant-scoped DB call is made
// without a company_id in context. This is a programmer error.
var ErrMissingCompanyID = errors.New("RLS: company_id is required in context but was not set")

// WithCompanyID stores the company_id into a context for downstream RLS enforcement.
// Call this in your auth middleware after validating the JWT.
func WithCompanyID(ctx context.Context, companyID uuid.UUID) context.Context {
	return context.WithValue(ctx, rlsKey, companyID)
}

// GetCompanyID retrieves the company_id from context.
// Returns ErrMissingCompanyID if not present.
func GetCompanyID(ctx context.Context) (uuid.UUID, error) {
	v := ctx.Value(rlsKey)
	if v == nil {
		return uuid.Nil, ErrMissingCompanyID
	}
	id, ok := v.(uuid.UUID)
	if !ok || id == uuid.Nil {
		return uuid.Nil, ErrMissingCompanyID
	}
	return id, nil
}

// ─────────────────────────────────────────────────────────────
// TenantDB — GORM wrapper that enforces RLS on every transaction
// ─────────────────────────────────────────────────────────────

// WithTenantTx wraps a GORM transaction to enforce PostgreSQL RLS.
//
// Usage pattern (in repository layer):
//
//	err := db.WithTenantTx(ctx, gormDB, func(tx *gorm.DB) error {
//	    return tx.Create(&client).Error
//	})
//
// Guarantees:
//  1. Extracts company_id from ctx (fails fast if missing)
//  2. Begins a transaction
//  3. Executes SET LOCAL app.current_company = '<uuid>' within the transaction
//     (SET LOCAL is auto-reverted when the transaction ends — pool-safe!)
//  4. Runs your fn(tx) inside the scoped transaction
//  5. Commits or rolls back atomically
func WithTenantTx(ctx context.Context, db *gorm.DB, fn func(tx *gorm.DB) error) error {
	companyID, err := GetCompanyID(ctx)
	if err != nil {
		return err
	}

	return db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		// set_config(key, value, is_local=true) is pool-safe:
		// the setting is automatically cleared when the transaction ends.
		// Uses parameterized call — no string interpolation, no SQL injection risk.
		if err := setTenantLocal(tx, companyID); err != nil {
			return fmt.Errorf("RLS: failed to set company context: %w", err)
		}

		return fn(tx)
	})
}

// WithTenantQuery returns a *gorm.DB pre-scoped for the current tenant.
// Use this for READ operations where you need the tenant filter applied.
//
// ⚠️  IMPORTANT: This must be called inside an existing transaction where
//
//	SET LOCAL app.current_company has already been set.
//	For standalone reads, use WithTenantReadTx instead.
func WithTenantQuery(ctx context.Context, db *gorm.DB) (*gorm.DB, error) {
	companyID, err := GetCompanyID(ctx)
	if err != nil {
		return nil, err
	}
	// Belt-and-suspenders: also add WHERE clause for defense-in-depth
	// in case RLS is disabled or bypassed during testing
	return db.WithContext(ctx).Where("company_id = ?", companyID), nil
}

// WithTenantReadTx executes a read-only query in a tenant-scoped transaction.
// Simpler helper for handlers that only need SELECT.
func WithTenantReadTx(ctx context.Context, db *gorm.DB, fn func(tx *gorm.DB) error) error {
	return WithTenantTx(ctx, db, fn)
}

// MustGetCompanyID is a panic-safe variant used in contexts where a missing
// company_id is always a critical programming error (e.g. tests, seeders).
func MustGetCompanyID(ctx context.Context) uuid.UUID {
	id, err := GetCompanyID(ctx)
	if err != nil {
		panic("MustGetCompanyID: " + err.Error())
	}
	return id
}
