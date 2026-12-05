-- ==============================================================================
-- TenaCycle — Ethiopian GBV Protection & Women Empowerment Platform
-- Migration 001: Core Database Schema (28 Tables)
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. roles
CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE CHECK (name IN ('survivor', 'action_taker', 'admin', 'case_supervisor')),
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. profiles
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE,
  role_id UUID NOT NULL REFERENCES roles(id),
  fayda_sub_hash TEXT UNIQUE,
  display_alias TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'am', 'ti', 'om', 'aa', 'so')),
  passcode_hash TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_profiles_role_id ON profiles(role_id);
CREATE INDEX idx_profiles_auth_user_id ON profiles(auth_user_id);

-- 3. organizations
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('police', 'healthcare', 'legal_aid', 'social_work', 'counseling', 'womens_protection', 'shelter', 'child_protection', 'ngo')),
  region TEXT NOT NULL,
  zone TEXT,
  woreda TEXT,
  city TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_confidential_shelter BOOLEAN NOT NULL DEFAULT false,
  public_phone TEXT,
  operating_hours TEXT,
  languages TEXT[] NOT NULL DEFAULT ARRAY['en', 'am'],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_organizations_category_region ON organizations(category, region);

-- 4. organization_members
CREATE TABLE IF NOT EXISTS organization_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  member_role TEXT NOT NULL CHECK (member_role IN ('responder', 'coordinator', 'supervisor')),
  is_verified BOOLEAN NOT NULL DEFAULT false,
  verified_by UUID REFERENCES profiles(id),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (organization_id, profile_id)
);
CREATE INDEX idx_org_members_profile ON organization_members(profile_id);

-- 5. identity_verifications
CREATE TABLE IF NOT EXISTS identity_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('fayda_oidc', 'fayda_sandbox')),
  verification_status TEXT NOT NULL CHECK (verification_status IN ('pending', 'verified', 'failed', 'revoked')),
  assurance_level TEXT NOT NULL DEFAULT 'standard',
  verified_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_identity_verifications_profile ON identity_verifications(profile_id);

-- 6. menstrual_cycles (opt-in sync only)
CREATE TABLE IF NOT EXISTS menstrual_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE,
  cycle_length_days INTEGER CHECK (cycle_length_days BETWEEN 15 AND 60),
  notes_encrypted TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_menstrual_cycles_profile ON menstrual_cycles(profile_id, start_date DESC);

-- 7. cycle_symptoms
CREATE TABLE IF NOT EXISTS cycle_symptoms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES menstrual_cycles(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  symptom_type TEXT NOT NULL,
  mood TEXT,
  intensity INTEGER CHECK (intensity BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_cycle_symptoms_profile ON cycle_symptoms(profile_id, log_date DESC);

-- 8. incident_categories
CREATE TABLE IF NOT EXISTS incident_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  label_key TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. incident_reports
CREATE TABLE IF NOT EXISTS incident_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_reference TEXT NOT NULL UNIQUE,
  survivor_profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'received', 'under_review', 'assigned', 'assistance_in_progress', 'resolved', 'closed')),
  urgency TEXT NOT NULL DEFAULT 'medium' CHECK (urgency IN ('critical', 'high', 'medium', 'routine')),
  categories TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  incident_date DATE,
  incident_time_approx TEXT,
  description_encrypted TEXT,
  frequency TEXT,
  current_safety_situation TEXT,
  perpetrator_relationship TEXT,
  children_affected BOOLEAN DEFAULT false,
  preferred_support_type TEXT,
  safe_contact_method TEXT,
  safe_contact_time TEXT,
  is_sandbox_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_incident_reports_survivor ON incident_reports(survivor_profile_id);
CREATE INDEX idx_incident_reports_status ON incident_reports(status, urgency);

-- 10. incident_locations
CREATE TABLE IF NOT EXISTS incident_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL UNIQUE REFERENCES incident_reports(id) ON DELETE CASCADE,
  region TEXT,
  zone TEXT,
  woreda TEXT,
  city TEXT,
  precision_level TEXT NOT NULL DEFAULT 'approximate' CHECK (precision_level IN ('approximate', 'exact_consented')),
  latitude_encrypted TEXT,
  longitude_encrypted TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_incident_locations_region ON incident_locations(region);

