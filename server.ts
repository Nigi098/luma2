import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  analyzeSurvivorReport,
  analyzeWitnessMedia,
  synthesizeAccessibleSpeech,
  transcribeSurvivorAudio,
} from './server/gemini.ts';
import { scrubPii } from './server/privacy.ts';
import { ETHIOPIA_HELPLINES } from './server/safety.ts';
import {
  claimFirstRunResponderPasscode,
  createCaseRecord,
  getResponderAuthStatus,
  issueResponderToken,
  listResponderCases,
  lookupCaseByCodeAndPin,
  toPublicCaseView,
  updateCaseByResponder,
  verifyResponderPasscode,
  verifyResponderToken,
} from './server/store.ts';
import type { CaseStatus, LanguageCode, SectorRole } from './server/types.ts';
import {
  addHelpline,
  getAdminOverview,
  loginAdmin,
  reconcileDonation,
  submitDonation,
  toggleActionTakerVerification,
  verifyAdminToken,
} from './server/admin.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '25mb' }));

const VALID_LANGUAGES = new Set<LanguageCode>(['en', 'am', 'om', 'ti', 'aa']);
const VALID_ROLES = new Set<SectorRole>([
  'POLICE',
  'PSYCHOLOGIST',
  'HEALTH_CENTER',
]);
const VALID_STATUSES = new Set<CaseStatus>([
  'RECEIVED',
  'UNDER_REVIEW',
  'ACTION_TAKEN',
  'FOLLOW_UP_SCHEDULED',
]);

function normalizeLang(val: unknown): LanguageCode {
  if (typeof val === 'string' && VALID_LANGUAGES.has(val as LanguageCode)) {
    return val as LanguageCode;
  }
  return 'en';
}

function requireResponderAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const verified = verifyResponderToken(match[1]);
  if (!verified) {
    res.status(401).json({ error: 'Invalid or expired responder session' });
    return;
  }
  (req as express.Request & { responderRole: SectorRole }).responderRole =
    verified.role;
  next();
}

// Health & verified Ethiopian helplines
app.get('/api/helplines', (_req, res) => {
  res.json({ helplines: ETHIOPIA_HELPLINES });
});

// First-time anonymous survivor report & AI support triage
app.post('/api/support/analyze', async (req, res) => {
  try {
    const { message, language, urgencyFlag, regionHint, audioEvidence } =
      req.body ?? {};

    if (typeof message !== 'string' || message.trim().length < 3) {
      res
        .status(400)
        .json({ error: 'Please share a brief description of what happened.' });
      return;
    }
    if (message.length > 8000) {
      res
        .status(400)
        .json({ error: 'Message exceeds maximum allowed length.' });
      return;
    }

    const lang = normalizeLang(language);
    const { analysis, redactionCount, redactedCategories } =
      await analyzeSurvivorReport({
        rawText: message,
        language: lang,
        urgencyFlag: Boolean(urgencyFlag),
      });

    const { scrubbedText: safeMessage } = scrubPii(message.trim());
    const cleanRegion =
      typeof regionHint === 'string' && regionHint.trim()
        ? scrubPii(regionHint.trim().slice(0, 80)).scrubbedText
        : undefined;

    const hasAudioEvidence = Boolean(
      audioEvidence &&
        typeof audioEvidence.base64 === 'string' &&
        audioEvidence.base64.length > 0
    );

    const { record, plainPin } = createCaseRecord({
      type: 'SURVIVOR_REPORT',
      language: lang,
      status: 'RECEIVED',
      riskLevel: analysis.riskLevel,
      category: analysis.category,
      recommendedSector: analysis.recommendedSector,
      nonPiiNeeds: analysis.nonPiiNeeds,
      urgentMedicalWindow: analysis.urgentMedicalWindow,
      crisisDetected: analysis.crisisDetected,
      caseworkerSummaryEn: analysis.caseworkerSummaryEn,
      traumaInformedReply: analysis.traumaInformedReply,
      regionHint: cleanRegion,
      redactionCount,
      hasMediaAttached: hasAudioEvidence,
      mediaMimeType: hasAudioEvidence
        ? String(audioEvidence.mimeType || 'audio/webm').slice(0, 64)
        : undefined,
      messages: [
        {
          id: crypto.randomUUID(),
          sender: 'SURVIVOR',
          content: safeMessage,
          createdAt: new Date().toISOString(),
        },
        {
          id: crypto.randomUUID(),
          sender: 'SYSTEM',
          content: analysis.traumaInformedReply,
          createdAt: new Date().toISOString(),
        },
      ],
      responderNotes: [],
    });

    res.status(201).json({
      caseCode: record.caseCode,
      pin: plainPin,
      redactionCount,
      redactedCategories,
      analysis,
      caseView: toPublicCaseView(record),
      helplines: ETHIOPIA_HELPLINES,
    });
  } catch (error) {
    console.error('Error in /api/support/analyze:', error);
    res.status(500).json({ error: 'Unable to process support request safely.' });
  }
});

