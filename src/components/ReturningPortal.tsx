import React, { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  KeyRound,
  Loader2,
  Lock,
  MessageSquarePlus,
  Send,
} from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode, PublicCaseView } from '../types';
import { ReadAloudButton } from './ReadAloudButton';

interface ReturningPortalProps {
  language: LanguageCode;
  activeCase: PublicCaseView | null;
  credentials: { caseCode: string; pin: string };
  onCredentialsChange: (creds: { caseCode: string; pin: string }) => void;
  onActiveCaseChange: (c: PublicCaseView | null) => void;
}

const STATUS_LABELS: Record<string, string> = {
  RECEIVED: 'Received Safely',
  UNDER_REVIEW: 'Under Responder Review',
  ACTION_TAKEN: 'Referral / Action Taken',
  FOLLOW_UP_SCHEDULED: 'Follow-Up Scheduled',
};

export function ReturningPortal({
  language,
  activeCase,
  credentials,
  onCredentialsChange,
  onActiveCaseChange,
}: ReturningPortalProps) {
  const { highContrast, announce } = useAccessibility();
  const t = TRANSLATIONS[language];

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [followUpText, setFollowUpText] = useState('');
  const [isSendingMsg, setIsSendingMsg] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/cases/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseCode: credentials.caseCode,
          pin: credentials.pin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not unlock case.');
      }
      onActiveCaseChange(data.caseView);
      announce(`Case ${data.caseView.caseCode} loaded.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || followUpText.trim().length < 2) return;
    setIsSendingMsg(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/cases/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseCode: activeCase.caseCode,
          pin: credentials.pin,
          message: followUpText,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to send follow-up.');
      }
      onActiveCaseChange(data.caseView);
      setFollowUpText('');
      announce('Follow-up message sent and guidance updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to send.');
    } finally {
      setIsSendingMsg(false);
    }
  };

  const surfaceClass = highContrast
    ? 'border-white bg-black text-white'
    : 'border-[#E5E1DA] bg-white text-[#142420]';

  const mutedClass = highContrast ? 'text-neutral-200' : 'text-[#4B5B56]';

  if (!activeCase) {
    return (
      <form
        onSubmit={handleLookup}
        className={`rounded-2xl border p-6 space-y-5 max-w-2xl ${surfaceClass}`}
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold">{t.portalTitle}</h2>
          </div>
          <p className={`text-sm leading-relaxed ${mutedClass}`}>
            {t.portalSubtitle}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="portal-case-code"
              className="mb-1.5 block text-xs font-semibold"
            >
              {t.enterCaseCode}
            </label>
            <input
              id="portal-case-code"
              type="text"
              required
              autoComplete="off"
              value={credentials.caseCode}
              onChange={(e) =>
                onCredentialsChange({
                  ...credentials,
                  caseCode: e.target.value.toUpperCase(),
                })
              }
              placeholder="ETH-XXXX-XXXX"
              className={`w-full rounded-xl border px-3.5 py-2.5 font-mono-tabular text-sm ${
                highContrast
                  ? 'border-white bg-black text-white'
                  : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420]'
              }`}
            />
          </div>

          <div>
            <label
              htmlFor="portal-pin"
              className="mb-1.5 block text-xs font-semibold"
            >
              {t.enterPin}
            </label>
            <input
              id="portal-pin"
              type="password"
              inputMode="numeric"
              required
              autoComplete="off"
              value={credentials.pin}
              onChange={(e) =>
                onCredentialsChange({ ...credentials, pin: e.target.value })
              }
              placeholder="••••••"
              className={`w-full rounded-xl border px-3.5 py-2.5 font-mono-tabular text-sm ${
                highContrast
                  ? 'border-white bg-black text-white'
                  : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420]'
              }`}
            />
          </div>
        </div>

        {errorMsg && (
          <p role="alert" className="text-sm font-medium text-[#B91C1C]">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60 ${
            highContrast
              ? 'bg-white text-black hover:bg-neutral-200'
              : 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
          }`}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Lock className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{t.checkStatusBtn}</span>
        </button>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl border p-6 space-y-5 ${surfaceClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4 border-[#E5E1DA]">
          <div>
            <p className={`font-mono-tabular text-xs ${mutedClass}`}>
              {activeCase.caseCode} · {activeCase.category} · Risk:{' '}
              {activeCase.riskLevel}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold">
              Status: {STATUS_LABELS[activeCase.status] || activeCase.status}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <ReadAloudButton
              text={`Status is ${STATUS_LABELS[activeCase.status] || activeCase.status}. ${activeCase.traumaInformedReply}`}
              language={language}
            />
            <button
              type="button"
              onClick={() => {
                onActiveCaseChange(null);
                onCredentialsChange({ caseCode: '', pin: '' });
              }}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                highContrast
                  ? 'border-white text-white hover:bg-neutral-900'
                  : 'border-[#D5CFC5] text-[#142420] hover:bg-[#F5F2EC]'
              }`}
            >
              Lock View
            </button>
          </div>
        </div>

        {activeCase.crisisDetected && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-xs font-semibold text-[#7F1D1D]"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              High-priority safety notice active. If in immediate physical danger,
              call Police (911) or Red Cross Ambulance (907).
            </span>
          </div>
        )}

        {/* Responder Notes */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">{t.responderNotesTitle}</h3>
          {activeCase.responderNotes.length === 0 ? (
            <p className={`text-sm ${mutedClass}`}>{t.noNotesYet}</p>
          ) : (
            <div className="space-y-2.5">
              {activeCase.responderNotes.map((rn) => (
                <div
                  key={rn.id}
                  className={`rounded-xl border p-4 space-y-2 ${
                    highContrast
                      ? 'border-white bg-neutral-950'
                      : 'border-[#D9D4CB] bg-[#FAF9F6]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold">
                      Sector: {rn.role.replace('_', ' ')}
                    </span>
                    <span className={`font-mono-tabular ${mutedClass}`}>
                      <Clock className="mr-1 inline h-3 w-3" aria-hidden="true" />
                      {new Date(rn.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed">{rn.note}</p>
                  <ReadAloudButton text={rn.note} language={language} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Confidential Dialogue Thread */}
        <div className="space-y-3 border-t pt-4 border-[#E5E1DA]">
          <h3 className="text-sm font-semibold">Support Messages</h3>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {activeCase.messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border p-3.5 text-sm ${
                  m.sender === 'SURVIVOR'
                    ? highContrast
                      ? 'border-white bg-neutral-900'
                      : 'border-[#D9D4CB] bg-[#FAF9F6]'
                    : highContrast
                    ? 'border-yellow-400 bg-black'
                    : 'border-[#CFE5E1] bg-[#F2F9F8]'
                }`}
              >
                <div className={`mb-1 text-xs font-semibold ${mutedClass}`}>
                  {m.sender === 'SURVIVOR'
                    ? 'You (Anonymous)'
                    : 'Trauma-Informed Guidance'}
                </div>
                <p className="leading-relaxed">{m.content}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Send Follow-Up */}
        <form onSubmit={handleSendFollowUp} className="space-y-3 border-t pt-4 border-[#E5E1DA]">
          <label
            htmlFor="portal-followup-input"
            className="flex items-center gap-2 text-xs font-semibold"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            <span>{t.followUpLabel}</span>
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="portal-followup-input"
              type="text"
              value={followUpText}
              onChange={(e) => setFollowUpText(e.target.value)}
              placeholder={t.followUpPlaceholder}
              className={`flex-1 rounded-xl border px-3.5 py-2.5 text-sm ${
                highContrast
                  ? 'border-white bg-black text-white'
                  : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420]'
              }`}
            />
            <button
              type="submit"
              disabled={isSendingMsg || followUpText.trim().length < 2}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                highContrast
                  ? 'bg-white text-black'
                  : 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
              }`}
            >
              {isSendingMsg ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{t.sendFollowUpBtn}</span>
            </button>
          </div>
          {errorMsg && (
            <p role="alert" className="text-xs font-medium text-[#B91C1C]">
              {errorMsg}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
