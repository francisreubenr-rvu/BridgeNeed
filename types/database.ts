export type NGORole = 'ngo' | 'government' | 'auditor' | 'admin' | 'public';

export interface NGOOrganization {
  id: string;
  name: string;
  email: string;
  region: string;
  description: string;
  verification_status: 'pending' | 'verified' | 'rejected';
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  created_at: string;
  updated_at: string;
}

export interface SocioeconomicMetric {
  poverty_index: number; // 0-1
  literacy_rate: number; // 0-100
  health_access: number; // 0-100
  employment_rate: number; // 0-100
  housing_quality: number; // 0-100
  water_sanitation_access: number; // 0-100
  custom_fields?: Record<string, number | string>;
}

export interface DataSubmission {
  id: string;
  ngo_id: string;
  location: string;
  latitude?: number;
  longitude?: number;
  metrics: SocioeconomicMetric;
  submission_type: 'form' | 'csv' | 'api';
  status: 'pending_approval' | 'approved' | 'rejected';
  submitted_at: string;
  updated_at: string;
}

export interface SeverityScore {
  id: string;
  submission_id: string;
  ml_score: number; // 0-1
  ngo_override_score?: number;
  final_score: number;
  band: 'critical' | 'high' | 'medium' | 'low';
  reasoning: string;
  created_at: string;
}

export interface Task {
  id: string;
  severity_score_id: string;
  title: string;
  description: string;
  location: string;
  owner_ngo_id: string;
  status: 'posted' | 'in_progress' | 'completed' | 'verified' | 'closed';
  priority: 'critical' | 'high' | 'medium' | 'low';
  created_at: string;
  updated_at: string;
  completed_at?: string;
  verified_at?: string;
}

export interface TaskCollaborator {
  id: string;
  task_id: string;
  ngo_id: string;
  role: 'owner' | 'contributor';
  joined_at: string;
}

export interface TaskVerification {
  id: string;
  task_id: string;
  auditor_id: string;
  status: 'pending' | 'verified' | 'rejected';
  proof_urls: string[];
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  entity: string; // 'submission', 'task', 'user', etc.
  entity_id: string;
  action: string; // 'created', 'updated', 'deleted', 'approved', etc.
  user_id: string;
  changes: Record<string, unknown>;
  timestamp: string;
  ip_address?: string;
  user_agent?: string;
}

export interface ThirdPartyAuditor {
  id: string;
  name: string;
  email: string;
  region: string;
  verification_status: 'pending' | 'verified';
  created_at: string;
}
