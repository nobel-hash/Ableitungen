import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Gift,
  GitCompare,
  PenTool,
  Play,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { LEARNING_AREAS, computePlatformStats, getCoreTaskById } from '../data/curriculum2027';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeArea, localizeCoreTaskTitle } from '../i18n/contentTranslations';

const AREA_ICONS = {
  area1: GitCompare,
  area2: PenTool,
  area3: Calculator
};

const AREA_ACCENTS = {
  area1: {
    badge: 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]',
    bar: 'bg-[#2563eb]',
    btn: 'bg-[#1d4ed8] hover:bg-[#1e40af] text-white'
  },
  area2: {
    badge: 'bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]',
    bar: 'bg-[#059669]',
    btn: 'bg-[#059669] hover:bg-[#047857] text-white'
  },
  area3: {
    badge: 'bg-[#fefce8] text-[#a16207] border-[#fde047]',
    bar: 'bg-[#ca8a04]',
    btn: 'bg-[#0f172a] hover:bg-[#1e293b] text-white'
  }
};

/**
 * Moderne Lernplattform 2027 – Dashboard („Ableitungen 2027“ / „Derivatives 2027“).
 */
export default function Dashboard({
  taskResults,
  onStartArea,
  onResumeNext,
  onOpenResults
}) {
  const { lang, tr } = useLanguage();
  const stats = computePlatformStats(taskResults, true);

  // Determine the next recommended unfinished task for the "Fortsetzen" button
  let nextTaskAreaId = 'area1';
  let nextTaskId = LEARNING_AREAS[0].taskIds[0];
  let nextTaskObj = getCoreTaskById(nextTaskId);

  for (const area of LEARNING_AREAS) {
    const firstOpen = area.taskIds.find((id) => !taskResults[id]);
    if (firstOpen) {
      nextTaskAreaId = area.id;
      nextTaskId = firstOpen;
      nextTaskObj = getCoreTaskById(firstOpen);
      break;
    }
  }
  const nextTaskTitle = localizeCoreTaskTitle(nextTaskObj, lang);

  return (
    <div className="max-w-6xl mx-auto space-y-7">
      {/* Modern 2027 Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#0f294a] text-white p-6 sm:p-9 shadow-lg border border-[#1e40af]/40">
        <div
          className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-[#38bdf8]/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -left-16 -bottom-24 w-64 h-64 rounded-full bg-[#eab308]/12 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-[#fde047]">
              <Sparkles className="w-3.5 h-3.5" />
              {tr('Lernplattform 2027 · Differentialrechnung', 'Learning Platform 2027 · Differential Calculus')}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              {tr('Ableitungen 2027', 'Derivatives 2027')}
            </h1>
          </div>

          {/* Primary Resume / Continue Card */}
          <div className="rounded-xl bg-white/10 backdrop-blur-xs border border-white/20 p-4 sm:p-5 min-w-[260px] lg:max-w-[300px] space-y-3">
            <div className="flex items-center justify-between text-xs text-[#bfdbfe]">
              <span>{tr('Dein nächster Schritt', 'Your Next Step')}</span>
              <span className="font-mono-tabular font-semibold text-[#fde047]">
                {stats.percentScore}% {tr('gesamt', 'total')}
              </span>
            </div>
            <p className="text-sm font-semibold text-white leading-snug">
              {stats.isAllCompleted
                ? tr('Alle Kernaufgaben abgeschlossen!', 'All core tasks completed!')
                : nextTaskTitle}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onResumeNext(nextTaskAreaId, nextTaskId)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#facc15] hover:bg-[#eab308] text-[#0f172a] text-sm font-bold shadow-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {stats.completedCount === 0
                  ? tr('Jetzt starten', 'Start Now')
                  : stats.isAllCompleted
                    ? tr('Weiter üben', 'Keep Practicing')
                    : tr('Fortsetzen', 'Continue')}
              </button>
              <button
                type="button"
                onClick={onOpenResults}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold cursor-pointer"
              >
                <Award className="w-3.5 h-3.5" />
                {tr('Ergebnisübersicht ansehen', 'View Results Overview')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Metrics Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl bg-white border border-[#e2e8f0] p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748b] mb-1">
            <span>{tr('Gesamtfortschritt', 'Overall Progress')}</span>
            <TrendingUp className="w-4 h-4 text-[#2563eb]" />
          </div>
          <p className="font-mono-tabular text-2xl font-bold text-[#0f172a]">
            {Math.round((stats.completedCount / Math.max(1, stats.totalCount)) * 100)}%
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-[#e2e8f0] overflow-hidden">
            <div
              className="h-full bg-[#2563eb] rounded-full transition-all duration-300"
              style={{
                width: `${Math.round((stats.completedCount / Math.max(1, stats.totalCount)) * 100)}%`
              }}
            />
          </div>
        </div>

        <div className="rounded-xl bg-white border border-[#e2e8f0] p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748b] mb-1">
            <span>{tr('Punktestand', 'Total Score')}</span>
            <Award className="w-4 h-4 text-[#ca8a04]" />
          </div>
          <p className="font-mono-tabular text-2xl font-bold text-[#0f172a]">
            {stats.totalEarned}{' '}
            <span className="text-sm font-medium text-[#64748b]">/ {stats.totalMax}</span>
          </p>
          <p className="mt-1 text-xs text-[#a16207] inline-flex items-center gap-1 font-medium">
            <Gift className="w-3.5 h-3.5 shrink-0" />
            {tr(
              `inkl. +${stats.giftPointsEarned} Neujahrs-Geschenkpunkte`,
              `incl. +${stats.giftPointsEarned} New Year bonus points`
            )}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#e2e8f0] p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748b] mb-1">
            <span>{tr('Gelöste Aufgaben', 'Completed Tasks')}</span>
            <CheckCircle2 className="w-4 h-4 text-[#16a34a]" />
          </div>
          <p className="font-mono-tabular text-2xl font-bold text-[#0f172a]">
            {stats.completedCount}{' '}
            <span className="text-sm font-medium text-[#64748b]">/ {stats.totalCount}</span>
          </p>
          <p className="mt-1 text-xs text-[#15803d]">
            {stats.correctCount} {tr('sicher bestanden', 'passed')}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#e2e8f0] p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748b] mb-1">
            <span>{tr('Offene Aufgaben', 'Remaining Tasks')}</span>
            <BookOpen className="w-4 h-4 text-[#475569]" />
          </div>
          <p className="font-mono-tabular text-2xl font-bold text-[#0f172a]">{stats.openCount}</p>
          <p className="mt-1 text-xs text-[#64748b]">
            {stats.openCount === 0
              ? tr('Alles bearbeitet!', 'All done!')
              : tr('In 3 Themenbereichen', 'Across 3 learning areas')}
          </p>
        </div>
      </section>

      {/* Three Learning Areas Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0f172a]">
              {tr('Aufgabenbereiche', 'Learning Areas')}
            </h2>
            <p className="text-sm text-[#64748b]">
              {tr(
                'Wähle einen Lernbereich. Jede Aufgabe wird einzeln und übersichtlich präsentiert.',
                'Choose a learning area. Each task is presented one at a time.'
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {LEARNING_AREAS.map((rawArea) => {
            const area = localizeArea(rawArea, lang);
            const Icon = AREA_ICONS[area.id] || Calculator;
            const accent = AREA_ACCENTS[area.id] || AREA_ACCENTS.area1;
            const aStats = stats.areaStats[area.id] || {
              earnedPoints: 0,
              maxPoints: 0,
              completedCount: 0,
              totalCount: area.taskIds.length,
              percent: 0
            };
            const progressPct = Math.round(
              (aStats.completedCount / Math.max(1, aStats.totalCount)) * 100
            );

            return (
              <article
                key={area.id}
                className="rounded-2xl bg-white border border-[#e2e8f0] hover:border-[#93c5fd] shadow-xs hover:shadow-md transition-all p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${accent.badge}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tr('Bereich', 'Area')} {area.number}
                    </span>
                    <span className="text-xs font-medium text-[#64748b]">{area.difficulty}</span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-bold text-[#0f172a] leading-snug">
                      {area.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                      {area.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 pt-2 border-t border-[#f1f5f9]">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#475569]">
                        {aStats.completedCount} {tr('von', 'of')} {aStats.totalCount}{' '}
                        {tr(aStats.totalCount === 1 ? 'Aufgabe' : 'Aufgaben', aStats.totalCount === 1 ? 'task' : 'tasks')}
                      </span>
                      <span className="font-mono-tabular font-semibold text-[#0f172a]">
                        {aStats.earnedPoints} / {aStats.maxPoints} {tr('Pkt.', 'pts')}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#e2e8f0] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${accent.bar}`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartArea(area.id)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-xs cursor-pointer ${accent.btn}`}
                  >
                    {aStats.completedCount === 0
                      ? tr('Bereich starten', 'Start Area')
                      : aStats.completedCount < aStats.totalCount
                        ? tr('Fortsetzen', 'Continue')
                        : tr('Wiederholen & trainieren', 'Review & Practice')}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
