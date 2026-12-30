import { curveSeparationScore, evalPoly, evalPolyDeriv, formatCubicTex } from '../../math/graphFunctions.js';

function buildPolyItem({ id, a = 0, b = 0, c = 0, d = 0, xRange = [-3, 3], yRange, derivYRange, explanation }) {
  const fn = (x) => evalPoly(a, b, c, d, x);
  const derivFn = (x) => evalPolyDeriv(a, b, c, x);

  return {
    id,
    a,
    b,
    c,
    d,
    fn,
    derivFn,
    fnTex: formatCubicTex(a, b, c, d, 'f(x)'),
    derivTex: formatCubicTex(0, 3 * a, 2 * b, c, "f'(x)"),
    xRange,
    yRange: yRange || [-6, 6],
    derivYRange: derivYRange || [-8, 8],
    explanation
  };
}

/**
 * Curated high-clarity matching sets for Aufgabenbereich 1 (and Advent Day 20).
 * Every set contains 4 functions (2 quadratic + 2 cubic) and 4 shuffled derivative graphs.
 */
export const CURATED_MATCHING_SETS = [
  {
    id: 'match-1',
    title: 'Aufgabensatz 1: Quadratische & kubische Grundformen',
    difficulty: 'Leicht',
    maxPoints: 4,
    description:
      'Ordne die vier Funktionsgraphen f₁ bis f₄ den vier passenden Ableitungsgraphen A bis D zu. Achte auf Nullstellen der Steigung, steigende/fallende Bereiche und den Grad der Funktion.',
    items: [
      buildPolyItem({
        id: 'm1-1',
        b: 1,
        c: 0,
        d: 0,
        xRange: [-3, 3],
        yRange: [-2, 8],
        derivYRange: [-7, 7],
        explanation:
          'f₁(x) = x² ist eine nach oben geöffnete Parabel mit Tiefpunkt bei x = 0. Daher ist f₁\'(x) = 2x eine steigende Gerade durch den Ursprung.'
      }),
      buildPolyItem({
        id: 'm1-2',
        b: 2,
        c: -4,
        d: 1,
        xRange: [-2, 4],
        yRange: [-3, 9],
        derivYRange: [-8, 10],
        explanation:
          'f₂(x) = 2x² − 4x + 1 besitzt einen Tiefpunkt bei x = 1. Die Ableitung f₂\'(x) = 4x − 4 ist eine steilere Gerade mit Nullstelle bei x = 1.'
      }),
      buildPolyItem({
        id: 'm1-3',
        a: 1,
        b: 0,
        c: 0,
        d: 0,
        xRange: [-2.5, 2.5],
        yRange: [-8, 8],
        derivYRange: [-2, 10],
        explanation:
          'f₃(x) = x³ steigt überall (mit Sattelpunkt bei x = 0). Deshalb ist f₃\'(x) = 3x² eine nach oben geöffnete Parabel, die die x-Achse bei x = 0 berührt.'
      }),
      buildPolyItem({
        id: 'm1-4',
        a: 1,
        b: -3,
        c: 0,
        d: 2,
        xRange: [-1.5, 3.5],
        yRange: [-5, 6],
        derivYRange: [-5, 9],
        explanation:
          'f₄(x) = x³ − 3x² + 2 hat einen Hochpunkt bei x = 0 und einen Tiefpunkt bei x = 2. Daher hat die Parabel f₄\'(x) = 3x² − 6x Nullstellen bei x = 0 und x = 2.'
      })
    ],
    derivativeOrder: ['m1-3', 'm1-1', 'm1-4', 'm1-2']
  },
  {
    id: 'match-2',
    title: 'Aufgabensatz 2: Vorzeichenwechsel & gespiegelte Parabeln',
    difficulty: 'Leicht',
    maxPoints: 4,
    description:
      'Vergleiche nach oben und nach unten geöffnete Parabeln sowie kubische Funktionen mit positiven und negativen Leitkoeffizienten.',
    items: [
      buildPolyItem({
        id: 'm2-1',
        b: -1,
        c: 2,
        d: 1,
        xRange: [-2.5, 4.5],
        yRange: [-5, 4],
        derivYRange: [-7, 7],
        explanation:
          'f₁(x) = −x² + 2x + 1 ist nach unten geöffnet mit Hochpunkt bei x = 1. Die Ableitung f₁\'(x) = −2x + 2 ist eine fallende Gerade mit Nullstelle bei x = 1.'
      }),
      buildPolyItem({
        id: 'm2-2',
        b: 1,
        c: 2,
        d: -1,
        xRange: [-4, 2],
        yRange: [-3, 7],
        derivYRange: [-6, 7],
        explanation:
          'f₂(x) = x² + 2x − 1 hat seinen Tiefpunkt bei x = −1. Die Ableitung f₂\'(x) = 2x + 2 ist eine steigende Gerade mit Nullstelle bei x = −1.'
      }),
      buildPolyItem({
        id: 'm2-3',
        a: -1,
        b: 0,
        c: 3,
        d: 0,
        xRange: [-2.6, 2.6],
        yRange: [-6, 6],
        derivYRange: [-8, 5],
        explanation:
          'f₃(x) = −x³ + 3x hat Tiefpunkt bei x = −1 und Hochpunkt bei x = 1. Die Ableitung f₃\'(x) = −3x² + 3 ist eine nach unten geöffnete Parabel mit Nullstellen bei ±1.'
      }),
      buildPolyItem({
        id: 'm2-4',
        a: 1,
        b: 0,
        c: -3,
        d: 1,
        xRange: [-2.6, 2.6],
        yRange: [-6, 6],
        derivYRange: [-5, 8],
        explanation:
          'f₄(x) = x³ − 3x + 1 hat Hochpunkt bei x = −1 und Tiefpunkt bei x = 1. Die Ableitung f₄\'(x) = 3x² − 3 ist eine nach oben geöffnete Parabel mit Nullstellen bei ±1.'
      })
    ],
    derivativeOrder: ['m2-4', 'm2-2', 'm2-1', 'm2-3']
  },
  {
    id: 'match-3',
    title: 'Aufgabensatz 3: Verschobene Extrema & Steigungsprofile',
    difficulty: 'Mittel',
    maxPoints: 4,
    description:
      'Analysiere die genauen x-Werte der Extremstellen und das Monotonieverhalten, um alle vier Graphen eindeutig zuzuordnen.',
    items: [
      buildPolyItem({
        id: 'm3-1',
        b: 0.5,
        c: -2,
        d: 1,
        xRange: [-2, 6],
        yRange: [-3, 7],
        derivYRange: [-5, 5],
        explanation:
          'f₁(x) = ½x² − 2x + 1 hat einen Tiefpunkt bei x = 2. Die Ableitung f₁\'(x) = x − 2 steigt flach mit Steigung 1 und Nullstelle bei x = 2.'
      }),
      buildPolyItem({
        id: 'm3-2',
        b: -1.5,
        c: -3,
        d: 2,
        xRange: [-4, 2],
        yRange: [-6, 5],
        derivYRange: [-8, 8],
        explanation:
          'f₂(x) = −1,5x² − 3x + 2 besitzt einen Hochpunkt bei x = −1. Die Ableitung f₂\'(x) = −3x − 3 fällt steil durch die Nullstelle x = −1.'
      }),
      buildPolyItem({
        id: 'm3-3',
        a: 0.5,
        b: 1.5,
        c: 0,
        d: -1,
        xRange: [-3.5, 2],
        yRange: [-5, 5],
        derivYRange: [-4, 8],
        explanation:
          'f₃(x) = ½x³ + 1,5x² − 1 hat Hochpunkt bei x = −2 und Tiefpunkt bei x = 0. Die Parabel f₃\'(x) = 1,5x² + 3x schneidet die x-Achse bei −2 und 0.'
      }),
      buildPolyItem({
        id: 'm3-4',
        a: -0.5,
        b: 0,
        c: 0,
        d: 1,
        xRange: [-2.8, 2.8],
        yRange: [-6, 7],
        derivYRange: [-8, 2],
        explanation:
          'f₄(x) = −½x³ + 1 fällt überall (Sattelpunkt bei x = 0). Die Ableitung f₄\'(x) = −1,5x² liegt nie oberhalb der x-Achse und berührt sie bei x = 0.'
      })
    ],
    derivativeOrder: ['m3-2', 'm3-4', 'm3-1', 'm3-3']
  }
];

