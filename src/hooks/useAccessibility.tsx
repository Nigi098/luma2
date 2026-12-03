import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { LanguageCode } from '../types';

type TextScale = 1 | 1.15 | 1.3;

interface AccessibilityContextValue {
  highContrast: boolean;
  toggleHighContrast: () => void;
  textScale: TextScale;
  setTextScale: (scale: TextScale) => void;
  isSpeaking: boolean;
  speakText: (text: string, language: LanguageCode) => Promise<void>;
  stopSpeaking: () => void;
  announce: (msg: string) => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [highContrast, setHighContrast] = useState(false);
  const [textScale, setTextScaleState] = useState<TextScale>(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
  }, [highContrast]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${Math.round(16 * textScale)}px`;
  }, [textScale]);

  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakWithBrowserFallback = useCallback(
    (text: string, language: LanguageCode) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setIsSpeaking(false);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const langMap: Record<LanguageCode, string> = {
        en: 'en-US',
        am: 'am-ET',
        om: 'om-ET',
        ti: 'ti-ET',
        aa: 'en-US',
      };
      utterance.lang = langMap[language] || 'en-US';
      utterance.rate = 0.94;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    []
  );

  const speakText = useCallback(
    async (text: string, language: LanguageCode) => {
      if (!text.trim()) return;
      stopSpeaking();
      setIsSpeaking(true);

      try {
        const res = await fetch('/api/tts/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, language }),
        });
        if (!res.ok) {
          throw new Error('TTS endpoint unavailable');
        }
        const data = (await res.json()) as { base64Wav?: string };
        if (!data.base64Wav) {
          throw new Error('Empty audio payload');
        }
        const audio = new Audio(`data:audio/wav;base64,${data.base64Wav}`);
        audioRef.current = audio;
        audio.onended = () => {
          audioRef.current = null;
          setIsSpeaking(false);
        };
        audio.onerror = () => {
          audioRef.current = null;
          speakWithBrowserFallback(text, language);
        };
        await audio.play();
      } catch {
        speakWithBrowserFallback(text, language);
      }
    },
    [speakWithBrowserFallback, stopSpeaking]
  );

  const toggleHighContrast = useCallback(() => {
    setHighContrast((prev) => !prev);
  }, []);

  const setTextScale = useCallback((scale: TextScale) => {
    setTextScaleState(scale);
  }, []);

  const announce = useCallback((msg: string) => {
    setAnnouncement('');
    requestAnimationFrame(() => setAnnouncement(msg));
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [stopSpeaking]);

  return (
    <AccessibilityContext.Provider
      value={{
        highContrast,
        toggleHighContrast,
        textScale,
        setTextScale,
        isSpeaking,
        speakText,
        stopSpeaking,
        announce,
      }}
    >
      {children}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used inside AccessibilityProvider');
  }
  return ctx;
}
