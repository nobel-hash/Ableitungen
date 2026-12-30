import React from 'react';
import GraphMatchingExercise from './GraphMatchingExercise';
import DerivativeDrawingExercise from './DerivativeDrawingExercise';
import DerivativeRuleExercise from './DerivativeRuleExercise';

/**
 * Unified exercise dispatcher for both Advent Calendar Days 20-24 and the 2027 Learning Platform.
 */
export default function ExerciseRenderer({
  taskEnvelope,
  initialDraft = null,
  onStepDraftChange,
  onTaskComplete,
  onGenerateRandom,
  theme = 'modern'
}) {
  if (!taskEnvelope || !taskEnvelope.data) return null;

  const { kind, data, id } = taskEnvelope;

  if (kind === 'matching') {
    return (
      <GraphMatchingExercise
        key={id}
        task={data}
        onTaskComplete={onTaskComplete}
        onGenerateRandom={onGenerateRandom}
        theme={theme}
      />
    );
  }

  if (kind === 'drawing') {
    return (
      <DerivativeDrawingExercise
        key={id}
        task={data}
        onTaskComplete={onTaskComplete}
        onGenerateRandom={onGenerateRandom}
        theme={theme}
      />
    );
  }

  if (kind === 'rule') {
    return (
      <DerivativeRuleExercise
        key={id}
        task={data}
        initialDraft={initialDraft}
        onStepDraftChange={onStepDraftChange}
        onTaskComplete={onTaskComplete}
        onGenerateRandom={onGenerateRandom}
        theme={theme}
      />
    );
  }

  return null;
}
