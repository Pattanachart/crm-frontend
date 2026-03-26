-- ============================================================
-- 000006: Row-Level Security (RLS) — Tenant Isolation
-- ============================================================
-- ⚠️  IMPORTANT: RLS policies use current_setting('app.current_company')
--     This MUST be set via set_config('app.current_company', ?, true) 
--     inside EVERY transaction at the application layer (db/rls.go).
-- ============================================================
BEGIN;

-- ────────────────────────────────────────────────────────────
-- Helper: get current tenant UUID — FAILS LOUDLY if not set.
-- ─────────────────────────────────────────────────────────────
-- CRITICAL-1 FIX: Do NOT silently return NULL.
-- Returning NULL would cause "NULL = NULL" in the USING clause
-- which evaluates to NULL (not TRUE), making all rows invisible.
-- For INSERTs without WITH CHECK, a NULL-returning function
-- would allow cross-tenant writes from a trusted DB role.
-- Solution: RAISE EXCEPTION so any unscoped DB access fails loudly.
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION current_company_id() RETURNS UUID AS $$
DECLARE
    val TEXT;
BEGIN
    val := current_setting('app.current_company', true); -- 'true' = no error if missing

    -- Fail loudly: never silently return NULL in a financial system
    IF val IS NULL OR val = '' THEN
        RAISE EXCEPTION 'RLS_VIOLATION: app.current_company not set in session context. '
            'Every tenant-scoped DB call must run inside db.WithTenantTx().';
    END IF;

    RETURN val::uuid;

EXCEPTION
    -- Catch invalid UUID format (e.g. someone sets a non-UUID string)
    WHEN invalid_text_representation THEN
        RAISE EXCEPTION 'RLS_VIOLATION: app.current_company is not a valid UUID: [%]', val;
    -- Re-raise our own exceptions (do NOT swallow them)
    WHEN SQLSTATE 'P0001' THEN
        RAISE;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ────────────────────────────────────────────────────────────
-- CRITICAL-1 FIX: All policies must have both:
--   USING      → filters rows on SELECT/UPDATE/DELETE
--   WITH CHECK → rejects INSERT/UPDATE that violates tenant scope
-- Without WITH CHECK, a trusted DB role could INSERT cross-tenant data.
-- ────────────────────────────────────────────────────────────

-- ── CLIENTS ─────────────────────────────────────────────────
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_clients ON clients;
CREATE POLICY tenant_isolation_clients ON clients
    USING     (company_id = current_company_id())
    WITH CHECK (company_id = current_company_id());

-- ── USERS ────────────────────────────────────────────────────
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE users FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_users ON users;
CREATE POLICY tenant_isolation_users ON users
    USING     (company_id = current_company_id())
    WITH CHECK (company_id = current_company_id());

-- ── PORTFOLIOS ───────────────────────────────────────────────
ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolios FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_portfolios ON portfolios;
CREATE POLICY tenant_isolation_portfolios ON portfolios
    USING     (company_id = current_company_id())
    WITH CHECK (company_id = current_company_id());

-- ── PORTFOLIO_ASSETS ─────────────────────────────────────────
ALTER TABLE portfolio_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_assets FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_portfolio_assets ON portfolio_assets;
CREATE POLICY tenant_isolation_portfolio_assets ON portfolio_assets
    USING     (company_id = current_company_id())
    WITH CHECK (company_id = current_company_id());

-- ── TASKS ─────────────────────────────────────────────────────
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_tasks ON tasks;
CREATE POLICY tenant_isolation_tasks ON tasks
    USING     (company_id = current_company_id())
    WITH CHECK (company_id = current_company_id());

-- ── COMMUNICATION_LOGS ───────────────────────────────────────
ALTER TABLE communication_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE communication_logs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_comm_logs ON communication_logs;
CREATE POLICY tenant_isolation_comm_logs ON communication_logs
    USING     (company_id = current_company_id())
    WITH CHECK (company_id = current_company_id());

-- ── CLIENT_AUDIT_LOGS ────────────────────────────────────────
ALTER TABLE client_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_audit_logs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_audit_logs ON client_audit_logs;
CREATE POLICY tenant_isolation_audit_logs ON client_audit_logs
    USING     (company_id = current_company_id())
    WITH CHECK (company_id = current_company_id());

-- ── AUM_HISTORY ──────────────────────────────────────────────
ALTER TABLE client_aum_histories ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_aum_histories FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_aum_history ON client_aum_histories;
CREATE POLICY tenant_isolation_aum_history ON client_aum_histories
    USING     (company_id = current_company_id())
    WITH CHECK (company_id = current_company_id());

-- ────────────────────────────────────────────────────────────
-- NOTE: companies, roles, permissions tables are NOT RLS-protected
-- here (they are "global" tables). Access is controlled at the
-- application layer. See HIGH-3 audit item for future hardening.
-- ────────────────────────────────────────────────────────────

COMMIT;
