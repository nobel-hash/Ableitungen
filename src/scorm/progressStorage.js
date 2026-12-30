import { ALL_CORE_TASKS, computePlatformStats } from '../data/curriculum2027.js';

export const LOCAL_STORAGE_KEY = 'ableitungen_2027_scorm12_v1';
export const SUSPEND_DATA_LIMIT = 4096;

const VALID_TASK_MAP = new Map(ALL_CORE_TASKS.map((t) => [t.id, t.maxPoints]));

export function createDefaultState() {
  return {
    v: 1,
    startChoice: null, // null | 'advent' | 'skip2027'
    view: 'welcome', // 'welcome' | 'advent' | 'advent-day' | 'fireworks' | 'new-year' | 'learning-dashboard' | 'exercise' | 'results'
    activeDay: 20,
    activeDayTaskIdx: 0,
    completedDays: [], // e.g. [20, 21]
    fireworksDone: false,
    newYearDone: false,
    activeAreaId: 'area1',
    activeTaskId: null,
    taskResults: {}, // { [taskId]: { earnedPoints, maxPoints, passed, stepProgress? } }
    stepDrafts: {} // compact per-task step completion flags for resuming mid-task
  };
}

function sanitizeTaskResults(rawMap) {
  const clean = {};
  if (!rawMap || typeof rawMap !== 'object') return clean;

  Object.keys(rawMap).forEach((taskId) => {
    const maxPts = VALID_TASK_MAP.get(taskId);
    if (maxPts == null) return;
    const entry = rawMap[taskId];
    if (!entry) return;
    const rawEarned = Number(entry.p ?? entry.earnedPoints ?? 0);
    const earnedPoints = Number.isFinite(rawEarned)
      ? Math.max(0, Math.min(maxPts, Math.round(rawEarned * 100) / 100))
      : 0;
    const passed = Boolean(entry.ok ?? entry.passed ?? earnedPoints >= Math.ceil(maxPts * 0.7));
    clean[taskId] = {
      earnedPoints,
      maxPoints: maxPts,
      passed
    };
  });

  return clean;
}

/**
 * Serializes full application state into a compact SCORM-1.2-compliant JSON string
 * strictly within the 4096-character cmi.suspend_data limit.
 */
export function serializeProgress(state) {
  const compactResults = {};
  Object.entries(state.taskResults || {}).forEach(([id, rec]) => {
    if (!VALID_TASK_MAP.has(id) || !rec) return;
    compactResults[id] = {
      p: rec.earnedPoints ?? 0,
      ok: rec.passed ? 1 : 0
    };
  });

  const compactDrafts = {};
  Object.entries(state.stepDrafts || {}).forEach(([id, draft]) => {
    if (!VALID_TASK_MAP.has(id) || !draft) return;
    compactDrafts[id] = {
      a: draft.phaseADone ? 1 : 0,
      i: Number(draft.currentStepIdx) || 0,
      s: Number(draft.earnedSoFar) || 0
    };
  });

  const payload = {
    v: 1,
    ch: state.startChoice || '',
    vw: state.view || 'welcome',
    ad: Number(state.activeDay) || 20,
    adi: Number(state.activeDayTaskIdx) || 0,
    cd: Array.isArray(state.completedDays)
      ? state.completedDays.filter((d) => d >= 20 && d <= 24)
      : [],
    fw: state.fireworksDone ? 1 : 0,
    ny: state.newYearDone ? 1 : 0,
    ar: state.activeAreaId || 'area1',
    tk: state.activeTaskId || '',
    r: compactResults,
    d: compactDrafts
  };

  let serialized = JSON.stringify(payload);
  if (serialized.length > SUSPEND_DATA_LIMIT) {
    // Drop mid-task drafts first to stay well below 4096 chars
    delete payload.d;
    serialized = JSON.stringify(payload);
  }
  return serialized.slice(0, SUSPEND_DATA_LIMIT);
}

/**
 * Deserializes compact JSON from SCORM cmi.suspend_data or LocalStorage and
 * restores the exact resume view without ever replaying completed New Year animations.
 */
