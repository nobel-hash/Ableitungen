import React, { useId, useMemo, useRef, useState } from 'react';
import { getAxisTicks } from '../../math/graphFunctions';
import { useLanguage } from '../../i18n/LanguageContext';

/**
 * Computes dense interpolated curve points from sorted control points using Catmull-Rom splines
 * so the student's control-point curve is smooth and mathematically sampleable.
 */
export function interpolateControlPoints(ctrlPoints, samplesPerSegment = 14) {
  if (!Array.isArray(ctrlPoints) || ctrlPoints.length < 2) return ctrlPoints || [];
  const sorted = [...ctrlPoints].sort((a, b) => a.x - b.x);
  const result = [];

  for (let i = 0; i < sorted.length - 1; i += 1) {
    const p0 = sorted[Math.max(0, i - 1)];
    const p1 = sorted[i];
    const p2 = sorted[i + 1];
    const p3 = sorted[Math.min(sorted.length - 1, i + 2)];

    for (let s = 0; s < samplesPerSegment; s += 1) {
      const t = s / samplesPerSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      const x = p1.x + (p2.x - p1.x) * t;
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      result.push({ x, y });
    }
  }
  result.push(sorted[sorted.length - 1]);
  return result;
}

/**
 * Interactive SVG coordinate canvas for Area 2 (Ableitungsgraph selbst zeichnen).
 * Supports both Freehand drawing (mouse & touch via Pointer Events) and draggable Control Points mode.
 */