const RANDOM_QUADRATIC_POOL = [
  { b: 1, c: -2, d: 0, desc: 'Parabel nach oben geöffnet, Tiefpunkt bei x = 1' },
  { b: -1, c: 0, d: 3, desc: 'Parabel nach unten geöffnet, Hochpunkt bei x = 0' },
  { b: 1.5, c: 3, d: 0, desc: 'Steile Parabel nach oben geöffnet, Tiefpunkt bei x = −1' },
  { b: -1, c: -2, d: 2, desc: 'Parabel nach unten geöffnet, Hochpunkt bei x = −1' },
  { b: 0.5, c: 1, d: -1, desc: 'Flache Parabel nach oben geöffnet, Tiefpunkt bei x = −1' },
  { b: -1.5, c: 3, d: 1, desc: 'Steile Parabel nach unten geöffnet, Hochpunkt bei x = 1' },
  { b: 1, c: -4, d: 2, desc: 'Parabel nach oben geöffnet, Tiefpunkt bei x = 2' },
  { b: -0.5, c: 2, d: 0, desc: 'Flache Parabel nach unten geöffnet, Hochpunkt bei x = 2' }
];

const RANDOM_CUBIC_POOL = [
  { a: 1, b: 0, c: -3, d: 0, desc: 'Kubisch steigend mit Hochpunkt bei −1 und Tiefpunkt bei +1' },
  { a: -1, b: 0, c: 3, d: 1, desc: 'Kubisch fallend mit Tiefpunkt bei −1 und Hochpunkt bei +1' },
  { a: 1, b: -3, c: 0, d: 1, desc: 'Kubisch mit Hochpunkt bei 0 und Tiefpunkt bei 2' },
  { a: 1, b: 3, c: 0, d: -1, desc: 'Kubisch mit Hochpunkt bei −2 und Tiefpunkt bei 0' },
  { a: 0.5, b: 0, c: 1, d: 0, desc: 'Überall streng steigend mit minimaler Steigung 1 bei x = 0' },
  { a: -0.5, b: 0, c: -1, d: 0, desc: 'Überall streng fallend mit maximaler Steigung −1 bei x = 0' },
  { a: -0.5, b: 1.5, c: 0, d: 0, desc: 'Kubisch mit Tiefpunkt bei 0 und Hochpunkt bei 2' },
  { a: 0.5, b: 0, c: 0, d: -1, desc: 'Überall steigend mit Sattelpunkt bei x = 0' }
];

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates a fresh random set of 4 clearly distinguishable functions (2 quadratic + 2 cubic)
 * with verified visual separation between all 4 derivative graphs.
 */