export function deserializeProgress(rawString, fallbackLocation = '') {
  if (!rawString || typeof rawString !== 'string') {
    return createDefaultState();
  }

  try {
    const parsed = JSON.parse(rawString);
    if (!parsed || typeof parsed !== 'object') {
      return createDefaultState();
    }

    const base = createDefaultState();
    const startChoice =
      parsed.ch === 'advent' || parsed.ch === 'skip2027' ? parsed.ch : null;
    const completedDays = Array.isArray(parsed.cd)
      ? [...new Set(parsed.cd.map(Number).filter((d) => d >= 20 && d <= 24))].sort((a, b) => a - b)
      : [];
    const fireworksDone = Boolean(parsed.fw);
    const newYearDone = Boolean(parsed.ny);
    const taskResults = sanitizeTaskResults(parsed.r || {});

    const stepDrafts = {};
    if (parsed.d && typeof parsed.d === 'object') {
      Object.entries(parsed.d).forEach(([id, dr]) => {
        if (!VALID_TASK_MAP.has(id) || !dr) return;
        stepDrafts[id] = {
          phaseADone: Boolean(dr.a),
          currentStepIdx: Number(dr.i) || 0,
          earnedSoFar: Number(dr.s) || 0
        };
      });
    }

    let restoredView = parsed.vw || 'welcome';
    let activeDay = Number(parsed.ad) || 20;
    let activeDayTaskIdx = Number(parsed.adi) || 0;
    let activeAreaId = parsed.ar || 'area1';
    let activeTaskId = parsed.tk || null;

    // Enforce resume guarantees:
    // 1. Never replay finished New Year / Fireworks animation
    if (newYearDone && (restoredView === 'welcome' || restoredView === 'fireworks' || restoredView === 'new-year')) {
      restoredView = 'learning-dashboard';
    }
    // 2. If user chose Option 2 (skip2027), never show welcome screen again
    if (startChoice === 'skip2027' && restoredView === 'welcome') {
      restoredView = newYearDone ? 'learning-dashboard' : 'fireworks';
    }
    // 3. If user finished e.g. Day 22 and reloads on advent-day 22, advance cleanly to next unlocked day
    if (restoredView === 'advent-day' && completedDays.includes(activeDay)) {
      const nextDay = [20, 21, 22, 23, 24].find((d) => !completedDays.includes(d));
      if (nextDay) {
        activeDay = nextDay;
        activeDayTaskIdx = 0;
      } else {
        restoredView = newYearDone ? 'learning-dashboard' : 'fireworks';
      }
    }

    // Optional fallback from cmi.core.lesson_location if needed
    if (!parsed.vw && fallbackLocation) {
      if (fallbackLocation === 'learning-dashboard') restoredView = 'learning-dashboard';
      if (fallbackLocation === 'advent') restoredView = 'advent';
      if (fallbackLocation === 'results') restoredView = 'results';
    }

    return {
      ...base,
      startChoice,
      view: restoredView,
      activeDay,
      activeDayTaskIdx,
      completedDays,
      fireworksDone,
      newYearDone,
      activeAreaId,
      activeTaskId,
      taskResults,
      stepDrafts
    };
  } catch {
    return createDefaultState();
  }
}

export function buildLessonLocation(state) {
  if (state.view === 'advent-day') return `advent-day:${state.activeDay}`;
  if (state.view === 'exercise') return `exercise:${state.activeAreaId}:${state.activeTaskId || ''}`;
  return state.view || 'welcome';
}

export function readLocalProgress() {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    return deserializeProgress(raw);
  } catch {
    return createDefaultState();
  }
}

export function writeLocalProgress(serialized) {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function clearLocalProgress() {
  try {
    window.localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function getScormMetrics(state) {
  const stats = computePlatformStats(state.taskResults, Boolean(state.newYearDone));
  const allAdventDone = [20, 21, 22, 23, 24].every((d) => (state.completedDays || []).includes(d));
  const isCompleted = stats.isAllCompleted || (state.newYearDone && stats.completedCount >= stats.totalCount);
  return {
    percentScore: Math.max(0, Math.min(100, stats.percentScore)),
    lessonStatus: stats.isAllCompleted ? 'completed' : 'incomplete',
    isCompleted,
    allAdventDone
  };
}
