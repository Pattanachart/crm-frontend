BEGIN;

-- Reverse company_id additions
ALTER TABLE clients DROP COLUMN IF EXISTS company_id;
ALTER TABLE users   DROP CONSTRAINT IF EXISTS uq_users_company_email;
ALTER TABLE users   ADD CONSTRAINT users_email_key UNIQUE (email);
ALTER TABLE users   DROP COLUMN IF EXISTS company_id;

-- Drop companies table
DROP TABLE IF EXISTS companies;

COMMIT;
