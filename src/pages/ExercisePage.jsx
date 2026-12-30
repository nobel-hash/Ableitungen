import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2
} from 'lucide-react';
import { getAreaById, getCoreTaskById } from '../data/curriculum2027';
import ExerciseRenderer from '../components/exercises/ExerciseRenderer';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeArea, localizeCoreTaskTitle } from '../i18n/contentTranslations';

/**
 * Einzelaufgaben-Lernansicht innerhalb der modernen Lernplattform „Ableitungen 2027“.
 */
export default function ExercisePage({
  areaId,
  activeTaskId,
  retryTaskIds = null,
  taskResults,
  stepDrafts,
  onSelectTask,
  onSaveTaskResult,
  onSaveStepDraft,
  onBackToDashboard,
  onOpenResults
}) {
  const { lang, tr } = useLanguage();
  const rawArea = getAreaById(areaId);
  const area = localizeArea(rawArea, lang);

  // Determine ordered list of task IDs in this session (either Retry Queue or Area Tasks)
  const taskIdList = useMemo(() => {
    if (Array.isArray(retryTaskIds) && retryTaskIds.length > 0) {
      return retryTaskIds;
    }
    return rawArea ? rawArea.taskIds : [];
  }, [rawArea, retryTaskIds]);

  const currentIdx = Math.max(
    0,
    taskIdList.indexOf(activeTaskId) >= 0 ? taskIdList.indexOf(activeTaskId) : 0
  );
  const currentCoreId = taskIdList[currentIdx] || taskIdList[0];
  const coreEnvelope = getCoreTaskById(currentCoreId);

  const isLastInQueue = currentIdx >= taskIdList.length - 1;
  const isRetryMode = Array.isArray(retryTaskIds) && retryTaskIds.length > 0;

  const handleSelectCoreTask = (id) => {
    onSelectTask(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextTask = () => {
    if (!isLastInQueue) {
      onSelectTask(taskIdList[currentIdx + 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onOpenResults();
    }
  };

  const handleComplete = (result) => {
    if (!coreEnvelope) return;
    onSaveTaskResult(coreEnvelope.id, result);
  };

  if (!coreEnvelope) {
    return (
      <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-[#e2e8f0] p-8 text-center space-y-4">
        <p className="text-sm text-[#475569]">
          {tr('Keine Aufgabe ausgewählt.', 'No task selected.')}
        </p>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-sm font-semibold cursor-pointer"
        >
          {tr('Zurück zum Dashboard', 'Back to Dashboard')}
        </button>
      </div>
    );
  }

  const currentCoreResult = taskResults[currentCoreId];

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#f8fafc] border border-[#cbd5e1] text-xs sm:text-sm font-semibold text-[#0f172a] shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {tr('Zurück zum Dashboard', 'Back to Dashboard')}
        </button>
      </div>

      {/* Area Progress & Task Stepper Bar */}
      <div className="rounded-xl bg-white border border-[#e2e8f0] px-4 py-3.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#2563eb]">
            {isRetryMode
              ? tr('Wiederholung · Offene / fehlerhafte Aufgaben', 'Review · Unfinished / Missed Tasks')
              : `${tr('Bereich', 'Area')} ${area?.number || ''} · ${area?.shortTitle || ''}`}
          </p>
          <p className="text-xs text-[#64748b] mt-0.5">
            {tr(
              `Aufgabe ${currentIdx + 1} von ${taskIdList.length}`,
              `Task ${currentIdx + 1} of ${taskIdList.length}`
            )}
          </p>
        </div>

        {/* Numbered Task Stepper */}
        <div className="flex flex-wrap items-center gap-1.5">
          {taskIdList.map((id, idx) => {
            const rec = taskResults[id];
            const isActive = idx === currentIdx;
            const tMeta = getCoreTaskById(id);
            const localizedTitle = localizeCoreTaskTitle(tMeta, lang);
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectCoreTask(id)}
                title={tMeta ? `${idx + 1}. ${localizedTitle}` : `${tr('Aufgabe', 'Task')} ${idx + 1}`}
                className={`w-8 h-8 rounded-lg text-xs font-mono-tabular font-bold border transition-all cursor-pointer inline-flex items-center justify-center ${
                  isActive
                    ? 'bg-[#1d4ed8] text-white border-[#1d4ed8] shadow-xs'
                    : rec?.passed
                      ? 'bg-[#dcfce7] text-[#15803d] border-[#86efac]'
                      : rec
                        ? 'bg-[#fef3c7] text-[#92400e] border-[#fcd34d]'
                        : 'bg-[#f8fafc] text-[#475569] border-[#cbd5e1] hover:border-[#93c5fd]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Single Active Exercise */}
      <ExerciseRenderer
        taskEnvelope={coreEnvelope}
        initialDraft={stepDrafts[currentCoreId] || null}
        onStepDraftChange={(draft) => {
          if (currentCoreId) {
            onSaveStepDraft(currentCoreId, draft);
          }
        }}
        onTaskComplete={handleComplete}
        theme="modern"
      />

      {/* Sequential Next Navigation Footer */}
      <div className="rounded-xl bg-white border border-[#e2e8f0] px-4 py-3.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#475569] flex items-center gap-2">
          {currentCoreResult ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-[#16a34a]" />
              <span>
                {tr('Gespeichert:', 'Saved:')}{' '}
                <strong className="font-mono-tabular">
                  {currentCoreResult.earnedPoints} / {currentCoreResult.maxPoints}{' '}
                  {tr('Punkte', 'points')}
                </strong>
              </span>
            </>
          ) : (
            <span>
              {tr(
                'Bearbeite diese Aufgabe oder springe bei Bedarf zu einer anderen Nummer.',
                'Work through this task or jump to another number if needed.'
              )}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleNextTask}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-sm font-semibold shadow-sm cursor-pointer"
        >
          {isLastInQueue ? (
            <>
              <Award className="w-4 h-4" />
              {tr('Zur Ergebnisübersicht', 'View Results')}
            </>
          ) : (
            <>
              {tr('Weiter zur nächsten Aufgabe', 'Next Task')}
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
