import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  Copy,
  FileVideo,
  KeyRound,
  Loader2,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode, WitnessAnalysis } from '../types';
import { ReadAloudButton } from './ReadAloudButton';

interface WitnessUploadProps {
  language: LanguageCode;
}

export function WitnessUpload({ language }: WitnessUploadProps) {
  const { highContrast, announce } = useAccessibility();
  const t = TRANSLATIONS[language];

  const [safeConfirmed, setSafeConfirmed] = useState(false);
  const [note, setNote] = useState('');
  const [mediaFile, setMediaFile] = useState<{
    name: string;
    mimeType: string;
    base64: string;
    previewUrl: string;
    isVideo: boolean;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<{
    caseCode: string;
    pin: string;
    analysis: WitnessAnalysis;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (mediaFile?.previewUrl) {
        URL.revokeObjectURL(mediaFile.previewUrl);
      }
    };
  }, [mediaFile]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      !file.type.startsWith('image/') &&
      !file.type.startsWith('video/')
    ) {
      setErrorMsg('Please select a valid image or short video file.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('File size must be 15 MB or smaller.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      const str = String(reader.result || '');
      const comma = str.indexOf(',');
      const base64 = comma >= 0 ? str.slice(comma + 1) : str;
      setMediaFile({
        name: file.name,
        mimeType: file.type,
        base64,
        previewUrl,
        isVideo: file.type.startsWith('video/'),
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!safeConfirmed) {
      setErrorMsg('Please confirm you are in a physically safe position first.');
      return;
    }
    if (!mediaFile) {
      setErrorMsg('Please attach a photo or short video.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/witness/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64Media: mediaFile.base64,
          mimeType: mediaFile.mimeType,
          note: note.trim(),
          language,
          safeConfirmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit witness report.');
      }

      setResult({
        caseCode: data.caseCode,
        pin: data.pin,
        analysis: data.analysis,
      });
      if (mediaFile.previewUrl) URL.revokeObjectURL(mediaFile.previewUrl);
      setMediaFile(null);
      setNote('');
      announce(`Anonymous witness report logged. Case code ${data.caseCode}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit witness report.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyResultCreds = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(
        `Witness Case Code: ${result.caseCode}\nPIN: ${result.pin}`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const surfaceClass = highContrast
    ? 'border-white bg-black text-white'
    : 'border-[#E5E1DA] bg-white text-[#142420]';
  const mutedClass = highContrast ? 'text-neutral-200' : 'text-[#4B5B56]';

  if (result) {
    return (
      <div className="space-y-6">
        <div className={`rounded-2xl border p-6 space-y-5 ${surfaceClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold">
                Anonymous Witness Case Logged
              </h2>
            </div>
            <button
              type="button"
              onClick={copyResultCreds}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                highContrast
                  ? 'bg-white text-black'
                  : 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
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
              <div className="mt-1 font-mono-tabular text-xl font-bold select-all">
                {result.caseCode}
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
              <div className="mt-1 font-mono-tabular text-xl font-bold select-all">
                {result.pin}
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t pt-4 border-[#E5E1DA]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-xs font-semibold ${mutedClass}`}>
                Risk Assessment: {result.analysis.riskLevel} · Sector:{' '}
                {result.analysis.recommendedSector}
              </p>
              <ReadAloudButton
                text={result.analysis.bystanderSafetyReply}
                language={language}
              />
            </div>
            <p className="text-sm leading-relaxed">
              {result.analysis.bystanderSafetyReply}
            </p>
            <div className={`text-xs ${mutedClass}`}>
              <strong>Privacy-Preserving Context:</strong>{' '}
              {result.analysis.sceneContextSummaryEn}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setResult(null)}
            className="text-xs font-semibold underline underline-offset-4 cursor-pointer"
          >
            Submit another witness report
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className={`rounded-2xl border p-6 space-y-5 ${surfaceClass}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-display text-2xl font-bold">{t.witnessTitle}</h2>
            <p className={`text-sm leading-relaxed ${mutedClass}`}>
              {t.witnessSubtitle}
            </p>
          </div>
          <ReadAloudButton
            text={`${t.witnessTitle}. ${t.witnessCautionTitle}. ${t.witnessCautionBody}`}
            language={language}
          />
        </div>

        {/* Safety & Legal Caution */}
        <div
          role="note"
          className={`rounded-xl border p-4 space-y-2 ${
            highContrast
              ? 'border-yellow-400 bg-neutral-950 text-yellow-200'
              : 'border-[#FDE68A] bg-[#FFFBEB] text-[#78350F]'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-bold">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.witnessCautionTitle}</span>
          </div>
          <p className="text-xs leading-relaxed">{t.witnessCautionBody}</p>
        </div>

        <label className="flex items-start gap-2.5 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={safeConfirmed}
            onChange={(e) => setSafeConfirmed(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0"
          />
          <span>{t.witnessConfirmLabel}</span>
        </label>

        {/* Media Upload / Capture */}
        <div
          className={`rounded-xl border border-dashed p-6 text-center space-y-3 ${
            highContrast
              ? 'border-white bg-neutral-950'
              : 'border-[#C9C2B6] bg-[#FAF9F6]'
          }`}
        >
          <div className="flex justify-center gap-3 text-[#0F766E]">
            <Camera className="h-6 w-6" aria-hidden="true" />
            <FileVideo className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium">
            Upload or capture a photo or short video (max 15 MB)
          </p>
          <label
            htmlFor="witness-media-input"
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer ${
              highContrast
                ? 'border-white bg-white text-black'
                : 'border-[#0F766E] bg-white text-[#0F766E] hover:bg-[#F2F9F8]'
            }`}
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Choose Photo or Video</span>
          </label>
          <input
            id="witness-media-input"
            type="file"
            accept="image/*,video/*"
            onChange={handleFileSelect}
            className="sr-only"
          />

          {mediaFile && (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-mono-tabular">
                Selected: {mediaFile.name}
              </p>
              {mediaFile.isVideo ? (
                <video
                  src={mediaFile.previewUrl}
                  controls
                  className="mx-auto max-h-56 rounded-lg border border-[#D5CFC5]"
                />
              ) : (
                <img
                  src={mediaFile.previewUrl}
                  alt="Preview of attached witness photo"
                  className="mx-auto max-h-56 rounded-lg border border-[#D5CFC5] object-contain"
                />
              )}
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="witness-note-input"
            className="mb-1.5 block text-xs font-semibold"
          >
            {t.witnessNoteLabel}
          </label>
          <textarea
            id="witness-note-input"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t.witnessNotePlaceholder}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm ${
              highContrast
                ? 'border-white bg-black text-white'
                : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420]'
            }`}
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-center gap-2 text-xs font-semibold text-[#B91C1C]"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className={`inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold cursor-pointer disabled:opacity-60 ${
            highContrast
              ? 'bg-white text-black'
              : 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
          }`}
        >
          {isSubmitting && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          <span>{t.witnessSubmitBtn}</span>
        </button>
      </div>
    </form>
  );
}
