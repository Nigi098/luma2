import { Volume2, VolumeX } from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode } from '../types';

interface ReadAloudButtonProps {
  text: string;
  language: LanguageCode;
  label?: string;
  className?: string;
}

export function ReadAloudButton({
  text,
  language,
  label,
  className = '',
}: ReadAloudButtonProps) {
  const { isSpeaking, speakText, stopSpeaking, highContrast } = useAccessibility();
  const t = TRANSLATIONS[language];

  const handleClick = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      void speakText(text, language);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isSpeaking ? t.stopReading : label || t.readAloud}
      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
        highContrast
          ? 'border-white bg-black text-white hover:bg-neutral-900'
          : 'border-[#D9D4CB] bg-white text-[#142420] hover:bg-[#F3F0EA]'
      } ${className}`}
    >
      {isSpeaking ? (
        <>
          <VolumeX className="h-4 w-4" aria-hidden="true" />
          <span>{t.stopReading}</span>
        </>
      ) : (
        <>
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <span>{label || t.readAloud}</span>
        </>
      )}
    </button>
  );
}