-- 11. report_evidence
CREATE TABLE IF NOT EXISTS report_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES incident_reports(id) ON DELETE CASCADE,
  uploader_profile_id UUID NOT NULL REFERENCES profiles(id),
  storage_bucket TEXT NOT NULL DEFAULT 'evidence-private',
  storage_path TEXT NOT NULL,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'pdf', 'document', 'audio', 'video')),
  file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 52428800),
  sha256_hash TEXT NOT NULL,
  metadata_stripped BOOLEAN NOT NULL DEFAULT true,
  retain_original_for_legal BOOLEAN NOT NULL DEFAULT false,
  scan_status TEXT NOT NULL DEFAULT 'pending' CHECK (scan_status IN ('pending', 'clean', 'quarantined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_report_evidence_report ON report_evidence(report_id);

-- 12. report_consents
CREATE TABLE IF NOT EXISTS report_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES incident_reports(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id),
  consent_type TEXT NOT NULL CHECK (consent_type IN ('ai_redacted_assist', 'exact_location_share', 'organization_share', 'audio_transcription')),
  granted BOOLEAN NOT NULL,
  scope_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ
);
CREATE INDEX idx_report_consents_report ON report_consents(report_id);

-- 13. case_assignments
CREATE TABLE IF NOT EXISTS case_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES incident_reports(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id),
  assigned_member_id UUID REFERENCES organization_members(id),
  assigned_by UUID REFERENCES profiles(id),
  assignment_status TEXT NOT NULL DEFAULT 'pending' CHECK (assignment_status IN ('pending', 'accepted', 'declined', 'referred', 'closed')),
  notes_encrypted TEXT,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_case_assignments_org ON case_assignments(organization_id, assignment_status);
CREATE INDEX idx_case_assignments_report ON case_assignments(report_id);

-- 14. case_status_history
CREATE TABLE IF NOT EXISTS case_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES incident_reports(id) ON DELETE CASCADE,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  changed_by UUID REFERENCES profiles(id),
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_case_status_history_report ON case_status_history(report_id, created_at DESC);

-- 15. emergency_requests
CREATE TABLE IF NOT EXISTS emergency_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id),
  mode TEXT NOT NULL DEFAULT 'sandbox' CHECK (mode IN ('sandbox', 'production')),
  dispatch_status TEXT NOT NULL DEFAULT 'submitted' CHECK (dispatch_status IN ('submitted', 'delivered', 'acknowledged', 'failed')),
  location_shared BOOLEAN NOT NULL DEFAULT false,
  approximate_region TEXT,
  provider_reference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 16. support_providers
CREATE TABLE IF NOT EXISTS support_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  region TEXT NOT NULL,
  address_public TEXT,
  phone TEXT NOT NULL,
  languages TEXT[] NOT NULL DEFAULT ARRAY['en', 'am'],
  operating_hours TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  hide_exact_address BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_support_providers_category ON support_providers(category, region);

-- 17. helplines
CREATE TABLE IF NOT EXISTS helplines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('police', 'gbv_hotline', 'medical', 'child_protection', 'legal')),
  region TEXT NOT NULL DEFAULT 'National',
  languages TEXT[] NOT NULL DEFAULT ARRAY['am', 'en'],
  is_toll_free BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 18. safety_plans
CREATE TABLE IF NOT EXISTS safety_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  trusted_contacts_encrypted TEXT,
  safe_locations_encrypted TEXT,
  transportation_plan_encrypted TEXT,
  children_plan_encrypted TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 19. safety_checklist_items
CREATE TABLE IF NOT EXISTS safety_checklist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  safety_plan_id UUID NOT NULL REFERENCES safety_plans(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_safety_checklist_plan ON safety_checklist_items(safety_plan_id);

-- 20. secure_messages
CREATE TABLE IF NOT EXISTS secure_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES incident_reports(id) ON DELETE CASCADE,
  sender_profile_id UUID NOT NULL REFERENCES profiles(id),
  body_encrypted TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_secure_messages_report ON secure_messages(report_id, created_at ASC);

-- 21. educational_resources
CREATE TABLE IF NOT EXISTS educational_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('prevention', 'before_violence', 'during_emergency', 'after_violence', 'child_protection', 'menstrual_health')),
  language TEXT NOT NULL DEFAULT 'en',
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT true,
  last_reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 22. legal_resources
CREATE TABLE IF NOT EXISTS legal_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_code TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  source_reference TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  last_reviewed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 23. bank_resources
CREATE TABLE IF NOT EXISTS bank_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_name TEXT NOT NULL DEFAULT 'Enat Bank',
  product_type TEXT NOT NULL CHECK (product_type IN ('savings', 'loan', 'business_financing', 'literacy', 'branch')),
  title TEXT NOT NULL,
  details TEXT NOT NULL,
  eligibility TEXT,
  official_url TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 24. donations
CREATE TABLE IF NOT EXISTS donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  amount_etb NUMERIC(12, 2) NOT NULL CHECK (amount_etb > 0),
  is_anonymous BOOLEAN NOT NULL DEFAULT true,
  donor_alias TEXT,
  transaction_reference TEXT,
  receipt_storage_path TEXT,
  target_account TEXT NOT NULL DEFAULT '003111332674001',
  status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_verification', 'verified', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_donations_status ON donations(status);

-- 25. donation_verifications
CREATE TABLE IF NOT EXISTS donation_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id UUID NOT NULL REFERENCES donations(id) ON DELETE CASCADE,
  verified_by UUID NOT NULL REFERENCES profiles(id),
  verification_status TEXT NOT NULL CHECK (verification_status IN ('verified', 'rejected')),
  reconciliation_notes TEXT,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 26. notification_preferences
CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  email_enabled BOOLEAN NOT NULL DEFAULT false,
  sms_enabled BOOLEAN NOT NULL DEFAULT false,
  push_enabled BOOLEAN NOT NULL DEFAULT false,
  discreet_cycle_reminder BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 27. audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_profile_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- 28. translations
CREATE TABLE IF NOT EXISTS translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  translation_key TEXT NOT NULL,
  language TEXT NOT NULL CHECK (language IN ('en', 'am', 'ti', 'om', 'aa', 'so')),
  value TEXT NOT NULL,
  native_reviewed BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (translation_key, language)
);
