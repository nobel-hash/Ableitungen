import { CURATED_MATCHING_SETS } from '../exercises/matching/matchingGenerator.js';
import { CURATED_DRAWING_TASKS } from '../exercises/drawing/drawingTasks.js';
import { CURATED_RULE_TASKS, getRuleTaskMaxPoints } from '../exercises/derivative-rules/rulesCatalog.js';

export const NEW_YEAR_GIFT_POINTS = 5;
export const MAX_TOTAL_POINTS = 50; // 45 Aufgabenpunkte + 5 Neujahrs-Geschenkpunkte = 50 Punkte

export const LEARNING_AREAS = [
  {
    id: 'area1',
    number: '01',
    title: 'Funktionsgraphen den Ableitungsgraphen zuordnen',
    shortTitle: 'Graphen zuordnen',
    difficulty: 'Leicht',
    description:
      'Analysiere Steigung, Extremstellen und Grad von quadratischen und kubischen Funktionen und ordne ganze Graphensätze den passenden Ableitungen zu.',
    taskIds: CURATED_MATCHING_SETS.map((s) => s.id),
    supportsRandom: true
  },
  {
    id: 'area2',
    number: '02',
    title: 'Ableitungsgraph selbst zeichnen',
    shortTitle: 'Ableitung zeichnen',
    difficulty: 'Mittel',
    description:
      'Skizziere anhand eines gegebenen Funktionsgraphen f(x) den Verlauf der Ableitungsfunktion f\'(x) frei oder mit verschiebbaren Kontrollpunkten.',
    taskIds: CURATED_DRAWING_TASKS.map((t) => t.id),
    supportsRandom: true
  },
  {
    id: 'area3',
    number: '03',
    title: 'Ableitungsregeln erkennen und Schritt für Schritt anwenden',
    shortTitle: 'Ableitungsregeln',
    difficulty: 'Leicht bis Schwer',
    description:
      'Bestimme zuerst die passende Hauptregel und führe anschließend jeden Rechenschritt – von Grundregeln bis Produkt-, Quotienten- und Kettenregel – selbst durch.',
    taskIds: CURATED_RULE_TASKS.map((t) => t.id),
    supportsRandom: true
  }
];

/**
 * Adventskalender-Türchen 20 bis 24:
 * Jedes Türchen enthält GENAU EINE gezielte Einzelaufgabe (5 Aufgaben = 20 Punkte).
 * Nach Tag 24 startet das Feuerwerk, man erhält +5 Neujahrs-Geschenkpunkte und
 * löst anschließend in der Lernplattform 2027 die verbleibenden 7 Aufgaben (25 Punkte).
 * Wählt man direkt 2027, stehen alle 12 Aufgaben (45 Punkte) + 5 Geschenkpunkte = 50 Punkte sofort bereit.
 */
export const ADVENT_DAYS = [
  {
    day: 20,
    title: 'Funktionsgraphen zuordnen',
    subtitle: 'Zusammenhang zwischen Funktion und Ableitung',
    intro:
      'Ordne die vier Funktionsgraphen f₁ bis f₄ ihren passenden Ableitungsgraphen A bis D zu.',
    topicTag: 'Graphen zuordnen',
    taskIds: ['match-1']
  },
  {
    day: 21,
    title: 'Ableitungsgraph selbst zeichnen',
    subtitle: 'Vom Verlauf von f(x) zur Skizze von f\'(x)',
    intro:
      'Skizziere anhand der gegebenen Parabel f(x) den Verlauf ihrer Ableitung f\'(x) direkt im Koordinatensystem.',
    topicTag: 'Ableitung zeichnen',
    taskIds: ['draw-1']
  },
  {
    day: 22,
    title: 'Ableitung bestimmen – Teil 1',
    subtitle: 'Welche Regel ist am besten geeignet?',
    intro:
      'Analysiere die Funktion, wähle die am besten geeignete Ableitungsregel und berechne f\'(x) Schritt für Schritt.',
    topicTag: 'Ableitung I',
    taskIds: ['rule-sum-1']
  },
  {
    day: 23,
    title: 'Ableitung bestimmen – Teil 2',
    subtitle: 'Zusammengesetzte Funktion strukturiert ableiten',
    intro:
      'Erkenne zuerst die äußere Struktur der Funktion, wähle die am besten geeignete Regel und führe die Ableitung Schritt für Schritt durch.',
    topicTag: 'Ableitung II',
    taskIds: ['rule-product-1']
  },
  {
    day: 24,
    title: 'Adventsfinale: Ableitung bestimmen',
    subtitle: 'Die letzte Aufgabe vor dem Jahreswechsel',
    intro:
      'Löse das letzte Türchen des Jahres! Danach startet das Silvester-Feuerwerk mit +5 Neujahrs-Geschenkpunkten für 2027.',
    topicTag: 'Adventsfinale',
    taskIds: ['rule-chain-1']
  }
];

