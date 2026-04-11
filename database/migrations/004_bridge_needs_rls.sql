-- RLS Policies for 003_bridge_needs_schema.sql

-- Public endpoints (Read-only for specific tables without PII)
CREATE POLICY "Public can view regions" ON regions FOR SELECT USING (true);
CREATE POLICY "Public can view verified public tasks" ON tasks FOR SELECT USING (visibility_flag = true);
CREATE POLICY "Public can view guild stats" ON guild_stats FOR SELECT USING (true);
CREATE POLICY "Public can view orgs" ON orgs FOR SELECT USING (true);
CREATE POLICY "Public can view public needs" ON needs FOR SELECT USING (true);

-- Users Table Policies
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (id = auth.uid());
CREATE POLICY "Admins can view all users" ON users FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ADMIN')
);

-- Region Metrics Snapshots (Strict PII isolation)
CREATE POLICY "NGOs can view own submitted metrics" ON region_metrics_snapshots FOR SELECT USING (
  submitter_org_id IN (SELECT org_id FROM users WHERE id = auth.uid())
);
CREATE POLICY "Gov Officers can view all metrics" ON region_metrics_snapshots FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'GOV_OFFICER')
);
CREATE POLICY "NGOs can insert metrics" ON region_metrics_snapshots FOR INSERT WITH CHECK (
  submitter_org_id IN (SELECT org_id FROM users WHERE id = auth.uid() AND role = 'NGO_COORD')
);
CREATE POLICY "Gov Officers can update metrics (approvals)" ON region_metrics_snapshots FOR UPDATE USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'GOV_OFFICER')
);

-- Needs
CREATE POLICY "NGOs and Gov can insert needs" ON needs FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('NGO_COORD', 'GOV_OFFICER'))
);
CREATE POLICY "NGOs and Gov can update needs" ON needs FOR UPDATE USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('NGO_COORD', 'GOV_OFFICER'))
);

-- Tasks (Creation & Updates)
CREATE POLICY "NGOs and Gov can insert tasks" ON tasks FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('NGO_COORD', 'GOV_OFFICER'))
);
CREATE POLICY "Task collaborators can update tasks" ON tasks FOR UPDATE USING (
  id IN (SELECT task_id FROM task_org_collaborators WHERE org_id IN (SELECT org_id FROM users WHERE id = auth.uid()))
  OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'GOV_OFFICER')
);

-- Task Collaborators
CREATE POLICY "Public can view collaborators" ON task_org_collaborators FOR SELECT USING (
  task_id IN (SELECT id FROM tasks WHERE visibility_flag = true)
);
CREATE POLICY "Orgs can join tasks (self-serve)" ON task_org_collaborators FOR INSERT WITH CHECK (
  org_id IN (SELECT org_id FROM users WHERE id = auth.uid() AND role IN ('NGO_COORD', 'GOV_OFFICER'))
);

-- Task Updates (Progress logs)
CREATE POLICY "Public can read task updates for public tasks" ON task_updates FOR SELECT USING (
  task_id IN (SELECT id FROM tasks WHERE visibility_flag = true)
);
CREATE POLICY "Collaborators can insert task updates" ON task_updates FOR INSERT WITH CHECK (
  task_id IN (SELECT task_id FROM task_org_collaborators WHERE org_id IN (SELECT org_id FROM users WHERE id = auth.uid()))
);

-- Proofs
CREATE POLICY "Collaborators can read/insert proofs" ON proofs FOR ALL USING (
  task_id IN (SELECT task_id FROM task_org_collaborators WHERE org_id IN (SELECT org_id FROM users WHERE id = auth.uid()))
);
CREATE POLICY "Auditors can read assigned proofs" ON proofs FOR SELECT USING (
  task_id IN (SELECT task_id FROM task_org_collaborators WHERE org_id IN (SELECT org_id FROM users WHERE id = auth.uid()) AND role = 'AUDITOR')
);
CREATE POLICY "Gov Officers can read proofs" ON proofs FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'GOV_OFFICER')
);

-- Verifications
CREATE POLICY "Public can read verifications for public tasks" ON verifications FOR SELECT USING (
  task_id IN (SELECT id FROM tasks WHERE visibility_flag = true)
);
CREATE POLICY "Auditors can insert verifications" ON verifications FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM task_org_collaborators WHERE task_id = verifications.task_id AND org_id IN (SELECT org_id FROM users WHERE id = auth.uid()) AND role = 'AUDITOR')
);

-- Audit Logs
CREATE POLICY "Gov and Admin can view all audit logs" ON audit_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('GOV_OFFICER', 'ADMIN'))
);
CREATE POLICY "NGOs can view audit logs involving their tasks" ON audit_logs FOR SELECT USING (
  (entity = 'tasks' AND entity_id IN (SELECT task_id FROM task_org_collaborators WHERE org_id IN (SELECT org_id FROM users WHERE id = auth.uid())))
);
