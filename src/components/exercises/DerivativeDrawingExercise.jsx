import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Lightbulb,
  PenTool,
  RotateCcw,
  Shuffle,
  SlidersHorizontal
} from 'lucide-react';
import MiniFunctionGraph from '../graphs/MiniFunctionGraph';
import InteractiveDrawGraph, { interpolateControlPoints } from '../graphs/InteractiveDrawGraph';
import MathFormula from '../MathFormula';
import { evaluateDrawnDerivative } from '../../math/answerChecker';
import { useLanguage } from '../../i18n/LanguageContext';
import { localizeDrawingTask } from '../../i18n/contentTranslations';

function buildInitialControlPoints(xRange) {
  const [xMin, xMax] = xRange;
  const count = 5;
  const pts = [];
  for (let i = 0; i < count; i += 1) {
    const x = xMin + ((xMax - xMin) * (i + 0.5)) / count;
    pts.push({
      x: Math.round(x * 4) / 4,
      y: 0
    });
  }
  return pts;
}

/**
 * Aufgabenbereich 2: Ableitungsgraph selbst zeichnen.
 * Zeigt links f(x) und rechts ein interaktives Koordinatensystem zum Zeichnen von f'(x)
 * (Freihand mit Maus/Touch ODER verschiebbare Kontrollpunkte) mit mathematischer Auswertung.
 */
