-- ============================================================
-- 000011: Fix Login Bypass & Auth Audit Logs
-- ============================================================
BEGIN;

-- 1. Add missing company_id to auth_audit_logs (was missing in previous migrations)
ALTER TABLE auth_audit_logs ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE RESTRICT;

-- Keep Nullable because Pre-Auth events (e.g. failed login, brute force)
-- might not resolve to a tenant if the email doesn't exist.

-- 2. Create Security Definer function to bypass RLS for Authentication
-- Since `users` table enforces RLS (and current_company_id() throws exception
-- if context is missing), we cannot look up a user by email during Login.
-- This function executes with the privileges of the function creator (DB Owner),
-- bypassing RLS solely for email lookup.
CREATE OR REPLACE FUNCTION auth_get_user_by_email(p_email TEXT)
RETURNS SETOF users
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY SELECT * FROM users WHERE email = p_email AND deleted_at IS NULL;
END;
$$ LANGUAGE plpgsql;

COMMIT;
