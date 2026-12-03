import { EyeOff, LogOut } from 'lucide-react';
import { useAccessibility } from '../hooks/useAccessibility';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageCode, WorkspaceTab } from '../types';

interface TopBarProps {
  mode: 'calendar' | 'support';
  language: LanguageCode;
  activeTab: WorkspaceTab;
  onNavigateCalendar: (sectionId?: string) => void;
  onEnterSupport: (tab?: WorkspaceTab) => void;
  onQuickExit: () => void;
  onPanicHide: () => void;
}

export function TopBar({
  mode,
  language,
  activeTab,
  onNavigateCalendar,
  onEnterSupport,
  onQuickExit,
  onPanicHide,
}: TopBarProps) {
  const { highContrast } = useAccessibility();
  const t = TRANSLATIONS[language];

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors ${
        highContrast
          ? 'border-white bg-black text-white'
          : 'border-[#E5E1DA] bg-white/95 text-[#142420] backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigateCalendar()}
          className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer text-left"
        >
          {t.brandName}
        </button>

        {/* Zone 2: 4 concise single-line text nav links */}
        {mode === 'calendar' ? (
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => onNavigateCalendar('cycle-calendar')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navCalendar}
            </button>
            <button
              type="button"
              onClick={() => onNavigateCalendar('cycle-log')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navWellness}
            </button>
            <button
              type="button"
              onClick={() => onNavigateCalendar('wellness-guide')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navCycleLog}
            </button>
            <button
              type="button"
              onClick={() => onEnterSupport('intake')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navPrivateSupport}
            </button>
          </nav>
        ) : (
          <nav
            aria-label="Support navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
          >
            {(
              [
                ['intake', t.tabIntake],
                ['portal', t.tabPortal],
                ['safety', t.tabSafety],
                ['witness', t.tabWitness],
              ] as const
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => onEnterSupport(tabKey)}
                aria-current={activeTab === tabKey ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  activeTab === tabKey
                    ? 'underline underline-offset-4 font-semibold'
                    : 'opacity-80 hover:opacity-100 hover:underline underline-offset-4'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        )}

        {/* Zone 3: Primary action */}
        <div className="flex items-center gap-2 shrink-0">
          {mode === 'calendar' ? (
            <button
              type="button"
              onClick={() => onNavigateCalendar('cycle-log')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                highContrast
                  ? 'bg-white text-black hover:bg-neutral-200'
                  : 'bg-[#0F766E] text-white hover:bg-[#0D5E58]'
              }`}
            >
              {t.saveDayLog}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPanicHide}
                aria-label={t.panicHide}
                title={t.panicHide}
                className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  highContrast
                    ? 'border-white bg-black text-white hover:bg-neutral-900'
                    : 'border-[#D5CFC5] bg-[#FAF9F6] text-[#142420] hover:bg-[#EBE7DF]'
                }`}
              >
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.panicHide}</span>
              </button>
              <button
                type="button"
                onClick={onQuickExit}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#991B1B] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.quickExit} (Esc)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
