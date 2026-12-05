CREATE TABLE IF NOT EXISTS jurisdiction_compliance_profiles (
  country_code CHAR(2) PRIMARY KEY CHECK (country_code ~ '^[A-Z]{2}$'),
  batch_id VARCHAR(16) NOT NULL,
  research_as_of DATE,
  coverage_status VARCHAR(80) NOT NULL,
  source_hash CHAR(64) NOT NULL CHECK (source_hash ~ '^[a-f0-9]{64}$'),
  profile JSONB NOT NULL CHECK (jsonb_typeof(profile) = 'object'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS jurisdiction_profiles_status_idx
  ON jurisdiction_compliance_profiles(coverage_status);
CREATE INDEX IF NOT EXISTS jurisdiction_profiles_profile_idx
  ON jurisdiction_compliance_profiles USING GIN (profile jsonb_path_ops);

CREATE TABLE IF NOT EXISTS jurisdiction_compliance_profile_versions (
  country_code CHAR(2) NOT NULL CHECK (country_code ~ '^[A-Z]{2}$'),
  batch_id VARCHAR(16) NOT NULL,
  research_as_of DATE,
  coverage_status VARCHAR(80) NOT NULL,
  source_hash CHAR(64) NOT NULL CHECK (source_hash ~ '^[a-f0-9]{64}$'),
  profile JSONB NOT NULL CHECK (jsonb_typeof(profile) = 'object'),
  imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (country_code, source_hash)
);

CREATE INDEX IF NOT EXISTS jurisdiction_profile_versions_country_idx
  ON jurisdiction_compliance_profile_versions(country_code, imported_at DESC);
