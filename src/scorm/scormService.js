import { SCORM } from 'pipwerks-scorm-api-wrapper';
import {
  buildLessonLocation,
  clearLocalProgress,
  createDefaultState,
  deserializeProgress,
  getScormMetrics,
  readLocalProgress,
  serializeProgress,
  writeLocalProgress
} from './progressStorage';

let isInitialized = false;
let isLmsConnected = false;
let hasQuit = false;
let sessionStartTimestamp = Date.now();
let unloadListenersRegistered = false;
let latestStateSnapshot = null;

function formatScorm12Time(milliseconds) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.min(9999, Math.floor(totalSeconds / 3600));
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (val) => String(val).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function handlePageExit() {
  terminateScormSession();
}

function registerExitHandlersOnce() {
  if (unloadListenersRegistered || typeof window === 'undefined') return;
  unloadListenersRegistered = true;
  window.addEventListener('pagehide', handlePageExit);
  window.addEventListener('beforeunload', handlePageExit);
}

/**
 * Initializes SCORM 1.2 strictly ONCE for the entire application lifecycle (StrictMode-safe).
 * Automatically falls back to LocalStorage test mode when opened outside Moodle.
 */
export function initScormSession() {
  if (isInitialized) {
    return {
      connected: isLmsConnected,
      mode: isLmsConnected ? 'scorm' : 'local',
      state: latestStateSnapshot || readLocalProgress()
    };
  }

  isInitialized = true;
  hasQuit = false;
  sessionStartTimestamp = Date.now();

  try {
    SCORM.version = '1.2';
    SCORM.handleCompletionStatus = false;
    SCORM.handleExitMode = false;
    isLmsConnected = Boolean(SCORM.init());
  } catch {
    isLmsConnected = false;
  }

  let restoredState;

  if (isLmsConnected) {
    const entryMode = String(SCORM.get('cmi.core.entry') || '').trim();
    const suspendData = String(SCORM.get('cmi.suspend_data') || '').trim();
    const lessonLocation = String(SCORM.get('cmi.core.lesson_location') || '').trim();

    if (entryMode === 'ab-initio' && !suspendData) {
      restoredState = createDefaultState();
      SCORM.set('cmi.core.score.min', '0');
      SCORM.set('cmi.core.score.max', '50');
      SCORM.set('cmi.core.score.raw', '0');
      SCORM.set('cmi.core.lesson_status', 'incomplete');
      SCORM.set('cmi.core.lesson_location', 'welcome');
      SCORM.save();
    } else {
      restoredState = deserializeProgress(suspendData, lessonLocation);
      const currentStatus = String(SCORM.get('cmi.core.lesson_status') || '').trim();
      const metrics = getScormMetrics(restoredState);
      if (!currentStatus || currentStatus === 'not attempted') {
        SCORM.set('cmi.core.score.min', '0');
        SCORM.set('cmi.core.score.max', '50');
        SCORM.set('cmi.core.score.raw', String(Math.min(50, Math.max(0, Math.round((metrics.percentScore / 100) * 50)))));
        SCORM.set('cmi.core.lesson_status', metrics.lessonStatus);
        SCORM.save();
      }
    }
  } else {
    restoredState = readLocalProgress();
  }

  latestStateSnapshot = restoredState;
  registerExitHandlersOnce();

  return {
    connected: isLmsConnected,
    mode: isLmsConnected ? 'scorm' : 'local',
    state: restoredState
  };
}

/**
 * Persists progress, 0-100% score, lesson_location, suspend_data, and lesson_status.
 */
export function saveProgress(nextState) {
  latestStateSnapshot = nextState;
  const serialized = serializeProgress(nextState);
  const location = buildLessonLocation(nextState);
  const metrics = getScormMetrics(nextState);

  if (isLmsConnected && !hasQuit) {
    try {
      SCORM.set('cmi.core.score.min', '0');
      SCORM.set('cmi.core.score.max', '50');
      SCORM.set('cmi.core.score.raw', String(Math.min(50, Math.max(0, Math.round((metrics.percentScore / 100) * 50)))));
      SCORM.set('cmi.core.lesson_status', metrics.lessonStatus);
      SCORM.set('cmi.core.lesson_location', location);
      SCORM.set('cmi.suspend_data', serialized);
      SCORM.save();
    } catch {
      writeLocalProgress(serialized);
    }
  } else {
    writeLocalProgress(serialized);
  }

  return nextState;
}

export function resetLocalProgress() {
  if (isLmsConnected) {
    return latestStateSnapshot || createDefaultState();
  }
  const fresh = createDefaultState();
  latestStateSnapshot = fresh;
  clearLocalProgress();
  return fresh;
}

export function getScormStatus() {
  return {
    initialized: isInitialized,
    connected: isLmsConnected,
    mode: isLmsConnected ? 'scorm' : 'local'
  };
}

/**
 * Terminates SCORM 1.2 session strictly once on browser exit (never on React unmount).
 */
export function terminateScormSession() {
  if (!isInitialized || hasQuit) return;

  const snapshot = latestStateSnapshot || createDefaultState();
  const serialized = serializeProgress(snapshot);
  const location = buildLessonLocation(snapshot);
  const metrics = getScormMetrics(snapshot);

  if (!isLmsConnected) {
    writeLocalProgress(serialized);
    hasQuit = true;
    return;
  }

  hasQuit = true;

  try {
    const elapsed = Date.now() - sessionStartTimestamp;
    SCORM.set('cmi.core.score.min', '0');
    SCORM.set('cmi.core.score.max', '50');
    SCORM.set('cmi.core.score.raw', String(Math.min(50, Math.max(0, Math.round((metrics.percentScore / 100) * 50)))));
    SCORM.set('cmi.core.lesson_status', metrics.lessonStatus);
    SCORM.set('cmi.core.lesson_location', location);
    SCORM.set('cmi.suspend_data', serialized);
    SCORM.set('cmi.core.session_time', formatScorm12Time(elapsed));
    SCORM.set('cmi.core.exit', metrics.lessonStatus === 'completed' ? '' : 'suspend');
    SCORM.save();
    SCORM.quit();
  } catch {
    // Ignore unload errors
  }
}
