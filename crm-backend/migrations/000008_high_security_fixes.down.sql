BEGIN;

-- Restore PUBLIC write access to companies
GRANT INSERT, UPDATE, DELETE ON companies TO PUBLIC;

-- Disable company RLS
DROP POLICY IF EXISTS companies_tenant_aware_select ON companies;
ALTER TABLE companies DISABLE ROW LEVEL SECURITY;

-- Revert refresh_tokens
ALTER TABLE refresh_tokens DROP COLUMN IF EXISTS company_id;

-- Revert direction column back to TEXT
ALTER TABLE communication_logs
    ALTER COLUMN direction TYPE TEXT USING direction::TEXT;
ALTER TABLE communication_logs
    ADD CONSTRAINT communication_logs_direction_check
    CHECK (direction IN ('INBOUND', 'OUTBOUND'));
DROP TYPE IF EXISTS comm_direction_enum;

-- Revert users soft delete
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
DROP INDEX IF EXISTS idx_users_company_email_active;
DROP INDEX IF EXISTS idx_users_not_deleted;
ALTER TABLE users DROP COLUMN IF EXISTS deleted_at;

COMMIT;
