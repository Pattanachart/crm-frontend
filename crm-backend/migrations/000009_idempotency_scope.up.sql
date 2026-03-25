-- ============================================================
-- 000009: Idempotency Scoping + NOT NULL Enforcement
-- ============================================================
-- The idempotency_key on tasks and request_id on comm_logs were
-- originally defined as globally UNIQUE and NULLABLE.
--
-- Postgres multi-column UNIQUE logic: (company_id, NULL) is NOT
-- considered equal to another (company_id, NULL). Thus, if it's
-- nullable, uniqueness is completely bypassed when null.
--
-- Fixes:
-- 1. Backfill existing NULLs with random UUIDs safely
-- 2. ALTER to NOT NULL
-- 3. Replace global unique with composite UNIQUE(company_id, key)
-- ============================================================

-- Ensure uuid generation function is available natively
CREATE EXTENSION IF NOT EXISTS pgcrypto;

BEGIN;

-- ────────────────────────────────────────────────────────────
-- 1. TASKS: idempotency_key
-- ────────────────────────────────────────────────────────────

-- 1.1 Backfill any existing NULLs to ensure uniqueness before adding constraint
UPDATE tasks SET idempotency_key = gen_random_uuid() WHERE idempotency_key IS NULL;

-- 1.2 Enforce NOT NULL (so the composite unique constraint actually protects)
ALTER TABLE tasks ALTER COLUMN idempotency_key SET NOT NULL;

-- 1.3 Drop the old auto-generated global unique constraint
ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_idempotency_key_key;

-- 1.4 Add the tenant-scoped unique constraint
ALTER TABLE tasks ADD CONSTRAINT tasks_company_idempotency_key UNIQUE (company_id, idempotency_key);

-- ────────────────────────────────────────────────────────────
-- 2. COMMUNICATION_LOGS: request_id (idempotency token)
-- ────────────────────────────────────────────────────────────

-- 2.1 Backfill
UPDATE communication_logs SET request_id = gen_random_uuid() WHERE request_id IS NULL;

-- 2.2 Enforce NOT NULL
ALTER TABLE communication_logs ALTER COLUMN request_id SET NOT NULL;

-- 2.3 Drop old global unique constraint
ALTER TABLE communication_logs DROP CONSTRAINT IF EXISTS communication_logs_request_id_key;

-- 2.4 Add tenant-scoped unique constraint
ALTER TABLE communication_logs ADD CONSTRAINT comm_logs_company_request_id UNIQUE (company_id, request_id);

COMMIT;
