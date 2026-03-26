BEGIN;

-- Restore GRANT before dropping tables (to avoid permission errors during teardown)
GRANT UPDATE, DELETE ON client_audit_logs  TO PUBLIC;
GRANT UPDATE, DELETE ON communication_logs TO PUBLIC;
GRANT UPDATE, DELETE ON auth_audit_logs    TO PUBLIC;

DROP TABLE IF EXISTS communication_logs;
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS portfolio_assets;
DROP TABLE IF EXISTS portfolios;

ALTER TABLE client_aum_histories  DROP COLUMN IF EXISTS company_id;
ALTER TABLE client_audit_logs     DROP COLUMN IF EXISTS company_id;

ALTER TABLE clients DROP COLUMN IF EXISTS investor_type;
ALTER TABLE clients DROP COLUMN IF EXISTS phone;
ALTER TABLE clients DROP COLUMN IF EXISTS email;
ALTER TABLE clients DROP COLUMN IF EXISTS id_card_number;
ALTER TABLE clients DROP COLUMN IF EXISTS address;
ALTER TABLE clients DROP COLUMN IF EXISTS nationality;
ALTER TABLE clients DROP COLUMN IF EXISTS kyc_verified;
ALTER TABLE clients DROP COLUMN IF EXISTS kyc_verified_at;

DROP TYPE IF EXISTS investor_type_enum;
DROP TYPE IF EXISTS task_status_enum;
DROP TYPE IF EXISTS priority_enum;
DROP TYPE IF EXISTS comm_channel_enum;

COMMIT;
