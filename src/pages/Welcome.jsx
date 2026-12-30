import React from 'react';
import { ArrowRight, Calendar, Sparkles } from 'lucide-react';
import LanguageToggle from '../components/LanguageToggle';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * Fokusierter Start-Auswahlbildschirm OHNE Grafiken oder Advents-Hintergrund.
 * Erscheint unmittelbar beim Start der App, bevor der Nutzer den Adventskalender
 * oder die Lernplattform 2027 betritt.
 */
export default function Welcome({ onChooseAdvent, onChooseSkip2027 }) {
  const { tr } = useLanguage();

  return (
    <div className="relative min-h-screen w-full bg-[#0b172a] text-white flex items-center justify-center px-4 py-16 sm:px-6">
      {/* Top-Right Language Switcher */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
        <LanguageToggle variant="dark" />
      </div>

      <div className="w-full max-w-4xl space-y-8">
        {/* Clean Typographic Header — Zero Graphics */}
        <header className="text-center space-y-3 max-w-2xl mx-auto">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#e5c478]">
            {tr('Ableitungen 2027 · Differentialrechnung', 'Derivatives 2027 · Differential Calculus')}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            {tr('Wie möchtest du starten?', 'How would you like to start?')}
          </h1>
          <p className="text-sm sm:text-base text-[#cbd5e1] leading-relaxed">
            {tr('Wähle zuerst, wie du beginnen möchtest. Insgesamt kannst du ', 'Choose how you want to begin. You can earn up to ')}
            <strong className="text-white font-mono-tabular">
              {tr('50 Punkte', '50 points')}
            </strong>
            {tr(' sammeln.', ' in total.')}
          </p>
        </header>

        {/* Two Clear Choices */}
        <section
          aria-label={tr('Startauswahl', 'Start options')}
          className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch"
        >
          {/* Option 1: Adventskalender Türchen 20–24 */}
          <button
            type="button"
            onClick={onChooseAdvent}
            className="group text-left rounded-2xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.11] hover:border-[#e5c478]/70 p-6 sm:p-8 flex flex-col justify-between gap-6 transition-all cursor-pointer"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#93c5fd]">
                  {tr('Option 1 · Türchen 20 bis 24', 'Option 1 · Doors 20 to 24')}
                </span>
                <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#f2d68d]">
                  <Calendar className="w-5 h-5" />
                </span>
              </div>

              <div className="space-y-2.5">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-white leading-snug">
                  {tr(
                    'Ich möchte zuerst meine restlichen Adventskalender-Türchen öffnen!',
                    'I want to open my remaining Advent Calendar doors first!'
                  )}
                </h2>
                <p className="text-sm text-[#cbd5e1] leading-relaxed">
                  {tr(
                    'Es warten noch fünf letzte Türchen auf dich! Lass uns die letzten Aufgaben des Jahres gemeinsam lösen und danach in 2027 weitermachen.',
                    'Five final doors are still waiting for you! Let’s solve the last tasks of the year together and then continue into 2027.'
                  )}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/10">
              <p className="text-xs text-[#94a3b8]">
                {tr(
                  '5 Türchen (je 1 Aufgabe) → danach weiter mit den restlichen Aufgaben in 2027',
                  '5 doors (1 task each) → then continue with the remaining tasks in 2027'
                )}
              </p>
              <span className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-white text-[#0b172a] group-hover:bg-[#f1f5f9] text-sm font-bold whitespace-nowrap">
                <span>{tr('Zu den Türchen 20–24', 'Go to Doors 20–24')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </button>

          {/* Option 2: Direkt ins neue Jahr 2027 */}
          <button
            type="button"
            onClick={onChooseSkip2027}
            className="group text-left rounded-2xl border border-[#e5c478]/45 bg-[#e5c478]/[0.09] hover:bg-[#e5c478]/[0.15] hover:border-[#f2d68d] p-6 sm:p-8 flex flex-col justify-between gap-6 transition-all cursor-pointer"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#f2d68d]">
                  {tr('Option 2 · Direktstart 2027', 'Option 2 · Direct Start 2027')}
                </span>
                <span className="w-10 h-10 rounded-xl bg-[#d4a548] text-[#0b172a] flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </span>
              </div>

              <div className="space-y-2.5">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-white leading-snug">
                  {tr(
                    'Nein, lass uns direkt mit 2027 weitermachen!',
                    "No, let's jump straight into 2027!"
                  )}
                </h2>
                <p className="text-sm text-[#e2e8f0] leading-relaxed">
                  {tr(
                    'Wir überspringen die letzten Adventskalender-Türchen und starten direkt ins neue Jahr. Alle 12 Aufgaben stehen dir dort sofort bereit.',
                    'We skip the remaining Advent Calendar doors and jump straight into the new year. All 12 exercises are immediately ready for you there.'
                  )}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#e5c478]/20">
              <p className="text-xs text-[#fde68a]">
                {tr(
                  'Alle 12 Aufgaben sofort in der Lernplattform 2027 verfügbar',
                  'All 12 tasks immediately available in the 2027 learning platform'
                )}
              </p>
              <span className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#d4a548] group-hover:bg-[#e5b659] text-[#0b172a] text-sm font-bold whitespace-nowrap">
                <span>{tr('Direkt ins neue Jahr 2027', 'Start Straight into 2027')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </button>
        </section>
      </div>
    </div>
  );
}
