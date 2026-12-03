import { useEffect, useState } from 'react';
import { PhoneCall, ShieldAlert } from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';
import { TRANSLATIONS } from '../i18n/translations';
import type { HelplineContact, LanguageCode } from '../types';
import { ReadAloudButton } from './ReadAloudButton';

interface SafetyPlansViewProps {
  language: LanguageCode;
}

const DEFAULT_HELPLINES: HelplineContact[] = [
  {
    id: 'police-911',
    name: 'Ethiopia Federal & Addis Ababa Police Emergency',
    phone: '911',
    description: 'Immediate police dispatch for active physical danger or threats.',
    availability: '24/7 Toll-Free',
    sector: 'POLICE',
  },
  {
    id: 'red-cross-907',
    name: 'Ethiopian Red Cross Ambulance',
    phone: '907',
    description: 'Emergency medical transport and trauma first response.',
    availability: '24/7 Toll-Free',
    sector: 'AMBULANCE',
  },
  {
    id: 'awsad',
    name: 'AWSAD (Association for Women’s Sanctuary and Development)',
    phone: '+251 11 667 2290',
    description: 'Confidential safe houses, psychological care, and survivor shelter support.',
    availability: 'Helpline & Shelter Intake',
    sector: 'SHELTER_LEGAL',
  },
  {
    id: 'gandhi-onestop',
    name: 'Gandhi Memorial Hospital One-Stop Center',
    phone: '+251 91 072 1145',
    description: '24/7 medical care, PEP within 72 hours, forensic support, and counseling.',
    availability: '24/7 One-Stop Center',
    sector: 'MEDICAL',
  },
  {
    id: 'ewla-7711',
    name: 'EWLA (Ethiopian Women Lawyers Association)',
    phone: '7711',
    description: 'Free confidential legal advice, protection orders, and representation.',
    availability: 'Toll-Free Legal Helpline',
    sector: 'SHELTER_LEGAL',
  },
];

export function SafetyPlansView({ language }: SafetyPlansViewProps) {
  const { highContrast } = useAccessibility();
  const t = TRANSLATIONS[language];
  const [helplines, setHelplines] = useState<HelplineContact[]>(DEFAULT_HELPLINES);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    fetch('/api/helplines')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.helplines?.length) {
          setHelplines(data.helplines);
        }
      })
      .catch(() => {
        // fallback already loaded
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleStep = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const surfaceClass = highContrast
    ? 'border-white bg-black text-white'
    : 'border-[#E5E1DA] bg-white text-[#142420]';
  const mutedClass = highContrast ? 'text-neutral-200' : 'text-[#4B5B56]';

  return (
    <div className="space-y-8">
      <div className={`rounded-2xl border p-6 space-y-3 ${surfaceClass}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="font-display text-2xl font-bold">{t.safetyTitle}</h2>
            <p className={`text-sm leading-relaxed ${mutedClass}`}>
              {t.safetySubtitle}
            </p>
          </div>
          <ReadAloudButton
            text={`${t.safetyTitle}. ${t.safetySubtitle}. ${t.aiDisclaimer}`}
            language={language}
          />
        </div>

        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
            highContrast
              ? 'border-yellow-400 bg-neutral-950 text-yellow-200'
              : 'border-[#E5E1DA] bg-[#FAF9F6] text-[#4B5B56]'
          }`}
        >
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t.aiDisclaimer}</span>
        </div>
      </div>

      {/* Verified Helplines */}
      <section aria-labelledby="helplines-heading" className="space-y-4">
        <h3 id="helplines-heading" className="font-display text-lg font-bold">
          {t.helplinesTitle}
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {helplines.map((h) => (
            <div
              key={h.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 space-y-4 ${surfaceClass}`}
            >
              <div className="space-y-2">
                <p className={`text-xs font-medium ${mutedClass}`}>
                  {h.availability} · {h.sector.replace('_', ' ')}
                </p>
                <h4 className="font-display text-base font-semibold">{h.name}</h4>
                <p className={`text-sm leading-relaxed ${mutedClass}`}>
                  {h.description}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <a
                  href={`tel:${h.phone.replace(/\s+/g, '')}`}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
                    h.sector === 'POLICE' || h.sector === 'AMBULANCE'
                      ? 'bg-[#B91C1C] text-white hover:bg-[#991B1B]'
                      : highContrast
                      ? 'bg-white text-black'
                      : 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
                  }`}
                >
                  <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-mono-tabular">{h.phone}</span>
                </a>
                <ReadAloudButton
                  text={`${h.name}. Phone: ${h.phone}. ${h.description}`}
                  language={language}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tailored Ethiopia Safety Plans */}
      <section aria-labelledby="plans-heading" className="space-y-4">
        <h3 id="plans-heading" className="font-display text-lg font-bold">
          Step-by-Step Safety Plans
        </h3>
        <div className="grid gap-6 md:grid-cols-2">
          {t.safetyPlans.map((plan) => {
            const fullPlanText = `${plan.title}. ${plan.summary}. ${plan.steps.join(' ')}`;
            return (
              <article
                key={plan.id}
                className={`rounded-2xl border p-6 space-y-4 ${surfaceClass}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h4 className="font-display text-base font-bold">
                      {plan.title}
                    </h4>
                    <p className={`mt-1 text-xs ${mutedClass}`}>{plan.summary}</p>
                  </div>
                  <ReadAloudButton text={fullPlanText} language={language} />
                </div>

                <ul className="space-y-2.5">
                  {plan.steps.map((step, i) => {
                    const key = `${plan.id}-${i}`;
                    const checked = Boolean(checkedSteps[key]);
                    return (
                      <li key={key}>
                        <label className="flex items-start gap-2.5 text-sm leading-relaxed cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleStep(key)}
                            className="mt-1 h-4 w-4 shrink-0"
                          />
                          <span className={checked ? 'line-through opacity-65' : ''}>
                            {step}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
