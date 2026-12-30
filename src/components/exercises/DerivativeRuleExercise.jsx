import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Lightbulb,
  Lock,
  RotateCcw,
  Shuffle,
  XCircle
} from 'lucide-react';
import MathFormula from '../MathFormula';
import {
  DERIVATIVE_RULES,
  getRuleMeta,
  getRuleTaskMaxPoints
} from '../../exercises/derivative-rules/rulesCatalog';
import { areExpressionsEquivalent } from '../../math/answerChecker';
import { useLanguage } from '../../i18n/LanguageContext';
import { localizeRuleMeta, localizeRuleTask } from '../../i18n/contentTranslations';

const MATH_QUICK_TOKENS = [
  { label: 'x²', insert: 'x^2' },
  { label: 'x³', insert: 'x^3' },
  { label: '^', insert: '^' },
  { label: '·', insert: '*' },
  { label: '/', insert: '/' },
  { label: '( )', insert: '()' },
  { label: 'e^( )', insert: 'e^()' },
  { label: 'sin( )', insert: 'sin()' },
  { label: 'cos( )', insert: 'cos()' }
];

/**
 * Aufgabenbereich 3: Ableitungsregeln erkennen (Phase A) und Schritt für Schritt anwenden (Phase B).
 * Enthält alle 7 Ableitungsregeln, Teilpunkte, intelligente Äquivalenzprüfung und gezielte Hinweise.
 */