export default function DerivativeDrawingExercise({
  task,
  onTaskComplete,
  onGenerateRandom,
  theme = 'modern'
}) {
  const { lang, tr } = useLanguage();
  const localizedTask = useMemo(() => localizeDrawingTask(task, lang), [task, lang]);

  const [mode, setMode] = useState('freehand'); // 'freehand' | 'points'
  const [freehandPoints, setFreehandPoints] = useState([]);
  const [controlPoints, setControlPoints] = useState(() => buildInitialControlPoints(task.xRange));
  const [showHint, setShowHint] = useState(false);
  const [checked, setChecked] = useState(false);

  const activePoints = useMemo(() => {
    if (mode === 'points') {
      return interpolateControlPoints(controlPoints, 16);
    }
    return freehandPoints;
  }, [mode, controlPoints, freehandPoints]);

  const evaluation = useMemo(() => {
    if (!checked) return null;
    return evaluateDrawnDerivative(
      activePoints,
      task.derivFn,
      task.xRange,
      task.derivYRange,
      task.maxPoints || 10,
      lang
    );
  }, [checked, activePoints, task, lang]);

  const hasDrawing = mode === 'points' ? controlPoints.length >= 2 : freehandPoints.length >= 4;

  const handleCheck = () => {
    const result = evaluateDrawnDerivative(
      activePoints,
      task.derivFn,
      task.xRange,
      task.derivYRange,
      task.maxPoints || 10,
      lang
    );
    setChecked(true);
    if (onTaskComplete) {
      onTaskComplete({
        earnedPoints: result.earnedPoints,
        maxPoints: result.maxPoints,
        passed: result.passed,
        percent: result.percent
      });
    }
  };

  const handleClear = () => {
    setChecked(false);
    if (mode === 'freehand') {
      setFreehandPoints([]);
    } else {
      setControlPoints(buildInitialControlPoints(task.xRange));
    }
  };

  const handleSwitchMode = (nextMode) => {
    if (checked) setChecked(false);
    setMode(nextMode);
  };

  const isAdvent = theme === 'advent';

  return (
    <div className="space-y-5">
      {/* Intro & Controls Card */}
      <div
        className={`rounded-xl p-4 sm:p-5 border ${
          isAdvent ? 'bg-white/95 border-[#cde0ef]' : 'bg-white border-[#e2e8f0] shadow-xs'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563eb] mb-1">
              {tr('Ableitungsgraph skizzieren', 'Sketch Derivative Graph')} · {localizedTask.difficulty}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0c2138]">
              {localizedTask.title}
            </h3>
            <p className="mt-1.5 text-sm text-[#475569] leading-relaxed max-w-2xl">
              {tr(
                <>
                  Analysiere den linken Funktionsgraphen <span className="font-semibold">f(x)</span> und
                  zeichne rechts den Verlauf der Ableitungsfunktion{' '}
                  <span className="font-semibold">f'(x)</span>. Achte auf Hoch-/Tiefpunkte (Nullstellen von
                  f'), steigende und fallende Intervalle sowie die Stärke der Steigung.
                </>,
                <>
                  Analyze the function graph <span className="font-semibold">f(x)</span> on the left and
                  sketch the derivative <span className="font-semibold">f'(x)</span> on the right. Pay
                  attention to extrema (zeros of f'), increasing and decreasing intervals, and how steep
                  the slope is.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#fffbeb] hover:bg-[#fef3c7] border border-[#fcd34d] text-xs font-semibold text-[#92400e] cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {showHint ? tr('Hinweis ausblenden', 'Hide Hint') : tr('Hinweis', 'Hint')}
            </button>
            {onGenerateRandom && (
              <button
                type="button"
                onClick={onGenerateRandom}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f8fafc] hover:bg-[#eff6ff] border border-[#cbd5e1] text-xs font-semibold text-[#1e3a8a] cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                {tr('Neue Aufgabe', 'New Task')}
              </button>
            )}
          </div>
        </div>

        {showHint && (
          <div className="mt-3.5 rounded-lg bg-[#fffbeb] border border-[#fde68a] p-3 text-xs sm:text-sm text-[#78350f]">
            <p className="font-medium">{localizedTask.hint}</p>
            {localizedTask.keyPoints && localizedTask.keyPoints.length > 0 && (
              <ul className="mt-1.5 list-disc list-inside space-y-0.5 text-xs">
                {localizedTask.keyPoints.map((kp, i) => (
                  <li key={i}>{kp}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Dual Coordinate Systems Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* LEFT: Given Function Graph f(x) */}
        <div className="rounded-xl p-4 bg-white border border-[#dce8f2] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0c2138]">
                {tr('1. Gegebene Funktion f(x)', '1. Given Function f(x)')}
              </span>
              <div className="px-2.5 py-1 rounded-lg bg-[#f1f5f9] border border-[#cbd5e1] text-[#0c2138]">
                <MathFormula tex={task.fnTex} className="text-sm" />
              </div>
            </div>

            <MiniFunctionGraph
              fn={task.fn}
              xRange={task.xRange}
              yRange={task.yRange}
              strokeColor="#0c2138"
              axisLabelY="f(x)"
              width={360}
              height={250}
            />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-[#475569]">
            <div className="rounded-lg bg-[#f8fafc] border border-[#e2e8f0] p-2">
              <strong className="block text-[#0c2138]">{tr('f steigt', 'f increases')}</strong>
              {tr("f'(x) > 0 (oben)", "f'(x) > 0 (above)")}
            </div>
            <div className="rounded-lg bg-[#f8fafc] border border-[#e2e8f0] p-2">
              <strong className="block text-[#0c2138]">{tr('Hoch-/Tiefpunkt', 'Max / Min')}</strong>
              {tr("f'(x) = 0 (x-Achse)", "f'(x) = 0 (x-axis)")}
            </div>
            <div className="rounded-lg bg-[#f8fafc] border border-[#e2e8f0] p-2">
              <strong className="block text-[#0c2138]">{tr('f fällt', 'f decreases')}</strong>
              {tr("f'(x) < 0 (unten)", "f'(x) < 0 (below)")}
            </div>
          </div>
        </div>

        {/* RIGHT: Interactive Derivative Drawing Canvas */}
        <div className="rounded-xl p-4 bg-white border border-[#dce8f2] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1d4ed8]">
                {tr("2. Deine Ableitung f'(x)", "2. Your Derivative f'(x)")}
              </span>

              {/* Drawing Mode Toggle */}
              <div className="inline-flex rounded-lg bg-[#f1f5f9] p-0.5 border border-[#cbd5e1]">
                <button
                  type="button"
                  onClick={() => handleSwitchMode('freehand')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    mode === 'freehand'
                      ? 'bg-white text-[#1d4ed8] shadow-xs'
                      : 'text-[#64748b] hover:text-[#0c2138]'
                  }`}
                >
                  <PenTool className="w-3.5 h-3.5" />
                  {tr('Freihand', 'Freehand')}
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('points')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    mode === 'points'
                      ? 'bg-white text-[#1d4ed8] shadow-xs'
                      : 'text-[#64748b] hover:text-[#0c2138]'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  {tr('Kontrollpunkte', 'Control Points')}
                </button>
              </div>
            </div>

            <InteractiveDrawGraph
              xRange={task.xRange}
              yRange={task.derivYRange}
              mode={mode}
              freehandPoints={freehandPoints}
              controlPoints={controlPoints}
              onChangeFreehand={setFreehandPoints}
              onChangeControlPoints={setControlPoints}
              targetFn={task.derivFn}
              showTarget={Boolean(evaluation)}
              disabled={Boolean(evaluation)}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f8fafc] hover:bg-[#f1f5f9] border border-[#cbd5e1] text-xs font-semibold text-[#334155] cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5" />
              {evaluation
                ? tr('Neu zeichnen', 'Draw Again')
                : tr('Zeichnung leeren', 'Clear Drawing')}
            </button>

            {!evaluation && (
              <button
                type="button"
                onClick={handleCheck}
                disabled={!hasDrawing}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-sm font-semibold shadow-sm disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-4 h-4" />
                {tr('Antwort überprüfen', 'Check Answer')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mathematical Evaluation Results */}
      {evaluation && (
        <div
          className={`rounded-xl p-5 border ${
            evaluation.passed
              ? 'bg-[#f0fdf4] border-[#86efac]'
              : 'bg-[#fffbeb] border-[#fcd34d]'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h4 className="font-display text-lg font-semibold text-[#0c2138]">
                  {evaluation.passed
                    ? tr(
                        `Stark skizziert! (${evaluation.percent}% Übereinstimmung)`,
                        `Great sketch! (${evaluation.percent}% match)`
                      )
                    : tr(
                        `Noch ausbaufähig (${evaluation.percent}% Übereinstimmung)`,
                        `Needs refinement (${evaluation.percent}% match)`
                      )}
                </h4>
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-black/10 font-mono-tabular text-xs font-bold text-[#0c2138]">
                  {evaluation.earnedPoints} / {evaluation.maxPoints} {tr('Punkte', 'Points')}
                </span>
              </div>

              <div className="text-sm text-[#124a38] flex flex-wrap items-center gap-2">
                <span className="font-semibold">
                  {tr('Exakte Ableitung:', 'Exact derivative:')}
                </span>
                <MathFormula tex={task.derivTex} className="text-base" />
              </div>

              <div className="space-y-1 pt-1">
                {evaluation.feedback.map((msg, i) => (
                  <p key={i} className="text-sm text-[#334155] leading-relaxed">
                    {msg}
                  </p>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-[#f8fafc] border border-[#cbd5e1] text-xs font-semibold text-[#0c2138] cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {tr('Erneut versuchen', 'Try Again')}
            </button>
          </div>

          {evaluation.metrics && evaluation.metrics.signMatchRatio !== undefined && (
            <div className="mt-4 pt-3.5 border-t border-black/10 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="rounded-lg bg-white/85 p-2.5 border border-black/8">
                <span className="text-[#64748b] block">{tr('Vorzeichen', 'Signs')}</span>
                <strong className="font-mono-tabular text-sm text-[#0c2138]">
                  {evaluation.metrics.signMatchRatio}%
                </strong>
              </div>
              <div className="rounded-lg bg-white/85 p-2.5 border border-black/8">
                <span className="text-[#64748b] block">{tr('Nullstellen', 'Zeros')}</span>
                <strong className="font-mono-tabular text-sm text-[#0c2138]">
                  {evaluation.metrics.zeroAccuracy}%
                </strong>
              </div>
              <div className="rounded-lg bg-white/85 p-2.5 border border-black/8">
                <span className="text-[#64748b] block">{tr('Verlauf / Trend', 'Shape / Trend')}</span>
                <strong className="font-mono-tabular text-sm text-[#0c2138]">
                  {evaluation.metrics.trendMatchRatio}%
                </strong>
              </div>
              <div className="rounded-lg bg-white/85 p-2.5 border border-black/8">
                <span className="text-[#64748b] block">
                  {tr('Abdeckung x-Achse', 'x-Axis Coverage')}
                </span>
                <strong className="font-mono-tabular text-sm text-[#0c2138]">
                  {evaluation.metrics.coverage}%
                </strong>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
