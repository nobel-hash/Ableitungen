import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gift,
  Sparkles,
  Star
} from 'lucide-react';
import {
  ADVENT_DAYS,
  computeAdventDayStats,
  getAdventDayByNumber,
  getCoreTaskById
} from '../data/curriculum2027';
import ExerciseRenderer from '../components/exercises/ExerciseRenderer';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeAdventDay } from '../i18n/contentTranslations';

/**
 * Kompakte, festliche Tagesansicht für die Adventskalender-Türchen 20 bis 24.
 * Jedes Türchen enthält genau EINE gezielte Einzelaufgabe.
 */
export default function AdventDay({
  dayNumber,
  completedDays = [],
  taskResults,
  stepDrafts,
  onSaveTaskResult,
  onSaveStepDraft,
  onDayCompleted,
  onBackToCalendar,
  onOpenNextDay,
  onStartFireworks
}) {
  const { lang, tr } = useLanguage();
  const rawDay = getAdventDayByNumber(dayNumber);
  const day = localizeAdventDay(rawDay, lang);
  const [stage, setStage] = useState('task'); // 'task' | 'summary'
  const [justSolved, setJustSolved] = useState(false);

  useEffect(() => {
    setStage('task');
    setJustSolved(false);
  }, [dayNumber]);

  if (!day) return null;

  const activeTask = getCoreTaskById(day.taskIds[0]);
  const dayStats = computeAdventDayStats(dayNumber, taskResults);
  const isDay24 = dayNumber === 24;
  const completedAfterThis = new Set([...completedDays, dayNumber]);
  const willCompleteAllFive = ADVENT_DAYS.every((d) => completedAfterThis.has(d.day));
  const shouldLaunchFireworks = isDay24 || willCompleteAllFive;
  const existingRecord = activeTask ? taskResults[activeTask.id] : null;
  const canFinishDay = justSolved || Boolean(existingRecord);

  const handleTaskComplete = (result) => {
    if (!activeTask) return;
    setJustSolved(true);
    onSaveTaskResult(activeTask.id, result);
  };

  const handleFinishDay = () => {
    onDayCompleted(dayNumber);

    if (shouldLaunchFireworks) {
      onStartFireworks();
      return;
    }

    setStage('summary');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Top Day Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToCalendar}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white border border-[#cde0ef] text-xs sm:text-sm font-semibold text-[#0c2138] shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {tr('Zurück zum Adventskalender', 'Back to Advent Calendar')}
        </button>

        <div className="flex items-center gap-2.5 text-xs">
          <span className="px-3 py-1.5 rounded-lg bg-[#0c2138] text-[#f2d68d] font-mono-tabular font-semibold">
            {tr(`Türchen ${day.day}`, `Door ${day.day}`)} · {day.topicTag}
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-white/90 border border-[#cde0ef] text-[#0c2138] font-mono-tabular font-semibold">
            {dayStats.earnedPoints} / {dayStats.maxPoints} {tr('Pkt.', 'pts')}
          </span>
        </div>
      </div>

      {/* STAGE 1: Single Festive Task */}
      {stage === 'task' && activeTask && (
        <div className="space-y-5">
          {/* Compact Festive Day Header */}
          <section className="rounded-2xl border border-[#d4a548]/45 bg-gradient-to-r from-[#0c2138] via-[#133252] to-[#124a38] text-white shadow-md px-5 py-4 sm:px-6 sm:py-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f2d68d]">
                <Gift className="w-3.5 h-3.5" />
                <span>
                  {tr(
                    `Adventskalender · Tag ${day.day} von 24 · 1 Einzelaufgabe`,
                    `Advent Calendar · Day ${day.day} of 24 · 1 Focused Task`
                  )}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                {tr(`Tag ${day.day}`, `Day ${day.day}`)}: {day.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#dbe9f6] leading-relaxed">{day.intro}</p>
            </div>

            <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-right shrink-0">
              <span className="block text-[11px] text-[#dbe9f6]">
                {tr('Aufgabenwert', 'Task Value')}
              </span>
              <span className="font-mono-tabular text-base font-bold text-[#f2d68d]">
                {dayStats.maxPoints} {tr('Punkte', 'Points')}
              </span>
            </div>
          </section>

          {/* Interactive Exercise */}
          <ExerciseRenderer
            taskEnvelope={activeTask}
            initialDraft={stepDrafts[activeTask.id] || null}
            onStepDraftChange={(draft) => onSaveStepDraft(activeTask.id, draft)}
            onTaskComplete={handleTaskComplete}
            theme="advent"
          />

          {/* Bottom Finish Day / Launch Fireworks CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="text-xs text-[#46607a]">
              {canFinishDay
                ? shouldLaunchFireworks
                  ? tr(
                      'Aufgabe gelöst – starte jetzt das Feuerwerk ins neue Jahr 2027 (+5 Geschenkpunkte)!',
                      'Task solved – launch the New Year 2027 celebration now (+5 bonus points)!'
                    )
                  : tr(
                      `Aufgabe gelöst – schließe jetzt Türchen ${day.day} ab.`,
                      `Task solved – complete Door ${day.day} now.`
                    )
                : tr(
                    `Bearbeite diese Einzelaufgabe, um Türchen ${day.day} abzuschließen.`,
                    `Complete this exercise to finish Door ${day.day}.`
                  )}
            </div>

            <button
              type="button"
              onClick={handleFinishDay}
              disabled={!canFinishDay}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold shadow-sm transition-all ${
                canFinishDay
                  ? shouldLaunchFireworks
                    ? 'bg-gradient-to-r from-[#d4a548] to-[#eab308] text-[#0c2138] hover:brightness-105 cursor-pointer'
                    : 'bg-[#124a38] hover:bg-[#1b654d] text-white cursor-pointer'
                  : 'bg-[#cbd5e1] text-[#64748b] cursor-not-allowed'
              }`}
            >
              {shouldLaunchFireworks ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  {tr(
                    `Türchen ${day.day} abschließen & Feuerwerk starten!`,
                    `Finish Door ${day.day} & Launch Fireworks!`
                  )}
                </>
              ) : (
                <>
                  {tr(`Türchen ${day.day} abschließen`, `Complete Door ${day.day}`)}
                  <CheckCircle2 className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2: Day Completion Summary (Days 20–23) */}
      {stage === 'summary' && (
        <section className="rounded-2xl overflow-hidden border border-[#d4a548]/50 bg-gradient-to-br from-[#0c2138] via-[#12304d] to-[#124a38] text-white shadow-xl p-6 sm:p-10 text-center space-y-5">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#d4a548]/20 border border-[#f2d68d]/50 text-[#f2d68d] mx-auto">
            <Star className="w-7 h-7 fill-[#f2d68d]" />
          </div>

          <div className="space-y-2 max-w-xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-[#f2d68d]">
              {tr(`Türchen ${day.day} abgeschlossen`, `Door ${day.day} Completed`)}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
              {tr('Stark gelöst!', 'Great Job!')}
            </h2>
            <p className="text-sm sm:text-base text-[#dbe9f6] leading-relaxed">
              {tr(`Du hast die Aufgabe von Tag ${day.day} gemeistert und `, `You completed Day ${day.day} and earned `)}
              <strong className="text-[#f2d68d] font-mono-tabular">
                {dayStats.earnedPoints} {tr('von', 'of')} {dayStats.maxPoints}{' '}
                {tr('Punkten', 'points')}
              </strong>{' '}
              {tr(
                'gesammelt. Du kannst direkt mit dem nächsten Türchen weitermachen!',
                '— ready for your next door!'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onBackToCalendar}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold cursor-pointer"
            >
              {tr('Zurück zum Adventskalender', 'Back to Advent Calendar')}
            </button>
            <button
              type="button"
              onClick={() => onOpenNextDay(day.day + 1)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#d4a548] hover:bg-[#c59538] text-[#0c2138] text-sm font-bold shadow-md cursor-pointer"
            >
              {tr(`Weiter zu Tag ${day.day + 1}`, `Continue to Day ${day.day + 1}`)}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
