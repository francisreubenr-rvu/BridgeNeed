-- Complete drop & replacement of schema to match DPDP & civic tech requirements

-- Drop old tables if they exist
DROP TRIGGER IF EXISTS audit_tasks ON tasks;
DROP TRIGGER IF EXISTS audit_submissions ON data_submissions;
DROP FUNCTION IF EXISTS log_audit_changes();
DROP VIEW IF EXISTS public_tasks_view;

DROP TABLE IF EXISTS deletion_requests CASCADE;
DROP TABLE IF EXISTS data_consent_records CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS task_verifications CASCADE;
DROP TABLE IF EXISTS third_party_auditors CASCADE;
DROP TABLE IF EXISTS task_collaborators CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS severity_scores CASCADE;
DROP TABLE IF EXISTS data_submissions CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;
DROP TABLE IF EXISTS ngo_organizations CASCADE;

-- 1. Organizations
CREATE TABLE orgs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL, -- 'NGO', 'GOV', 'AUDITOR', 'PLATFORM'
  geo_scope VARCHAR(255),
  verified BOOLEAN DEFAULT false,
  tier VARCHAR(50) DEFAULT 'BRONZE', -- BRONZE, SILVER, GOLD, PLATINUM
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
CREATE INDEX idx_orgs_verified ON orgs(verified);

-- 2. Users (application layer over auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY, -- Will reference auth.users(id) via RLS / backend
  org_id UUID REFERENCES orgs(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL, -- 'NGO_COORD', 'GOV_OFFICER', 'AUDITOR', 'ADMIN', 'PUBLIC'
  email VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
CREATE INDEX idx_users_org ON users(org_id);

-- 3. Regions
CREATE TABLE regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(100) UNIQUE NOT NULL,
  geometry JSONB, -- GeoJSON representing bounding box or point
  current_band VARCHAR(50) DEFAULT 'NO_NEED', -- CRITICAL, HIGH, MEDIUM, LOW, NO_NEED
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 4. Region Metrics Snapshots (For ML scoring and human approvals)
CREATE TABLE region_metrics_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  region_id UUID NOT NULL REFERENCES regions(id),
  submitter_org_id UUID REFERENCES orgs(id),
  metrics JSONB NOT NULL,
  ml_score DECIMAL(5,2),
  ml_band VARCHAR(50),
  human_override_band VARCHAR(50),
  override_justification TEXT,
  final_band VARCHAR(50),
  status VARCHAR(50) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
  approved_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  approved_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_snapshot_region ON region_metrics_snapshots(region_id);

-- 5. Needs
CREATE TABLE needs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  region_id UUID NOT NULL REFERENCES regions(id),
  description TEXT NOT NULL,
  severity_band VARCHAR(50) NOT NULL,
  status VARCHAR(50) DEFAULT 'OPEN', -- OPEN, TASKED, RESOLVED, DROPPED
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
CREATE INDEX idx_needs_region_status ON needs(region_id, status);

-- 6. Tasks
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  need_id UUID REFERENCES needs(id),
  region_id UUID NOT NULL REFERENCES regions(id),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'POSTED', -- POSTED, IN_PROGRESS, COMPLETED, VERIFIED, DISPUTED, CLOSED
  visibility_flag BOOLEAN DEFAULT true, -- Public by default, toggled for sensitive
  expected_completion_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
CREATE INDEX idx_tasks_region ON tasks(region_id);
CREATE INDEX idx_tasks_status ON tasks(status);

-- 7. Task Collaborators
CREATE TABLE task_org_collaborators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL, -- LEAD, PARTNER, GOV_SPONSOR, AUDITOR
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(task_id, org_id)
);

-- 8. Task Updates
CREATE TABLE task_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES orgs(id),
  message TEXT NOT NULL,
  percent_complete INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
CREATE INDEX idx_task_updates_task ON task_updates(task_id);

-- 9. Proofs
CREATE TABLE proofs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  uploader_org_id UUID NOT NULL REFERENCES orgs(id),
  storage_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 10. Verifications
CREATE TABLE verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  auditor_org_id UUID NOT NULL REFERENCES orgs(id),
  verdict VARCHAR(50) NOT NULL, -- VERIFIED, REJECTED, PARTIAL
  score INTEGER, -- 0 to 100 optional score rating quality of work
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 11. Guild Stats
CREATE TABLE guild_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  month INTEGER NOT NULL,
  year INTEGER NOT NULL,
  tasks_started INTEGER DEFAULT 0,
  tasks_completed INTEGER DEFAULT 0,
  median_completion_days INTEGER,
  avg_auditor_score DECIMAL(5,2),
  tier VARCHAR(50) DEFAULT 'BRONZE',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(org_id, month, year)
);

-- 12. Audit Logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity VARCHAR(100) NOT NULL,
  entity_id UUID NOT NULL,
  actor_id UUID,
  action VARCHAR(100) NOT NULL,
  old_values JSONB,
  new_values JSONB,
  justification TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT now()
);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity, entity_id);

-- Enable RLS
ALTER TABLE orgs ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE region_metrics_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE needs ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_org_collaborators ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE guild_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to log changes
CREATE OR REPLACE FUNCTION log_audit_changes()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (entity, entity_id, actor_id, action, old_values, new_values, timestamp)
  VALUES (
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    NULL, -- Set in application layer via auth context if available, else NULL
    TG_OP,
    CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END,
    now()
  );
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Attach audit triggers
CREATE TRIGGER audit_tasks_trigger AFTER INSERT OR UPDATE OR DELETE ON tasks
FOR EACH ROW EXECUTE FUNCTION log_audit_changes();
CREATE TRIGGER audit_needs_trigger AFTER INSERT OR UPDATE OR DELETE ON needs
FOR EACH ROW EXECUTE FUNCTION log_audit_changes();
CREATE TRIGGER audit_snapshots_trigger AFTER INSERT OR UPDATE OR DELETE ON region_metrics_snapshots
FOR EACH ROW EXECUTE FUNCTION log_audit_changes();
CREATE TRIGGER audit_verifications_trigger AFTER INSERT OR UPDATE OR DELETE ON verifications
FOR EACH ROW EXECUTE FUNCTION log_audit_changes();

-- Add Constraints for Data Integrity
ALTER TABLE region_metrics_snapshots
ADD CONSTRAINT chk_band_valid CHECK (
  ml_band IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'NO_NEED')
);

ALTER TABLE region_metrics_snapshots
ADD CONSTRAINT chk_score_range CHECK (
  ml_score >= 0 AND ml_score <= 1
);
