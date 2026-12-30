import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { ADVENT_DAYS, computeAdventDayStats, computePlatformStats } from '../data/curriculum2027';
import {
  FestiveLightGarland,
  GiftOrnament,
  PineTreeOrnament
} from '../components/WinterBackdrop';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeAdventDay } from '../i18n/contentTranslations';
import winterHeroImg from '../assets/images/winter_hero_landscape_1796409973387.jpg';

export default function AdventCalendarPage({
  completedDays = [],
  taskResults = {},
  onOpenDay,
  onTriggerNewYear
}) {
  const { lang, tr } = useLanguage();
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const stats = computePlatformStats(taskResults);
  const completedSet = new Set(completedDays);

  const allFiveDone = ADVENT_DAYS.every((d) => completedSet.has(d.day));
  const adventCompletedCount = ADVENT_DAYS.filter((d) => completedSet.has(d.day)).length;

  return (
    <div className="space-y-8">
      {/* Compact Winter Advent Progress Strip */}
      <section
        aria-label={tr('Fortschritt im Adventsfinale', 'Advent Finale Progress')}
        className="bg-white/95 border border-[#cde0ef] rounded-2xl shadow-[0_8px_24px_rgba(12,33,56,0.05)] p-5 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 items-center">
          <div>
            <p className="text-xs font-medium text-[#46607a]">
              {tr('Abgeschlossene Türchen', 'Completed Doors')}
            </p>
            <p className="mt-1 text-2xl sm:text-3xl font-semibold text-[#0c2138] font-mono-tabular">
              {adventCompletedCount}{' '}
              <span className="text-base font-normal text-[#46607a]">
                / 5 {tr('Türchen', 'doors')}
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#46607a]">
              {tr('Bisher erreichte Punkte', 'Points Earned So Far')}
            </p>
            <p className="mt-1 text-2xl sm:text-3xl font-semibold text-[#124a38] font-mono-tabular">
              {stats.totalEarned}{' '}
              <span className="text-base font-normal text-[#46607a]">
                / {stats.totalMax} {tr('Pkt.', 'pts')}
              </span>
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#46607a]">
              <span>{tr('Weg zum Jahreswechsel 2027', 'Path to New Year 2027')}</span>
              <span className="font-mono-tabular font-semibold text-[#0c2138]">
                {Math.round((adventCompletedCount / 5) * 100)} %
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#e4eff8] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0c2138] via-[#124a38] to-[#b8862b] transition-all duration-300"
                style={{ width: `${(adventCompletedCount / 5) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Panoramic Winter Hero (Preserves Original Advent Calendar Styling) */}
      <section className="relative rounded-2xl overflow-hidden border border-[#b9d3e8] bg-[#0c2138] shadow-[0_14px_38px_rgba(12,33,56,0.16)]">
        <div className="relative min-h-[250px] sm:min-h-[285px] flex flex-col justify-between">
          {!heroImgFailed ? (
            <img
              src={winterHeroImg}
              alt={tr(
                'Winterliche Alpenlandschaft mit verschneiten Tannen, Rentier, Schlitten und Lichterketten',
                'Winter alpine landscape with snowy pine trees, reindeer, sleigh, and warm lights'
              )}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div
              className="absolute inset-0 bg-gradient-to-br from-[#0c2138] via-[#163759] to-[#124a38]"
              aria-hidden="true"
            />
          )}

          <div
            className="absolute inset-0 bg-gradient-to-r from-[#091829]/90 via-[#0c2138]/74 to-[#0c2138]/40"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <FestiveLightGarland />
          </div>

          <div className="relative z-10 px-6 sm:px-9 pb-7 pt-2 max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#dbeaf7]">
              <span className="text-[#f2d68d] font-medium">
                {tr('Adventsfinale Differentialrechnung', 'Calculus Advent Finale')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{tr('Letzte 5 Türchen (20.–24. Dez.)', 'Final 5 Doors (Dec 20–24)')}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-tight">
              {tr(
                'Mathe-Adventskalender – Die letzten 5 Türchen',
                'Math Advent Calendar – The Final 5 Doors'
              )}
            </h1>

            <p className="text-sm sm:text-base text-[#e3eef8] leading-relaxed max-w-2xl">
              {tr(
                'Alle fünf Türchen (20 bis 24) sind direkt für dich freigeschaltet – jedes Türchen enthält eine kompakte Einzelaufgabe. Nach dem Abschluss startet ein kurzes Silvester-Feuerwerk mit +5 Geschenkpunkten und du machst in „Ableitungen 2027“ mit den restlichen Aufgaben weiter!',
                'All five doors (20 to 24) are unlocked right away – each door contains one focused exercise. Once you finish, welcome 2027 and continue with the remaining tasks in “Derivatives 2027”!'
              )}
            </p>

            {allFiveDone && (
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onTriggerNewYear}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#d4a548] hover:bg-[#c59538] text-[#0c2138] text-sm font-semibold shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {tr(
                      'Feuerwerk & Happy New Year 2027 starten',
                      'Launch Fireworks & Happy New Year 2027'
                    )}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ONLY Days 20, 21, 22, 23, 24 — all unlocked from the start */}
      <section aria-labelledby="advent-20-24-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#cde0ef]">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#163759]">
              <PineTreeOrnament className="w-4 h-4 text-[#124a38]" />
              <span>{tr('Dezember · Türchen 20 bis 24', 'December · Doors 20 to 24')}</span>
            </div>
            <h2 id="advent-20-24-heading" className="mt-1 text-2xl font-semibold text-[#0c2138]">
              {tr('Dein Adventskalender-Endspurt', 'Your Advent Calendar Finale')}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#46607a]">
            {tr('Alle fünf Türchen sind direkt freigeschaltet', 'All five doors are unlocked right away')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {ADVENT_DAYS.map((rawDayObj) => {
            const dayObj = localizeAdventDay(rawDayObj, lang);
            const isCompleted = completedSet.has(dayObj.day);
            const dayStats = computeAdventDayStats(dayObj.day, taskResults);
            const isFinale = dayObj.day === 24;

            return (
              <button
                key={dayObj.day}
                type="button"
                onClick={() => onOpenDay(dayObj.day)}
                className={`advent-door group relative w-full min-h-[235px] text-left rounded-xl border p-5 flex flex-col justify-between gap-3 overflow-hidden cursor-pointer ${
                  isCompleted
                    ? 'bg-[#f4fbf7] border-[#9fd2ba] hover:border-[#1b654d] shadow-[0_6px_18px_rgba(18,74,56,0.09)]'
                    : isFinale
                      ? 'bg-[#fdf8eb] border-[#dfc078] hover:border-[#b8862b] shadow-[0_6px_20px_rgba(184,134,43,0.12)]'
                      : 'bg-white border-[#c8ddef] hover:border-[#163759] shadow-[0_6px_20px_rgba(12,33,56,0.07)]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={`font-display text-3xl sm:text-4xl font-semibold leading-none tabular-nums ${
                          isCompleted
                            ? 'text-[#124a38]'
                            : isFinale
                              ? 'text-[#9a6e1d]'
                              : 'text-[#0c2138]'
                        }`}
                      >
                        {dayObj.day}
                      </span>
                      <span className="text-xs font-medium text-[#46607a]">
                        {tr('Dez.', 'Dec')}
                      </span>
                    </div>

                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isCompleted
                          ? 'bg-[#124a38] text-white'
                          : isFinale
                            ? 'bg-[#b8862b] text-white'
                            : 'bg-[#0c2138] text-[#e5c478]'
                      }`}
                      aria-hidden="true"
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <GiftOrnament className="w-4 h-4" />
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p
                      className={`text-[11px] font-medium ${
                        isFinale ? 'text-[#8a5d10]' : 'text-[#46607a]'
                      }`}
                    >
                      {dayObj.topicTag} · {tr('1 Aufgabe', '1 task')}
                    </p>
                    <h3 className="text-sm sm:text-[15px] font-semibold text-[#0c2138] leading-snug group-hover:text-[#163759]">
                      {dayObj.title}
                    </h3>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#e6f0f8] flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-medium font-mono-tabular ${
                      isCompleted
                        ? 'text-[#124a38]'
                        : isFinale
                          ? 'text-[#7a5410]'
                          : 'text-[#46607a]'
                    }`}
                  >
                    {dayStats.completedCount > 0
                      ? `${dayStats.earnedPoints}/${dayStats.maxPoints} ${tr('Pkt.', 'pts')}`
                      : `${dayStats.maxPoints} ${tr('Pkt.', 'pts')}`}
                  </span>

                  <span className="inline-flex items-center gap-1 font-semibold text-[#163759] group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
                    {isCompleted ? tr('Ansehen', 'Review') : tr('Öffnen', 'Open')}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
