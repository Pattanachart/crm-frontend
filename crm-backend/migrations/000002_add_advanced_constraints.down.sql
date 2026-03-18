BEGIN;

-- 1. Drop Trigger and Function
DROP TRIGGER IF EXISTS update_clients_updated_at ON clients;
DROP FUNCTION IF EXISTS update_updated_at_column();

-- 2. Drop CHECK Constraint for AUM
ALTER TABLE clients
  DROP CONSTRAINT IF EXISTS check_aum_positive;

-- 3. Revert ENUMs back to TEXT
ALTER TABLE clients
  ALTER COLUMN aum_tier TYPE TEXT USING aum_tier::TEXT;
DROP TYPE IF EXISTS client_tier;

ALTER TABLE clients
  ALTER COLUMN risk_profile TYPE TEXT USING risk_profile::TEXT;
DROP TYPE IF EXISTS risk_level;

COMMIT;
