-- ============================================================
-- 000010: Idempotency Keys Table (FinTech Grade)
-- ============================================================
-- Migrating from table-specific idempotency constraints 
-- to a centralized, dedicated idempotency table.
-- This supports:
-- 1. True Stripe-like "Return 200 + Previous Response"
-- 2. Request payload hashing (detecting if same key = different payload)
-- 3. Time-window scoping (e.g., keys expire after 24h)
-- ============================================================
BEGIN;

CREATE TABLE IF NOT EXISTS idempotency_keys (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id       UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
    
    -- The key provided by the client
    idempotency_key  UUID NOT NULL,
    
    -- API Path or Action (e.g., 'POST /api/v1/tasks')
    action_path      VARCHAR(255) NOT NULL,
    
    -- Hash of the request body to detect payload mismatch
    request_hash     VARCHAR(255) NOT NULL,
    
    -- Cached response for safe replay (Option A duplicate handling)
    response_code    INTEGER,
    response_payload JSONB,
    
    -- Status of the operation
    status           VARCHAR(50) NOT NULL DEFAULT 'IN_PROGRESS', -- IN_PROGRESS, COMPLETED, FAILED
    
    -- Time window (Optional: clean up or reject after 24h)
    expires_at       TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crucial: Unique per tenant
CREATE UNIQUE INDEX idx_idempotency_company_key 
    ON idempotency_keys(company_id, idempotency_key);

-- Index for cleanup jobs (time-window scoping)
CREATE INDEX idx_idempotency_expires_at 
    ON idempotency_keys(expires_at);

-- RLS Enforcement
ALTER TABLE idempotency_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE idempotency_keys FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_idempotency ON idempotency_keys
    USING (company_id = current_setting('app.current_company', true)::uuid)
    WITH CHECK (company_id = current_setting('app.current_company', true)::uuid);

COMMIT;