// Audio transcription via Gemini 3.5 Transcribe (discards raw audio immediately)
app.post('/api/audio/transcribe', async (req, res) => {
  try {
    const { base64Audio, mimeType, language } = req.body ?? {};
    if (typeof base64Audio !== 'string' || base64Audio.length < 16) {
      res.status(400).json({ error: 'No audio recording was provided.' });
      return;
    }
    if (base64Audio.length > 18 * 1024 * 1024) {
      res.status(400).json({ error: 'Audio clip is too large (max ~12 MB).' });
      return;
    }

    const safeMime =
      typeof mimeType === 'string' && mimeType.startsWith('audio/')
        ? mimeType.split(';')[0]
        : 'audio/webm';

    const result = await transcribeSurvivorAudio({
      base64Audio,
      mimeType: safeMime,
      language: normalizeLang(language),
    });

    res.json({
      transcript: result.transcript,
      redactionCount: result.redactionCount,
      rawAudioRetained: false,
    });
  } catch (error) {
    console.error('Error in /api/audio/transcribe:', error);
    res.status(500).json({
      error:
        'Voice transcription failed. Please check your microphone or type your message.',
    });
  }
});

// Accessible Read Aloud via Gemini TTS (v1beta)
app.post('/api/tts/speak', async (req, res) => {
  try {
    const { text, language } = req.body ?? {};
    if (typeof text !== 'string' || text.trim().length === 0) {
      res.status(400).json({ error: 'Text is required for speech output.' });
      return;
    }
    const result = await synthesizeAccessibleSpeech({
      text: text.trim(),
      language: normalizeLang(language),
    });
    res.json({ base64Wav: result.base64Wav, mimeType: 'audio/wav' });
  } catch (error) {
    console.error('Error in /api/tts/speak:', error);
    res
      .status(500)
      .json({ error: 'Backend speech synthesis unavailable; use device reader.' });
  }
});

// Anonymous Witness Harassment Photo / Video Reporting
app.post('/api/witness/analyze', async (req, res) => {
  try {
    const { base64Media, mimeType, note, language, safeConfirmed } =
      req.body ?? {};

    if (!safeConfirmed) {
      res.status(400).json({
        error:
          'Please confirm you are in a physically safe position before submitting witness media.',
      });
      return;
    }
    if (typeof base64Media !== 'string' || base64Media.length < 16) {
      res.status(400).json({ error: 'Please attach a photo or short video.' });
      return;
    }
    if (base64Media.length > 22 * 1024 * 1024) {
      res.status(400).json({ error: 'Media file is too large (max ~15 MB).' });
      return;
    }

    const safeMime =
      typeof mimeType === 'string' &&
      (mimeType.startsWith('image/') || mimeType.startsWith('video/'))
        ? mimeType.split(';')[0]
        : 'image/jpeg';

    const lang = normalizeLang(language);
    const bystanderNote = typeof note === 'string' ? note.slice(0, 2000) : '';

    const { analysis, redactionCount } = await analyzeWitnessMedia({
      base64Media,
      mimeType: safeMime,
      bystanderNote,
      language: lang,
    });

    const { record, plainPin } = createCaseRecord({
      type: 'WITNESS_REPORT',
      language: lang,
      status: 'RECEIVED',
      riskLevel: analysis.riskLevel,
      category: 'Witness Harassment Report',
      recommendedSector: analysis.recommendedSector,
      nonPiiNeeds: analysis.harassmentIndicators,
      urgentMedicalWindow: false,
      crisisDetected: analysis.urgentInterventionNeeded,
      caseworkerSummaryEn: analysis.sceneContextSummaryEn,
      traumaInformedReply: analysis.bystanderSafetyReply,
      redactionCount,
      hasMediaAttached: true,
      mediaMimeType: safeMime,
      messages: [
        {
          id: crypto.randomUUID(),
          sender: 'SURVIVOR',
          content: bystanderNote
            ? scrubPii(bystanderNote).scrubbedText
            : '[Anonymous witness media attached]',
          createdAt: new Date().toISOString(),
        },
        {
          id: crypto.randomUUID(),
          sender: 'SYSTEM',
          content: analysis.bystanderSafetyReply,
          createdAt: new Date().toISOString(),
        },
      ],
      responderNotes: [],
    });

    res.status(201).json({
      caseCode: record.caseCode,
      pin: plainPin,
      analysis,
      caseView: toPublicCaseView(record),
      helplines: ETHIOPIA_HELPLINES,
    });
  } catch (error) {
    console.error('Error in /api/witness/analyze:', error);
    res.status(500).json({ error: 'Unable to process witness report.' });
  }
});

