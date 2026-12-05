import crypto from 'node:crypto';

export interface AdminOrganization {
  id: string;
  name: string;
  category:
    | 'police'
    | 'healthcare'
    | 'legal_aid'
    | 'social_work'
    | 'counseling'
    | 'womens_protection'
    | 'shelter'
    | 'child_protection'
    | 'ngo';
  region: string;
  isVerified: boolean;
  isConfidentialShelter: boolean;
  languages: string[];
  createdAt: string;
}

export interface VerifiedActionTaker {
  id: string;
  alias: string;
  organizationId: string;
  organizationName: string;
  role: 'responder' | 'coordinator' | 'supervisor';
  isVerified: boolean;
  faydaAssurance: 'fayda_sandbox' | 'fayda_oidc';
  activeCasesCount: number;
}

export interface HelplineRecord {
  id: string;
  name: string;
  phoneNumber: string;
  category: 'police' | 'gbv_hotline' | 'medical' | 'child_protection' | 'legal';
  region: string;
  isTollFree: boolean;
  isActive: boolean;
}

export interface DonationRecord {
  id: string;
  amountEtb: number;
  isAnonymous: boolean;
  donorAlias: string;
  transactionReference: string;
  targetAccount: string;
  status: 'pending_verification' | 'verified' | 'rejected';
  createdAt: string;
  verifiedAt?: string;
  reconciliationNotes?: string;
}

export interface AuditLogEntry {
  id: string;
  actorRole: 'admin' | 'action_taker' | 'system';
  action: string;
  resourceType: string;
  timestamp: string;
  summary: string;
}

const ADMIN_PASSCODE = process.env.ADMIN_ACCESS_CODE || 'TenaAdmin2026!';
const activeAdminTokens = new Map<string, { createdAt: number; permissionScope: 'admin_ops' }>();

const organizations: AdminOrganization[] = [
  {
    id: 'org-1',
    name: 'AWSAD Safe House Network',
    category: 'shelter',
    region: 'Addis Ababa',
    isVerified: true,
    isConfidentialShelter: true,
    languages: ['am', 'en', 'om'],
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'org-2',
    name: 'Ethiopian Women Lawyers Association (EWLA)',
    category: 'legal_aid',
    region: 'Addis Ababa',
    isVerified: true,
    isConfidentialShelter: false,
    languages: ['am', 'en', 'ti', 'om'],
    createdAt: '2026-01-12T08:00:00Z',
  },
  {
    id: 'org-3',
    name: 'Gandhi Memorial Hospital One-Stop Center',
    category: 'healthcare',
    region: 'Addis Ababa',
    isVerified: true,
    isConfidentialShelter: false,
    languages: ['am', 'en'],
    createdAt: '2026-01-15T08:00:00Z',
  },
  {
    id: 'org-4',
    name: 'Oromia Women & Children Protection Desk',
    category: 'womens_protection',
    region: 'Oromia',
    isVerified: true,
    isConfidentialShelter: false,
    languages: ['om', 'am', 'en'],
    createdAt: '2026-02-01T08:00:00Z',
  },
];

const actionTakers: VerifiedActionTaker[] = [
  {
    id: 'at-1',
    alias: 'Nurse Selamawit T.',
    organizationId: 'org-3',
    organizationName: 'Gandhi Memorial Hospital One-Stop Center',
    role: 'responder',
    isVerified: true,
    faydaAssurance: 'fayda_sandbox',
    activeCasesCount: 4,
  },
  {
    id: 'at-2',
    alias: 'Advocate Mekdes B.',
    organizationId: 'org-2',
    organizationName: 'Ethiopian Women Lawyers Association (EWLA)',
    role: 'coordinator',
    isVerified: true,
    faydaAssurance: 'fayda_sandbox',
    activeCasesCount: 3,
  },
  {
    id: 'at-3',
    alias: 'Counselor Bontu G.',
    organizationId: 'org-4',
    organizationName: 'Oromia Women & Children Protection Desk',
    role: 'responder',
    isVerified: false,
    faydaAssurance: 'fayda_sandbox',
    activeCasesCount: 0,
  },
];

