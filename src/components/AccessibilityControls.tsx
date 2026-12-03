import { Contrast, Globe, Type } from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode } from '../types';

interface AccessibilityControlsProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
}

export function AccessibilityControls({
  language,
  onLanguageChange,
}: AccessibilityControlsProps) {
  const { highContrast, toggleHighContrast, textScale, setTextScale, announce } =
    useAccessibility();
  const t = TRANSLATIONS[language];

  return (
    <section
      aria-label={t.accessibilityTitle}
      className={`border-b transition-colors ${
        highContrast
          ? 'border-white bg-black text-white'
          : 'border-[#E5E1DA] bg-[#F5F2EC] text-[#142420]'
      }`}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
          <label htmlFor="global-lang-select" className="text-xs font-medium">
            {t.languageLabel}:
          </label>
          <select
            id="global-lang-select"
            value={language}
            onChange={(e) => {
              const next = e.target.value as LanguageCode;
              onLanguageChange(next);
              announce(`Language changed to ${next}`);
            }}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
              highContrast
                ? 'border-white bg-black text-white'
                : 'border-[#D5CFC5] bg-white text-[#142420]'
            }`}
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName} ({lang.englishName})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              toggleHighContrast();
              announce(
                highContrast
                  ? 'Standard contrast enabled'
                  : 'High contrast mode enabled'
              );
            }}
            aria-pressed={highContrast}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              highContrast
                ? 'border-yellow-400 bg-yellow-400 text-black'
                : 'border-[#D5CFC5] bg-white text-[#142420] hover:bg-[#EBE7DF]'
            }`}
          >
            <Contrast className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.highContrast}</span>
          </button>

          <div
            role="group"
            aria-label={t.textSize}
            className={`inline-flex items-center rounded-md border p-0.5 ${
              highContrast
                ? 'border-white bg-black'
                : 'border-[#D5CFC5] bg-white'
            }`}
          >
            <Type className="mx-1.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {([1, 1.15, 1.3] as const).map((scale, idx) => {
              const labels = ['A', 'A+', 'A++'];
              const active = textScale === scale;
              return (
                <button
                  key={scale}
                  type="button"
                  onClick={() => setTextScale(scale)}
                  aria-pressed={active}
                  aria-label={`${t.textSize} ${labels[idx]}`}
                  className={`rounded px-2 py-0.5 text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? highContrast
                        ? 'bg-white text-black'
                        : 'bg-[#0F766E] text-white'
                      : highContrast
                      ? 'text-white hover:bg-neutral-800'
                      : 'text-[#4B5B56] hover:text-[#142420]'
                  }`}
                >
                  {labels[idx]}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
