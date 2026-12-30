import React, { useMemo, useState } from 'react';
import { CheckCircle2, GripVertical, Link2, RotateCcw, Shuffle, X, XCircle } from 'lucide-react';
import MiniFunctionGraph from '../graphs/MiniFunctionGraph';
import MathFormula from '../MathFormula';
import { useLanguage } from '../../i18n/LanguageContext';
import { localizeMatchingSet } from '../../i18n/contentTranslations';

const DERIV_LETTERS = ['A', 'B', 'C', 'D'];
const FN_LABELS = ['f₁(x)', 'f₂(x)', 'f₃(x)', 'f₄(x)'];

/**
 * Aufgabenbereich 1: Funktionsgraphen den Ableitungsgraphen zuordnen.
 * Zeigt 4 Funktionsgraphen (links) und 4 Ableitungsgraphen (rechts) gleichzeitig.
 * Unterstützt Drag & Drop sowie Klick-Zuordnung (Desktop, Tablet & Smartphone).
 */
export default function GraphMatchingExercise({
  task,
  onTaskComplete,
  onGenerateRandom,
  theme = 'modern'
}) {
  const { lang, tr } = useLanguage();
  const localizedTask = useMemo(() => localizeMatchingSet(task, lang), [task, lang]);

  const [assignments, setAssignments] = useState({}); // { [fnId]: derivId }
  const [selectedDerivId, setSelectedDerivId] = useState(null);
  const [draggedDerivId, setDraggedDerivId] = useState(null);
  const [dragOverFnId, setDragOverFnId] = useState(null);
  const [checked, setChecked] = useState(false);

  const items = localizedTask.items || [];
  const derivativeCards = useMemo(() => {
    const byId = new Map(items.map((it) => [it.id, it]));
    const order = task.derivativeOrder && task.derivativeOrder.length === items.length
      ? task.derivativeOrder
      : items.map((it) => it.id);
    return order
      .map((id, idx) => ({
        letter: DERIV_LETTERS[idx] || String(idx + 1),
        item: byId.get(id)
      }))
      .filter((entry) => Boolean(entry.item));
  }, [items, task.derivativeOrder]);

  const derivLetterById = useMemo(() => {
    const map = {};
    derivativeCards.forEach((d) => {
      map[d.item.id] = d.letter;
    });
    return map;
  }, [derivativeCards]);

  // Reverse lookup: which function index uses a given derivative?
  const assignedFnIndexByDeriv = useMemo(() => {
    const map = {};
    items.forEach((it, idx) => {
      const assigned = assignments[it.id];
      if (assigned) map[assigned] = idx;
    });
    return map;
  }, [assignments, items]);

  const assignedCount = Object.keys(assignments).filter((k) => Boolean(assignments[k])).length;
  const allAssigned = assignedCount === items.length && items.length > 0;

  // Assign derivativeId to fnId ensuring each derivative is used at most once
  const assignDerivativeToFunction = (fnId, derivId) => {
    if (checked) return;
    setAssignments((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((existingFnId) => {
        if (next[existingFnId] === derivId) {
          delete next[existingFnId];
        }
      });
      next[fnId] = derivId;
      return next;
    });
    setSelectedDerivId(null);
  };

  const clearFunctionSlot = (fnId) => {
    if (checked) return;
    setAssignments((prev) => {
      const next = { ...prev };
      delete next[fnId];
      return next;
    });
  };

  const handleCheck = () => {
    if (!allAssigned) return;
    let correctCount = 0;
    items.forEach((it) => {
      if (assignments[it.id] === it.id) {
        correctCount += 1;
      }
    });
    const maxPoints = task.maxPoints || items.length * 2;
    const earnedPoints = Math.round((correctCount / items.length) * maxPoints);
    const passed = correctCount >= Math.ceil(items.length * 0.75);
    setChecked(true);
    setSelectedDerivId(null);
    if (onTaskComplete) {
      onTaskComplete({
        earnedPoints,
        maxPoints,
        passed,
        correctCount,
        totalPairs: items.length
      });
    }
  };

  const handleRetry = () => {
    setAssignments({});
    setSelectedDerivId(null);
    setChecked(false);
  };

  const correctTotal = checked
    ? items.filter((it) => assignments[it.id] === it.id).length
    : 0;

  const isAdvent = theme === 'advent';

  return (
    <div className="space-y-5">
      {/* Header instruction bar */}
      <div
        className={`rounded-xl p-4 sm:p-5 border ${
          isAdvent
            ? 'bg-white/95 border-[#cde0ef]'
            : 'bg-white border-[#e2e8f0] shadow-xs'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563eb] mb-1">
              {tr(
                `Graphen-Zuordnung · ${items.length} Funktionen gleichzeitig`,
                `Graph Matching · ${items.length} functions at once`
              )}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0c2138]">
              {localizedTask.title}
            </h3>
            <p className="mt-1.5 text-sm text-[#475569] leading-relaxed max-w-3xl">
              {localizedTask.description}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-lg bg-[#f1f5f9] border border-[#cbd5e1] text-xs font-mono-tabular font-semibold text-[#0c2138]">
              {assignedCount} / {items.length} {tr('zugeordnet', 'matched')}
            </span>
            {onGenerateRandom && (
              <button
                type="button"
                onClick={onGenerateRandom}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f8fafc] hover:bg-[#eff6ff] border border-[#cbd5e1] hover:border-[#93c5fd] text-xs font-semibold text-[#1e3a8a] cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                {tr('Neuer Satz', 'New Set')}
              </button>
            )}
          </div>
        </div>

        {!checked && (
          <p className="mt-3 text-xs text-[#64748b] flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5 text-[#2563eb] shrink-0" />
            <span>
              <strong>{tr('Tipp:', 'Tip:')}</strong>{' '}
              {tr(
                'Ziehe einen Ableitungsgraphen (rechts, A–D) per Drag & Drop auf den passenden Funktionsgraphen (links) – oder klicke rechts einen Ableitungsgraphen an und anschließend links das Zielfeld.',
                'Drag a derivative graph (right, A–D) onto the matching function graph (left) – or click a derivative graph on the right and then click the target card on the left.'
              )}
            </span>
          </p>
        )}
      </div>

      {/* Main 2-column matching arena */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* LEFT COLUMN: 4 Function Graphs f(x) */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-sm font-bold text-[#0c2138] uppercase tracking-wide">
              {tr('Funktionsgraphen f(x)', 'Function Graphs f(x)')}
            </h4>
            <span className="text-xs text-[#64748b]">
              {tr('Ausgangsfunktionen', 'Original functions')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {items.map((item, idx) => {
              const assignedDerivId = assignments[item.id] || null;
              const assignedLetter = assignedDerivId ? derivLetterById[assignedDerivId] : null;
              const isCorrect = checked && assignedDerivId === item.id;
              const isWrong = checked && assignedDerivId !== item.id;
              const isDropTarget = dragOverFnId === item.id;

              return (
                <div
                  key={item.id}
                  onDragOver={(e) => {
                    if (checked) return;
                    e.preventDefault();
                    setDragOverFnId(item.id);
                  }}
                  onDragLeave={() => {
                    if (dragOverFnId === item.id) setDragOverFnId(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverFnId(null);
                    if (checked) return;
                    const droppedId = e.dataTransfer.getData('text/plain') || draggedDerivId;
                    if (droppedId) {
                      assignDerivativeToFunction(item.id, droppedId);
                    }
                    setDraggedDerivId(null);
                  }}
                  onClick={() => {
                    if (!checked && selectedDerivId) {
                      assignDerivativeToFunction(item.id, selectedDerivId);
                    }
                  }}
                  className={`rounded-xl p-3 bg-white border-2 transition-all ${
                    isCorrect
                      ? 'border-[#16a34a] bg-[#f0fdf4]/50'
                      : isWrong
                        ? 'border-[#dc2626] bg-[#fef2f2]/45'
                        : isDropTarget
                          ? 'border-[#2563eb] ring-2 ring-[#bfdbfe] bg-[#eff6ff]/60'
                          : selectedDerivId
                            ? 'border-[#60a5fa] hover:border-[#2563eb] cursor-pointer'
                            : 'border-[#dce8f2]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono-tabular text-xs font-bold text-[#0c2138]">
                      {FN_LABELS[idx] || `f${idx + 1}(x)`}
                    </span>

                    {/* Drop / Assignment Slot */}
                    {assignedLetter ? (
                      <div
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${
                          isCorrect
                            ? 'bg-[#dcfce7] text-[#166534] border border-[#86efac]'
                            : isWrong
                              ? 'bg-[#fee2e2] text-[#991b1b] border border-[#fca5a5]'
                              : 'bg-[#dbeafe] text-[#1d4ed8] border border-[#93c5fd]'
                        }`}
                      >
                        <span>
                          {tr(`Ableitung ${assignedLetter}`, `Derivative ${assignedLetter}`)}
                        </span>
                        {!checked && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              clearFunctionSlot(item.id);
                            }}
                            aria-label={tr(
                              `Zuordnung für ${FN_LABELS[idx]} entfernen`,
                              `Remove match for ${FN_LABELS[idx]}`
                            )}
                            className="hover:text-[#0c2138] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ) : (
                      <span
                        className={`px-2.5 py-1 rounded-lg border border-dashed text-[11px] font-medium ${
                          selectedDerivId
                            ? 'border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]'
                            : 'border-[#cbd5e1] text-[#64748b]'
                        }`}
                      >
                        {selectedDerivId
                          ? tr(
                              `Hier klicken → ${derivLetterById[selectedDerivId]}`,
                              `Click here → ${derivLetterById[selectedDerivId]}`
                            )
                          : tr('Ableitung zuordnen', 'Assign derivative')}
                      </span>
                    )}
                  </div>

                  <MiniFunctionGraph
                    fn={item.fn}
                    xRange={item.xRange}
                    yRange={item.yRange}
                    strokeColor="#0c2138"
                    axisLabelY="f(x)"
                    height={165}
                  />

                  {/* Post-check status & correct formula reveal */}
                  {checked && (
                    <div className="mt-2.5 pt-2 border-t border-[#e2e8f0] space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        {isCorrect ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#15803d]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {tr(
                              `Richtig zugeordnet (${derivLetterById[item.id]})`,
                              `Matched correctly (${derivLetterById[item.id]})`
                            )}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#b91c1c]">
                            <XCircle className="w-3.5 h-3.5" />
                            {tr(
                              `Korrekt wäre: Ableitung ${derivLetterById[item.id]}`,
                              `Correct match: Derivative ${derivLetterById[item.id]}`
                            )}
                          </span>
                        )}
                      </div>
                      <div className="text-[#334155]">
                        <MathFormula tex={item.fnTex} className="text-xs" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: 4 Derivative Graphs f'(x) */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-sm font-bold text-[#1d4ed8] uppercase tracking-wide">
              {tr("Ableitungsgraphen f'(x)", "Derivative Graphs f'(x)")}
            </h4>
            <span className="text-xs text-[#64748b]">
              {tr('Ziehen oder anklicken', 'Drag or click')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {derivativeCards.map(({ letter, item }) => {
              const assignedFnIdx = assignedFnIndexByDeriv[item.id];
              const isUsed = assignedFnIdx !== undefined;
              const isSelected = selectedDerivId === item.id;

              return (
                <div
                  key={`deriv-${item.id}`}
                  draggable={!checked}
                  onDragStart={(e) => {
                    if (checked) return;
                    setDraggedDerivId(item.id);
                    e.dataTransfer.setData('text/plain', item.id);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragEnd={() => {
                    setDraggedDerivId(null);
                    setDragOverFnId(null);
                  }}
                  onClick={() => {
                    if (checked) return;
                    setSelectedDerivId((prev) => (prev === item.id ? null : item.id));
                  }}
                  className={`rounded-xl p-3 bg-white border-2 transition-all ${
                    checked
                      ? 'border-[#dce8f2]'
                      : isSelected
                        ? 'border-[#2563eb] ring-2 ring-[#bfdbfe] shadow-sm cursor-pointer'
                        : isUsed
                          ? 'border-[#cbd5e1] opacity-80 hover:opacity-100 cursor-grab'
                          : 'border-[#bfdbfe] hover:border-[#2563eb] cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="inline-flex items-center gap-1.5">
                      {!checked && <GripVertical className="w-4 h-4 text-[#94a3b8]" />}
                      <span className="w-6 h-6 rounded-md bg-[#1d4ed8] text-white font-mono-tabular text-xs font-bold inline-flex items-center justify-center">
                        {letter}
                      </span>
                      <span className="text-xs font-semibold text-[#1e3a8a]">
                        {tr(`Ableitung ${letter}`, `Derivative ${letter}`)}
                      </span>
                    </div>
                    {isUsed && (
                      <span className="px-2 py-0.5 rounded bg-[#eff6ff] border border-[#bfdbfe] text-[11px] font-mono-tabular font-semibold text-[#1d4ed8]">
                        → {FN_LABELS[assignedFnIdx]}
                      </span>
                    )}
                  </div>

                  <MiniFunctionGraph
                    fn={item.derivFn}
                    xRange={item.xRange}
                    yRange={item.derivYRange}
                    strokeColor="#1d4ed8"
                    axisLabelY="f'(x)"
                    height={165}
                  />

                  {checked && (
                    <div className="mt-2.5 pt-2 border-t border-[#e2e8f0] text-xs text-[#1e3a8a]">
                      <MathFormula tex={item.derivTex} className="text-xs" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {!checked ? (
          <>
            <button
              type="button"
              onClick={handleRetry}
              disabled={assignedCount === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#f8fafc] border border-[#cbd5e1] text-sm font-medium text-[#334155] disabled:opacity-45 cursor-pointer disabled:cursor-default"
            >
              <RotateCcw className="w-4 h-4" />
              {tr('Zuordnung leeren', 'Clear Matches')}
            </button>

            <button
              type="button"
              onClick={handleCheck}
              disabled={!allAssigned}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-sm font-semibold shadow-sm disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <CheckCircle2 className="w-4 h-4" />
              {tr('Antwort überprüfen', 'Check Answer')}
            </button>
          </>
        ) : (
          <div className="w-full space-y-4">
            {/* Summary Feedback Banner */}
            <div
              className={`rounded-xl p-4 sm:p-5 border ${
                correctTotal === items.length
                  ? 'bg-[#f0fdf4] border-[#86efac]'
                  : correctTotal >= 2
                    ? 'bg-[#fffbeb] border-[#fcd34d]'
                    : 'bg-[#fef2f2] border-[#fca5a5]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-display text-lg font-semibold text-[#0c2138]">
                    {correctTotal === items.length
                      ? tr(
                          `Alle ${items.length} Graphen perfekt zugeordnet!`,
                          `All ${items.length} graphs matched perfectly!`
                        )
                      : tr(
                          `${correctTotal} von ${items.length} Zuordnungen richtig`,
                          `${correctTotal} of ${items.length} matches correct`
                        )}
                  </h4>
                  <p className="text-sm text-[#334155] mt-0.5">
                    {tr('Erreichte Punkte:', 'Points earned:')}{' '}
                    <strong className="font-mono-tabular">
                      {Math.round((correctTotal / items.length) * (task.maxPoints || 8))} /{' '}
                      {task.maxPoints || 8}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-[#f8fafc] border border-[#cbd5e1] text-xs font-semibold text-[#0c2138] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {tr('Nochmal versuchen', 'Try Again')}
                  </button>
                  {onGenerateRandom && (
                    <button
                      type="button"
                      onClick={onGenerateRandom}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0c2138] hover:bg-[#163759] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      {tr('Zufälliger neuer Satz', 'Random New Set')}
                    </button>
                  )}
                </div>
              </div>

              {/* Mathematical explanations for each pair */}
              <div className="mt-4 pt-3.5 border-t border-black/10 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {items.map((it, idx) => (
                  <div
                    key={`exp-${it.id}`}
                    className="rounded-lg bg-white/85 border border-black/8 p-3 text-xs text-[#334155] leading-relaxed"
                  >
                    <p className="font-semibold text-[#0c2138] mb-1">
                      {FN_LABELS[idx]} →{' '}
                      {tr(
                        `Ableitung ${derivLetterById[it.id]}`,
                        `Derivative ${derivLetterById[it.id]}`
                      )}
                    </p>
                    <p>{it.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