export default function InteractiveDrawGraph({
  xRange = [-3, 3],
  yRange = [-6, 6],
  mode = 'freehand',
  freehandPoints = [],
  controlPoints = [],
  onChangeFreehand,
  onChangeControlPoints,
  targetFn = null,
  showTarget = false,
  disabled = false,
  width = 360,
  height = 250
}) {
  const { tr } = useLanguage();
  const clipId = useId();
  const svgRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [draggingPointIdx, setDraggingPointIdx] = useState(null);

  const padL = 36;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const [xMin, xMax] = xRange;
  const [yMin, yMax] = yRange;

  const toSvgX = (x) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  const clientToMath = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * width;
    const sy = ((clientY - rect.top) / rect.height) * height;
    const clampedX = Math.max(padL, Math.min(width - padR, sx));
    const clampedY = Math.max(padT, Math.min(height - padB, sy));
    const mx = xMin + ((clampedX - padL) / plotW) * (xMax - xMin);
    const my = yMax - ((clampedY - padT) / plotH) * (yMax - yMin);
    return { x: mx, y: my };
  };

  const xTicks = useMemo(() => getAxisTicks(xMin, xMax), [xMin, xMax]);
  const yTicks = useMemo(() => getAxisTicks(yMin, yMax), [yMin, yMax]);

  const targetPathD = useMemo(() => {
    if (!showTarget || typeof targetFn !== 'function') return '';
    const samples = 150;
    const segments = [];
    let current = [];
    const ySpan = yMax - yMin;

    for (let i = 0; i <= samples; i += 1) {
      const x = xMin + ((xMax - xMin) * i) / samples;
      const y = targetFn(x);
      if (Number.isFinite(y) && y >= yMin - ySpan * 1.2 && y <= yMax + ySpan * 1.2) {
        current.push(`${toSvgX(x).toFixed(2)},${toSvgY(y).toFixed(2)}`);
      } else if (current.length > 0) {
        if (current.length > 1) segments.push(`M ${current.join(' L ')}`);
        current = [];
      }
    }
    if (current.length > 1) segments.push(`M ${current.join(' L ')}`);
    return segments.join(' ');
  }, [showTarget, targetFn, xMin, xMax, yMin, yMax]);

  const activeUserCurve = useMemo(() => {
    if (mode === 'points') {
      return interpolateControlPoints(controlPoints, 16);
    }
    return freehandPoints;
  }, [mode, controlPoints, freehandPoints]);

  const userPathD = useMemo(() => {
    if (!activeUserCurve || activeUserCurve.length < 2) return '';
    return (
      'M ' +
      activeUserCurve.map((pt) => `${toSvgX(pt.x).toFixed(2)},${toSvgY(pt.y).toFixed(2)}`).join(' L ')
    );
  }, [activeUserCurve, xMin, xMax, yMin, yMax]);

  const handlePointerDown = (e) => {
    if (disabled) return;
    const pt = clientToMath(e.clientX, e.clientY);
    if (!pt) return;

    if (mode === 'freehand') {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setIsDrawing(true);
      onChangeFreehand([pt]);
      return;
    }

    // Points mode: check if clicking near an existing control point
    const hitIdx = controlPoints.findIndex((cp) => {
      const dx = toSvgX(cp.x) - toSvgX(pt.x);
      const dy = toSvgY(cp.y) - toSvgY(pt.y);
      return Math.hypot(dx, dy) <= 18;
    });

    if (hitIdx >= 0) {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setDraggingPointIdx(hitIdx);
    } else if (controlPoints.length < 9) {
      // Snap gently to 0.25 step for neat placement
      const snapped = {
        x: Math.round(pt.x * 4) / 4,
        y: Math.round(pt.y * 4) / 4
      };
      const next = [...controlPoints, snapped].sort((a, b) => a.x - b.x);
      onChangeControlPoints(next);
    }
  };

  const handlePointerMove = (e) => {
    if (disabled) return;
    if (mode === 'freehand' && isDrawing) {
      const pt = clientToMath(e.clientX, e.clientY);
      if (!pt) return;
      onChangeFreehand((prev) => {
        if (!prev || prev.length === 0) return [pt];
        const last = prev[prev.length - 1];
        const dist = Math.hypot(toSvgX(pt.x) - toSvgX(last.x), toSvgY(pt.y) - toSvgY(last.y));
        if (dist < 3.5) return prev;
        return [...prev, pt];
      });
      return;
    }

    if (mode === 'points' && draggingPointIdx !== null) {
      const pt = clientToMath(e.clientX, e.clientY);
      if (!pt) return;
      const snapped = {
        x: Math.round(pt.x * 4) / 4,
        y: Math.round(pt.y * 4) / 4
      };
      onChangeControlPoints((prev) =>
        prev.map((cp, idx) => (idx === draggingPointIdx ? snapped : cp))
      );
    }
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
    setDraggingPointIdx(null);
  };

  const axisXPos = Math.max(padL, Math.min(width - padR, toSvgX(0)));
  const axisYPos = Math.max(padT, Math.min(height - padB, toSvgY(0)));
  const showXAxis = yMin <= 0 && yMax >= 0;
  const showYAxis = xMin <= 0 && xMax >= 0;

  return (
    <div className="relative w-full select-none">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`w-full h-auto block rounded-xl bg-white border-2 transition-colors ${
          disabled
            ? 'border-[#cbd5e1] cursor-default'
            : mode === 'freehand'
              ? 'border-[#93c5fd] hover:border-[#2563eb] cursor-crosshair'
              : 'border-[#93c5fd] hover:border-[#2563eb] cursor-pointer'
        }`}
        style={{ touchAction: 'none' }}
        role="application"
        aria-label={tr(
          "Interaktives Koordinatensystem zum Zeichnen der Ableitung f'(x)",
          "Interactive coordinate system for sketching the derivative f'(x)"
        )}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={padL} y={padT} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {/* Grid lines */}
        {xTicks.map((tx) => {
          const sx = toSvgX(tx);
          return (
            <line
              key={`gx-${tx}`}
              x1={sx}
              y1={padT}
              x2={sx}
              y2={height - padB}
              stroke="#e5eff8"
              strokeWidth="1"
            />
          );
        })}
        {yTicks.map((ty) => {
          const sy = toSvgY(ty);
          return (
            <line
              key={`gy-${ty}`}
              x1={padL}
              y1={sy}
              x2={width - padR}
              y2={sy}
              stroke="#e5eff8"
              strokeWidth="1"
            />
          );
        })}

        {/* Coordinate axes */}
        {showXAxis && (
          <line
            x1={padL}
            y1={axisYPos}
            x2={width - padR}
            y2={axisYPos}
            stroke="#475569"
            strokeWidth="1.5"
          />
        )}
        {showYAxis && (
          <line
            x1={axisXPos}
            y1={padT}
            x2={axisXPos}
            y2={height - padB}
            stroke="#475569"
            strokeWidth="1.5"
          />
        )}

        {/* Tick labels */}
        {xTicks.map((tx) => (
          <text
            key={`tx-${tx}`}
            x={toSvgX(tx)}
            y={height - 10}
            textAnchor="middle"
            fontSize="10"
            fill="#64748b"
            fontFamily="var(--font-mono)"
          >
            {tx}
          </text>
        ))}
        {yTicks.map((ty) => (
          <text
            key={`ty-${ty}`}
            x={padL - 7}
            y={toSvgY(ty) + 3.5}
            textAnchor="end"
            fontSize="10"
            fill="#64748b"
            fontFamily="var(--font-mono)"
          >
            {ty}
          </text>
        ))}

        {/* Axis labels */}
        <text
          x={width - padR - 2}
          y={showXAxis ? Math.max(padT + 12, axisYPos - 6) : height - padB - 4}
          textAnchor="end"
          fontSize="10.5"
          fontWeight="600"
          fill="#334155"
          fontFamily="var(--font-mono)"
        >
          x
        </text>
        <text
          x={showYAxis ? Math.min(width - padR - 24, axisXPos + 7) : padL + 7}
          y={padT + 12}
          textAnchor="start"
          fontSize="10.5"
          fontWeight="600"
          fill="#334155"
          fontFamily="var(--font-mono)"
        >
          f'(x)
        </text>

        {/* Empty-state hint text inside SVG */}
        {!userPathD && !showTarget && (
          <text
            x={padL + plotW / 2}
            y={padT + plotH / 2 - 12}
            textAnchor="middle"
            fontSize="11.5"
            fill="#94a3b8"
            fontFamily="var(--font-body)"
          >
            {mode === 'freehand'
              ? tr("Hier mit Maus oder Finger f'(x) zeichnen", "Draw f'(x) here with mouse or touch")
              : tr(
                  'Kontrollpunkte verschieben oder neu setzen',
                  'Drag control points or click to place new ones'
                )}
          </text>
        )}

        <g clipPath={`url(#${clipId})`}>
          {/* True derivative curve overlay (revealed after checking) */}
          {showTarget && targetPathD && (
            <path
              d={targetPathD}
              fill="none"
              stroke="#126b4e"
              strokeWidth="2.8"
              strokeDasharray="6 4"
              strokeLinecap="round"
            />
          )}

          {/* Student's drawn curve */}
          {userPathD && (
            <path
              d={userPathD}
              fill="none"
              stroke="#2563eb"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>

        {/* Draggable control points in Points mode */}
        {mode === 'points' &&
          controlPoints.map((cp, idx) => (
            <g key={`cp-${idx}`}>
              <circle
                cx={toSvgX(cp.x)}
                cy={toSvgY(cp.y)}
                r={draggingPointIdx === idx ? 9 : 7}
                fill="#ffffff"
                stroke="#2563eb"
                strokeWidth="2.8"
                className={disabled ? '' : 'cursor-grab active:cursor-grabbing'}
              />
              <circle cx={toSvgX(cp.x)} cy={toSvgY(cp.y)} r="2.5" fill="#2563eb" />
            </g>
          ))}
      </svg>

      {/* Legend after checking */}
      {showTarget && (
        <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-5 h-0.5 bg-[#2563eb] inline-block rounded-full" />
            {tr('Deine Skizze', 'Your sketch')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-5 border-t-2 border-dashed border-[#126b4e] inline-block" />
            {tr("Exakte Ableitung f'(x)", "Exact derivative f'(x)")}
          </span>
        </div>
      )}
    </div>
  );
}
