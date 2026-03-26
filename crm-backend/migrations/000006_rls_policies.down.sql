BEGIN;

-- Disable RLS on all tables
ALTER TABLE clients             DISABLE ROW LEVEL SECURITY;
ALTER TABLE users               DISABLE ROW LEVEL SECURITY;
ALTER TABLE portfolios          DISABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_assets    DISABLE ROW LEVEL SECURITY;
ALTER TABLE tasks               DISABLE ROW LEVEL SECURITY;
ALTER TABLE communication_logs  DISABLE ROW LEVEL SECURITY;
ALTER TABLE client_audit_logs   DISABLE ROW LEVEL SECURITY;
ALTER TABLE client_aum_histories DISABLE ROW LEVEL SECURITY;

-- Drop policies
DROP POLICY IF EXISTS tenant_isolation_clients         ON clients;
DROP POLICY IF EXISTS tenant_isolation_users           ON users;
DROP POLICY IF EXISTS tenant_isolation_portfolios      ON portfolios;
DROP POLICY IF EXISTS tenant_isolation_portfolio_assets ON portfolio_assets;
DROP POLICY IF EXISTS tenant_isolation_tasks           ON tasks;
DROP POLICY IF EXISTS tenant_isolation_comm_logs       ON communication_logs;
DROP POLICY IF EXISTS tenant_isolation_audit_logs      ON client_audit_logs;
DROP POLICY IF EXISTS tenant_isolation_aum_history     ON client_aum_histories;

DROP FUNCTION IF EXISTS current_company_id();

COMMIT;
