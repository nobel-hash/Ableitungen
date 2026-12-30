import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Award, LayoutDashboard, Sparkles, Volume2, VolumeX } from 'lucide-react';
import {
  computePlatformStats,
  getAdventDayByNumber,
  getAreaById
} from './data/curriculum2027';
import {
  initScormSession,
  resetLocalProgress,
  saveProgress
} from './scorm/scormService';
import { jingleBellsPlayer } from './audio/jingleBellsAudio';
import { SnowfallLayer, PineTreeOrnament } from './components/WinterBackdrop';
import SantaTransition from './components/SantaTransition';
import LanguageToggle from './components/LanguageToggle';
import { useLanguage } from './i18n/LanguageContext';
import Welcome from './pages/Welcome';
import AdventCalendarPage from './pages/AdventCalendarPage';
import AdventDay from './pages/AdventDay';
import NewYearCelebration from './pages/NewYearCelebration';
import Dashboard from './pages/Dashboard';
import ExercisePage from './pages/ExercisePage';
import Results from './pages/Results';

/**
 * Root Application Shell for „Ableitungen 2027“.
 * Manages the seamless story arc:
 *  - Welcome (2 choices)
 *  - Winter Advent Calendar (ONLY Days 20–24, preserving existing winter design)
 *  - Silvester Fireworks & HAPPY NEW YEAR 2027 celebration
 *  - Modern 2027 Learning Platform (Dashboard, Single-Task Exercises, Results)
 * Strictly persists every action to SCORM 1.2 (or LocalStorage fallback outside Moodle).
 */