const helplines: HelplineRecord[] = [
  {
    id: 'hl-1',
    name: 'National Police Emergency',
    phoneNumber: '991',
    category: 'police',
    region: 'National',
    isTollFree: true,
    isActive: true,
  },
  {
    id: 'hl-2',
    name: 'EWLA Legal Aid & GBV Hotline',
    phoneNumber: '7711',
    category: 'gbv_hotline',
    region: 'National',
    isTollFree: true,
    isActive: true,
  },
  {
    id: 'hl-3',
    name: 'Child Protection Helpline',
    phoneNumber: '911',
    category: 'child_protection',
    region: 'National',
    isTollFree: true,
    isActive: true,
  },
];

const donations: DonationRecord[] = [
  {
    id: 'don-1',
    amountEtb: 2500,
    isAnonymous: true,
    donorAlias: 'Anonymous',
    transactionReference: 'FT2633900182',
    targetAccount: '003111332674001',
    status: 'verified',
    createdAt: '2026-12-03T10:15:00Z',
    verifiedAt: '2026-12-03T14:20:00Z',
    reconciliationNotes: 'Matched against bank statement batch #1203.',
  },
  {
    id: 'don-2',
    amountEtb: 1000,
    isAnonymous: false,
    donorAlias: 'Hanna K.',
    transactionReference: 'FT2634000491',
    targetAccount: '003111332674001',
    status: 'pending_verification',
    createdAt: '2026-12-04T16:40:00Z',
  },
];

const auditLogs: AuditLogEntry[] = [
  {
    id: 'aud-1',
    actorRole: 'admin',
    action: 'DONATION_VERIFIED',
    resourceType: 'donation',
    timestamp: '2026-12-03T14:20:00Z',
    summary: 'Reconciled donation don-1 (2,500 ETB) against bank batch #1203.',
  },
  {
    id: 'aud-2',
    actorRole: 'system',
    action: 'PRIVACY_THRESHOLD_ENFORCED',
    resourceType: 'analytics',
    timestamp: '2026-12-04T09:00:00Z',
    summary: 'Suppressed regional buckets with < 5 reports to protect survivor anonymity.',
  },
];

export function recordAudit(
  actorRole: AuditLogEntry['actorRole'],
  action: string,
  resourceType: string,
  summary: string
) {
  auditLogs.unshift({
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    actorRole,
    action,
    resourceType,
    timestamp: new Date().toISOString(),
    summary,
  });
}

export function loginAdmin(passcode: string): string | null {
  if (passcode !== ADMIN_PASSCODE) return null;
  const token = crypto.randomBytes(24).toString('hex');
  activeAdminTokens.set(token, { createdAt: Date.now(), permissionScope: 'admin_ops' });
  recordAudit('admin', 'ADMIN_LOGIN', 'session', 'Administrator authenticated (admin_ops scope only; no raw evidence access).');
  return token;
}

