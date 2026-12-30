import { evalPoly, evalPolyDeriv, formatCubicTex } from '../../math/graphFunctions.js';

function makeDrawingTask({ id, title, difficulty, a = 0, b = 0, c = 0, d = 0, xRange, yRange, derivYRange, hint, keyPoints }) {
  return {
    id,
    title,
    difficulty,
    maxPoints: 5,
    a,
    b,
    c,
    d,
    fn: (x) => evalPoly(a, b, c, d, x),
    derivFn: (x) => evalPolyDeriv(a, b, c, x),
    fnTex: formatCubicTex(a, b, c, d, 'f(x)'),
    derivTex: formatCubicTex(0, 3 * a, 2 * b, c, "f'(x)"),
    xRange: xRange || [-3, 3],
    yRange: yRange || [-5, 5],
    derivYRange: derivYRange || [-6, 6],
    hint,
    keyPoints: keyPoints || []
  };
}

/**
 * Curated interactive derivative drawing task (Aufgabenbereich 2 & Advent Day 21).
 * 1 Aufgabe × 5 Punkte = 5 Punkte (Teil des 50-Punkte-Gesamtsystems).
 */
export const CURATED_DRAWING_TASKS = [
  makeDrawingTask({
    id: 'draw-1',
    title: 'Parabel ableiten: Steigungsgraph skizzieren',
    difficulty: 'Leicht',
    b: 1,
    c: -2,
    d: 0,
    xRange: [-2, 4],
    yRange: [-2, 7],
    derivYRange: [-6, 6],
    hint: 'Tipp: Suche zuerst den Tiefpunkt von f(x) – an dieser Stelle schneidet f\'(x) die x-Achse. Prüfe danach, wo f(x) fällt und wo f(x) steigt.',
    keyPoints: ['Extremstelle von f(x) → Nullstelle von f\'(x)', 'Bei einer Parabel ändert sich die Steigung gleichmäßig', 'Steigender Bereich → f\'(x) oberhalb der x-Achse']
  })
];

const RANDOM_DRAWING_SPECS = [
  {
    difficulty: 'Leicht',
    b: 0.5,
    c: 1,
    d: -1,
    xRange: [-4, 2],
    yRange: [-3, 5],
    derivYRange: [-4, 4],
    hint: 'Tipp: Suche den Tiefpunkt der Parabel für die Nullstelle von f\'(x) und achte darauf, wo f(x) fällt bzw. steigt.'
  },
  {
    difficulty: 'Leicht',
    b: -0.5,
    c: -1,
    d: 2,
    xRange: [-4, 2],
    yRange: [-4, 4],
    derivYRange: [-4, 4],
    hint: 'Tipp: Bestimme zuerst den Hochpunkt von f(x) als Nullstelle von f\'(x) und prüfe das Steigungsverhalten links und rechts davon.'
  },
  {
    difficulty: 'Mittel',
    a: 0.5,
    b: 0,
    c: -1.5,
    d: 0,
    xRange: [-3, 3],
    yRange: [-4, 4],
    derivYRange: [-4, 6],
    hint: 'Tipp: Die beiden Extremstellen von f(x) liefern die Nullstellen von f\'(x). Prüfe dazwischen das Vorzeichen der Steigung.'
  },
  {
    difficulty: 'Mittel',
    a: 0.5,
    b: -1.5,
    c: 0,
    d: 2,
    xRange: [-1.5, 3.5],
    yRange: [-3, 5],
    derivYRange: [-4, 7],
    hint: 'Tipp: Markiere Hoch- und Tiefpunkt von f(x) als Nullstellen auf der x-Achse von f\'(x) und skizziere die passende Parabelform.'
  },
  {
    difficulty: 'Schwer',
    a: -1,
    b: 0,
    c: 3,
    d: 0,
    xRange: [-2.5, 2.5],
    yRange: [-5, 5],
    derivYRange: [-8, 5],
    hint: 'Tipp: Suche Tief- und Hochpunkt von f(x) für die Nullstellen von f\'(x) und überlege, in welchem Bereich f(x) steigt.'
  }
];

export function generateRandomDrawingTask(prevSignature = '') {
  const candidates = RANDOM_DRAWING_SPECS.filter((s) => `${s.a || 0},${s.b || 0},${s.c || 0}` !== prevSignature);
  const pool = candidates.length > 0 ? candidates : RANDOM_DRAWING_SPECS;
  const pick = pool[Math.floor(Math.random() * pool.length)];

  return makeDrawingTask({
    id: `draw-random-${Date.now()}`,
    title: 'Zufällige Zeichenaufgabe: f\'(x) skizzieren',
    difficulty: pick.difficulty,
    a: pick.a || 0,
    b: pick.b || 0,
    c: pick.c || 0,
    d: pick.d || 0,
    xRange: pick.xRange,
    yRange: pick.yRange,
    derivYRange: pick.derivYRange,
    hint: pick.hint,
    keyPoints: []
  });
}
