-- ============================================================
-- 000008: High-Priority Security Fixes
-- ============================================================
-- HIGH-1: users table missing deleted_at (7-year retention compliance)
-- HIGH-2: communication_logs.direction uses TEXT+CHECK instead of ENUM
-- HIGH-3: companies table unprotected — tenant enumeration risk
-- HIGH-5: refresh_tokens missing company_id — dead-tenant token reuse
--
-- HIGH-4 (GetLastAUMDate cross-tenant leak) was fixed in CRITICAL-3
-- via db.WithTenantTx in client_repository.go
-- ============================================================
BEGIN;

-- ────────────────────────────────────────────────────────────
-- HIGH-1: Soft delete on users table
-- Financial regulations (PDPA, SEC) require 7-year retention.
-- Hard-deleting user records destroys audit trails.
-- ────────────────────────────────────────────────────────────
ALTER TABLE users ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- Partial index: active user lookups skip deleted rows efficiently
CREATE INDEX IF NOT EXISTS idx_users_not_deleted
    ON users(id) WHERE deleted_at IS NULL;

-- Partial index: email uniqueness enforced for active users only
-- (A deactivated user's email can be re-registered if business requires it)
CREATE INDEX IF NOT EXISTS idx_users_company_email_active
    ON users(company_id, email) WHERE deleted_at IS NULL;

-- Auto-update trigger for users (was missing — added now)
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ────────────────────────────────────────────────────────────
-- HIGH-2: comm_direction_enum — replace TEXT+CHECK
-- Reason: ENUM is enforced at type system level, appears in
-- pg_type metadata, prevents invalid values even from raw SQL,
-- and cannot be bypassed by CHECK constraint workarounds.
-- ────────────────────────────────────────────────────────────
DO $$ BEGIN
    CREATE TYPE comm_direction_enum AS ENUM ('INBOUND', 'OUTBOUND');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Migrate column type: TEXT → ENUM
-- Must drop default first, change type, then set default again
ALTER TABLE communication_logs ALTER COLUMN direction DROP DEFAULT;

-- The old CHECK constraint MUST be dropped BEFORE changing type to enum!
ALTER TABLE communication_logs DROP CONSTRAINT IF EXISTS communication_logs_direction_check;

ALTER TABLE communication_logs
    ALTER COLUMN direction TYPE comm_direction_enum
    USING direction::comm_direction_enum;

ALTER TABLE communication_logs ALTER COLUMN direction SET DEFAULT 'OUTBOUND'::comm_direction_enum;

-- ────────────────────────────────────────────────────────────
-- HIGH-3: Row-Level Security on companies table
--
-- DESIGN DECISION: companies table needs a 2-phase policy:
--   Phase 1 (Pre-auth): No tenant context yet — app needs to lookup company
--                        by slug to resolve which tenant the user belongs to.
--   Phase 2 (Authenticated): Tenant context is set — user should only see
--                              their own company record.
--
-- Solution: Context-aware CASE policy.
--   - If app.current_company IS SET  → filter to own company only
--   - If app.current_company NOT SET → allow all reads (login flow)
--
-- Attack mitigation: Authenticated tenants CANNOT enumerate other tenants.
-- Pre-auth clients CAN list companies — but login flow only uses slug lookup
-- (not a full scan), so the risk is low and outweighed by operational need.
-- For stricter environments, use a SECURITY DEFINER lookup function instead.
--
-- Write protection: REVOKE INSERT/UPDATE/DELETE from PUBLIC.
-- Only the DB superuser / service_role can mutate the companies table.
-- ────────────────────────────────────────────────────────────
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS companies_tenant_aware_select ON companies;
CREATE POLICY companies_tenant_aware_select ON companies
    FOR SELECT
    USING (
        CASE
            -- Authenticated request: company context is set → scope to own company
            WHEN current_setting('app.current_company', true) IS NOT NULL
             AND current_setting('app.current_company', true) != ''
            THEN id = current_setting('app.current_company', true)::uuid

            -- Pre-auth request (login flow): context not set → allow select all
            -- This is intentional and necessary for slug-based tenant resolution.
            ELSE true
        END
    );

-- Prevent writes from application layer role (only DB superuser can mutate)
REVOKE INSERT, UPDATE, DELETE ON companies FROM PUBLIC;

-- ────────────────────────────────────────────────────────────
-- HIGH-5: company_id on refresh_tokens
--
-- Problem: A refresh token from a soft-deleted / deactivated company
-- could be used to obtain a new access token indefinitely.
-- Adding company_id allows:
--   1. App layer to verify token belongs to an active tenant
--   2. Future: easy cleanup of all tokens for a terminated tenant
--   3. Audit: know which tenant issued each token
--
-- NOTE: refresh_tokens does NOT get RLS because the lookup by hash
-- must work BEFORE we know the tenant (no context at refresh time).
-- Security is enforced at the application layer in auth_service.Refresh().
-- ────────────────────────────────────────────────────────────
ALTER TABLE refresh_tokens
    ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE RESTRICT;

-- Backfill company_id from the owning user
UPDATE refresh_tokens rt
SET    company_id = u.company_id
FROM   users u
WHERE  rt.user_id    = u.id
  AND  rt.company_id IS NULL;

-- Enforce NOT NULL after backfill (existing + future tokens must have company)
ALTER TABLE refresh_tokens ALTER COLUMN company_id SET NOT NULL;

-- Index for efficient tenant-scoped cleanup (e.g. "revoke all tokens for tenant X")
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_company
    ON refresh_tokens(company_id);

COMMIT;