// Returning Survivor Portal: Look up Case by Code + PIN
app.post('/api/cases/lookup', (req, res) => {
  const { caseCode, pin } = req.body ?? {};
  if (typeof caseCode !== 'string' || typeof pin !== 'string') {
    res.status(400).json({ error: 'Case Code and PIN are required.' });
    return;
  }
  const record = lookupCaseByCodeAndPin(caseCode, pin);
  if (!record) {
    res.status(401).json({ error: 'Invalid Case Code or PIN.' });
    return;
  }
  res.json({
    caseView: toPublicCaseView(record),
    helplines: ETHIOPIA_HELPLINES,
  });
});

// Returning Survivor Portal: Send anonymous follow-up message
app.post('/api/cases/message', async (req, res) => {
  try {
    const { caseCode, pin, message, language } = req.body ?? {};
    if (
      typeof caseCode !== 'string' ||
      typeof pin !== 'string' ||
      typeof message !== 'string' ||
      message.trim().length < 2
    ) {
      res.status(400).json({ error: 'Case Code, PIN, and message are required.' });
      return;
    }

    const record = lookupCaseByCodeAndPin(caseCode, pin);
    if (!record) {
      res.status(401).json({ error: 'Invalid Case Code or PIN.' });
      return;
    }

    const lang = normalizeLang(language || record.language);
    const { scrubbedText } = scrubPii(message.trim());
    const { analysis } = await analyzeSurvivorReport({
      rawText: scrubbedText,
      language: lang,
    });

    record.messages.push({
      id: crypto.randomUUID(),
      sender: 'SURVIVOR',
      content: scrubbedText,
      createdAt: new Date().toISOString(),
    });
    record.messages.push({
      id: crypto.randomUUID(),
      sender: 'SYSTEM',
      content: analysis.traumaInformedReply,
      createdAt: new Date().toISOString(),
    });

    const riskRank = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 };
    if (riskRank[analysis.riskLevel] > riskRank[record.riskLevel]) {
      record.riskLevel = analysis.riskLevel;
    }
    if (analysis.crisisDetected) {
      record.crisisDetected = true;
    }
    if (analysis.urgentMedicalWindow) {
      record.urgentMedicalWindow = true;
    }
    record.updatedAt = new Date().toISOString();

    res.json({ caseView: toPublicCaseView(record), analysis });
  } catch (error) {
    console.error('Error in /api/cases/message:', error);
    res.status(500).json({ error: 'Could not send follow-up update.' });
  }
});

// Action Takers Portal Auth & Case Management
app.get('/api/responders/auth-status', (_req, res) => {
  res.json(getResponderAuthStatus());
});

app.post('/api/responders/setup', (req, res) => {
  const { passcode, role } = req.body ?? {};
  if (typeof passcode !== 'string' || passcode.trim().length < 6) {
    res.status(400).json({
      error: 'Please choose a responder passcode of at least 6 characters.',
    });
    return;
  }
  if (!VALID_ROLES.has(role as SectorRole)) {
    res.status(400).json({ error: 'Please select a valid responder role.' });
    return;
  }
  const claimed = claimFirstRunResponderPasscode(passcode.trim());
  if (!claimed) {
    res.status(409).json({
      error: 'Responder passcode is already configured. Please sign in.',
    });
    return;
  }
  const token = issueResponderToken(role as SectorRole);
  res.status(201).json({ token, role });
});

app.post('/api/responders/login', (req, res) => {
  const { passcode, role } = req.body ?? {};
  if (typeof passcode !== 'string' || !VALID_ROLES.has(role as SectorRole)) {
    res.status(400).json({ error: 'Role and passcode are required.' });
    return;
  }
  if (!verifyResponderPasscode(passcode.trim())) {
    res.status(401).json({ error: 'Invalid responder passcode.' });
    return;
  }
  const token = issueResponderToken(role as SectorRole);
  res.json({ token, role });
});

app.get('/api/responders/cases', requireResponderAuth, (req, res) => {
  const role = (req as express.Request & { responderRole: SectorRole })
    .responderRole;
  const cases = listResponderCases(role);
  res.json({ role, cases });
});

