BEGIN;

ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_company_idempotency_key;
ALTER TABLE tasks ADD CONSTRAINT tasks_idempotency_key_key UNIQUE (idempotency_key);

COMMIT;
