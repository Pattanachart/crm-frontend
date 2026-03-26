BEGIN;

DROP TRIGGER IF EXISTS trg_portfolio_same_tenant_client       ON portfolios;
DROP TRIGGER IF EXISTS trg_portfolio_assets_same_tenant_client ON portfolio_assets;
DROP TRIGGER IF EXISTS trg_tasks_same_tenant_client            ON tasks;
DROP TRIGGER IF EXISTS trg_comm_logs_same_tenant_client        ON communication_logs;
DROP TRIGGER IF EXISTS trg_aum_history_same_tenant_client      ON client_aum_histories;

DROP FUNCTION IF EXISTS enforce_same_tenant_client();
DROP FUNCTION IF EXISTS enforce_same_tenant_client_aum();

COMMIT;
