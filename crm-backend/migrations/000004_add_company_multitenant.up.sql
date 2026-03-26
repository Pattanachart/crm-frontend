-- ============================================================
-- 000004: Multi-Tenant Foundation — companies table + company_id
-- ============================================================
-- Strategy: Additive migration — ไม่กระทบ schema เดิม
-- ทุก table จะได้รับ company_id สำหรับ tenant isolation
-- ============================================================
BEGIN;

-- ────────────────────────────────────────────────────────────
-- 1. COMPANIES (Tenant Registry)
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS companies (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        TEXT NOT NULL,
    slug        TEXT UNIQUE NOT NULL,          -- URL-safe identifier (e.g. "wealth360")
    is_active   BOOLEAN NOT NULL DEFAULT true,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at  TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_companies_slug   ON companies(slug) WHERE deleted_at IS NULL;
CREATE INDEX idx_companies_active ON companies(id)   WHERE is_active = true AND deleted_at IS NULL;

-- auto-update trigger for companies
CREATE TRIGGER update_companies_updated_at
BEFORE UPDATE ON companies
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ────────────────────────────────────────────────────────────
-- 2. Seed Default Company (สำหรับ existing data ไม่ crash)
-- ────────────────────────────────────────────────────────────
INSERT INTO companies (id, name, slug)
VALUES ('00000000-0000-0000-0000-000000000001', 'Wealth360 (Default)', 'wealth360')
ON CONFLICT (slug) DO NOTHING;

-- ────────────────────────────────────────────────────────────
-- 3. Add company_id to existing tables (NULLABLE first → backfill → NOT NULL)
-- ────────────────────────────────────────────────────────────

-- 3a. users
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE RESTRICT;
UPDATE users SET company_id = '00000000-0000-0000-0000-000000000001' WHERE company_id IS NULL;
ALTER TABLE users ALTER COLUMN company_id SET NOT NULL;
-- Enforce unique email per tenant (not globally)
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE users ADD CONSTRAINT uq_users_company_email UNIQUE (company_id, email);
CREATE INDEX idx_users_company ON users(company_id) WHERE deleted_at IS NULL;

-- 3b. clients
ALTER TABLE clients ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE RESTRICT;
UPDATE clients SET company_id = '00000000-0000-0000-0000-000000000001' WHERE company_id IS NULL;
ALTER TABLE clients ALTER COLUMN company_id SET NOT NULL;
CREATE INDEX idx_clients_company ON clients(company_id) WHERE deleted_at IS NULL;

-- Composite FK guard: client MUST belong to same company as its advisor
-- (Enforced at app layer via RLS policy — composite FK not native in PG without trigger)

COMMIT;
