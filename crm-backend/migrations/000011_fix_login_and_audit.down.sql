BEGIN;

DROP FUNCTION IF EXISTS auth_get_user_by_email(TEXT);
ALTER TABLE auth_audit_logs DROP COLUMN IF EXISTS company_id;

COMMIT;
