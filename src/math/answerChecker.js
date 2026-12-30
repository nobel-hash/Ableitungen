import { areSymbolicallyEqual, compileMathExpression } from './expressionParser.js';

const DEFAULT_SAMPLE_POINTS = [
  -2.37, -1.73, -1.19, -0.67, -0.23, 0.17, 0.41, 0.83, 1.27, 1.63, 2.11, 2.59, 3.07
];

/**
 * Checks whether a student's expression is mathematically equivalent to the expected expression.
 * Uses symbolic simplification first, followed by multi-point numerical verification with
 * singularity/pole skipping and diagnostic feedback (sign error, factor error, etc.).
 */
export function areExpressionsEquivalent(
  userInput,
  expectedExpr,
  { variable = 'x', samplePoints = DEFAULT_SAMPLE_POINTS, tolerance = 1e-3, lang = 'de' } = {}
) {
  const isEn = lang === 'en';
  const userCompiled = compileMathExpression(userInput, variable, lang);
  if (!userCompiled.ok) {
    return {
      isCorrect: false,
      reason: 'syntax',
      error: userCompiled.error,
      normalized: userCompiled.normalized
    };
  }

  const expectedCompiled = compileMathExpression(expectedExpr, variable, lang);
  if (!expectedCompiled.ok) {
    return {
      isCorrect: false,
      reason: 'internal',
      error: isEn ? 'Internal comparison error.' : 'Interner Vergleichsfehler.',
      normalized: userCompiled.normalized
    };
  }

  // Fast path: exact symbolic equivalence
  if (areSymbolicallyEqual(userCompiled.normalized, expectedCompiled.normalized)) {
    return {
      isCorrect: true,
      reason: 'symbolic',
      error: null,
      normalized: userCompiled.normalized
    };
  }

  // Multi-point numerical equivalence (handles factored vs expanded, reordered terms, etc.)
  let validCount = 0;
  let matchCount = 0;
  let negatedCount = 0;
  const ratios = [];

  for (const pt of samplePoints) {
    const expVal = expectedCompiled.fn(pt);
    if (!Number.isFinite(expVal) || Math.abs(expVal) > 1e6) {
      continue;
    }
    const usrVal = userCompiled.fn(pt);
    if (!Number.isFinite(usrVal)) {
      return {
        isCorrect: false,
        reason: 'domain-mismatch',
        error: isEn
          ? 'Your expression is undefined at points where the solution is defined.'
          : 'Dein Term ist an einigen Stellen nicht definiert, an denen die Lösung definiert ist.',
        normalized: userCompiled.normalized
      };
    }

    validCount += 1;
    const scale = Math.max(1, Math.abs(expVal));
    if (Math.abs(usrVal - expVal) <= tolerance * scale) {
      matchCount += 1;
    }
    if (Math.abs(usrVal + expVal) <= tolerance * scale) {
      negatedCount += 1;
    }
    if (Math.abs(expVal) > 1e-3) {
      ratios.push(usrVal / expVal);
    }
  }

  if (validCount >= 5 && matchCount === validCount) {
    return {
      isCorrect: true,
      reason: 'numerical',
      error: null,
      normalized: userCompiled.normalized
    };
  }

  // Helpful diagnostics for common student mistakes
  if (validCount >= 5 && negatedCount === validCount) {
    return {
      isCorrect: false,
      reason: 'sign-error',
      error: isEn
        ? 'Almost right! Check the sign of your result (plus/minus).'
        : 'Fast richtig! Prüfe das Vorzeichen deines Ergebnisses (Plus/Minus).',
      normalized: userCompiled.normalized
    };
  }

  if (ratios.length >= 5) {
    const firstRatio = ratios[0];
    const allSameRatio = ratios.every((r) => Math.abs(r - firstRatio) <= 1e-2 * Math.max(1, Math.abs(firstRatio)));
    if (allSameRatio && Math.abs(firstRatio) > 1e-3 && Math.abs(firstRatio - 1) > 0.05) {
      return {
        isCorrect: false,
        reason: 'factor-error',
        error: isEn
          ? 'The structure is already right, but check the constant factor or inner derivative.'
          : 'Die Funktionsstruktur stimmt bereits, aber prüfe noch den konstanten Vorfaktor bzw. die innere Ableitung.',
        normalized: userCompiled.normalized
      };
    }
  }

  return {
    isCorrect: false,
    reason: 'mismatch',
    error: isEn
      ? 'The result is not mathematically equivalent yet. Review your steps.'
      : 'Das Ergebnis stimmt mathematisch noch nicht überein. Prüfe die einzelnen Rechenschritte.',
    normalized: userCompiled.normalized
  };
}

/**
 * Evaluates a user-drawn derivative curve (array of {x, y} points in math coordinates)
 * against the true derivative function f'(x) using mathematical sampling, sign agreement,
 * zero-crossing behavior, and trend/slope alignment — NOT pixel comparison.
 */