export function generateRandomMatchingSet(prevSignature = '') {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const quads = shuffleArray(RANDOM_QUADRATIC_POOL).slice(0, 2);
    const cubics = shuffleArray(RANDOM_CUBIC_POOL).slice(0, 2);
    const selected = [...quads, ...cubics];

    const signature = selected.map((s) => `${s.a || 0},${s.b || 0},${s.c || 0}`).join('|');
    if (signature === prevSignature && attempt < 20) continue;

    const built = selected.map((spec, idx) =>
      buildPolyItem({
        id: `rnd-${Date.now()}-${idx}`,
        a: spec.a || 0,
        b: spec.b || 0,
        c: spec.c || 0,
        d: spec.d || 0,
        xRange: [-3, 3],
        yRange: [-7, 7],
        derivYRange: [-8, 8],
        explanation: `${spec.desc}. Die zugehörige Ableitung lautet ${formatCubicTex(
          0,
          3 * (spec.a || 0),
          2 * (spec.b || 0),
          spec.c || 0,
          "f'(x)"
        ).replace(/\\frac\{1\}\{2\}/g, '½')}.`
      })
    );

    // Ensure every pair of derivative curves is visually distinct
    let distinct = true;
    for (let i = 0; i < built.length; i += 1) {
      for (let j = i + 1; j < built.length; j += 1) {
        if (curveSeparationScore(built[i].derivFn, built[j].derivFn, -2.5, 2.5) < 1.3) {
          distinct = false;
          break;
        }
      }
      if (!distinct) break;
    }

    if (distinct) {
      const ids = built.map((b) => b.id);
      let shuffledIds = shuffleArray(ids);
      if (shuffledIds.every((id, i) => id === ids[i])) {
        shuffledIds = [ids[1], ids[2], ids[3], ids[0]];
      }
      return {
        id: `match-random-${Date.now()}`,
        isRandom: true,
        signature,
        title: 'Zufälliger Aufgabensatz: Graphen zuordnen',
        difficulty: 'Mittel',
        maxPoints: 4,
        description:
          'Neu generierte Kombination aus zwei quadratischen und zwei kubischen Funktionen. Ordne jedem Graphen die passende Ableitung zu.',
        items: built,
        derivativeOrder: shuffledIds
      };
    }
  }

  // Safe fallback to curated set
  return CURATED_MATCHING_SETS[0];
}
