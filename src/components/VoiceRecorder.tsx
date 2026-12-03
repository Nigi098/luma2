import { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, Square } from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode } from '../types';

interface VoiceRecorderProps {
  language: LanguageCode;
  attachAsEvidence: boolean;
  onAttachEvidenceChange: (val: boolean) => void;
  onTranscriptReady: (
    transcript: string,
    audioEvidence?: { base64: string; mimeType: string } | null
  ) => void;
}

export function VoiceRecorder({
  language,
  attachAsEvidence,
  onAttachEvidenceChange,
  onTranscriptReady,
}: VoiceRecorderProps) {
  const { highContrast, announce } = useAccessibility();
  const t = TRANSLATIONS[language];

  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const attachRef = useRef(attachAsEvidence);

  useEffect(() => {
    attachRef.current = attachAsEvidence;
  }, [attachAsEvidence]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      chunksRef.current = [];
    };
  }, []);

  const blobToBase64 = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = String(reader.result || '');
        const comma = res.indexOf(',');
        resolve(comma >= 0 ? res.slice(comma + 1) : res);
      };
      reader.onerror = () => reject(new Error('Failed to read audio buffer'));
      reader.readAsDataURL(blob);
    });

  const startRecording = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Audio recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (evt) => {
        if (evt.data.size > 0) chunksRef.current.push(evt.data);
      };

      recorder.onstop = async () => {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        const audioBlob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];

        if (audioBlob.size < 200) {
          setIsTranscribing(false);
          return;
        }

        setIsTranscribing(true);
        announce(t.voiceTranscribing);

        try {
          const base64Audio = await blobToBase64(audioBlob);
          const response = await fetch('/api/audio/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              base64Audio,
              mimeType,
              language,
            }),
          });

          const data = (await response.json()) as {
            transcript?: string;
            error?: string;
          };

          if (!response.ok || !data.transcript) {
            throw new Error(data.error || 'Transcription failed');
          }

          onTranscriptReady(
            data.transcript,
            attachRef.current ? { base64: base64Audio, mimeType } : null
          );
          announce('Voice transcription added to report box.');
        } catch (err) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to transcribe audio.'
          );
        } finally {
          setIsTranscribing(false);
          setSeconds(0);
        }
      };

      recorder.start();
      setIsRecording(true);
      setSeconds(0);
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
      announce('Voice recording started.');
    } catch {
      setErrorMsg(
        'Microphone permission denied or unavailable. You can type your report below.'
      );
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const formatDuration = (sec: number) => {
    const mins = String(Math.floor(sec / 60)).padStart(2, '0');
    const rem = String(sec % 60).padStart(2, '0');
    return `${mins}:${rem}`;
  };

  return (
    <div
      className={`rounded-xl border p-4 space-y-3 ${
        highContrast
          ? 'border-white bg-black text-white'
          : 'border-[#D9D4CB] bg-[#FAF9F6] text-[#142420]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">{t.voiceTitle}</h3>
          <p className="text-xs opacity-80">{t.voiceDiscardNote}</p>
        </div>

        <div className="flex items-center gap-3">
          {isRecording && (
            <span
              className="font-mono-tabular text-xs font-semibold text-[#B91C1C]"
              aria-live="off"
            >
              REC {formatDuration(seconds)}
            </span>
          )}

          {!isRecording ? (
            <button
              type="button"
              disabled={isTranscribing}
              onClick={startRecording}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
                highContrast
                  ? 'bg-yellow-400 text-black hover:bg-yellow-300'
                  : 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
              }`}
            >
              {isTranscribing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t.voiceTranscribing}</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  <span>{t.voiceStart}</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#991B1B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.voiceStop}</span>
            </button>
          )}
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs cursor-pointer">
        <input
          type="checkbox"
          checked={attachAsEvidence}
          onChange={(e) => onAttachEvidenceChange(e.target.checked)}
          className="h-4 w-4 rounded border-neutral-400"
        />
        <span>{t.attachAudioEvidence}</span>
      </label>

      {errorMsg && (
        <p role="alert" className="text-xs font-medium text-[#B91C1C]">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
