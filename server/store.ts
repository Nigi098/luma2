import crypto from 'node:crypto';
import type {
  CaseRecord,
  CaseStatus,
  PublicCaseView,
  ResponderCaseView,
  SectorRole,
} from './types.ts';

const casesMap = new Map<string, CaseRecord>();

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

interface ResponderCredentialHash {
  hash: string;
  salt: string;
}

let claimedResponderCredential: ResponderCredentialHash | null = null;

function hashSecret(secret: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function verifySecret(secret: string, storedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(secret, salt, 64);
  const expected = Buffer.from(storedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function generateCaseCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = (len: number) => {
    let out = '';
    const bytes = crypto.randomBytes(len);
    for (let i = 0; i < len; i++) {
      out += chars[bytes[i] % chars.length];
    }
    return out;
  };
  return `ETH-${part(4)}-${part(4)}`;
}

export function generatePin(): string {
  const num = crypto.randomInt(100000, 999999);
  return String(num);
}

export function createCaseRecord(
  partial: Omit<
    CaseRecord,
    'caseCode' | 'pinHash' | 'pinSalt' | 'createdAt' | 'updatedAt'
  >
): { record: CaseRecord; plainPin: string } {
  let caseCode = generateCaseCode();
  while (casesMap.has(caseCode)) {
    caseCode = generateCaseCode();
  }
  const plainPin = generatePin();
  const { hash, salt } = hashSecret(plainPin);
  const now = new Date().toISOString();

  const record: CaseRecord = {
    ...partial,
    caseCode,
    pinHash: hash,
    pinSalt: salt,
    createdAt: now,
    updatedAt: now,
  };

  casesMap.set(caseCode, record);
  return { record, plainPin };
}

export function lookupCaseByCodeAndPin(
  caseCode: string,
  pin: string
): CaseRecord | null {
  const normalizedCode = caseCode.trim().toUpperCase();
  const normalizedPin = pin.trim();
  const record = casesMap.get(normalizedCode);
  if (!record) return null;
  if (!verifySecret(normalizedPin, record.pinHash, record.pinSalt)) {
    return null;
  }
  return record;
}

export function getCaseByCodeInternal(caseCode: string): CaseRecord | null {
  return casesMap.get(caseCode.trim().toUpperCase()) || null;
}

export function toPublicCaseView(record: CaseRecord): PublicCaseView {
  return {
    caseCode: record.caseCode,
    type: record.type,
    language: record.language,
    status: record.status,
    riskLevel: record.riskLevel,
    category: record.category,
    recommendedSector: record.recommendedSector,
    nonPiiNeeds: record.nonPiiNeeds,
    urgentMedicalWindow: record.urgentMedicalWindow,
    crisisDetected: record.crisisDetected,
    traumaInformedReply: record.traumaInformedReply,
    messages: record.messages,
    responderNotes: record.responderNotes,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function toResponderCaseView(record: CaseRecord): ResponderCaseView {
  return {
    caseCode: record.caseCode,
    type: record.type,
    language: record.language,
    status: record.status,
    riskLevel: record.riskLevel,
    category: record.category,
    recommendedSector: record.recommendedSector,
    nonPiiNeeds: record.nonPiiNeeds,
    urgentMedicalWindow: record.urgentMedicalWindow,
    crisisDetected: record.crisisDetected,
    caseworkerSummaryEn: record.caseworkerSummaryEn,
    regionHint: record.regionHint,
    hasMediaAttached: record.hasMediaAttached,
    mediaMimeType: record.mediaMimeType,
    responderNotes: record.responderNotes,
    messagesCount: record.messages.length,
    isSampleDemo: record.isSampleDemo,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function listResponderCases(role: SectorRole): ResponderCaseView[] {
  const all = Array.from(casesMap.values());
  const sorted = all.sort((a, b) => {
    const rank: Record<string, number> = {
      CRITICAL: 4,
      HIGH: 3,
      MEDIUM: 2,
      LOW: 1,
    };
    const diff = (rank[b.riskLevel] || 0) - (rank[a.riskLevel] || 0);
    if (diff !== 0) return diff;
    return b.updatedAt.localeCompare(a.updatedAt);
  });

  // Return cases relevant to the responder's sector plus MULTI_SECTOR and CRITICAL alerts
  return sorted
    .filter(
      (c) =>
        c.recommendedSector === role ||
        c.recommendedSector === 'MULTI_SECTOR' ||
        c.riskLevel === 'CRITICAL'
    )
    .map(toResponderCaseView);
}

export function updateCaseByResponder(params: {
  caseCode: string;
  role: SectorRole;
  status?: CaseStatus;
  note?: string;
}): ResponderCaseView | null {
  const record = casesMap.get(params.caseCode.trim().toUpperCase());
  if (!record) return null;

  if (params.status) {
    record.status = params.status;
  }
  if (params.note && params.note.trim()) {
    record.responderNotes.push({
      id: crypto.randomUUID(),
      role: params.role,
      note: params.note.trim(),
      createdAt: new Date().toISOString(),
    });
  }
  record.updatedAt = new Date().toISOString();
  return toResponderCaseView(record);
}

// Responder Portal Auth (env passcode overrides claimed first-run passcode)
export function getResponderAuthStatus(): {
  isConfigured: boolean;
  requiresFirstRunSetup: boolean;
} {
  const envPasscode = (process.env.RESPONDER_ACCESS_CODE || '').trim();
  if (envPasscode.length > 0) {
    return { isConfigured: true, requiresFirstRunSetup: false };
  }
  if (claimedResponderCredential !== null) {
    return { isConfigured: true, requiresFirstRunSetup: false };
  }
  return { isConfigured: false, requiresFirstRunSetup: true };
}

export function claimFirstRunResponderPasscode(passcode: string): boolean {
  const envPasscode = (process.env.RESPONDER_ACCESS_CODE || '').trim();
  if (envPasscode.length > 0 || claimedResponderCredential !== null) {
    return false;
  }
  claimedResponderCredential = hashSecret(passcode);
  return true;
}

export function verifyResponderPasscode(passcode: string): boolean {
  const envPasscode = (process.env.RESPONDER_ACCESS_CODE || '').trim();
  if (envPasscode.length > 0) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envPasscode);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  if (!claimedResponderCredential) {
    return false;
  }
  return verifySecret(
    passcode,
    claimedResponderCredential.hash,
    claimedResponderCredential.salt
  );
}

export function issueResponderToken(role: SectorRole): string {
  const payload = {
    role,
    exp: Date.now() + 1000 * 60 * 60 * 4, // 4 hours
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyResponderToken(
  token: string
): { role: SectorRole } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as { role: SectorRole; exp: number };
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    if (
      parsed.role !== 'POLICE' &&
      parsed.role !== 'PSYCHOLOGIST' &&
      parsed.role !== 'HEALTH_CENTER'
    ) {
      return null;
    }
    return { role: parsed.role };
  } catch {
    return null;
  }
}

// Seed illustrative anonymized cases for the Action Takers Portal demo
function seedSampleCases() {
  const now = Date.now();
  const samplePin = '000000';
  const { hash, salt } = hashSecret(samplePin);

  const samples: CaseRecord[] = [
    {
      caseCode: 'ETH-DEMO-9012',
      pinHash: hash,
      pinSalt: salt,
      type: 'SURVIVOR_REPORT',
      language: 'am',
      status: 'RECEIVED',
      riskLevel: 'CRITICAL',
      category: 'Imminent Intimate Partner Physical Danger',
      recommendedSector: 'MULTI_SECTOR',
      nonPiiNeeds: [
        'Immediate Police Protection',
        'Safe Shelter Referral (AWSAD)',
        '72-Hour Medical Assessment',
      ],
      urgentMedicalWindow: true,
      crisisDetected: true,
      caseworkerSummaryEn:
        'Illustrative sample case: Survivor reports acute physical escalation at home within the last 12 hours and fears returning safely. Immediate multi-sector coordination (Police + Health Center + Shelter) flagged.',
      traumaInformedReply:
        'You deserve immediate safety. Please move to a neighbor or trusted safe space and call 911 if danger is active.',
      regionHint: 'Addis Ababa (Bole Sub-city)',
      redactionCount: 2,
      hasMediaAttached: false,
      messages: [],
      responderNotes: [
        {
          id: 'seed-note-1',
          role: 'HEALTH_CENTER',
          note: 'Gandhi Memorial One-Stop Center intake desk alerted for confidential 24/7 PEP & trauma care.',
          createdAt: new Date(now - 1000 * 60 * 35).toISOString(),
        },
      ],
      isSampleDemo: true,
      createdAt: new Date(now - 1000 * 60 * 50).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 35).toISOString(),
    },
    {
      caseCode: 'ETH-DEMO-4481',
      pinHash: hash,
      pinSalt: salt,
      type: 'SURVIVOR_REPORT',
      language: 'om',
      status: 'UNDER_REVIEW',
      riskLevel: 'HIGH',
      category: 'Sexual Assault / Post-Incident Care',
      recommendedSector: 'HEALTH_CENTER',
      nonPiiNeeds: [
        '72-Hour Post-Exposure Prophylaxis (PEP)',
        'Trauma-Informed Counseling',
        'Confidential Legal Information',
      ],
      urgentMedicalWindow: true,
      crisisDetected: false,
      caseworkerSummaryEn:
        'Illustrative sample case: Survivor reported an assault from the previous evening in Afaan Oromo and requested discreet medical guidance without family notification.',
      traumaInformedReply:
        'Confidential 72-hour medical care is available without judgement. A One-Stop Center nurse is ready to assist.',
      regionHint: 'Adama / Oromia',
      redactionCount: 1,
      hasMediaAttached: false,
      messages: [],
      responderNotes: [
        {
          id: 'seed-note-2',
          role: 'PSYCHOLOGIST',
          note: 'Trauma counselor assigned for anonymous text follow-up via Case Code portal.',
          createdAt: new Date(now - 1000 * 60 * 90).toISOString(),
        },
      ],
      isSampleDemo: true,
      createdAt: new Date(now - 1000 * 60 * 140).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 90).toISOString(),
    },
    {
      caseCode: 'ETH-DEMO-7734',
      pinHash: hash,
      pinSalt: salt,
      type: 'WITNESS_REPORT',
      language: 'ti',
      status: 'ACTION_TAKEN',
      riskLevel: 'MEDIUM',
      category: 'Public Transit / Street Harassment Witness',
      recommendedSector: 'POLICE',
      nonPiiNeeds: ['Transit Patrol Presence', 'Bystander Safety Guidance'],
      urgentMedicalWindow: false,
      crisisDetected: false,
      caseworkerSummaryEn:
        'Illustrative sample case: Bystander submitted anonymized visual context of repeated evening harassment near a minibus stop. No private identities exposed.',
      traumaInformedReply:
        'Thank you for safely documenting this incident. Local patrol awareness has been logged.',
      regionHint: 'Mekelle / Urban Transit Corridor',
      redactionCount: 0,
      hasMediaAttached: true,
      mediaMimeType: 'image/jpeg',
      messages: [],
      responderNotes: [
        {
          id: 'seed-note-3',
          role: 'POLICE',
          note: 'Community policing patrol notified for evening transit corridor monitoring.',
          createdAt: new Date(now - 1000 * 60 * 220).toISOString(),
        },
      ],
      isSampleDemo: true,
      createdAt: new Date(now - 1000 * 60 * 300).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 220).toISOString(),
    },
  ];

  for (const s of samples) {
    casesMap.set(s.caseCode, s);
  }
}

seedSampleCases();
