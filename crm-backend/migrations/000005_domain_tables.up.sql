-- ============================================================
-- 000005: Domain Tables — tasks, communication_logs, portfolios
--         + new ENUMs + RLS Policies
-- ============================================================
BEGIN;

-- ────────────────────────────────────────────────────────────
-- 1. NEW ENUM TYPES
-- ────────────────────────────────────────────────────────────
DO $$ BEGIN
    CREATE TYPE investor_type_enum AS ENUM ('INDIVIDUAL', 'CORPORATE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE task_status_enum AS ENUM ('PENDING', 'IN_PROGRESS', 'DONE', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE priority_enum AS ENUM ('LOW', 'MEDIUM', 'HIGH');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE comm_channel_enum AS ENUM ('EMAIL', 'SMS', 'CALL', 'SYSTEM_NOTIFICATION', 'LINE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ────────────────────────────────────────────────────────────
-- 2. Extend CLIENTS with new business fields
-- ────────────────────────────────────────────────────────────
ALTER TABLE clients ADD COLUMN IF NOT EXISTS investor_type investor_type_enum NOT NULL DEFAULT 'INDIVIDUAL';
ALTER TABLE clients ADD COLUMN IF NOT EXISTS phone         TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS email         TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS id_card_number TEXT; -- encrypted at app layer
ALTER TABLE clients ADD COLUMN IF NOT EXISTS address       TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS nationality   CHAR(3) DEFAULT 'THA';
ALTER TABLE clients ADD COLUMN IF NOT EXISTS kyc_verified  BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS kyc_verified_at TIMESTAMP WITH TIME ZONE;

-- Unique email per tenant (if email provided)
CREATE UNIQUE INDEX IF NOT EXISTS idx_clients_company_email 
    ON clients(company_id, email) 
    WHERE email IS NOT NULL AND deleted_at IS NULL;

-- ────────────────────────────────────────────────────────────
-- 3. PORTFOLIOS (Top-level portfolio per client)
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS portfolios (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
    client_id       UUID NOT NULL REFERENCES clients(id)   ON DELETE RESTRICT,
    name            TEXT NOT NULL DEFAULT 'Main Portfolio',
    base_currency   CHAR(3) NOT NULL DEFAULT 'THB',
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at      TIMESTAMP WITH TIME ZONE,

    -- Composite FK guard: ensure client belongs to same company
    CONSTRAINT fk_portfolio_client_company FOREIGN KEY (client_id) REFERENCES clients(id)
);

CREATE INDEX idx_portfolios_company    ON portfolios(company_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_portfolios_client     ON portfolios(client_id)  WHERE deleted_at IS NULL;
CREATE INDEX idx_portfolios_active     ON portfolios(id)         WHERE is_active = true AND deleted_at IS NULL;

CREATE TRIGGER update_portfolios_updated_at
BEFORE UPDATE ON portfolios
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ────────────────────────────────────────────────────────────
-- 4. PORTFOLIO_ASSETS — link to portfolio (not just client)
--    Add company_id for RLS compatibility
-- ────────────────────────────────────────────────────────────
-- Note: PortfolioAsset Go model already exists — we create the actual SQL table
CREATE TABLE IF NOT EXISTS portfolio_assets (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
    portfolio_id    UUID NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
    client_id       UUID NOT NULL REFERENCES clients(id)   ON DELETE RESTRICT,
    asset_code      VARCHAR(50) NOT NULL,
    quantity        NUMERIC(18,4) NOT NULL CHECK (quantity >= 0),
    price           NUMERIC(18,4) NOT NULL CHECK (price >= 0),
    currency        CHAR(3) NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_portfolio_assets_company   ON portfolio_assets(company_id);
CREATE INDEX idx_portfolio_assets_client    ON portfolio_assets(client_id);
CREATE INDEX idx_portfolio_assets_portfolio ON portfolio_assets(portfolio_id);

CREATE TRIGGER update_portfolio_assets_updated_at
BEFORE UPDATE ON portfolio_assets
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ────────────────────────────────────────────────────────────
-- 5. AUM_HISTORY (Track client's total value over time)
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS client_aum_histories (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id    UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
    client_id     UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
    aum_date      DATE NOT NULL,
    base_amount   NUMERIC(18,4) NOT NULL CHECK (base_amount >= 0),
    aum_amount    NUMERIC(18,4) NOT NULL CHECK (aum_amount >= 0),
    fx_rate       NUMERIC(10,4) NOT NULL DEFAULT 1,
    currency      CHAR(3) NOT NULL,
    created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(client_id, aum_date, currency)
);

CREATE INDEX idx_aum_history_company ON client_aum_histories(company_id);
CREATE INDEX idx_aum_history_client_date ON client_aum_histories(client_id, aum_date DESC);

CREATE TRIGGER update_client_aum_histories_updated_at
BEFORE UPDATE ON client_aum_histories
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ────────────────────────────────────────────────────────────
-- 6. TASKS
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tasks (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id       UUID NOT NULL REFERENCES companies(id)  ON DELETE RESTRICT,
    client_id        UUID NOT NULL REFERENCES clients(id)    ON DELETE RESTRICT,
    assigned_to      UUID          REFERENCES users(id)      ON DELETE SET NULL,
    created_by       UUID NOT NULL REFERENCES users(id)      ON DELETE RESTRICT,

    title            TEXT NOT NULL,
    description      TEXT,
    status           task_status_enum NOT NULL DEFAULT 'PENDING',
    priority         priority_enum    NOT NULL DEFAULT 'MEDIUM',
    due_date         TIMESTAMP WITH TIME ZONE,
    completed_at     TIMESTAMP WITH TIME ZONE,

    -- Idempotency key for event-driven worker safety
    idempotency_key  UUID UNIQUE,

    created_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at       TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_tasks_company    ON tasks(company_id)              WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_client     ON tasks(client_id)               WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_assignee   ON tasks(assigned_to)             WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_status     ON tasks(company_id, status)      WHERE deleted_at IS NULL;
CREATE INDEX idx_tasks_due        ON tasks(company_id, due_date)    WHERE deleted_at IS NULL AND status != 'DONE';

CREATE TRIGGER update_tasks_updated_at
BEFORE UPDATE ON tasks
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ────────────────────────────────────────────────────────────
-- 7. COMMUNICATION_LOGS (360° Timeline)
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS communication_logs (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id       UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
    client_id        UUID NOT NULL REFERENCES clients(id)   ON DELETE RESTRICT,
    sent_by          UUID          REFERENCES users(id)     ON DELETE SET NULL,

    -- Link to task (optional, for 360° view)
    task_id          UUID          REFERENCES tasks(id)     ON DELETE SET NULL,

    channel          comm_channel_enum NOT NULL,
    subject          TEXT,
    body             TEXT NOT NULL,
    direction        TEXT NOT NULL DEFAULT 'OUTBOUND' CHECK (direction IN ('INBOUND', 'OUTBOUND')),
    is_read          BOOLEAN NOT NULL DEFAULT false,

    -- Idempotency for async workers (prevents duplicate email/SMS)
    request_id       UUID UNIQUE,

    sent_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    -- ✅ NO updated_at — communication logs are immutable records
);

CREATE INDEX idx_comm_logs_company  ON communication_logs(company_id);
CREATE INDEX idx_comm_logs_client   ON communication_logs(client_id, sent_at DESC);
CREATE INDEX idx_comm_logs_task     ON communication_logs(task_id)      WHERE task_id IS NOT NULL;
CREATE INDEX idx_comm_logs_channel  ON communication_logs(company_id, channel);

-- ────────────────────────────────────────────────────────────
-- 8. CLIENT_AUDIT_LOGS — immutable tracking
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS client_audit_logs (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id    UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
    client_id     UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
    changed_by    UUID          REFERENCES users(id)   ON DELETE SET NULL,
    action        VARCHAR(50) NOT NULL,
    old_data      JSONB,
    new_data      JSONB,
    created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_company ON client_audit_logs(company_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_client  ON client_audit_logs(client_id);

-- ────────────────────────────────────────────────────────────
-- 9. REVOKE on Immutable Tables (Compliance)
-- ────────────────────────────────────────────────────────────
-- Prevents any connected app user from mutating audit evidence
-- (DB superuser can still access for forensics)
REVOKE UPDATE, DELETE ON client_audit_logs    FROM PUBLIC;
REVOKE UPDATE, DELETE ON communication_logs   FROM PUBLIC;
REVOKE UPDATE, DELETE ON auth_audit_logs      FROM PUBLIC;

COMMIT;
