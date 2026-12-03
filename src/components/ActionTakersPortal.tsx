import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Shield,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  CaseStatus,
  LanguageCode,
  ResponderCaseView,
  RiskLevel,
  SectorRole,
} from '../types';

interface ActionTakersPortalProps {
  language: LanguageCode;
  token: string | null;
  role: SectorRole | null;
  onAuthSuccess: (token: string, role: SectorRole) => void;
  onLogout: () => void;
}

const RISK_STYLES: Record<RiskLevel, string> = {
  CRITICAL: 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]',
  HIGH: 'border-[#FED7AA] bg-[#FFF7ED] text-[#9A3412]',
  MEDIUM: 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
  LOW: 'border-[#D1FAE5] bg-[#ECFDF5] text-[#065F46]',
};

export function ActionTakersPortal({
  language,
  token,
  role,
  onAuthSuccess,
  onLogout,
}: ActionTakersPortalProps) {
  const { highContrast, announce } = useAccessibility();
  const t = TRANSLATIONS[language];

  const [requiresSetup, setRequiresSetup] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [selectedRole, setSelectedRole] = useState<SectorRole>('POLICE');
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [cases, setCases] = useState<ResponderCaseView[]>([]);
  const [loadingCases, setLoadingCases] = useState(false);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [statusDrafts, setStatusDrafts] = useState<Record<string, CaseStatus>>({});
  const [savingCase, setSavingCase] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/responders/auth-status')
      .then((r) => r.json())
      .then((data) => {
        if (active) {
          setRequiresSetup(Boolean(data.requiresFirstRunSetup));
          setCheckingStatus(false);
        }
      })
      .catch(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchCases = useCallback(async () => {
    if (!token) return;
    setLoadingCases(true);
    try {
      const res = await fetch('/api/responders/cases', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && Array.isArray(data.cases)) {
        setCases(data.cases);
      }
    } catch {
      // handled gracefully
    } finally {
      setLoadingCases(false);
    }
  }, [token, onLogout]);

  useEffect(() => {
    if (token) {
      void fetchCases();
    }
  }, [token, fetchCases]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsAuthenticating(true);
    try {
      const endpoint = requiresSetup
        ? '/api/responders/setup'
        : '/api/responders/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: selectedRole,
          passcode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setPasscode('');
      setRequiresSetup(false);
      onAuthSuccess(data.token, data.role);
      announce(`Signed in to Action Takers Portal as ${data.role}`);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to authenticate.'
      );
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleCaseUpdate = async (caseCode: string) => {
    if (!token) return;
    setSavingCase(caseCode);
    try {
      const res = await fetch(
        `/api/responders/cases/${encodeURIComponent(caseCode)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: statusDrafts[caseCode],
            note: noteDrafts[caseCode] || undefined,
          }),
        }
      );
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && data.updatedCase) {
        setCases((prev) =>
          prev.map((c) => (c.caseCode === caseCode ? data.updatedCase : c))
        );
        setNoteDrafts((prev) => ({ ...prev, [caseCode]: '' }));
        announce(`Updated case ${caseCode}`);
      }
    } finally {
      setSavingCase(null);
    }
  };

  const surfaceClass = highContrast
    ? 'border-white bg-black text-white'
    : 'border-[#E5E1DA] bg-white text-[#142420]';
  const mutedClass = highContrast ? 'text-neutral-200' : 'text-[#4B5B56]';

  const roleOptions: Array<{
    id: SectorRole;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'POLICE',
      label: t.rolePolice,
      icon: <Shield className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: 'PSYCHOLOGIST',
      label: t.rolePsychologist,
      icon: <UserCheck className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: 'HEALTH_CENTER',
      label: t.roleHealth,
      icon: <Stethoscope className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  if (!token || !role) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div className={`rounded-2xl border p-6 space-y-5 ${surfaceClass}`}>
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-bold">
              {t.respondersTitle}
            </h2>
            <p className={`text-sm leading-relaxed ${mutedClass}`}>
              {t.respondersSubtitle}
            </p>
          </div>

          <div
            className={`rounded-xl border p-3.5 text-xs leading-relaxed ${
              highContrast
                ? 'border-yellow-400 bg-neutral-950 text-yellow-200'
                : 'border-[#E5E1DA] bg-[#FAF9F6] text-[#4B5B56]'
            }`}
          >
            {t.respondersDisclaimer}
          </div>

          {checkingStatus ? (
            <div className="flex items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Checking portal security status...</span>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {requiresSetup && (
                <div
                  className={`rounded-xl border p-3.5 text-xs ${
                    highContrast
                      ? 'border-white bg-neutral-900'
                      : 'border-[#CFE5E1] bg-[#F2F9F8] text-[#11423D]'
                  }`}
                >
                  <strong>First-Run Responder Setup:</strong> No shared responder
                  passcode is configured yet. Choose a passcode (minimum 6
                  characters) to initialize and lock the responder portal.
                </div>
              )}

              <div>
                <p className="mb-2 text-xs font-semibold">{t.selectRole}</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {roleOptions.map((opt) => {
                    const active = selectedRole === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedRole(opt.id)}
                        aria-pressed={active}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold text-left cursor-pointer ${
                          active
                            ? highContrast
                              ? 'border-yellow-400 bg-yellow-400 text-black'
                              : 'border-[#0F766E] bg-[#0F766E] text-white'
                            : highContrast
                            ? 'border-white bg-black text-white'
                            : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420]'
                        }`}
                      >
                        {opt.icon}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="responder-passcode-input"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  {requiresSetup
                    ? 'Create Responder Passcode (min 6 chars)'
                    : 'Responder Access Passcode'}
                </label>
                <input
                  id="responder-passcode-input"
                  type="password"
                  required
                  minLength={requiresSetup ? 6 : 1}
                  autoComplete="off"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode..."
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${
                    highContrast
                      ? 'border-white bg-black text-white'
                      : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420]'
                  }`}
                />
              </div>

              {authError && (
                <p role="alert" className="text-xs font-semibold text-[#B91C1C]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={isAuthenticating}
                className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60 ${
                  highContrast
                    ? 'bg-white text-black'
                    : 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
                }`}
              >
                {isAuthenticating ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Lock className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {requiresSetup
                    ? 'Initialize & Enter Portal'
                    : 'Sign In to Responder Queue'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const urgentCount = cases.filter(
    (c) => c.riskLevel === 'CRITICAL' || c.riskLevel === 'HIGH'
  ).length;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5 ${surfaceClass}`}
      >
        <div>
          <p className={`text-xs font-medium ${mutedClass}`}>
            Active Sector Role: {role.replace('_', ' ')} · Session held in memory
          </p>
          <h2 className="mt-1 font-display text-xl font-bold">
            {t.respondersTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchCases()}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
              highContrast
                ? 'border-white text-white'
                : 'border-[#D5CFC5] text-[#142420] hover:bg-[#F5F2EC]'
            }`}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingCases ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
              highContrast
                ? 'border-white text-white'
                : 'border-[#D5CFC5] text-[#142420] hover:bg-[#F5F2EC]'
            }`}
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* High/Critical Alert Banner */}
      {urgentCount > 0 && (
        <div
          role="alert"
          className={`flex items-center gap-3 rounded-2xl border p-4 text-sm font-semibold ${
            highContrast
              ? 'border-yellow-400 bg-black text-yellow-300'
              : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
          }`}
        >
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>
            Priority Notification: {urgentCount} HIGH or CRITICAL risk{' '}
            {urgentCount === 1 ? 'case requires' : 'cases require'} timely
            review.
          </span>
        </div>
      )}

      <p className={`text-xs ${mutedClass}`}>{t.respondersDisclaimer}</p>

      {/* Cases List */}
      {cases.length === 0 ? (
        <div className={`rounded-2xl border p-8 text-center text-sm ${surfaceClass}`}>
          No active coded cases routed to this sector yet.
        </div>
      ) : (
        <div className="space-y-4">
          {cases.map((c) => {
            const currentStatus = statusDrafts[c.caseCode] || c.status;
            return (
              <article
                key={c.caseCode}
                className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${surfaceClass}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-tabular font-bold">
                        {c.caseCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{c.type.replace('_', ' ')}</span>
                      <span aria-hidden="true">·</span>
                      <span>Lang: {c.language.toUpperCase()}</span>
                      {c.regionHint && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{c.regionHint}</span>
                        </>
                      )}
                      {c.isSampleDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold">
                            Illustrative Demo Case
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-semibold">
                      {c.category}
                    </h3>
                  </div>

                  <div
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold ${
                      highContrast
                        ? 'border-white bg-neutral-900 text-white'
                        : RISK_STYLES[c.riskLevel]
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Risk: {c.riskLevel}</span>
                  </div>
                </div>

                <p className="text-sm leading-relaxed">{c.caseworkerSummaryEn}</p>

                <div className={`text-xs ${mutedClass}`}>
                  <strong>Identified Non-PII Needs:</strong>{' '}
                  {c.nonPiiNeeds.join(' · ')}
                  {c.urgentMedicalWindow && ' · 72h Medical/PEP Window Flagged'}
                  {c.hasMediaAttached && ` · Media Attached (${c.mediaMimeType})`}
                </div>

                {/* Existing Responder Notes */}
                {c.responderNotes.length > 0 && (
                  <div className="space-y-2 border-t pt-3 border-[#E5E1DA]">
                    <p className="text-xs font-semibold">Recorded Notes</p>
                    {c.responderNotes.map((rn) => (
                      <div
                        key={rn.id}
                        className={`rounded-lg border p-2.5 text-xs ${
                          highContrast
                            ? 'border-neutral-700 bg-neutral-950'
                            : 'border-[#E5E1DA] bg-[#FAF9F6]'
                        }`}
                      >
                        <span className="font-semibold">
                          {rn.role.replace('_', ' ')}:
                        </span>{' '}
                        {rn.note}
                      </div>
                    ))}
                  </div>
                )}

                {/* Update Status & Add Supportive Note */}
                <div className="grid gap-3 border-t pt-4 sm:grid-cols-12 items-end border-[#E5E1DA]">
                  <div className="sm:col-span-3">
                    <label
                      htmlFor={`status-${c.caseCode}`}
                      className="mb-1 block text-xs font-semibold"
                    >
                      Case Status
                    </label>
                    <select
                      id={`status-${c.caseCode}`}
                      value={currentStatus}
                      onChange={(e) =>
                        setStatusDrafts((prev) => ({
                          ...prev,
                          [c.caseCode]: e.target.value as CaseStatus,
                        }))
                      }
                      className={`w-full rounded-lg border px-2.5 py-2 text-xs font-medium ${
                        highContrast
                          ? 'border-white bg-black text-white'
                          : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420]'
                      }`}
                    >
                      <option value="RECEIVED">Received</option>
                      <option value="UNDER_REVIEW">Under Review</option>
                      <option value="ACTION_TAKEN">
                        Referral / Action Taken
                      </option>
                      <option value="FOLLOW_UP_SCHEDULED">
                        Follow-Up Scheduled
                      </option>
                    </select>
                  </div>

                  <div className="sm:col-span-6">
                    <label
                      htmlFor={`note-${c.caseCode}`}
                      className="mb-1 block text-xs font-semibold"
                    >
                      Trauma-Informed Note for Survivor Portal
                    </label>
                    <input
                      id={`note-${c.caseCode}`}
                      type="text"
                      value={noteDrafts[c.caseCode] || ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({
                          ...prev,
                          [c.caseCode]: e.target.value,
                        }))
                      }
                      placeholder="Add supportive referral or follow-up note..."
                      className={`w-full rounded-lg border px-3 py-2 text-xs ${
                        highContrast
                          ? 'border-white bg-black text-white'
                          : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420]'
                      }`}
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="button"
                      disabled={savingCase === c.caseCode}
                      onClick={() => void handleCaseUpdate(c.caseCode)}
                      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                        highContrast
                          ? 'bg-white text-black'
                          : 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
                      }`}
                    >
                      {savingCase === c.caseCode ? (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>Save Update</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
