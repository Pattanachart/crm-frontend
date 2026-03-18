BEGIN;

DROP INDEX IF EXISTS idx_clients_active;
DROP INDEX IF EXISTS idx_clients_tier_risk;
DROP INDEX IF EXISTS idx_clients_risk_profile;
DROP INDEX IF EXISTS idx_clients_aum_tier;
DROP INDEX IF EXISTS idx_clients_full_name;
DROP TABLE IF EXISTS clients;

COMMIT;