export function evaluateDrawnDerivative(userPoints, targetDerivFn, xRange, yRange, maxPoints = 10, lang = 'de') {
  const isEn = lang === 'en';
  if (!Array.isArray(userPoints) || userPoints.length < 2) {
    return {
      earnedPoints: 0,
      maxPoints,
      percent: 0,
      passed: false,
      feedback: [
        isEn
          ? "First sketch the curve of f'(x) in the right coordinate system."
          : "Zeichne zuerst den Verlauf von f'(x) in das rechte Koordinatensystem ein."
      ],
      metrics: null
    };
  }

  const [xMin, xMax] = xRange;
  const [yMin, yMax] = yRange;
  const xSpan = xMax - xMin;
  const ySpan = Math.max(1, yMax - yMin);

  // Sort user points by x and collapse near-duplicate x coordinates
  const sorted = [...userPoints]
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
    .sort((a, b) => a.x - b.x);

  const cleaned = [];
  for (const pt of sorted) {
    if (cleaned.length === 0 || pt.x - cleaned[cleaned.length - 1].x > xSpan * 0.008) {
      cleaned.push(pt);
    } else {
      // Average y for very close x samples
      const last = cleaned[cleaned.length - 1];
      last.y = (last.y + pt.y) / 2;
    }
  }

  if (cleaned.length < 2) {
    return {
      earnedPoints: 0,
      maxPoints,
      percent: 0,
      passed: false,
      feedback: [
        isEn
          ? 'Please draw a continuous curve across a wider x-range.'
          : 'Bitte zeichne eine zusammenhängende Kurve über einen größeren x-Bereich.'
      ],
      metrics: null
    };
  }

  const userMinX = cleaned[0].x;
  const userMaxX = cleaned[cleaned.length - 1].x;
  const coverage = Math.min(1, Math.max(0, (userMaxX - userMinX) / xSpan));

  if (coverage < 0.45) {
    return {
      earnedPoints: 0,
      maxPoints,
      percent: 0,
      passed: false,
      feedback: [
        isEn
          ? "Your graph only covers a small part of the x-axis. Please sketch f'(x) across most of the displayed range."
          : "Dein Graph deckt nur einen kleinen Teil der x-Achse ab. Zeichne f'(x) bitte über möglichst den gesamten dargestellten Bereich."
      ],
      metrics: { coverage }
    };
  }

  // Linear interpolation over cleaned user polyline
  function sampleUserY(x) {
    if (x < cleaned[0].x || x > cleaned[cleaned.length - 1].x) return NaN;
    for (let i = 0; i < cleaned.length - 1; i += 1) {
      const a = cleaned[i];
      const b = cleaned[i + 1];
      if (x >= a.x && x <= b.x) {
        const t = b.x === a.x ? 0 : (x - a.x) / (b.x - a.x);
        return a.y + t * (b.y - a.y);
      }
    }
    return cleaned[cleaned.length - 1].y;
  }

  // Sample 19 evenly spaced interior points within overlap where target is visible inside yRange
  const sampleStart = Math.max(xMin + xSpan * 0.06, userMinX);
  const sampleEnd = Math.min(xMax - xSpan * 0.06, userMaxX);
  const numSamples = 19;
  const step = (sampleEnd - sampleStart) / Math.max(1, numSamples - 1);

  const samples = [];
  for (let i = 0; i < numSamples; i += 1) {
    const x = sampleStart + i * step;
    const targetY = targetDerivFn(x);
    const userY = sampleUserY(x);
    if (
      Number.isFinite(targetY) &&
      Number.isFinite(userY) &&
      targetY >= yMin - ySpan * 0.15 &&
      targetY <= yMax + ySpan * 0.15
    ) {
      samples.push({ x, userY, targetY });
    }
  }

  if (samples.length < 5) {
    return {
      earnedPoints: 0,
      maxPoints,
      percent: 0,
      passed: false,
      feedback: [
        isEn
          ? 'Sketch the curve within the visible area of the derivative graph.'
          : 'Zeichne den Verlauf im sichtbaren Bereich der Ableitungskurve ein.'
      ],
      metrics: { coverage }
    };
  }

  // 1. Value accuracy (Normalized RMSE)
  let sqErrSum = 0;
  let signTotal = 0;
  let signMatches = 0;
  const signDeadzone = ySpan * 0.045;

  for (const s of samples) {
    const diff = s.userY - s.targetY;
    sqErrSum += diff * diff;

    if (Math.abs(s.targetY) > signDeadzone) {
      signTotal += 1;
      if (Math.sign(s.userY) === Math.sign(s.targetY) || Math.abs(s.userY - s.targetY) <= ySpan * 0.09) {
        signMatches += 1;
      }
    }
  }

  const rmse = Math.sqrt(sqErrSum / samples.length);
  const rmseNorm = rmse / ySpan; // 0 is perfect, <= 0.10 is very good, <= 0.19 is acceptable
  const signMatchRatio = signTotal > 0 ? signMatches / signTotal : 1;

  // 2. Slope / Trend alignment (does user's derivative rise/fall in the right intervals?)
  let trendTotal = 0;
  let trendMatches = 0;
  for (let i = 0; i < samples.length - 2; i += 1) {
    const dTarget = samples[i + 2].targetY - samples[i].targetY;
    const dUser = samples[i + 2].userY - samples[i].userY;
    if (Math.abs(dTarget) > ySpan * 0.03) {
      trendTotal += 1;
      if (Math.sign(dUser) === Math.sign(dTarget)) {
        trendMatches += 1;
      }
    }
  }
  const trendMatchRatio = trendTotal > 0 ? trendMatches / trendTotal : 1;

  // 3. Zero crossings check (places where target crosses 0)
  const targetZeros = [];
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    if (a.targetY === 0 || a.targetY * b.targetY < 0) {
      const frac = b.targetY === a.targetY ? 0 : Math.abs(a.targetY) / Math.abs(b.targetY - a.targetY);
      targetZeros.push(a.x + frac * (b.x - a.x));
    }
  }
  let zeroAccuracy = 1;
  if (targetZeros.length > 0) {
    let matchedZeros = 0;
    for (const zx of targetZeros) {
      const uAtZero = sampleUserY(zx);
      if (Number.isFinite(uAtZero) && Math.abs(uAtZero) <= ySpan * 0.18) {
        matchedZeros += 1;
      }
    }
    zeroAccuracy = matchedZeros / targetZeros.length;
  }

  // Combine weighted mathematical criteria into a transparent 0..1 score
  const valueScore = Math.max(0, Math.min(1, 1 - Math.max(0, rmseNorm - 0.045) / 0.24));
  const coverageBonus = Math.min(1, coverage / 0.72);
  const rawScore =
    (0.46 * valueScore + 0.24 * signMatchRatio + 0.18 * trendMatchRatio + 0.12 * zeroAccuracy) *
    (0.85 + 0.15 * coverageBonus);

  const percent = Math.round(Math.max(0, Math.min(100, rawScore * 100)));
  const earnedPoints = Math.round((percent / 100) * maxPoints);
  const passed = percent >= 65;

  // Build crisp, targeted feedback
  const feedback = [];
  if (percent >= 88) {
    feedback.push(
      isEn
        ? "Excellent sketch! Shape, zeros, and signs of your derivative closely match f'(x)."
        : "Hervorragend gezeichnet! Verlauf, Nullstellen und Vorzeichen deiner Ableitung stimmen sehr genau mit f'(x) überein."
    );
  } else if (passed) {
    feedback.push(
      isEn
        ? 'Well done! The overall shape of the derivative fits. Compare your sketch with the dashed exact curve to refine the slope values.'
        : 'Gut gemacht! Der grundlegende Verlauf der Ableitung passt. Vergleiche deine Zeichnung mit der eingeblendeten Musterlösung, um die Steigungswerte noch feiner zu treffen.'
    );
  } else {
    if (signMatchRatio < 0.72) {
      feedback.push(
        isEn
          ? "Check signs: wherever f(x) increases, f'(x) must lie above the x-axis (> 0); wherever f(x) decreases, below (< 0)."
          : "Vorzeichen prüfen: Dort, wo f(x) steigt, muss f'(x) oberhalb der x-Achse (> 0) verlaufen; wo f(x) fällt, unterhalb (< 0)."
      );
    }
    if (zeroAccuracy < 0.8 && targetZeros.length > 0) {
      feedback.push(
        isEn
          ? "Check zeros: at every maximum or minimum of f(x), the slope is zero – f'(x) must cross the x-axis there."
          : "Nullstellen prüfen: An jedem Hoch- oder Tiefpunkt von f(x) ist die Steigung null – dort muss f'(x) die x-Achse schneiden."
      );
    }
    if (trendMatchRatio < 0.7) {
      feedback.push(
        isEn
          ? 'Check shape: pay attention to how the slope changes (a parabola gives a straight line, a cubic function gives a parabola).'
          : 'Verlauf prüfen: Achte darauf, wie sich die Steigung verändert (eine Parabel ergibt eine Gerade, eine kubische Funktion eine Parabel).'
      );
    }
    if (feedback.length === 0) {
      feedback.push(
        isEn
          ? 'The values still deviate too far from the true derivative. Check the slope at characteristic points (e.g. x = 0 and extrema).'
          : 'Die Werte weichen noch zu stark von der tatsächlichen Ableitung ab. Prüfe die Steigung an charakteristischen Punkten (z. B. x = 0, Hoch-/Tiefpunkte).'
      );
    }
  }

  return {
    earnedPoints,
    maxPoints,
    percent,
    passed,
    feedback,
    metrics: {
      rmseNorm: Math.round(rmseNorm * 1000) / 1000,
      signMatchRatio: Math.round(signMatchRatio * 100),
      trendMatchRatio: Math.round(trendMatchRatio * 100),
      zeroAccuracy: Math.round(zeroAccuracy * 100),
      coverage: Math.round(coverage * 100)
    }
  };
}
