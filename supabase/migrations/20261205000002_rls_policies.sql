-- ==============================================================================
-- TenaCycle — Row Level Security (RLS) & Private Storage Policies
-- ==============================================================================

-- Helper functions
CREATE OR REPLACE FUNCTION public.current_profile_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() AND is_active = true LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_role_name()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT r.name FROM public.profiles p
  JOIN public.roles r ON r.id = p.role_id
  WHERE p.auth_user_id = auth.uid() AND p.is_active = true LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_authorized_for_report(target_report_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.case_assignments ca
    JOIN public.organization_members om ON om.organization_id = ca.organization_id
    WHERE ca.report_id = target_report_id
      AND om.profile_id = public.current_profile_id()
      AND om.is_verified = true
      AND ca.assignment_status IN ('pending', 'accepted', 'referred')
  );
$$;

-- Enable RLS on all sensitive tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE menstrual_cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cycle_symptoms ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE safety_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE safety_checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE secure_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE donation_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users see only their own profile
CREATE POLICY profiles_self_select ON profiles
  FOR SELECT USING (auth_user_id = auth.uid());
CREATE POLICY profiles_self_update ON profiles
  FOR UPDATE USING (auth_user_id = auth.uid());

-- Menstrual cycles & symptoms: strictly owner-only
CREATE POLICY cycles_owner_all ON menstrual_cycles
  FOR ALL USING (profile_id = public.current_profile_id());
CREATE POLICY cycle_symptoms_owner_all ON cycle_symptoms
  FOR ALL USING (profile_id = public.current_profile_id());

-- Incident reports: survivor owns; authorized action taker can view assigned only.
-- NOTE: 'admin' role does NOT have blanket SELECT on incident_reports.
CREATE POLICY reports_survivor_all ON incident_reports
  FOR ALL USING (survivor_profile_id = public.current_profile_id());
CREATE POLICY reports_action_taker_select ON incident_reports
  FOR SELECT USING (
    public.current_role_name() = 'action_taker'
    AND public.is_authorized_for_report(id)
  );

-- Incident locations: survivor owns; authorized action taker can view assigned only
CREATE POLICY locations_survivor_all ON incident_locations
  FOR ALL USING (
    EXISTS (SELECT 1 FROM incident_reports ir WHERE ir.id = report_id AND ir.survivor_profile_id = public.current_profile_id())
  );
CREATE POLICY locations_action_taker_select ON incident_locations
  FOR SELECT USING (
    public.current_role_name() = 'action_taker'
    AND public.is_authorized_for_report(report_id)
  );

-- Report evidence: survivor owns; authorized action taker can view assigned only.
-- Administrators cannot retrieve protected evidence.
CREATE POLICY evidence_survivor_all ON report_evidence
  FOR ALL USING (uploader_profile_id = public.current_profile_id());
CREATE POLICY evidence_action_taker_select ON report_evidence
  FOR SELECT USING (
    public.current_role_name() = 'action_taker'
    AND public.is_authorized_for_report(report_id)
  );

-- Report consents: survivor owns
CREATE POLICY consents_survivor_all ON report_consents
  FOR ALL USING (profile_id = public.current_profile_id());

-- Case assignments & status history
CREATE POLICY assignments_action_taker_select ON case_assignments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM organization_members om
      WHERE om.organization_id = case_assignments.organization_id
        AND om.profile_id = public.current_profile_id()
        AND om.is_verified = true
    )
  );
CREATE POLICY status_history_survivor_select ON case_status_history
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM incident_reports ir WHERE ir.id = report_id AND ir.survivor_profile_id = public.current_profile_id())
  );
CREATE POLICY status_history_action_taker_all ON case_status_history
  FOR ALL USING (
    public.current_role_name() = 'action_taker'
    AND public.is_authorized_for_report(report_id)
  );

-- Safety plans & checklists: strictly owner-only
CREATE POLICY safety_plans_owner_all ON safety_plans
  FOR ALL USING (profile_id = public.current_profile_id());
CREATE POLICY safety_checklist_owner_all ON safety_checklist_items
  FOR ALL USING (profile_id = public.current_profile_id());

-- Secure messages: survivor or authorized action taker on that report
CREATE POLICY messages_participant_all ON secure_messages
  FOR ALL USING (
    EXISTS (SELECT 1 FROM incident_reports ir WHERE ir.id = report_id AND ir.survivor_profile_id = public.current_profile_id())
    OR (public.current_role_name() = 'action_taker' AND public.is_authorized_for_report(report_id))
  );

-- Notification preferences: owner-only
CREATE POLICY notif_prefs_owner_all ON notification_preferences
  FOR ALL USING (profile_id = public.current_profile_id());

-- Donations & verifications: admins can reconcile; public cannot list donor identities
CREATE POLICY donations_admin_select ON donations
  FOR SELECT USING (public.current_role_name() = 'admin');
CREATE POLICY donation_verifications_admin_all ON donation_verifications
  FOR ALL USING (public.current_role_name() = 'admin');

-- Audit logs: admins can read audit logs (no PII stored in audit_logs)
CREATE POLICY audit_logs_admin_select ON audit_logs
  FOR SELECT USING (public.current_role_name() = 'admin');

-- Private storage bucket for sensitive evidence
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'evidence-private',
  'evidence-private',
  false,
  52428800,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'audio/webm', 'audio/mpeg', 'video/mp4']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY evidence_bucket_owner_upload ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'evidence-private'
    AND auth.uid() IS NOT NULL
  );
