-- SubMIT International shared multi-jurisdiction runtime foundation.
-- Apply with: psql "$DATABASE_URL" -f migrations/001_international_runtime_core.sql
CREATE TABLE IF NOT EXISTS companies (
  id UUID PRIMARY KEY,
  owner_user_id TEXT NOT NULL,
  name VARCHAR(200) NOT NULL,
  country_code CHAR(2) NOT NULL,
  registration_number VARCHAR(120),
  entity_type VARCHAR(120),
  tax_reference VARCHAR(120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT companies_country_code_format CHECK (country_code ~ '^[A-Z]{2}$')
);
CREATE INDEX IF NOT EXISTS companies_owner_idx ON companies(owner_user_id);
CREATE INDEX IF NOT EXISTS companies_country_idx ON companies(country_code);

CREATE TABLE IF NOT EXISTS compliance_obligations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  country_code CHAR(2) NOT NULL,
  module_key VARCHAR(80) NOT NULL,
  obligation_code VARCHAR(120) NOT NULL,
  title VARCHAR(240) NOT NULL,
  description TEXT,
  cadence VARCHAR(20) NOT NULL DEFAULT 'ad-hoc' CHECK (cadence IN ('daily','weekly','monthly','quarterly','annual','ad-hoc')),
  effective_from DATE,
  effective_to DATE,
  source_references JSONB NOT NULL DEFAULT '[]'::jsonb,
  verification_status VARCHAR(32) NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified','research','legally-reviewed','production-verified')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by_user_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(company_id, obligation_code, effective_from)
);
CREATE INDEX IF NOT EXISTS compliance_obligations_company_idx ON compliance_obligations(company_id,is_active);
CREATE INDEX IF NOT EXISTS compliance_obligations_jurisdiction_idx ON compliance_obligations(country_code,module_key);

CREATE TABLE IF NOT EXISTS compliance_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  obligation_id UUID REFERENCES compliance_obligations(id) ON DELETE SET NULL,
  title VARCHAR(240) NOT NULL,
  description TEXT,
  due_date DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','blocked','completed','waived')),
  priority VARCHAR(12) NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high','critical')),
  assigned_user_id TEXT,
  created_by_user_id TEXT,
  completed_at TIMESTAMPTZ,
  evidence JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS compliance_tasks_company_due_idx ON compliance_tasks(company_id,due_date,status);
CREATE INDEX IF NOT EXISTS compliance_tasks_obligation_idx ON compliance_tasks(obligation_id);

CREATE TABLE IF NOT EXISTS audit_events (
  id BIGSERIAL PRIMARY KEY,
  actor_user_id TEXT NOT NULL,
  action VARCHAR(120) NOT NULL,
  resource_type VARCHAR(80) NOT NULL,
  resource_id TEXT NOT NULL,
  jurisdiction_code CHAR(2),
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS audit_events_resource_idx ON audit_events(resource_type,resource_id,occurred_at DESC);
CREATE INDEX IF NOT EXISTS audit_events_actor_idx ON audit_events(actor_user_id,occurred_at DESC);
