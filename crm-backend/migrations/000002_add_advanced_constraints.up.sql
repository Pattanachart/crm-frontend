BEGIN;

-- 1. Create ENUM for risk_profile and aum_tier
CREATE TYPE risk_level AS ENUM ('Conservative', 'Moderate', 'Aggressive');
ALTER TABLE clients
  ALTER COLUMN risk_profile TYPE risk_level USING risk_profile::risk_level;

CREATE TYPE client_tier AS ENUM ('Retail', 'HNW', 'UHNWI');
ALTER TABLE clients
  ALTER COLUMN aum_tier TYPE client_tier USING aum_tier::client_tier;

-- 2. CHECK Constraint for AUM (Financial Safety)
ALTER TABLE clients
  ADD CONSTRAINT check_aum_positive CHECK (aum >= 0);

-- 3. Auto-update updated_at (Audit Trail sync)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_clients_updated_at
BEFORE UPDATE ON clients
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

COMMIT;
