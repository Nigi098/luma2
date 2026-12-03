import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  KeyRound,
  Loader2,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  HelplineContact,
  LanguageCode,
  SupportAnalysis,
} from '../types';
import { ReadAloudButton } from './ReadAloudButton';
import { VoiceRecorder } from './VoiceRecorder';

interface SupportIntakeProps {
  language: LanguageCode;
  messageDraft: string;
  onMessageDraftChange: (val: string) => void;
  submittedResult: {
    caseCode: string;
    pin: string;
    redactionCount: number;
    analysis: SupportAnalysis;
    helplines: HelplineContact[];
  } | null;
  onSubmittedResultChange: (
    result: {
      caseCode: string;
      pin: string;
      redactionCount: number;
      analysis: SupportAnalysis;
      helplines: HelplineContact[];
    } | null
  ) => void;
}

export function SupportIntake({
  language,
  messageDraft,
  onMessageDraftChange,
  submittedResult,
  onSubmittedResultChange,
}: SupportIntakeProps) {
  const { highContrast, announce } = useAccessibility();
  const t = TRANSLATIONS[language];

  const [urgencyFlag, setUrgencyFlag] = useState(false);
  const [regionHint, setRegionHint] = useState('');
  const [attachAudioEvidence, setAttachAudioEvidence] = useState(false);
  const [audioEvidence, setAudioEvidence] = useState<{
    base64: string;
    mimeType: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleTranscript = (
    transcript: string,
    evidence?: { base64: string; mimeType: string } | null
  ) => {
    const combined = messageDraft.trim()
      ? `${messageDraft.trim()}\n${transcript}`
      : transcript;
    onMessageDraftChange(combined);
    setAudioEvidence(evidence || null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (messageDraft.trim().length < 3) {
      setErrorMsg('Please share a brief message or record audio before submitting.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/support/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageDraft,
          language,
          urgencyFlag,
          regionHint: regionHint.trim() || undefined,
          audioEvidence: attachAudioEvidence ? audioEvidence : undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Submission failed.');
      }

      onSubmittedResultChange({
        caseCode: data.caseCode,
        pin: data.pin,
        redactionCount: data.redactionCount || 0,
        analysis: data.analysis,
        helplines: data.helplines || [],
      });
      setAudioEvidence(null);
      onMessageDraftChange('');
      announce(
        `Confidential case created. Case code ${data.caseCode}. Trauma-informed guidance is ready.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to send support request.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyCredentials = async () => {
    if (!submittedResult) return;
    try {
      await navigator.clipboard.writeText(
        `Case Code: ${submittedResult.caseCode}\nPIN: ${submittedResult.pin}`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in some embedded contexts; user can still select text directly
    }
  };

  const surfaceClass = highContrast
    ? 'border-white bg-black text-white'
    : 'border-[#E5E1DA] bg-white text-[#142420]';

  const mutedClass = highContrast ? 'text-neutral-200' : 'text-[#4B5B56]';

  if (submittedResult) {
    const { caseCode, pin, redactionCount, analysis, helplines } =
      submittedResult;
    const isUrgent =
      analysis.crisisDetected ||
      analysis.riskLevel === 'CRITICAL' ||
      analysis.riskLevel === 'HIGH';

    return (
      <div className="space-y-6">
        {isUrgent && (
          <div
            role="alert"
            className={`rounded-2xl border p-5 space-y-3 ${
              highContrast
                ? 'border-yellow-400 bg-black text-yellow-300'
                : 'border-[#FECACA] bg-[#FEF2F2] text-[#7F1D1D]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  Risk Level: {analysis.riskLevel} · Immediate Safety Resources
                </span>
              </div>
              <ReadAloudButton
                text={analysis.traumaInformedReply}
                language={language}
              />
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {helplines.slice(0, 4).map((h) => (
                <a
                  key={h.id}
                  href={`tel:${h.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C1C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#991B1B]"
                >
                  <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {h.name.split('(')[0].trim()}: {h.phone}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Anonymous Case Code + PIN Credentials */}
        <section
          aria-labelledby="case-credentials-heading"
          className={`rounded-2xl border p-6 space-y-4 ${surfaceClass}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
              <h2
                id="case-credentials-heading"
                className="font-display text-xl font-bold"
              >
                {t.caseCreatedTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={copyCredentials}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                highContrast
                  ? 'border-white bg-white text-black'
                  : 'border-[#0F766E] bg-[#0F766E] text-white hover:bg-[#0D5E58]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>{t.copyCredentials}</span>
                </>
              )}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div
              className={`rounded-xl border p-4 ${
                highContrast
                  ? 'border-white bg-neutral-950'
                  : 'border-[#D9D4CB] bg-[#FAF9F6]'
              }`}
            >
              <div className={`text-xs ${mutedClass}`}>{t.caseCodeLabel}</div>
              <div className="mt-1 font-mono-tabular text-2xl font-bold tracking-wider select-all">
                {caseCode}
              </div>
            </div>
            <div
              className={`rounded-xl border p-4 ${
                highContrast
                  ? 'border-white bg-neutral-950'
                  : 'border-[#D9D4CB] bg-[#FAF9F6]'
              }`}
            >
              <div className={`text-xs ${mutedClass}`}>{t.pinLabel}</div>
              <div className="mt-1 font-mono-tabular text-2xl font-bold tracking-widest select-all">
                {pin}
              </div>
            </div>
          </div>

          <p className={`text-xs leading-relaxed ${mutedClass}`}>
            {t.saveCredentialsWarning}
          </p>
        </section>

        {/* Trauma-Informed AI Guidance */}
        <section
          aria-labelledby="guidance-heading"
          className={`rounded-2xl border p-6 space-y-4 ${surfaceClass}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className={`text-xs ${mutedClass}`}>
                {analysis.category} · Sector: {analysis.recommendedSector} · Risk:{' '}
                {analysis.riskLevel}
              </p>
              <h3 id="guidance-heading" className="font-display text-lg font-semibold">
                Support Guidance
              </h3>
            </div>
            <ReadAloudButton
              text={analysis.traumaInformedReply}
              language={language}
            />
          </div>

          <p className="text-base leading-relaxed whitespace-pre-line">
            {analysis.traumaInformedReply}
          </p>

          {analysis.urgentMedicalWindow && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                highContrast
                  ? 'border-yellow-400 bg-neutral-950 text-yellow-200'
                  : 'border-[#FDE68A] bg-[#FFFBEB] text-[#78350F]'
              }`}
            >
              <strong>72-Hour Medical Care Window:</strong> Confidential HIV
              Post-Exposure Prophylaxis (PEP) and emergency medical care are most
              effective within 72 hours. Gandhi Memorial Hospital One-Stop Center
              (+251 91 072 1145) provides 24/7 confidential care.
            </div>
          )}

          <div
            className={`flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs ${mutedClass} border-[#E5E1DA]`}
          >
            <span>
              {redactionCount > 0
                ? `${redactionCount} ${t.piiScrubNotice}`
                : 'Zero personal identifiers stored.'}
            </span>
            <button
              type="button"
              onClick={() => onSubmittedResultChange(null)}
              className="font-semibold underline underline-offset-4 cursor-pointer"
            >
              Start another anonymous report
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className={`rounded-2xl border p-6 space-y-5 ${surfaceClass}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl font-bold">{t.intakeTitle}</h2>
            <p className={`text-sm leading-relaxed ${mutedClass}`}>
              {t.intakeSubtitle}
            </p>
          </div>
          <ReadAloudButton
            text={`${t.intakeTitle}. ${t.intakeSubtitle} ${t.privacyNotice}`}
            language={language}
          />
        </div>

        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
            highContrast
              ? 'border-white bg-neutral-950 text-white'
              : 'border-[#CFE5E1] bg-[#F2F9F8] text-[#11423D]'
          }`}
        >
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t.privacyNotice}</span>
        </div>

        <VoiceRecorder
          language={language}
          attachAsEvidence={attachAudioEvidence}
          onAttachEvidenceChange={setAttachAudioEvidence}
          onTranscriptReady={handleTranscript}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="survivor-report-text"
              className="mb-1.5 block text-sm font-semibold"
            >
              {t.reportLabel}
            </label>
            <textarea
              id="survivor-report-text"
              rows={5}
              required
              value={messageDraft}
              onChange={(e) => onMessageDraftChange(e.target.value)}
              placeholder={t.reportPlaceholder}
              className={`w-full rounded-xl border px-3.5 py-3 text-sm leading-relaxed ${
                highContrast
                  ? 'border-white bg-black text-white placeholder:text-neutral-400'
                  : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420] placeholder:text-[#768580]'
              }`}
            />
          </div>

          <div>
            <label
              htmlFor="region-hint-input"
              className="mb-1.5 block text-xs font-semibold"
            >
              {t.regionLabel}
            </label>
            <input
              id="region-hint-input"
              type="text"
              value={regionHint}
              onChange={(e) => setRegionHint(e.target.value)}
              placeholder={t.regionPlaceholder}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${
                highContrast
                  ? 'border-white bg-black text-white placeholder:text-neutral-400'
                  : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420]'
              }`}
            />
          </div>

          <div className="flex items-end">
            <label
              className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold cursor-pointer ${
                urgencyFlag
                  ? highContrast
                    ? 'border-yellow-400 bg-yellow-400 text-black'
                    : 'border-[#B91C1C] bg-[#FEF2F2] text-[#991B1B]'
                  : highContrast
                  ? 'border-white bg-black text-white'
                  : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420]'
              }`}
            >
              <input
                type="checkbox"
                checked={urgencyFlag}
                onChange={(e) => setUrgencyFlag(e.target.checked)}
                className="h-4 w-4"
              />
              <span>{t.urgencyToggle}</span>
            </label>
          </div>
        </div>

        {errorMsg && (
          <p role="alert" className="text-sm font-medium text-[#B91C1C]">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className={`text-xs ${mutedClass}`}>{t.aiDisclaimer}</p>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
              highContrast
                ? 'bg-white text-black hover:bg-neutral-200'
                : 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{t.submitting}</span>
              </>
            ) : (
              <span>{t.submitReport}</span>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
