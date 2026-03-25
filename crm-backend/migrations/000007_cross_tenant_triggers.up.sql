-- ============================================================
-- 000007: Cross-Tenant Composite FK Enforcement (Triggers)
-- ============================================================
-- CRITICAL-2 FIX: PostgreSQL does NOT support composite FK in the
-- form "FK (client_id, company_id) REFERENCES clients(id, company_id)"
-- when the child has a SEPARATE FK to companies and clients.
--
-- Solution: BEFORE INSERT/UPDATE trigger that validates the client
-- referenced belongs to the SAME tenant as the record being written.
--
-- This closes the attack path where Tenant B can INSERT a record
-- pointing to Tenant A's client_id (bypassing RLS on the target).
-- ============================================================
BEGIN;

-- ────────────────────────────────────────────────────────────
-- Shared trigger function (reused by all domain tables)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION enforce_same_tenant_client()
RETURNS TRIGGER AS $$
BEGIN
    -- Validate that the referenced client belongs to the same company
    -- as the row being inserted/updated.
    IF NOT EXISTS (
        SELECT 1
        FROM clients
        WHERE id         = NEW.client_id
          AND company_id = NEW.company_id
          AND deleted_at IS NULL
    ) THEN
        RAISE EXCEPTION
            'TENANT_VIOLATION: client_id [%] does not belong to company_id [%]. '
            'Cross-tenant data association is forbidden.',
            NEW.client_id, NEW.company_id
        USING ERRCODE = 'P0001';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ────────────────────────────────────────────────────────────
-- Apply to PORTFOLIOS
-- ────────────────────────────────────────────────────────────
DROP TRIGGER IF EXISTS trg_portfolio_same_tenant_client ON portfolios;
CREATE TRIGGER trg_portfolio_same_tenant_client
    BEFORE INSERT OR UPDATE OF client_id, company_id ON portfolios
    FOR EACH ROW
    EXECUTE FUNCTION enforce_same_tenant_client();

-- ────────────────────────────────────────────────────────────
-- Apply to PORTFOLIO_ASSETS
-- ────────────────────────────────────────────────────────────
DROP TRIGGER IF EXISTS trg_portfolio_assets_same_tenant_client ON portfolio_assets;
CREATE TRIGGER trg_portfolio_assets_same_tenant_client
    BEFORE INSERT OR UPDATE OF client_id, company_id ON portfolio_assets
    FOR EACH ROW
    EXECUTE FUNCTION enforce_same_tenant_client();

-- ────────────────────────────────────────────────────────────
-- Apply to TASKS
-- ────────────────────────────────────────────────────────────
DROP TRIGGER IF EXISTS trg_tasks_same_tenant_client ON tasks;
CREATE TRIGGER trg_tasks_same_tenant_client
    BEFORE INSERT OR UPDATE OF client_id, company_id ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION enforce_same_tenant_client();

-- ────────────────────────────────────────────────────────────
-- Apply to COMMUNICATION_LOGS
-- ────────────────────────────────────────────────────────────
DROP TRIGGER IF EXISTS trg_comm_logs_same_tenant_client ON communication_logs;
CREATE TRIGGER trg_comm_logs_same_tenant_client
    BEFORE INSERT OR UPDATE OF client_id, company_id ON communication_logs
    FOR EACH ROW
    EXECUTE FUNCTION enforce_same_tenant_client();

-- ────────────────────────────────────────────────────────────
-- Apply to CLIENT_AUM_HISTORIES
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION enforce_same_tenant_client_aum()
RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM clients
        WHERE id         = NEW.client_id
          AND company_id = NEW.company_id
          AND deleted_at IS NULL
    ) THEN
        RAISE EXCEPTION
            'TENANT_VIOLATION: aum_history client_id [%] does not belong to company_id [%].',
            NEW.client_id, NEW.company_id
        USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_aum_history_same_tenant_client ON client_aum_histories;
CREATE TRIGGER trg_aum_history_same_tenant_client
    BEFORE INSERT OR UPDATE OF client_id, company_id ON client_aum_histories
    FOR EACH ROW
    EXECUTE FUNCTION enforce_same_tenant_client_aum();

COMMIT;