export default function App() {
  const initRef = useRef(null);
  if (!initRef.current) {
    initRef.current = initScormSession();
  }

  const { tr } = useLanguage();
  const [scormMode] = useState(() => initRef.current.mode);
  const [appState, setAppState] = useState(() => initRef.current.state);
  const [santaDayNum, setSantaDayNum] = useState(null);
  const [retryQueue, setRetryQueue] = useState(null);
  const [musicState, setMusicState] = useState(() => jingleBellsPlayer.getState());

  // Determine active visual theme: stays Winter Advent until AFTER New Year animation completes!
  const isNewYearTheme =
    appState.newYearDone &&
    (appState.view === 'learning-dashboard' ||
      appState.view === 'exercise' ||
      appState.view === 'results');

  const isWelcomeScreen = appState.view === 'welcome';

  const isCelebrationOverlay =
    appState.view === 'fireworks' || appState.view === 'new-year';

  // Helper that updates state and persists immediately to SCORM / LocalStorage
  const updateAppState = useCallback((updater) => {
    setAppState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveProgress(next);
      return next;
    });
  }, []);

  // Subscribe to Silent Night piano player state
  useEffect(() => {
    const unsubscribe = jingleBellsPlayer.subscribe(setMusicState);
    return unsubscribe;
  }, []);

  // Toggle body class for dynamic theme switch (Winter Ice -> Modern 2027 Slate)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isNewYearTheme) {
      document.body.classList.add('theme-2027');
      // Stop Christmas piano automatically when entering 2027 platform
      jingleBellsPlayer.stopLoop();
    } else {
      document.body.classList.remove('theme-2027');
    }
  }, [isNewYearTheme]);

  // --- Navigation & Story Handlers ---
  const handleChooseAdvent = () => {
    updateAppState((prev) => ({
      ...prev,
      startChoice: 'advent',
      view: 'advent'
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChooseSkip2027 = () => {
    jingleBellsPlayer.stopLoop();
    updateAppState((prev) => ({
      ...prev,
      startChoice: 'skip2027',
      view: prev.newYearDone ? 'learning-dashboard' : 'fireworks'
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdventDay = (dayNumber) => {
    setSantaDayNum(dayNumber);
  };

  const handleSantaComplete = useCallback(() => {
    setSantaDayNum((dayNumber) => {
      if (dayNumber) {
        updateAppState((prev) => ({
          ...prev,
          view: 'advent-day',
          activeDay: dayNumber,
          activeDayTaskIdx: 0
        }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return null;
    });
  }, [updateAppState]);

  const handleSaveTaskResult = useCallback(
    (taskId, result) => {
      updateAppState((prev) => {
        const existing = prev.taskResults?.[taskId];
        const nextEarned = Math.max(
          existing ? existing.earnedPoints : 0,
          Number(result.earnedPoints) || 0
        );
        const maxPts = Number(result.maxPoints) || existing?.maxPoints || 10;
        const passed = Boolean(
          result.passed || existing?.passed || nextEarned >= Math.ceil(maxPts * 0.7)
        );
        const nextDrafts = { ...(prev.stepDrafts || {}) };
        delete nextDrafts[taskId];

        return {
          ...prev,
          taskResults: {
            ...(prev.taskResults || {}),
            [taskId]: {
              earnedPoints: nextEarned,
              maxPoints: maxPts,
              passed
            }
          },
          stepDrafts: nextDrafts
        };
      });
    },
    [updateAppState]
  );

  const handleSaveStepDraft = useCallback(
    (taskId, draft) => {
      updateAppState((prev) => ({
        ...prev,
        stepDrafts: {
          ...(prev.stepDrafts || {}),
          [taskId]: draft
        }
      }));
    },
    [updateAppState]
  );

  const handleDayCompleted = useCallback(
    (dayNumber) => {
      updateAppState((prev) => {
        const nextDays = Array.from(new Set([...(prev.completedDays || []), dayNumber])).sort(
          (a, b) => a - b
        );
        return {
          ...prev,
          completedDays: nextDays
        };
      });
    },
    [updateAppState]
  );

  const handleStartFireworks = useCallback(() => {
    jingleBellsPlayer.stopLoop();
    updateAppState((prev) => ({
      ...prev,
      view: prev.newYearDone ? 'learning-dashboard' : 'fireworks'
    }));
  }, [updateAppState]);

  const handleFireworksPhaseDone = useCallback(() => {
    updateAppState((prev) => ({
      ...prev,
      fireworksDone: true,
      view: 'new-year'
    }));
  }, [updateAppState]);

  const handleEnterNewYear = useCallback(() => {
    updateAppState((prev) => ({
      ...prev,
      fireworksDone: true,
      newYearDone: true,
      view: 'learning-dashboard'
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [updateAppState]);

  // --- Modern 2027 Learning Platform Navigation ---
  const handleStartArea = (areaId) => {
    const area = getAreaById(areaId);
    if (!area) return;
    setRetryQueue(null);
    const firstUnfinished =
      area.taskIds.find((id) => !appState.taskResults?.[id]) || area.taskIds[0];
    updateAppState((prev) => ({
      ...prev,
      activeAreaId: areaId,
      activeTaskId: firstUnfinished,
      view: 'exercise'
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSpecificTask = (areaId, taskId) => {
    setRetryQueue(null);
    updateAppState((prev) => ({
      ...prev,
      activeAreaId: areaId,
      activeTaskId: taskId,
      view: 'exercise'
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetryIncorrect = (incorrectIds) => {
    if (!incorrectIds || incorrectIds.length === 0) return;
    setRetryQueue(incorrectIds);
    updateAppState((prev) => ({
      ...prev,
      activeTaskId: incorrectIds[0],
      view: 'exercise'
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDashboard = () => {
    setRetryQueue(null);
    updateAppState((prev) => ({
      ...prev,
      view: 'learning-dashboard'
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenResults = () => {
    setRetryQueue(null);
    updateAppState((prev) => ({
      ...prev,
      view: 'results'
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetLocal = () => {
    const fresh = resetLocalProgress();
    setRetryQueue(null);
    setAppState(fresh);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stats = computePlatformStats(appState.taskResults, appState.newYearDone);
  const santaDayObj = santaDayNum ? getAdventDayByNumber(santaDayNum) : null;

  // Render clean graphic-free start selection before anything else
  if (isWelcomeScreen) {
    return (
      <Welcome
        onChooseAdvent={handleChooseAdvent}
        onChooseSkip2027={handleChooseSkip2027}
      />
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col relative transition-colors duration-500 ${
        isNewYearTheme ? 'text-[#0f172a]' : 'text-[#0c2138]'
      }`}
    >
      {/* Winter Snowfall ONLY during Advent views */}
      {!isNewYearTheme && !isCelebrationOverlay && <SnowfallLayer />}

      {/* Santa Transition Overlay when opening Advent Doors 20–24 */}
      {santaDayObj && (
        <SantaTransition dayObj={santaDayObj} onComplete={handleSantaComplete} />
      )}

      {/* Full-Screen Fireworks & Happy New Year 2027 Overlay */}
      {isCelebrationOverlay && (
        <NewYearCelebration
          initialPhase={appState.view === 'new-year' ? 'new-year' : 'fireworks'}
          onFireworksPhaseDone={handleFireworksPhaseDone}
          onEnterNewYear={handleEnterNewYear}
        />
      )}

      {/* Adaptive Sticky 3-Zone Header */}
      {!isCelebrationOverlay && (
        <header
          className={`sticky top-0 z-30 backdrop-blur-md border-b transition-colors duration-300 ${
            isNewYearTheme
              ? 'bg-white/92 border-[#e2e8f0]'
              : 'bg-[#f4f9fe]/90 border-[#cde0ef]'
          }`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            {/* Brand */}
            <button
              type="button"
              onClick={() => {
                if (isNewYearTheme) {
                  handleOpenDashboard();
                } else if (appState.view === 'advent-day') {
                  updateAppState((prev) => ({ ...prev, view: 'advent' }));
                }
              }}
              className="flex items-center gap-2.5 text-left cursor-pointer group"
            >
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isNewYearTheme
                    ? 'bg-[#1d4ed8] text-white'
                    : 'bg-[#0c2138] text-[#e5c478]'
                }`}
              >
                {isNewYearTheme ? (
                  <Sparkles className="w-4 h-4" />
                ) : (
                  <PineTreeOrnament className="w-4 h-4" />
                )}
              </span>
              <div>
                <span className="font-display text-base sm:text-lg font-bold tracking-tight block leading-none">
                  {isNewYearTheme
                    ? tr('Ableitungen 2027', 'Derivatives 2027')
                    : tr('Mathe-Adventskalender', 'Math Advent Calendar')}
                </span>
                <span className="text-[11px] text-[#64748b] block mt-0.5">
                  {isNewYearTheme
                    ? tr('Interaktive Differentialrechnung', 'Interactive Calculus')
                    : tr('Türchen 20–24 · Jahreswechsel 2027', 'Doors 20–24 · New Year 2027')}
                </span>
              </div>
            </button>

            {/* Center / Right Navigation */}
            <div className="flex items-center gap-2 sm:gap-3">
              {isNewYearTheme ? (
                <>
                  <button
                    type="button"
                    onClick={handleOpenDashboard}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${
                      appState.view === 'learning-dashboard'
                        ? 'bg-[#eff6ff] text-[#1d4ed8]'
                        : 'text-[#475569] hover:text-[#0f172a] hover:bg-[#f1f5f9]'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="hidden sm:inline">{tr('Dashboard', 'Dashboard')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenResults}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${
                      appState.view === 'results'
                        ? 'bg-[#eff6ff] text-[#1d4ed8]'
                        : 'text-[#475569] hover:text-[#0f172a] hover:bg-[#f1f5f9]'
                    }`}
                  >
                    <Award className="w-4 h-4" />
                    <span className="hidden sm:inline">{tr('Ergebnisse', 'Results')}</span>
                  </button>

                  <LanguageToggle variant="light" />

                  <span className="px-2.5 py-1 rounded-lg bg-[#f1f5f9] border border-[#cbd5e1] font-mono-tabular text-xs font-bold text-[#0f172a]">
                    {stats.totalEarned} / {stats.totalMax} {tr('Pkt.', 'pts')}
                  </span>
                </>
              ) : (
                <>
                  {/* Festive Stille Nacht Piano Toggle */}
                  <button
                    type="button"
                    onClick={() => jingleBellsPlayer.toggleMute()}
                    aria-label={
                      musicState.isPlaying
                        ? tr('Klaviermusik pausieren', 'Pause piano music')
                        : tr('Stille Nacht Piano abspielen', 'Play Silent Night piano')
                    }
                    title={
                      musicState.isPlaying
                        ? tr('Musik pausieren', 'Pause music')
                        : tr('Stille Nacht (Piano) abspielen', 'Play Silent Night (Piano)')
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/85 hover:bg-white border border-[#cde0ef] text-xs font-medium text-[#0c2138] cursor-pointer"
                  >
                    {musicState.isPlaying ? (
                      <Volume2 className="w-3.5 h-3.5 text-[#124a38]" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 text-[#64748b]" />
                    )}
                    <span className="hidden md:inline">
                      {musicState.isPlaying ? tr('Piano an', 'Piano on') : tr('Musik', 'Music')}
                    </span>
                  </button>

                  <LanguageToggle variant="advent" />

                  <span className="px-2.5 py-1 rounded-lg bg-[#0c2138] text-[#f2d68d] font-mono-tabular text-xs font-semibold">
                    {stats.totalEarned} / {stats.totalMax} {tr('Pkt.', 'pts')}
                  </span>
                </>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Main Content Stage */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-9">
        {appState.view === 'welcome' && (
          <Welcome
            onChooseAdvent={handleChooseAdvent}
            onChooseSkip2027={handleChooseSkip2027}
          />
        )}

        {appState.view === 'advent' && (
          <AdventCalendarPage
            completedDays={appState.completedDays}
            taskResults={appState.taskResults}
            onOpenDay={handleOpenAdventDay}
            onTriggerNewYear={handleStartFireworks}
          />
        )}

        {appState.view === 'advent-day' && (
          <AdventDay
            dayNumber={appState.activeDay}
            completedDays={appState.completedDays}
            initialTaskIdx={appState.activeDayTaskIdx}
            taskResults={appState.taskResults}
            stepDrafts={appState.stepDrafts}
            onSaveTaskResult={handleSaveTaskResult}
            onSaveStepDraft={handleSaveStepDraft}
            onDayCompleted={handleDayCompleted}
            onBackToCalendar={() => updateAppState((prev) => ({ ...prev, view: 'advent' }))}
            onOpenNextDay={handleOpenAdventDay}
            onStartFireworks={handleStartFireworks}
          />
        )}

        {appState.view === 'learning-dashboard' && (
          <Dashboard
            taskResults={appState.taskResults}
            onStartArea={handleStartArea}
            onResumeNext={handleOpenSpecificTask}
            onOpenResults={handleOpenResults}
          />
        )}

        {appState.view === 'exercise' && (
          <ExercisePage
            areaId={appState.activeAreaId}
            activeTaskId={appState.activeTaskId}
            retryTaskIds={retryQueue}
            taskResults={appState.taskResults}
            stepDrafts={appState.stepDrafts}
            onSelectTask={(taskId) =>
              updateAppState((prev) => ({
                ...prev,
                activeTaskId: taskId
              }))
            }
            onSaveTaskResult={handleSaveTaskResult}
            onSaveStepDraft={handleSaveStepDraft}
            onBackToDashboard={handleOpenDashboard}
            onOpenResults={handleOpenResults}
          />
        )}

        {appState.view === 'results' && (
          <Results
            taskResults={appState.taskResults}
            scormMode={scormMode}
            onBackToDashboard={handleOpenDashboard}
            onOpenTask={handleOpenSpecificTask}
            onRetryIncorrect={handleRetryIncorrect}
            onResetLocal={handleResetLocal}
          />
        )}
      </main>

      {/* Clean Footer */}
      {!isCelebrationOverlay && (
        <footer
          className={`relative z-10 border-t py-5 text-center text-xs ${
            isNewYearTheme
              ? 'border-[#e2e8f0] text-[#64748b] bg-white/60'
              : 'border-[#cde0ef] text-[#46607a] bg-white/40'
          }`}
        >
          <p>
            {tr(
              'Ableitungen 2027 · Interaktive Lernplattform zur Differentialrechnung (SCORM 1.2)',
              'Derivatives 2027 · Interactive Calculus Learning Platform (SCORM 1.2)'
            )}
          </p>
        </footer>
      )}
    </div>
  );
}
