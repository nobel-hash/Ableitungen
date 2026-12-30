/**
 * Utility helpers for formatting polynomial functions, evaluating safely,
 * and measuring visual distinguishability between curves.
 */

export function formatNumberClean(n) {
  const rounded = Math.round(n * 100) / 100;
  if (Math.abs(rounded) < 1e-6) return '0';
  return String(Number(rounded.toFixed(2))).replace('-', '−');
}

/**
 * Formats a polynomial a*x^3 + b*x^2 + c*x + d into clean LaTeX.
 */
export function formatCubicTex(a, b, c, d, name = 'f(x)') {
  const terms = [];

  function pushTerm(coeff, power) {
    if (Math.abs(coeff) < 1e-9) return;
    const absC = Math.abs(coeff);
    const isNeg = coeff < 0;
    const isFirst = terms.length === 0;
    const sign = isFirst ? (isNeg ? '-' : '') : isNeg ? ' - ' : ' + ';

    let coeffStr = '';
    if (power === 0) {
      coeffStr = Number.isInteger(absC) ? String(absC) : String(Number(absC.toFixed(2)));
    } else if (Math.abs(absC - 1) > 1e-9) {
      if (Math.abs(absC - 0.5) < 1e-9) {
        coeffStr = '\\frac{1}{2}';
      } else if (Math.abs(absC - 1 / 3) < 1e-3) {
        coeffStr = '\\frac{1}{3}';
      } else {
        coeffStr = Number.isInteger(absC) ? String(absC) : String(Number(absC.toFixed(2)));
      }
    }

    const varPart = power === 0 ? '' : power === 1 ? 'x' : `x^{${power}}`;
    terms.push(`${sign}${coeffStr}${varPart}`);
  }

  pushTerm(a, 3);
  pushTerm(b, 2);
  pushTerm(c, 1);
  pushTerm(d, 0);

  const rhs = terms.length > 0 ? terms.join('') : '0';
  return name ? `${name} = ${rhs}` : rhs;
}

export function evalPoly(a, b, c, d, x) {
  return ((a * x + b) * x + c) * x + d;
}

export function evalPolyDeriv(a, b, c, x) {
  return (3 * a * x + 2 * b) * x + c;
}

/**
 * Computes average absolute difference between two functions over a domain
 * to guarantee visually distinct derivative graphs in matching exercises.
 */
export function curveSeparationScore(fnA, fnB, xMin = -3, xMax = 3) {
  const steps = 25;
  let diffSum = 0;
  for (let i = 0; i <= steps; i += 1) {
    const x = xMin + ((xMax - xMin) * i) / steps;
    const va = fnA(x);
    const vb = fnB(x);
    if (Number.isFinite(va) && Number.isFinite(vb)) {
      diffSum += Math.abs(va - vb);
    }
  }
  return diffSum / (steps + 1);
}

/**
 * Generates clean coordinate ticks for SVG graphs.
 */
export function getAxisTicks(min, max) {
  const span = max - min;
  const step = span <= 8 ? 1 : span <= 16 ? 2 : span <= 30 ? 5 : 10;
  const ticks = [];
  const start = Math.ceil(min / step) * step;
  for (let v = start; v <= max + 1e-6; v += step) {
    const clean = Math.round(v * 100) / 100;
    if (Math.abs(clean) > 1e-6) {
      ticks.push(clean);
    }
  }
  return ticks;
}
