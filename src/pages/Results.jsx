import React from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Circle,
  Gift,
  RotateCcw,
  Trash2,
  XCircle
} from 'lucide-react';
import {
  ALL_CORE_TASKS,
  LEARNING_AREAS,
  computePlatformStats
} from '../data/curriculum2027';
import { useLanguage } from '../i18n/LanguageContext';
import {
  localizeArea,
  localizeCoreTaskTitle,
  translateDifficulty
} from '../i18n/contentTranslations';

/**
 * Ergebnis- und Fortschrittsübersicht der Lernplattform „Ableitungen 2027“ / „Derivatives 2027“.
 */
export default function Results({
  taskResults,
  scormMode = 'local',
  onBackToDashboard,
  onOpenTask,
  onRetryIncorrect,
  onResetLocal
}) {
  const { lang, tr } = useLanguage();
  const stats = computePlatformStats(taskResults, true);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#f8fafc] border border-[#cbd5e1] text-xs sm:text-sm font-semibold text-[#0f172a] shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {tr('Zurück zum Dashboard', 'Back to Dashboard')}
        </button>

        {stats.incorrectTaskIds.length > 0 && (
          <button
            type="button"
            onClick={() => onRetryIncorrect(stats.incorrectTaskIds)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#b45309] hover:bg-[#92400e] text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {tr(
              `Falsche Aufgaben wiederholen (${stats.incorrectTaskIds.length})`,
              `Retry Missed Tasks (${stats.incorrectTaskIds.length})`
            )}
          </button>
        )}
      </div>

      {/* Main Score Hero Card */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#0f294a] text-white p-6 sm:p-8 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-[#fde047]">
              <Award className="w-3.5 h-3.5" />
              {tr('Gesamtauswertung', 'Overall Summary')}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              {stats.percentScore >= 85
                ? tr('Hervorragende Leistung!', 'Outstanding Performance!')
                : stats.percentScore >= 60
                  ? tr('Starker Fortschritt – bleib dran!', 'Great Progress – Keep Going!')
                  : tr('Dein aktueller Lernstand', 'Your Current Progress')}
            </h1>
            <p className="text-sm text-[#dbeafe] leading-relaxed">
              {tr(
                `Du hast ${stats.completedCount} von ${stats.totalCount} Kernaufgaben bearbeitet und `,
                `You have completed ${stats.completedCount} of ${stats.totalCount} core tasks and earned `
              )}
              <strong className="text-[#fde047] font-mono-tabular">
                {stats.totalEarned} {tr('von', 'of')} {stats.totalMax} {tr('Punkten', 'points')}
              </strong>{' '}
              {tr(
                `erzielt (${stats.taskEarned}/${stats.taskMax} Aufgabenpunkte + ${stats.giftPointsEarned} Neujahrs-Geschenkpunkte).`,
                `(${stats.taskEarned}/${stats.taskMax} task points + ${stats.giftPointsEarned} New Year bonus points).`
              )}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/10 border border-white/20 px-6 py-4 text-center min-w-[140px]">
              <span className="text-xs text-[#bfdbfe] block">
                {tr('Gesamtergebnis', 'Total Score')}
              </span>
              <span className="font-mono-tabular text-4xl font-bold text-[#fde047]">
                {stats.percentScore}%
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Area-by-Area Breakdown */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {LEARNING_AREAS.map((rawArea) => {
          const area = localizeArea(rawArea, lang);
          const aStats = stats.areaStats[area.id];
          return (
            <div
              key={area.id}
              className="rounded-xl bg-white border border-[#e2e8f0] p-5 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2563eb]">
                  {tr('Bereich', 'Area')} {area.number}
                </span>
                <span className="font-mono-tabular text-sm font-bold text-[#0f172a]">
                  {aStats.percent}%
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-[#0f172a] leading-snug">
                {area.shortTitle}
              </h3>
              <div className="h-2 w-full rounded-full bg-[#e2e8f0] overflow-hidden">
                <div
                  className="h-full bg-[#2563eb] rounded-full"
                  style={{ width: `${aStats.percent}%` }}
                />
              </div>
              <p className="text-xs text-[#64748b] font-mono-tabular">
                {aStats.earnedPoints} / {aStats.maxPoints} {tr('Pkt.', 'pts')} ·{' '}
                {aStats.completedCount}/{aStats.totalCount} {tr('gelöst', 'completed')}
              </p>
            </div>
          );
        })}
      </section>

      {/* +5 Neujahrs-Geschenkpunkte Banner */}
      <section className="rounded-xl bg-[#fefce8] border border-[#fde047] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-sm text-[#854d0e]">
          <Gift className="w-5 h-5 text-[#ca8a04] shrink-0" />
          <span>
            <strong>{tr('Neujahrs-Geschenk 2027:', 'New Year Gift 2027:')}</strong>{' '}
            {tr('Für deinen Start ins neue Jahr wurden dir ', 'For starting the new year, you received ')}
            <strong className="font-mono-tabular">
              +{stats.giftPointsEarned} {tr('Geschenkpunkte', 'bonus points')}
            </strong>
            {tr(' gutgeschrieben.', '.')}
          </span>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-white border border-[#fde047] font-mono-tabular text-xs font-bold text-[#854d0e]">
          +{stats.giftPointsEarned} / {stats.giftPointsMax} {tr('Pkt.', 'pts')}
        </span>
      </section>

      {/* Detailed Task List */}
      <section className="rounded-2xl bg-white border border-[#e2e8f0] shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#e2e8f0] flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#0f172a]">
            {tr('Aufgabenübersicht', 'Task Overview')} ({stats.completedCount}/{stats.totalCount})
          </h2>
          <span className="text-xs text-[#64748b]">
            {tr(
              'Klicke auf eine Aufgabe, um sie direkt zu öffnen oder zu verbessern.',
              'Click any task to open or improve your score.'
            )}
          </span>
        </div>

        <div className="divide-y divide-[#f1f5f9]">
          {ALL_CORE_TASKS.map((task) => {
            const rec = taskResults[task.id];
            const passed = rec && (rec.passed || rec.earnedPoints >= Math.ceil(task.maxPoints * 0.7));
            return (
              <div
                key={task.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#f8fafc] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {passed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#16a34a] shrink-0" />
                  ) : rec ? (
                    <XCircle className="w-5 h-5 text-[#dc2626] shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#cbd5e1] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0f172a] truncate">
                      {localizeCoreTaskTitle(task, lang)}
                    </p>
                    <p className="text-xs text-[#64748b]">
                      {task.areaId === 'area1'
                        ? tr('Graphen zuordnen', 'Graph Matching')
                        : task.areaId === 'area2'
                          ? tr('Ableitung zeichnen', 'Sketch Derivatives')
                          : tr('Ableitungsregeln', 'Differentiation Rules')}{' '}
                      · {translateDifficulty(task.difficulty, lang)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular text-xs font-semibold text-[#334155]">
                    {rec
                      ? `${rec.earnedPoints} / ${task.maxPoints} ${tr('Pkt.', 'pts')}`
                      : `0 / ${task.maxPoints} ${tr('Pkt.', 'pts')}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenTask(task.areaId, task.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#f1f5f9] hover:bg-[#dbeafe] text-xs font-semibold text-[#1e3a8a] cursor-pointer"
                  >
                    {rec ? tr('Wiederholen', 'Retry') : tr('Starten', 'Start')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Local Test Mode Reset Footer (only visible outside Moodle) */}
      {scormMode === 'local' && onResetLocal && (
        <div className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748b]">
          <span>
            {tr(
              'Lokaler Testmodus aktiv: Dein Fortschritt wird im Browser (LocalStorage) gespeichert.',
              'Local test mode active: your progress is saved in your browser (LocalStorage).'
            )}
          </span>
          <button
            type="button"
            onClick={onResetLocal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#fef2f2] border border-[#cbd5e1] hover:border-[#fca5a5] text-[#991b1b] font-semibold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {tr('Lokalen Fortschritt zurücksetzen', 'Reset Local Progress')}
          </button>
        </div>
      )}
    </div>
  );
}