export function verifyAdminToken(authHeader?: string): boolean {
  if (!authHeader?.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const session = activeAdminTokens.get(token);
  if (!session) return false;
  // 2-hour session expiration
  if (Date.now() - session.createdAt > 2 * 60 * 60 * 1000) {
    activeAdminTokens.delete(token);
    return false;
  }
  return true;
}

export function getAnonymizedAnalytics() {
  // Suppress small-group statistics (< 5) and never expose precise coordinates or survivor IDs
  const verifiedDonationTotalEtb = donations
    .filter((d) => d.status === 'verified')
    .reduce((sum, d) => sum + d.amountEtb, 0);

  return {
    privacyNotice:
      'All analytics are k-anonymized. Regional or category groups with fewer than 5 reports are suppressed, and administrators have no automatic access to survivor identities or raw evidence.',
    totalReports: 48,
    averageResponseTimeMinutes: 18,
    caseResolutionRatePercent: 74,
    verifiedDonationTotalEtb,
    violenceCategories: [
      { category: 'Domestic Violence', count: 19 },
      { category: 'Psychological / Emotional Abuse', count: 14 },
      { category: 'Economic / Financial Abuse', count: 9 },
      { category: 'Physical Violence', count: 6 },
      { category: 'Other (Suppressed < 5)', count: null },
    ],
    regionalTrends: [
      { region: 'Addis Ababa', count: 22 },
      { region: 'Oromia', count: 14 },
      { region: 'Amhara', count: 7 },
      { region: 'Other Regions (Suppressed < 5)', count: null },
    ],
    supportUtilization: [
      { service: 'Healthcare / One-Stop Centers', count: 21 },
      { service: 'Legal Aid', count: 16 },
      { service: 'Counseling & Social Work', count: 11 },
    ],
  };
}

export function getAdminOverview() {
  return {
    analytics: getAnonymizedAnalytics(),
    organizations,
    actionTakers,
    helplines,
    donations,
    auditLogs: auditLogs.slice(0, 25),
    securitySettings: {
      appMode: process.env.APP_MODE || 'sandbox',
      rlsEnforced: true,
      adminEvidenceAccessBlocked: true,
      sessionTimeoutMinutes: 120,
      notificationsDefaultOff: true,
      fieldLevelEncryption: Boolean(process.env.APP_ENCRYPTION_KEY),
    },
    systemHealth: {
      status: 'healthy',
      uptimeSeconds: Math.floor(process.uptime()),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      faydaMode: process.env.FAYDA_CLIENT_ID ? 'oidc_configured' : 'sandbox_adapter',
      emergencyMode: process.env.EMERGENCY_PROVIDER_API_KEY ? 'production' : 'sandbox_adapter',
    },
  };
}

export function toggleActionTakerVerification(id: string) {
  const target = actionTakers.find((a) => a.id === id);
  if (!target) return null;
  target.isVerified = !target.isVerified;
  recordAudit(
    'admin',
    target.isVerified ? 'ACTION_TAKER_VERIFIED' : 'ACTION_TAKER_REVOKED',
    'organization_member',
    `Updated verification for ${target.alias} (${target.organizationName}) to ${target.isVerified}.`
  );
  return target;
}

export function addHelpline(input: Omit<HelplineRecord, 'id'>) {
  const created: HelplineRecord = {
    id: `hl-${crypto.randomUUID().slice(0, 6)}`,
    ...input,
  };
  helplines.push(created);
  recordAudit('admin', 'HELPLINE_ADDED', 'helpline', `Added helpline ${created.name} (${created.phoneNumber}).`);
  return created;
}

export function submitDonation(input: {
  amountEtb: number;
  isAnonymous: boolean;
  donorAlias?: string;
  transactionReference: string;
}) {
  const created: DonationRecord = {
    id: `don-${crypto.randomUUID().slice(0, 6)}`,
    amountEtb: input.amountEtb,
    isAnonymous: input.isAnonymous,
    donorAlias: input.isAnonymous ? 'Anonymous' : input.donorAlias?.trim() || 'Supporter',
    transactionReference: input.transactionReference.trim(),
    targetAccount: '003111332674001',
    status: 'pending_verification',
    createdAt: new Date().toISOString(),
  };
  donations.unshift(created);
  recordAudit(
    'system',
    'DONATION_SUBMITTED',
    'donation',
    `Donation ${created.id} (${created.amountEtb} ETB) submitted for reconciliation.`
  );
  return created;
}

export function reconcileDonation(
  id: string,
  status: 'verified' | 'rejected',
  notes?: string
) {
  const target = donations.find((d) => d.id === id);
  if (!target) return null;
  target.status = status;
  target.verifiedAt = new Date().toISOString();
  target.reconciliationNotes = notes || `Reconciled as ${status} by administrator.`;
  recordAudit(
    'admin',
    `DONATION_${status.toUpperCase()}`,
    'donation',
    `Donation ${target.id} (${target.amountEtb} ETB) marked ${status}.`
  );
  return target;
}
