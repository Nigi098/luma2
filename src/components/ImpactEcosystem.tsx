import { HeartHandshake, Laptop, ShieldCheck, Stethoscope } from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode } from '../types';
import { ReadAloudButton } from './ReadAloudButton';

interface ImpactEcosystemProps {
  language: LanguageCode;
}

export function ImpactEcosystem({ language }: ImpactEcosystemProps) {
  const { highContrast } = useAccessibility();
  const t = TRANSLATIONS[language];

  const surfaceClass = highContrast
    ? 'border-white bg-black text-white'
    : 'border-[#E5E1DA] bg-white text-[#142420]';
  const mutedClass = highContrast ? 'text-neutral-200' : 'text-[#4B5B56]';

  const pillars = [
    {
      title: '01. Survivor-Centered Discretion',
      icon: <ShieldCheck className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />,
      body: 'Disguised as an everyday Menstrual Cycle & Wellness Tracker with instant Quick Exit (Esc), zero localStorage retention for sensitive reports, and automatic PII scrubbing before AI triage.',
    },
    {
      title: '02. Elevating Ethiopian Women in Tech',
      icon: <Laptop className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />,
      body: 'Designed around local realities—5 Ethiopian languages (Amharic, Afar, Afaan Oromo, Tigrinya, English), low-stress voice-to-text, and accessible screen-reader & Read-Aloud support.',
    },
    {
      title: '03. Multi-Sector Care Ecosystem',
      icon: <Stethoscope className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />,
      body: 'Bridges One-Stop Health Centers (72-hour PEP care), trauma psychologists, women’s shelters (AWSAD), legal aid (EWLA), and specialized protection police under coded anonymous collaboration.',
    },
    {
      title: '04. Trauma-Informed Guardrails',
      icon: <HeartHandshake className="h-5 w-5 text-[#0F766E]" aria-hidden="true" />,
      body: 'Immediate crisis detection and deterministic safety fallbacks ensure urgent cases never fail silently and always surface verified Ethiopian emergency contacts.',
    },
  ];

  return (
    <div className="space-y-8">
      <section className="grid gap-8 lg:grid-cols-12 items-stretch">
        <div
          className={`lg:col-span-6 flex flex-col justify-between rounded-2xl border p-6 sm:p-8 ${surfaceClass}`}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-xs font-medium ${mutedClass}`}>
                About &amp; Social Impact · Ethiopia
              </p>
              <ReadAloudButton
                text={`${t.impactTitle}. ${t.impactSubtitle}`}
                language={language}
              />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-balance">
              {t.impactTitle}
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed ${mutedClass}`}>
              {t.impactSubtitle}
            </p>
          </div>

          <div className={`mt-6 border-t pt-4 text-xs ${mutedClass} border-[#E5E1DA]`}>
            Coordinated across Community Health · Legal Aid · Psychosocial Care ·
            Protection Units
          </div>
        </div>

        <div
          className={`lg:col-span-6 overflow-hidden rounded-2xl border ${surfaceClass}`}
        >
          <div className="relative h-64 lg:h-full min-h-[240px] w-full bg-[#EAE6DD]">
            <img
              src="/src/assets/images/impact_ethiopia_support_1796327827633.jpg"
              alt="Ethiopian women software engineers and community health advocates collaborating in a sunlit Addis Ababa studio"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <p className="text-xs font-medium opacity-90">
                Women in Tech · Community Safety Innovation
              </p>
              <p className="mt-1 text-sm font-semibold">
                Building calm, dignified digital infrastructure with and for Ethiopian women.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        {pillars.map((p) => (
          <article
            key={p.title}
            className={`rounded-2xl border p-6 space-y-3 ${surfaceClass}`}
          >
            <div className="flex items-center gap-2.5">
              {p.icon}
              <h3 className="font-display text-base font-bold">{p.title}</h3>
            </div>
            <p className={`text-sm leading-relaxed ${mutedClass}`}>{p.body}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
