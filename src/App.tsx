import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Eye } from 'lucide-react';
import { AccessibilityControls } from './components/AccessibilityControls';
import { ActionTakersPortal } from './components/ActionTakersPortal';
import { CycleCalendarHome } from './components/CycleCalendarHome';
import { ImpactEcosystem } from './components/ImpactEcosystem';
import { ReturningPortal } from './components/ReturningPortal';
import { SafetyPlansView } from './components/SafetyPlansView';
import { SupportIntake } from './components/SupportIntake';
import { TopBar } from './components/TopBar';
import { WitnessUpload } from './components/WitnessUpload';
import { AdminDashboard } from './components/AdminDashboard';
import { DonationView } from './components/DonationView';
import { EnatBankView } from './components/EnatBankView';
import { AccessibilityProvider, useAccessibility } from './hooks/useAccessibility';
import { TRANSLATIONS } from './i18n/translations';
import type {
  HelplineContact,
  LanguageCode,
  PublicCaseView,
  SectorRole,
  SupportAnalysis,
  WorkspaceTab,
} from './types';

function AppShell() {
  const { highContrast, stopSpeaking } = useAccessibility();
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [mode, setMode] = useState<'calendar' | 'support' | 'admin' | 'donation' | 'enat-bank'>('calendar');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('intake');
  const [panicHidden, setPanicHidden] = useState(false);

  // Sensitive session state held strictly in React memory (never persisted in localStorage)
  const [messageDraft, setMessageDraft] = useState('');
  const [submittedResult, setSubmittedResult] = useState<{
    caseCode: string;
    pin: string;
    redactionCount: number;
    analysis: SupportAnalysis;
    helplines: HelplineContact[];
  } | null>(null);
  const [portalCreds, setPortalCreds] = useState({ caseCode: '', pin: '' });
  const [portalCase, setPortalCase] = useState<PublicCaseView | null>(null);
  const [responderToken, setResponderToken] = useState<string | null>(null);
  const [responderRole, setResponderRole] = useState<SectorRole | null>(null);

  const t = TRANSLATIONS[language];

  const handleQuickExit = useCallback(() => {
    stopSpeaking();
    setMessageDraft('');
    setSubmittedResult(null);
    setPortalCreds({ caseCode: '', pin: '' });
    setPortalCase(null);
    setResponderToken(null);
    setResponderRole(null);
    setPanicHidden(false);
    setMode('calendar');
    try {
      sessionStorage.clear();
    } catch {
      // ignore
    }
    window.location.replace(window.location.pathname || '/');
  }, [stopSpeaking]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mode === 'support') {
        e.preventDefault();
        handleQuickExit();
      } else if (e.shiftKey && (e.key === 'S' || e.key === 's') && mode === 'calendar') {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
        ) {
          return;
        }
        e.preventDefault();
        setMode('support');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, handleQuickExit]);

  const handleNavigateCalendar = (sectionId?: string) => {
    setMode('calendar');
    setPanicHidden(false);
    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const handleEnterSupport = (tab: WorkspaceTab = 'intake') => {
    setActiveTab(tab);
    setMode('support');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Secondary Panic-Hide Cover Screen (harmless study/tea notes overlay)
  if (panicHidden) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] text-[#142420] flex flex-col items-center justify-center p-6 text-center space-y-6">
        <div className="max-w-md space-y-3">
          <h1 className="font-display text-2xl font-bold">
            Daily Hydration &amp; Herbal Tea Notes
          </h1>
          <p className="text-sm text-[#4B5B56] leading-relaxed">
            Recommended daily water intake: 2.0 liters. Warm ginger and
            chamomile infusions support gentle digestion and rest.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPanicHidden(false)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#D5CFC5] bg-white px-4 py-2 text-xs font-medium cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Resume</span>
          </button>
          <button
            type="button"
            onClick={handleQuickExit}
            className="rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            {t.backToCalendar}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors ${
        highContrast
          ? 'bg-black text-white'
          : 'bg-[#FAF9F6] text-[#142420]'
      }`}
    >
      <TopBar
        mode={mode === 'calendar' ? 'calendar' : 'support'}
        language={language}
        activeTab={activeTab}
        onNavigateCalendar={handleNavigateCalendar}
        onEnterSupport={handleEnterSupport}
        onQuickExit={handleQuickExit}
        onPanicHide={() => setPanicHidden(true)}
      />

      {mode === 'admin' && (
        <AdminDashboard onBackHome={() => setMode('calendar')} />
      )}
      {mode === 'donation' && (
        <DonationView onBackHome={() => setMode('calendar')} />
      )}
      {mode === 'enat-bank' && (
        <EnatBankView onBack={() => setMode('support')} />
      )}

      <AccessibilityControls
        language={language}
        onLanguageChange={setLanguage}
      />

      {mode === 'calendar' ? (
        <CycleCalendarHome
          language={language}
          onEnterSupport={handleEnterSupport}
        />
      ) : (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 space-y-6">
          {/* Workspace Toolbar & Segmented Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Support workspace sections"
              className={`flex flex-wrap items-center gap-1.5 rounded-xl border p-1.5 ${
                highContrast
                  ? 'border-white bg-black'
                  : 'border-[#E5E1DA] bg-white'
              }`}
            >
              {(
                [
                  ['intake', t.tabIntake],
                  ['portal', t.tabPortal],
                  ['safety', t.tabSafety],
                  ['witness', t.tabWitness],
                  ['responders', t.tabResponders],
                  ['impact', t.tabImpact],
                ] as const
              ).map(([tabKey, label]) => {
                const active = activeTab === tabKey;
                return (
                  <button
                    key={tabKey}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tabKey)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? highContrast
                          ? 'bg-yellow-400 text-black'
                          : 'bg-[#0F766E] text-white'
                        : highContrast
                        ? 'text-white hover:bg-neutral-900'
                        : 'text-[#4B5B56] hover:text-[#142420] hover:bg-[#F5F2EC]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => handleNavigateCalendar()}
              className="inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.backToCalendar}</span>
            </button>
          </div>

          {/* Active Workspace View */}
          {activeTab === 'intake' && (
            <SupportIntake
              language={language}
              messageDraft={messageDraft}
              onMessageDraftChange={setMessageDraft}
              submittedResult={submittedResult}
              onSubmittedResultChange={setSubmittedResult}
            />
          )}

          {activeTab === 'portal' && (
            <ReturningPortal
              language={language}
              activeCase={portalCase}
              credentials={portalCreds}
              onCredentialsChange={setPortalCreds}
              onActiveCaseChange={setPortalCase}
            />
          )}

          {activeTab === 'safety' && <SafetyPlansView language={language} />}

          {activeTab === 'witness' && <WitnessUpload language={language} />}

          {activeTab === 'responders' && (
            <ActionTakersPortal
              language={language}
              token={responderToken}
              role={responderRole}
              onAuthSuccess={(tok, r) => {
                setResponderToken(tok);
                setResponderRole(r);
              }}
              onLogout={() => {
                setResponderToken(null);
                setResponderRole(null);
              }}
            />
          )}

          {activeTab === 'impact' && <ImpactEcosystem language={language} />}
        </main>
      )}

      <footer
        className={`mt-12 border-t py-6 text-xs ${
          highContrast
            ? 'border-white bg-black text-neutral-300'
            : 'border-[#E5E1DA] bg-white text-[#4B5B56]'
        }`}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <span>
            {t.brandName} · Confidential Women’s Wellness &amp; Support (Ethiopia)
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span>Emergency: Police 911 · Red Cross 907 · EWLA 7711</span>
            {mode === 'calendar' && (
              <button
                type="button"
                onClick={() => handleEnterSupport('safety')}
                className="underline underline-offset-4 cursor-pointer"
              >
                {t.navResources}
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AccessibilityProvider>
      <AppShell />
    </AccessibilityProvider>
  );
}
