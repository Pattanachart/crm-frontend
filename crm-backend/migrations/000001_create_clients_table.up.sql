BEGIN;

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    aum DECIMAL(20,4) NOT NULL DEFAULT 0,
    aum_tier TEXT NOT NULL,
    risk_profile TEXT NOT NULL,
    date_of_birth DATE,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Indexes
CREATE INDEX idx_clients_full_name ON clients(full_name);
CREATE INDEX idx_clients_aum_tier ON clients(aum_tier);
CREATE INDEX idx_clients_risk_profile ON clients(risk_profile);

-- Composite index (สำคัญ)
CREATE INDEX idx_clients_tier_risk ON clients(aum_tier, risk_profile);

-- Soft delete optimization
CREATE INDEX idx_clients_active ON clients(id) WHERE deleted_at IS NULL;

COMMIT;