const TASK_REGISTRY = new Map();

CURATED_MATCHING_SETS.forEach((set) => {
  TASK_REGISTRY.set(set.id, {
    id: set.id,
    areaId: 'area1',
    kind: 'matching',
    title: set.title,
    difficulty: set.difficulty,
    maxPoints: set.maxPoints,
    data: set
  });
});

CURATED_DRAWING_TASKS.forEach((task) => {
  TASK_REGISTRY.set(task.id, {
    id: task.id,
    areaId: 'area2',
    kind: 'drawing',
    title: task.title,
    difficulty: task.difficulty,
    maxPoints: task.maxPoints,
    data: task
  });
});

CURATED_RULE_TASKS.forEach((task) => {
  TASK_REGISTRY.set(task.id, {
    id: task.id,
    areaId: 'area3',
    kind: 'rule',
    title: task.title,
    difficulty: task.difficulty,
    maxPoints: getRuleTaskMaxPoints(task),
    data: task
  });
});

export const ALL_CORE_TASKS = Array.from(TASK_REGISTRY.values());

export function getCoreTaskById(taskId) {
  return TASK_REGISTRY.get(taskId) || null;
}

export function getAdventDayByNumber(dayNumber) {
  return ADVENT_DAYS.find((d) => d.day === Number(dayNumber)) || null;
}

export function getAreaById(areaId) {
  return LEARNING_AREAS.find((a) => a.id === areaId) || null;
}

/**
 * Computes platform-wide 50-point score summary:
 * 45 task points across all 3 learning areas + 5 one-time New Year gift points (when newYearDone = true).
 */
export function computePlatformStats(taskResults = {}, newYearDone = false) {
  let taskEarned = 0;
  let taskMax = 0;
  let completedCount = 0;
  let correctCount = 0;
  const incorrectTaskIds = [];

  const areaStats = {};

  for (const area of LEARNING_AREAS) {
    let aEarned = 0;
    let aMax = 0;
    let aDone = 0;
    let aPerfect = 0;

    for (const id of area.taskIds) {
      const task = TASK_REGISTRY.get(id);
      if (!task) continue;
      aMax += task.maxPoints;
      const rec = taskResults[id];
      if (rec) {
        const clamped = Math.max(0, Math.min(task.maxPoints, Number(rec.earnedPoints) || 0));
        aEarned += clamped;
        aDone += 1;
        if (rec.passed || clamped >= Math.ceil(task.maxPoints * 0.65)) {
          aPerfect += 1;
        } else {
          incorrectTaskIds.push(id);
        }
      }
    }

    areaStats[area.id] = {
      earnedPoints: aEarned,
      maxPoints: aMax,
      completedCount: aDone,
      totalCount: area.taskIds.length,
      passedCount: aPerfect,
      percent: aMax > 0 ? Math.round((aEarned / aMax) * 100) : 0
    };

    taskEarned += aEarned;
    taskMax += aMax;
    completedCount += aDone;
    correctCount += aPerfect;
  }

  const giftPointsEarned = newYearDone ? NEW_YEAR_GIFT_POINTS : 0;
  const totalMax = taskMax + NEW_YEAR_GIFT_POINTS; // 45 + 5 = 50
  const totalEarned = Math.min(totalMax, taskEarned + giftPointsEarned);
  const totalCount = ALL_CORE_TASKS.length;
  const percentScore = totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : 0;
  const isAllCompleted = completedCount >= totalCount && Boolean(newYearDone);

  return {
    taskEarned,
    taskMax,
    giftPointsEarned,
    giftPointsMax: NEW_YEAR_GIFT_POINTS,
    totalEarned,
    totalMax,
    percentScore,
    completedCount,
    totalCount,
    openCount: Math.max(0, totalCount - completedCount),
    correctCount,
    incorrectTaskIds,
    isAllCompleted,
    areaStats
  };
}

export function computeAdventDayStats(dayNumber, taskResults = {}) {
  const day = getAdventDayByNumber(dayNumber);
  if (!day) {
    return { earnedPoints: 0, maxPoints: 0, completedCount: 0, totalCount: 0, isCompleted: false };
  }
  let earnedPoints = 0;
  let maxPoints = 0;
  let completedCount = 0;
  for (const id of day.taskIds) {
    const task = TASK_REGISTRY.get(id);
    if (!task) continue;
    maxPoints += task.maxPoints;
    const rec = taskResults[id];
    if (rec) {
      earnedPoints += Math.max(0, Math.min(task.maxPoints, Number(rec.earnedPoints) || 0));
      completedCount += 1;
    }
  }
  return {
    earnedPoints,
    maxPoints,
    completedCount,
    totalCount: day.taskIds.length,
    isCompleted: completedCount >= day.taskIds.length
  };
}