app.patch('/api/responders/cases/:caseCode', requireResponderAuth, (req, res) => {
  const role = (req as express.Request & { responderRole: SectorRole })
    .responderRole;
  const { status, note } = req.body ?? {};

  if (status && !VALID_STATUSES.has(status as CaseStatus)) {
    res.status(400).json({ error: 'Invalid status value.' });
    return;
  }
  if (note !== undefined && typeof note !== 'string') {
    res.status(400).json({ error: 'Note must be text.' });
    return;
  }

  const updated = updateCaseByResponder({
    caseCode: String(req.params.caseCode),
    role,
    status: status as CaseStatus | undefined,
    note: typeof note === 'string' ? note.slice(0, 1500) : undefined,
  });

  if (!updated) {
    res.status(404).json({ error: 'Case not found.' });
    return;
  }

  res.json({ updatedCase: updated });
});

// ==============================================================================
// Administrator Dashboard & Donation Reconciliation APIs
// ==============================================================================
app.post('/api/admin/login', (req, res) => {
  const { passcode } = req.body ?? {};
  if (typeof passcode !== 'string' || !passcode.trim()) {
    res.status(400).json({ error: 'Administrator passcode is required.' });
    return;
  }
  const token = loginAdmin(passcode.trim());
  if (!token) {
    res.status(401).json({ error: 'Invalid administrator credentials.' });
    return;
  }
  res.json({ token, scope: 'admin_ops' });
});

app.get('/api/admin/overview', (req, res) => {
  if (!verifyAdminToken(req.headers.authorization)) {
    res.status(401).json({ error: 'Unauthorized: valid admin session required.' });
    return;
  }
  res.json(getAdminOverview());
});

app.post('/api/admin/action-takers/:id/toggle', (req, res) => {
  if (!verifyAdminToken(req.headers.authorization)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const updated = toggleActionTakerVerification(req.params.id);
  if (!updated) {
    res.status(404).json({ error: 'Action taker not found.' });
    return;
  }
  res.json({ actionTaker: updated });
});

app.post('/api/admin/helplines', (req, res) => {
  if (!verifyAdminToken(req.headers.authorization)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const { name, phoneNumber, category, region, isTollFree } = req.body ?? {};
  if (!name || !phoneNumber || !category) {
    res.status(400).json({ error: 'Name, phone number, and category are required.' });
    return;
  }
  const created = addHelpline({
    name: String(name),
    phoneNumber: String(phoneNumber),
    category,
    region: String(region || 'National'),
    isTollFree: Boolean(isTollFree ?? true),
    isActive: true,
  });
  res.status(201).json({ helpline: created });
});

app.post('/api/admin/donations/:id/reconcile', (req, res) => {
  if (!verifyAdminToken(req.headers.authorization)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const { status, notes } = req.body ?? {};
  if (status !== 'verified' && status !== 'rejected') {
    res.status(400).json({ error: 'Status must be verified or rejected.' });
    return;
  }
  const updated = reconcileDonation(req.params.id, status, notes);
  if (!updated) {
    res.status(404).json({ error: 'Donation not found.' });
    return;
  }
  res.json({ donation: updated });
});

// Public Donation Submission (never auto-verified)
app.post('/api/donations', (req, res) => {
  const { amountEtb, isAnonymous, donorAlias, transactionReference } = req.body ?? {};
  const amount = Number(amountEtb);
  if (!Number.isFinite(amount) || amount <= 0) {
    res.status(400).json({ error: 'Please enter a valid donation amount in ETB.' });
    return;
  }
  if (typeof transactionReference !== 'string' || transactionReference.trim().length < 4) {
    res.status(400).json({ error: 'Please provide a valid transaction reference.' });
    return;
  }
  const record = submitDonation({
    amountEtb: amount,
    isAnonymous: Boolean(isAnonymous ?? true),
    donorAlias,
    transactionReference,
  });
  res.status(201).json({
    donation: record,
    notice: 'Submitted as pending_verification. Verified only after financial reconciliation.',
  });
});

// Fayda Digital ID Sandbox Adapter
app.post('/api/auth/fayda/sandbox', (req, res) => {
  const { faydaAlias, role } = req.body ?? {};
  const allowedRole = role === 'action_taker' ? 'action_taker' : 'survivor';
  const sessionToken = crypto.randomBytes(24).toString('hex');
  res.json({
    mode: 'fayda_sandbox',
    sessionToken,
    role: allowedRole,
    displayAlias: typeof faydaAlias === 'string' && faydaAlias.trim() ? faydaAlias.trim() : 'Fayda Sandbox User',
    disclaimer: 'Sandbox authentication adapter active. Production requires official Fayda OIDC credentials.',
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TenaCycle server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