export default function DerivativeRuleExercise({
  task,
  initialDraft = null,
  onStepDraftChange,
  onTaskComplete,
  onGenerateRandom,
  theme = 'modern'
}) {
  const { lang, tr } = useLanguage();
  const localizedTask = useMemo(() => localizeRuleTask(task, lang), [task, lang]);
  const maxPoints = useMemo(() => getRuleTaskMaxPoints(task), [task]);
  const steps = localizedTask.steps || [];

  // Phase A state
  const [selectedRuleId, setSelectedRuleId] = useState(
    initialDraft?.phaseADone ? task.primaryRuleId : null
  );
  const [phaseADone, setPhaseADone] = useState(Boolean(initialDraft?.phaseADone));
  const [phaseAError, setPhaseAError] = useState('');
  const [phaseAAttempts, setPhaseAAttempts] = useState(0);
  const [phaseAPoints, setPhaseAPoints] = useState(initialDraft?.phaseADone ? 2 : 0);

  // Phase B state
  const [currentStepIdx, setCurrentStepIdx] = useState(
    initialDraft?.phaseADone ? Math.min(initialDraft.currentStepIdx || 0, steps.length) : 0
  );
  const [completedSteps, setCompletedSteps] = useState(() => {
    // If resuming mid-task from compact draft, mark prior steps as completed
    const restored = {};
    const rawSteps = task.steps || [];
    if (initialDraft?.phaseADone && initialDraft.currentStepIdx > 0) {
      for (let i = 0; i < Math.min(initialDraft.currentStepIdx, rawSteps.length); i += 1) {
        restored[rawSteps[i].id] = {
          earned: rawSteps[i].points || 2,
          revealed: false,
          restored: true,
          summary: ''
        };
      }
    }
    return restored;
  });

  // Active step input states
  const [choiceSelection, setChoiceSelection] = useState(null);
  const [mathInput, setMathInput] = useState('');
  const [dualInputs, setDualInputs] = useState({});
  const [stepFeedback, setStepFeedback] = useState(null); // { type: 'error' | 'hint', text: string }
  const [stepAttempts, setStepAttempts] = useState(0);
  const [taskFinished, setTaskFinished] = useState(false);

  const focusedFieldRef = useRef('single'); // 'single' or dual field key
  const singleInputRef = useRef(null);

  const localizedRules = useMemo(
    () => DERIVATIVE_RULES.map((r) => localizeRuleMeta(r, lang)),
    [lang]
  );
  const primaryRuleMeta = useMemo(
    () => localizeRuleMeta(getRuleMeta(task.primaryRuleId), lang),
    [task.primaryRuleId, lang]
  );
  const secondaryMetas = useMemo(
    () => (task.secondaryRuleIds || []).map((id) => localizeRuleMeta(getRuleMeta(id), lang)),
    [task.secondaryRuleIds, lang]
  );

  const rawMaxScore = useMemo(() => {
    return 2 + steps.reduce((sum, s) => sum + (s.points || 2), 0);
  }, [steps]);

  const scaleToTaskPoints = (rawEarned) => {
    if (rawMaxScore <= 0) return 0;
    const ratio = Math.max(0, Math.min(1, rawEarned / rawMaxScore));
    return Math.round(ratio * maxPoints);
  };

  const earnedStepRaw = Object.values(completedSteps).reduce(
    (sum, rec) => sum + (rec.earned || 0),
    0
  );
  const totalEarned = scaleToTaskPoints(phaseAPoints + earnedStepRaw);

  const emitDraft = (nextPhaseADone, nextStepIdx, nextEarned) => {
    if (onStepDraftChange && !task.isRandom) {
      onStepDraftChange({
        phaseADone: nextPhaseADone,
        currentStepIdx: nextStepIdx,
        earnedSoFar: nextEarned
      });
    }
  };

  // --- Phase A Check ---
  const handleCheckRule = () => {
    if (!selectedRuleId || phaseADone) return;
    const isPrimary = selectedRuleId === task.primaryRuleId;
    if (isPrimary) {
      const pts = phaseAAttempts === 0 ? 2 : 1;
      setPhaseAPoints(pts);
      setPhaseADone(true);
      setPhaseAError('');
      emitDraft(true, 0, pts);
      return;
    }

    // Helpful tip if user picked a secondary rule instead of the main rule — without revealing the answer
    const isSecondary = (task.secondaryRuleIds || []).includes(selectedRuleId);
    setPhaseAAttempts((a) => a + 1);
    if (isSecondary) {
      setPhaseAError(
        tr(
          `Diese Regel kommt zwar als Hilfsregel vor, ist aber noch nicht die übergeordnete Hauptregel. ${localizedTask.phaseAHint}`,
          `This rule appears as a supporting rule, but it is not the overarching main rule. ${localizedTask.phaseAHint}`
        )
      );
    } else {
      setPhaseAError(
        tr(
          `Noch nicht die beste Wahl. ${localizedTask.phaseAHint}`,
          `Not quite the best fit yet. ${localizedTask.phaseAHint}`
        )
      );
    }
  };

  const handleRevealPhaseA = () => {
    setSelectedRuleId(task.primaryRuleId);
    setPhaseAPoints(0);
    setPhaseADone(true);
    setPhaseAError('');
    emitDraft(true, 0, 0);
  };

  // --- Phase B Quick Token Insert ---
  const insertToken = (token) => {
    const activeStep = steps[currentStepIdx];
    if (!activeStep) return;

    if (activeStep.type === 'math-input') {
      setMathInput((prev) => `${prev}${token}`);
      singleInputRef.current?.focus();
    } else if (activeStep.type === 'dual-input') {
      const targetKey =
        focusedFieldRef.current && focusedFieldRef.current !== 'single'
          ? focusedFieldRef.current
          : activeStep.fields[0]?.key;
      if (targetKey) {
        setDualInputs((prev) => ({
          ...prev,
          [targetKey]: `${prev[targetKey] || ''}${token}`
        }));
      }
    }
  };

  const advanceAfterStep = (step, earned, summary, revealed = false) => {
    const nextCompleted = {
      ...completedSteps,
      [step.id]: { earned, revealed, summary }
    };
    const nextIdx = currentStepIdx + 1;
    const nextRawTotal =
      phaseAPoints + Object.values(nextCompleted).reduce((s, r) => s + (r.earned || 0), 0);
    const nextEarnedTotal = scaleToTaskPoints(nextRawTotal);

    setCompletedSteps(nextCompleted);
    setCurrentStepIdx(nextIdx);
    setChoiceSelection(null);
    setMathInput('');
    setDualInputs({});
    setStepFeedback(null);
    setStepAttempts(0);

    if (nextIdx >= steps.length) {
      setTaskFinished(true);
      if (onTaskComplete) {
        onTaskComplete({
          earnedPoints: nextEarnedTotal,
          maxPoints,
          passed: nextEarnedTotal >= Math.ceil(maxPoints * 0.65)
        });
      }
    } else {
      emitDraft(true, nextIdx, nextEarnedTotal);
    }
  };

  const handleCheckStep = (e) => {
    if (e) e.preventDefault();
    const step = steps[currentStepIdx];
    if (!step) return;

    const fullPts = step.points || 2;
    const earnedIfRight = stepAttempts <= 1 ? fullPts : Math.max(1, Math.round(fullPts * 0.5));

    if (step.type === 'choice') {
      if (!choiceSelection) {
        setStepFeedback({
          type: 'error',
          text: tr(
            'Bitte wähle zuerst eine Antwortmöglichkeit aus.',
            'Please select an answer option first.'
          )
        });
        return;
      }
      if (choiceSelection === step.correctOptionId) {
        const opt = step.options.find((o) => o.id === choiceSelection);
        advanceAfterStep(
          step,
          earnedIfRight,
          opt ? opt.label : tr('Korrekt gewählt', 'Correct choice')
        );
      } else {
        setStepAttempts((a) => a + 1);
        setStepFeedback({
          type: 'error',
          text: tr(
            `Noch nicht ganz richtig. ${step.hint}`,
            `Not quite right yet. ${step.hint}`
          )
        });
      }
      return;
    }

    if (step.type === 'math-input') {
      const check = areExpressionsEquivalent(mathInput, step.expectedExpr, {
        variable: step.variable || 'x',
        lang
      });
      if (check.isCorrect) {
        advanceAfterStep(step, earnedIfRight, `${step.prefix || ''} ${mathInput.trim()}`);
      } else {
        setStepAttempts((a) => a + 1);
        setStepFeedback({
          type: 'error',
          text: `${check.error} ${step.hint}`
        });
      }
      return;
    }

    if (step.type === 'dual-input') {
      const fieldResults = step.fields.map((f) => ({
        field: f,
        res: areExpressionsEquivalent(dualInputs[f.key] || '', f.expectedExpr, {
          variable: f.variable || 'x',
          lang
        })
      }));

      const allRight = fieldResults.every((fr) => fr.res.isCorrect);
      if (allRight) {
        const summary = step.fields
          .map((f) => `${f.prefix} ${(dualInputs[f.key] || '').trim()}`)
          .join('  |  ');
        advanceAfterStep(step, earnedIfRight, summary);
      } else {
        setStepAttempts((a) => a + 1);
        const wrongLabels = fieldResults
          .filter((fr) => !fr.res.isCorrect)
          .map((fr) => `${fr.field.prefix} (${fr.res.error})`)
          .join(' · ');
        setStepFeedback({
          type: 'error',
          text: tr(
            `Bitte prüfe: ${wrongLabels} ${step.hint}`,
            `Please check: ${wrongLabels} ${step.hint}`
          )
        });
      }
    }
  };

  const handleRevealStep = () => {
    const step = steps[currentStepIdx];
    if (!step) return;
    let solutionSummary = '';
    if (step.type === 'choice') {
      const opt = step.options.find((o) => o.id === step.correctOptionId);
      solutionSummary = opt ? opt.label : tr('Musterlösung', 'Model solution');
    } else if (step.type === 'math-input') {
      solutionSummary = `${step.prefix || ''} ${step.expectedExpr}`;
    } else if (step.type === 'dual-input') {
      solutionSummary = step.fields.map((f) => `${f.prefix} ${f.expectedExpr}`).join('  |  ');
    }
    advanceAfterStep(step, 0, solutionSummary, true);
  };

  const handleResetTask = () => {
    setSelectedRuleId(null);
    setPhaseADone(false);
    setPhaseAError('');
    setPhaseAAttempts(0);
    setPhaseAPoints(0);
    setCurrentStepIdx(0);
    setCompletedSteps({});
    setChoiceSelection(null);
    setMathInput('');
    setDualInputs({});
    setStepFeedback(null);
    setStepAttempts(0);
    setTaskFinished(false);
  };

  const isAdvent = theme === 'advent';

  return (
    <div className="space-y-5">
      {/* Function Stage Card */}
      <div
        className={`rounded-xl p-5 sm:p-6 border ${
          isAdvent ? 'bg-white/95 border-[#cde0ef]' : 'bg-white border-[#e2e8f0] shadow-xs'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563eb] mb-1">
              {tr('Ableitungsregeln', 'Differentiation Rules')} · {localizedTask.difficulty}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0c2138]">
              {localizedTask.title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-lg bg-[#f1f5f9] border border-[#cbd5e1] text-xs font-mono-tabular font-semibold text-[#0c2138]">
              {totalEarned} / {maxPoints} {tr('Pkt.', 'pts')}
            </span>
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

        {/* Prominent Given Function */}
        <div className="mt-4 rounded-xl bg-[#f8fafc] border border-[#dce8f2] px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b] block mb-1">
              {tr(
                "Gesucht ist die erste Ableitung f'(x) von:",
                "Find the first derivative f'(x) of:"
              )}
            </span>
            <div className="text-xl sm:text-2xl text-[#0c2138]">
              <MathFormula tex={task.functionTex} />
            </div>
          </div>

          {phaseADone && (
            <div className="rounded-lg bg-[#eff6ff] border border-[#bfdbfe] px-3.5 py-2 text-xs text-[#1e3a8a]">
              <span className="font-semibold block">{primaryRuleMeta.label}</span>
              <MathFormula tex={primaryRuleMeta.formulaTex} className="text-xs mt-0.5" />
            </div>
          )}
        </div>
      </div>

      {/* PHASE A: Rule Identification */}
      <div className="rounded-xl p-5 bg-white border border-[#e2e8f0] shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-7 h-7 rounded-lg font-mono-tabular text-xs font-bold inline-flex items-center justify-center ${
                phaseADone ? 'bg-[#16a34a] text-white' : 'bg-[#1d4ed8] text-white'
              }`}
            >
              A
            </span>
            <div>
              <h4 className="font-semibold text-[#0c2138] text-base">
                {localizedTask.phaseATitle ||
                  tr(
                    'Phase A: Welche Regel ist am besten geeignet?',
                    'Phase A: Which rule is best suited?'
                  )}
              </h4>
              <p className="text-xs text-[#64748b]">
                {localizedTask.phaseASubtitle ||
                  tr(
                    'Wähle die Ableitungsregel aus, die für diese Funktion am besten geeignet ist.',
                    'Select the differentiation rule that is best suited for this function.'
                  )}
              </p>
            </div>
          </div>
          {phaseADone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803d]">
              <CheckCircle2 className="w-4 h-4" />
              {phaseAPoints > 0 ? tr('Regel erkannt', 'Rule identified') : tr('Angezeigt', 'Shown')}
            </span>
          )}
        </div>

        {!phaseADone ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {localizedRules.map((rule) => {
                const isSelected = selectedRuleId === rule.id;
                return (
                  <button
                    key={rule.id}
                    type="button"
                    onClick={() => {
                      setSelectedRuleId(rule.id);
                      setPhaseAError('');
                    }}
                    className={`text-left p-3 rounded-xl border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#2563eb] bg-[#eff6ff] shadow-xs'
                        : 'border-[#e2e8f0] bg-[#f8fafc] hover:border-[#93c5fd] hover:bg-white'
                    }`}
                  >
                    <span className="block text-sm font-semibold text-[#0c2138]">{rule.label}</span>
                    <span className="block text-[11px] text-[#64748b] mt-0.5 leading-snug">
                      {rule.shortDesc}
                    </span>
                  </button>
                );
              })}
            </div>

            {phaseAError && (
              <div className="rounded-lg bg-[#fef2f2] border border-[#fecaca] p-3 text-xs sm:text-sm text-[#991b1b] flex items-start gap-2">
                <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{phaseAError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {phaseAAttempts >= 2 ? (
                <button
                  type="button"
                  onClick={handleRevealPhaseA}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#f8fafc] hover:bg-[#f1f5f9] border border-[#cbd5e1] text-xs font-semibold text-[#475569] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {tr('Hauptregel anzeigen (0 Pkt.)', 'Show Main Rule (0 pts)')}
                </button>
              ) : (
                <span className="text-xs text-[#64748b]">
                  {tr(
                    'Richtige Wahl schaltet die Schritt-für-Schritt-Berechnung frei.',
                    'The right choice unlocks the step-by-step calculation.'
                  )}
                </span>
              )}

              <button
                type="button"
                onClick={handleCheckRule}
                disabled={!selectedRuleId}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-sm font-semibold shadow-sm disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-4 h-4" />
                {tr('Regel überprüfen', 'Check Rule')}
              </button>
            </div>
          </>
        ) : (
          <div className="rounded-lg bg-[#f0fdf4] border border-[#bbf7d0] px-4 py-3 text-xs sm:text-sm text-[#166534] flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong>
                {tr('Hauptregel:', 'Main rule:')} {primaryRuleMeta.label}
              </strong>
              {secondaryMetas.length > 0 && (
                <span className="text-[#15803d]">
                  {' '}
                  ({tr('unterstützend:', 'supporting:')}{' '}
                  {secondaryMetas.map((m) => m.label).join(', ')})
                </span>
              )}
            </div>
            <MathFormula tex={primaryRuleMeta.formulaTex} className="text-sm" />
          </div>
        )}
      </div>

      {/* PHASE B: Step-by-Step Interactive Calculation */}
      <div className="rounded-xl p-5 bg-white border border-[#e2e8f0] shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-7 h-7 rounded-lg font-mono-tabular text-xs font-bold inline-flex items-center justify-center ${
                taskFinished
                  ? 'bg-[#16a34a] text-white'
                  : phaseADone
                    ? 'bg-[#1d4ed8] text-white'
                    : 'bg-[#e2e8f0] text-[#64748b]'
              }`}
            >
              B
            </span>
            <div>
              <h4 className="font-semibold text-[#0c2138] text-base">
                {tr('Phase B: Schritt-für-Schritt-Berechnung', 'Phase B: Step-by-Step Calculation')}
              </h4>
              <p className="text-xs text-[#64748b]">
                {phaseADone
                  ? tr(
                      `Schritt ${Math.min(currentStepIdx + 1, steps.length)} von ${steps.length}`,
                      `Step ${Math.min(currentStepIdx + 1, steps.length)} of ${steps.length}`
                    )
                  : tr(
                      'Wird freigeschaltet, sobald Phase A abgeschlossen ist.',
                      'Unlocks as soon as Phase A is completed.'
                    )}
              </p>
            </div>
          </div>
        </div>

        {!phaseADone ? (
          <div className="rounded-xl bg-[#f8fafc] border border-dashed border-[#cbd5e1] p-6 text-center text-sm text-[#64748b] flex flex-col items-center gap-2">
            <Lock className="w-5 h-5 text-[#94a3b8]" />
            <span>
              {tr(
                'Wähle zuerst in Phase A die passende Ableitungsregel aus.',
                'Select the right differentiation rule in Phase A first.'
              )}
            </span>
          </div>
        ) : (
          <div className="space-y-3.5">
            {/* Completed Steps Ledger */}
            {steps.map((step, idx) => {
              const doneRec = completedSteps[step.id];
              const isCurrent = idx === currentStepIdx && !taskFinished;

              if (doneRec) {
                return (
                  <div
                    key={step.id}
                    className="rounded-xl bg-[#f0fdf4]/75 border border-[#bbf7d0] px-4 py-3 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#16a34a] shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-[#166534]">{step.title}</p>
                        <p className="text-xs font-mono-tabular text-[#334155] mt-0.5">
                          {doneRec.restored
                            ? tr('Bereits gelöst', 'Already solved')
                            : doneRec.summary}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#15803d]">
                      {doneRec.revealed
                        ? tr('Musterlösung', 'Model solution')
                        : tr('Gelöst', 'Solved')}
                    </span>
                  </div>
                );
              }

              if (!isCurrent) {
                return (
                  <div
                    key={step.id}
                    className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] px-4 py-2.5 flex items-center gap-2 text-xs text-[#94a3b8]"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>{step.title}</span>
                  </div>
                );
              }

              // ACTIVE STEP CARD
              return (
                <form
                  key={step.id}
                  onSubmit={handleCheckStep}
                  className="rounded-xl bg-[#f8fbff] border-2 border-[#93c5fd] p-4 sm:p-5 space-y-4"
                >
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#1d4ed8]">
                      {step.title}
                    </p>
                    <p className="mt-1 text-sm text-[#0c2138] font-medium">{step.prompt}</p>
                  </div>

                  {/* Choice Step */}
                  {step.type === 'choice' && (
                    <div className="grid grid-cols-1 gap-2.5">
                      {step.options.map((opt) => {
                        const selected = choiceSelection === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setChoiceSelection(opt.id);
                              setStepFeedback(null);
                            }}
                            className={`text-left p-3.5 rounded-xl border-2 flex flex-wrap items-center justify-between gap-2 transition-all cursor-pointer ${
                              selected
                                ? 'border-[#2563eb] bg-[#eff6ff]'
                                : 'border-[#dce8f2] bg-white hover:border-[#93c5fd]'
                            }`}
                          >
                            <span className="text-sm font-medium text-[#0c2138]">{opt.label}</span>
                            {opt.tex && <MathFormula tex={opt.tex} className="text-sm text-[#1e3a8a]" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Single Math Input Step */}
                  {step.type === 'math-input' && (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        {step.prefix && (
                          <span className="font-mono-tabular text-sm font-bold text-[#0c2138] px-3 py-2.5 rounded-lg bg-[#e2e8f0]/70">
                            {step.prefix}
                          </span>
                        )}
                        <input
                          ref={singleInputRef}
                          type="text"
                          value={mathInput}
                          onFocus={() => {
                            focusedFieldRef.current = 'single';
                          }}
                          onChange={(e) => {
                            setMathInput(e.target.value);
                            setStepFeedback(null);
                          }}
                          placeholder={
                            step.placeholder ||
                            tr('Mathematischen Ausdruck eingeben', 'Enter mathematical expression')
                          }
                          autoComplete="off"
                          spellCheck="false"
                          className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#cbd5e1] focus:border-[#2563eb] font-mono-tabular text-sm text-[#0c2138] outline-none"
                        />
                      </div>

                      {/* Quick Math Input Helper Buttons */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-[#64748b] mr-1">
                          {tr('Symbole:', 'Symbols:')}
                        </span>
                        {MATH_QUICK_TOKENS.map((tok) => (
                          <button
                            key={tok.label}
                            type="button"
                            onClick={() => insertToken(tok.insert)}
                            className="px-2.5 py-1 rounded-md bg-white hover:bg-[#eff6ff] border border-[#cbd5e1] text-xs font-mono-tabular font-semibold text-[#1e3a8a] cursor-pointer"
                          >
                            {tok.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dual Math Input Step */}
                  {step.type === 'dual-input' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {step.fields.map((field) => (
                          <label key={field.key} className="block space-y-1">
                            <span className="text-xs font-mono-tabular font-bold text-[#0c2138]">
                              {field.prefix}
                            </span>
                            <input
                              type="text"
                              value={dualInputs[field.key] || ''}
                              onFocus={() => {
                                focusedFieldRef.current = field.key;
                              }}
                              onChange={(e) => {
                                const val = e.target.value;
                                setDualInputs((prev) => ({ ...prev, [field.key]: val }));
                                setStepFeedback(null);
                              }}
                              placeholder={field.placeholder || ''}
                              autoComplete="off"
                              spellCheck="false"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#cbd5e1] focus:border-[#2563eb] font-mono-tabular text-sm text-[#0c2138] outline-none"
                            />
                          </label>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-[#64748b] mr-1">
                          {tr('Symbole:', 'Symbols:')}
                        </span>
                        {MATH_QUICK_TOKENS.map((tok) => (
                          <button
                            key={tok.label}
                            type="button"
                            onClick={() => insertToken(tok.insert)}
                            className="px-2.5 py-1 rounded-md bg-white hover:bg-[#eff6ff] border border-[#cbd5e1] text-xs font-mono-tabular font-semibold text-[#1e3a8a] cursor-pointer"
                          >
                            {tok.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Feedback / Hint Banner */}
                  {stepFeedback && (
                    <div
                      className={`rounded-lg p-3 text-xs sm:text-sm flex items-start gap-2 ${
                        stepFeedback.type === 'error'
                          ? 'bg-[#fef2f2] border border-[#fecaca] text-[#991b1b]'
                          : 'bg-[#fffbeb] border border-[#fde68a] text-[#78350f]'
                      }`}
                    >
                      {stepFeedback.type === 'error' ? (
                        <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                      ) : (
                        <Lightbulb className="w-4 h-4 mt-0.5 shrink-0" />
                      )}
                      <span>{stepFeedback.text}</span>
                    </div>
                  )}

                  {/* Step Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setStepFeedback({ type: 'hint', text: step.hint })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#fffbeb] hover:bg-[#fef3c7] border border-[#fcd34d] text-xs font-semibold text-[#92400e] cursor-pointer"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        {tr('Hinweis', 'Hint')}
                      </button>

                      {stepAttempts >= 2 && (
                        <button
                          type="button"
                          onClick={handleRevealStep}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#f1f5f9] border border-[#cbd5e1] text-xs font-semibold text-[#475569] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {tr('Lösung zeigen (0 Pkt.)', 'Show Solution (0 pts)')}
                        </button>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-sm font-semibold shadow-sm cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {tr('Schritt prüfen', 'Check Step')}
                    </button>
                  </div>
                </form>
              );
            })}

            {/* Task Completed Banner */}
            {taskFinished && (
              <div className="rounded-xl bg-[#f0fdf4] border border-[#86efac] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display text-lg font-semibold text-[#14532d]">
                      {tr('Aufgabe erfolgreich abgeschlossen!', 'Task completed successfully!')}
                    </h4>
                    <p className="text-sm text-[#166534] mt-0.5">
                      {tr(
                        <>
                          Du hast{' '}
                          <strong className="font-mono-tabular">
                            {totalEarned} von {maxPoints} Punkten
                          </strong>{' '}
                          erreicht.
                        </>,
                        <>
                          You earned{' '}
                          <strong className="font-mono-tabular">
                            {totalEarned} of {maxPoints} points
                          </strong>
                          .
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetTask}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-[#f8fafc] border border-[#86efac] text-xs font-semibold text-[#14532d] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {tr('Nochmal üben', 'Practice Again')}
                    </button>
                    {onGenerateRandom && (
                      <button
                        type="button"
                        onClick={onGenerateRandom}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0c2138] hover:bg-[#163759] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Shuffle className="w-3.5 h-3.5" />
                        {tr('Ähnliche Zufallsaufgabe', 'Similar Random Task')}
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-lg bg-white/90 border border-[#bbf7d0] px-4 py-3 flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#15803d]">
                    {tr('Musterlösung:', 'Model Solution:')}
                  </span>
                  <MathFormula tex={task.finalAnswerTex} className="text-base text-[#0c2138]" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
