import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Droplets,
  HeartHandshake,
  Leaf,
  Lock,
  Sparkles,
} from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';
import { TRANSLATIONS } from '../i18n/translations';
import type { CycleDayLog, LanguageCode, WorkspaceTab } from '../types';
import { ReadAloudButton } from './ReadAloudButton';

const CYCLE_STORAGE_KEY = 'tenacycle_benign_logs_v1';

interface CycleCalendarHomeProps {
  language: LanguageCode;
  onEnterSupport: (tab?: WorkspaceTab) => void;
}

function formatDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getInitialLogs(): Record<string, CycleDayLog> {
  try {
    const raw = localStorage.getItem(CYCLE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, CycleDayLog>;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const defaults: Record<string, CycleDayLog> = {};
  [1, 2, 3, 4].forEach((d, i) => {
    const key = formatDateKey(y, m, d);
    defaults[key] = {
      dateKey: key,
      flow: i === 1 || i === 2 ? 'medium' : 'light',
      symptoms: i === 1 ? ['Cramps'] : [],
      note: i === 0 ? 'Warm ginger tea and rest' : '',
    };
  });
  return defaults;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CycleCalendarHome({
  language,
  onEnterSupport,
}: CycleCalendarHomeProps) {
  const { highContrast, announce } = useAccessibility();
  const t = TRANSLATIONS[language];

  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(
    formatDateKey(today.getFullYear(), today.getMonth(), today.getDate())
  );
  const [logs, setLogs] = useState<Record<string, CycleDayLog>>(getInitialLogs);
  const [savedNotice, setSavedNotice] = useState(false);

  const selectedLog: CycleDayLog = logs[selectedKey] || {
    dateKey: selectedKey,
    flow: 'none',
    symptoms: [],
    note: '',
  };

  const monthLabel = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonth]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateKey: string | null }> = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, dateKey: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, dateKey: formatDateKey(viewYear, viewMonth, d) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  // Estimate cycle metrics from logged period days
  const cycleStats = useMemo(() => {
    const flowDates = Object.values(logs)
      .filter((l) => l.flow !== 'none')
      .map((l) => l.dateKey)
      .sort();
    const lastPeriodStart = flowDates.length > 0 ? flowDates[0] : formatDateKey(today.getFullYear(), today.getMonth(), 1);
    const startDate = new Date(lastPeriodStart + 'T00:00:00');
    const diffDays = Math.max(
      1,
      Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
    );
    const cycleDay = ((diffDays - 1) % 28) + 1;
    const daysUntilNext = 28 - cycleDay;
    const nextDate = new Date(today.getTime() + daysUntilNext * 86400000);
    return {
      cycleDay,
      nextPeriodFormatted: nextDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      fertileWindow: 'Days 12 – 16',
    };
  }, [logs, today]);

  const updateSelectedLog = (patch: Partial<CycleDayLog>) => {
    setLogs((prev) => {
      const current = prev[selectedKey] || {
        dateKey: selectedKey,
        flow: 'none',
        symptoms: [],
        note: '',
      };
      const updated = { ...prev, [selectedKey]: { ...current, ...patch } };
      try {
        localStorage.setItem(CYCLE_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage quota errors
      }
      return updated;
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const toggleSymptom = (symptom: string) => {
    const exists = selectedLog.symptoms.includes(symptom);
    const next = exists
      ? selectedLog.symptoms.filter((s) => s !== symptom)
      : [...selectedLog.symptoms, symptom];
    updateSelectedLog({ symptoms: next });
  };

  const handleMonthStep = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    announce(`Calendar moved to ${next.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`);
  };

  const handleGridKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    day: number
  ) => {
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    let targetDay: number | null = null;
    if (e.key === 'ArrowRight') targetDay = Math.min(daysInMonth, day + 1);
    if (e.key === 'ArrowLeft') targetDay = Math.max(1, day - 1);
    if (e.key === 'ArrowDown') targetDay = Math.min(daysInMonth, day + 7);
    if (e.key === 'ArrowUp') targetDay = Math.max(1, day - 7);
    if (targetDay !== null) {
      e.preventDefault();
      const nextKey = formatDateKey(viewYear, viewMonth, targetDay);
      setSelectedKey(nextKey);
      const btn = document.querySelector<HTMLButtonElement>(
        `[data-date-key="${nextKey}"]`
      );
      btn?.focus();
    }
  };

  const surfaceClass = highContrast
    ? 'border-white bg-black text-white'
    : 'border-[#E5E1DA] bg-white text-[#142420]';

  const mutedTextClass = highContrast ? 'text-neutral-200' : 'text-[#4B5B56]';

  const symptomOptions = [
    { id: 'Cramps', label: t.symptomCramps },
    { id: 'Fatigue', label: t.symptomFatigue },
    { id: 'Headache', label: t.symptomHeadache },
    { id: 'Mood Shift', label: t.symptomMood },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-10">
      {/* Hero Banner: Calm Menstrual Cycle & Wellness */}
      <section className="grid gap-8 lg:grid-cols-12 items-stretch">
        <div
          className={`lg:col-span-7 flex flex-col justify-between rounded-2xl border p-6 sm:p-8 ${surfaceClass}`}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className={`text-xs font-medium ${mutedTextClass}`}>
                {t.brandName} · Personal Health &amp; Cycle Journal
              </p>
              <ReadAloudButton
                text={`${t.cycleHeroTitle}. ${t.cycleHeroSubtitle}`}
                language={language}
              />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              {t.cycleHeroTitle}
            </h1>
            <p className={`max-w-2xl text-base leading-relaxed ${mutedTextClass}`}>
              {t.cycleHeroSubtitle}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t pt-6 border-[#E5E1DA]">
            <div>
              <div className={`text-xs ${mutedTextClass}`}>{t.cycleDayLabel}</div>
              <div className="mt-1 font-mono-tabular text-2xl font-bold">
                Day {cycleStats.cycleDay}
              </div>
            </div>
            <div>
              <div className={`text-xs ${mutedTextClass}`}>{t.nextPeriodLabel}</div>
              <div className="mt-1 font-mono-tabular text-xl font-semibold">
                {cycleStats.nextPeriodFormatted}
              </div>
            </div>
            <div>
              <div className={`text-xs ${mutedTextClass}`}>{t.fertileWindowLabel}</div>
              <div className="mt-1 font-mono-tabular text-lg font-semibold">
                {cycleStats.fertileWindow}
              </div>
            </div>
            <div>
              <div className={`text-xs ${mutedTextClass}`}>{t.avgCycleLabel}</div>
              <div className="mt-1 font-mono-tabular text-xl font-semibold">
                28 Days
              </div>
            </div>
          </div>
        </div>

        <div
          className={`lg:col-span-5 overflow-hidden rounded-2xl border ${surfaceClass}`}
        >
          <div className="relative h-64 lg:h-full min-h-[240px] w-full bg-[#EAE6DD]">
            <img
              src="/src/assets/images/hero_wellness_botanical_1796327828420.jpg"
              alt="Calm morning tea, eucalyptus leaves, and wellness journal on warm stone"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <p className="text-xs font-medium opacity-90">
                Daily Rhythm · Local Device Privacy
              </p>
              <p className="mt-1 text-sm font-semibold">
                Cycle logs stay strictly on your device.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Calendar + Day Entry Split */}
      <section
        id="cycle-calendar"
        className="grid gap-8 lg:grid-cols-12 items-start"
      >
        {/* Interactive Calendar Grid */}
        <div
          className={`lg:col-span-7 rounded-2xl border p-5 sm:p-6 ${surfaceClass}`}
        >
          <div className="flex items-center justify-between gap-4 pb-5">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold">{monthLabel}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleMonthStep(-1)}
                aria-label="Previous month"
                className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border cursor-pointer ${
                  highContrast
                    ? 'border-white hover:bg-neutral-900'
                    : 'border-[#D5CFC5] hover:bg-[#F5F2EC]'
                }`}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleMonthStep(1)}
                aria-label="Next month"
                className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border cursor-pointer ${
                  highContrast
                    ? 'border-white hover:bg-neutral-900'
                    : 'border-[#D5CFC5] hover:bg-[#F5F2EC]'
                }`}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            role="grid"
            aria-label={`Menstrual cycle calendar for ${monthLabel}`}
            className="grid grid-cols-7 gap-1.5 sm:gap-2"
          >
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                role="columnheader"
                className={`pb-2 text-center text-xs font-semibold ${mutedTextClass}`}
              >
                {wd}
              </div>
            ))}

            {calendarCells.map((cell, index) => {
              if (!cell.day || !cell.dateKey) {
                return <div key={`empty-${index}`} className="h-12 sm:h-14" />;
              }

              const log = logs[cell.dateKey];
              const hasPeriod = log && log.flow !== 'none';
              const hasSymptoms = log && log.symptoms.length > 0;
              const isSelected = cell.dateKey === selectedKey;
              const isToday =
                cell.dateKey ===
                formatDateKey(
                  today.getFullYear(),
                  today.getMonth(),
                  today.getDate()
                );

              const ariaDesc = `${monthLabel} day ${cell.day}${
                hasPeriod ? `, period flow ${log.flow}` : ''
              }${hasSymptoms ? `, symptoms: ${log.symptoms.join(', ')}` : ''}${
                isToday ? ', today' : ''
              }`;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  data-date-key={cell.dateKey}
                  onClick={() => setSelectedKey(cell.dateKey!)}
                  onKeyDown={(e) => handleGridKeyDown(e, cell.day!)}
                  aria-label={ariaDesc}
                  aria-pressed={isSelected}
                  className={`relative flex h-12 sm:h-14 flex-col items-center justify-center rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? highContrast
                        ? 'border-yellow-400 bg-yellow-400 text-black font-bold'
                        : 'border-[#0F766E] bg-[#0F766E] text-white font-bold'
                      : hasPeriod
                      ? highContrast
                        ? 'border-white bg-neutral-800 text-white'
                        : 'border-[#E6C5CB] bg-[#FBF1F3] text-[#7D2E3F]'
                      : highContrast
                      ? 'border-neutral-700 bg-black text-white hover:border-white'
                      : 'border-[#EAE6DD] bg-[#FAF9F6] text-[#142420] hover:bg-[#EFECE4]'
                  }`}
                >
                  <span className="font-mono-tabular">{cell.day}</span>
                  <div className="mt-0.5 flex items-center gap-1 text-[10px]">
                    {hasPeriod && (
                      <Droplets
                        className="h-3 w-3"
                        aria-hidden="true"
                      />
                    )}
                    {isToday && !hasPeriod && (
                      <span className="font-semibold">Today</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div
            className={`mt-5 flex flex-wrap items-center gap-5 border-t pt-4 text-xs ${mutedTextClass} border-[#E5E1DA]`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Droplets className="h-3.5 w-3.5 text-[#9D3C50]" aria-hidden="true" />
              Period Flow Logged
            </span>
            <span>Selected Date: {selectedKey}</span>
            <span>Use Arrow keys to move across days</span>
          </div>
        </div>

        {/* Selected Day Entry Form */}
        <div
          id="cycle-log"
          className={`lg:col-span-5 rounded-2xl border p-5 sm:p-6 space-y-5 ${surfaceClass}`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold">
                {t.logPeriodTitle}
              </h2>
              <p className={`font-mono-tabular text-xs ${mutedTextClass}`}>
                {selectedKey}
              </p>
            </div>
            {savedNotice && (
              <span className="text-xs font-semibold text-[#0F766E]">
                Saved locally
              </span>
            )}
          </div>

          {/* Flow Intensity */}
          <div>
            <p className="mb-2 text-xs font-semibold">{t.flowLabel}</p>
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  ['none', t.flowNone],
                  ['light', t.flowLight],
                  ['medium', t.flowMedium],
                  ['heavy', t.flowHeavy],
                ] as const
              ).map(([flowKey, flowLabel]) => {
                const active = selectedLog.flow === flowKey;
                return (
                  <button
                    key={flowKey}
                    type="button"
                    onClick={() => updateSelectedLog({ flow: flowKey })}
                    aria-pressed={active}
                    className={`rounded-lg border px-2 py-2.5 text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? highContrast
                          ? 'border-yellow-400 bg-yellow-400 text-black font-bold'
                          : 'border-[#9D3C50] bg-[#9D3C50] text-white'
                        : highContrast
                        ? 'border-white bg-black text-white hover:bg-neutral-900'
                        : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420] hover:bg-[#EFECE4]'
                    }`}
                  >
                    {flowLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Symptoms */}
          <div>
            <p className="mb-2 text-xs font-semibold">{t.symptomsLabel}</p>
            <div className="grid grid-cols-2 gap-2">
              {symptomOptions.map((sym) => {
                const active = selectedLog.symptoms.includes(sym.id);
                return (
                  <button
                    key={sym.id}
                    type="button"
                    onClick={() => toggleSymptom(sym.id)}
                    aria-pressed={active}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium text-left cursor-pointer transition-colors ${
                      active
                        ? highContrast
                          ? 'border-white bg-white text-black font-semibold'
                          : 'border-[#0F766E] bg-[#E6F4F1] text-[#0F766E] font-semibold'
                        : highContrast
                        ? 'border-neutral-700 bg-black text-white hover:border-white'
                        : 'border-[#D5CFC5] bg-white text-[#142420] hover:bg-[#F5F2EC]'
                    }`}
                  >
                    {sym.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Wellness Note */}
          <div>
            <label
              htmlFor="cycle-wellness-note"
              className="mb-1.5 block text-xs font-semibold"
            >
              {t.wellnessNoteLabel}
            </label>
            <textarea
              id="cycle-wellness-note"
              rows={3}
              value={selectedLog.note}
              onChange={(e) => updateSelectedLog({ note: e.target.value })}
              placeholder={t.wellnessNotePlaceholder}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm ${
                highContrast
                  ? 'border-white bg-black text-white placeholder:text-neutral-400'
                  : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420] placeholder:text-[#768580]'
              }`}
            />
          </div>
        </div>
      </section>

      {/* Wellness Guide + Subtle Discreet Support Entry */}
      <section
        id="wellness-guide"
        className="grid gap-8 md:grid-cols-2 items-stretch"
      >
        <div
          className={`flex flex-col justify-between rounded-2xl border p-6 space-y-4 ${surfaceClass}`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold">
                <Leaf className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                {t.dailyWellnessTitle}
              </span>
              <ReadAloudButton text={t.dailyWellnessTip} language={language} />
            </div>
            <p className={`text-sm leading-relaxed ${mutedTextClass}`}>
              {t.dailyWellnessTip}
            </p>
          </div>
          <div className={`border-t pt-4 text-xs ${mutedTextClass} border-[#E5E1DA]`}>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Cycle reminders and wellness notes are stored locally on this browser only.
            </span>
          </div>
        </div>

        {/* Subtle, calm support gateway */}
        <div
          className={`flex flex-col justify-between rounded-2xl border p-6 space-y-4 ${surfaceClass}`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold">
                <HeartHandshake
                  className="h-4 w-4 text-[#0F766E]"
                  aria-hidden="true"
                />
                {t.subtleSupportTitle}
              </span>
              <span className={`inline-flex items-center gap-1 text-xs ${mutedTextClass}`}>
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                No account required
              </span>
            </div>
            <p className={`text-sm leading-relaxed ${mutedTextClass}`}>
              {t.subtleSupportBody}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onEnterSupport('intake')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                highContrast
                  ? 'bg-white text-black hover:bg-neutral-200'
                  : 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
              }`}
            >
              {t.openSupportWorkspace}
            </button>
            <button
              type="button"
              onClick={() => onEnterSupport('portal')}
              className={`rounded-lg border px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                highContrast
                  ? 'border-white text-white hover:bg-neutral-900'
                  : 'border-[#D5CFC5] text-[#142420] hover:bg-[#F5F2EC]'
              }`}
            >
              {t.tabPortal}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
