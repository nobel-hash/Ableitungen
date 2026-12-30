import React, { useId, useMemo } from 'react';
import { getAxisTicks } from '../../math/graphFunctions';

/**
 * Clean, responsive SVG coordinate plane for displaying f(x) or f'(x) curves.
 * Used in Graph Matching (Area 1) and the reference function panel of Derivative Drawing (Area 2).
 */
export default function MiniFunctionGraph({
  fn,
  xRange = [-3, 3],
  yRange = [-6, 6],
  strokeColor = '#0c2138',
  axisLabelY = 'y',
  height = 180,
  width = 300,
  badge = '',
  className = ''
}) {
  const clipId = useId();
  const padL = 32;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const [xMin, xMax] = xRange;
  const [yMin, yMax] = yRange;

  const toSvgX = (x) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  const xTicks = useMemo(() => getAxisTicks(xMin, xMax), [xMin, xMax]);
  const yTicks = useMemo(() => getAxisTicks(yMin, yMax), [yMin, yMax]);

  const pathD = useMemo(() => {
    if (typeof fn !== 'function') return '';
    const samples = 140;
    const segments = [];
    let current = [];
    const ySpan = yMax - yMin;

    for (let i = 0; i <= samples; i += 1) {
      const x = xMin + ((xMax - xMin) * i) / samples;
      const y = fn(x);
      if (Number.isFinite(y) && y >= yMin - ySpan * 1.2 && y <= yMax + ySpan * 1.2) {
        current.push(`${toSvgX(x).toFixed(2)},${toSvgY(y).toFixed(2)}`);
      } else if (current.length > 0) {
        if (current.length > 1) segments.push(`M ${current.join(' L ')}`);
        current = [];
      }
    }
    if (current.length > 1) {
      segments.push(`M ${current.join(' L ')}`);
    }
    return segments.join(' ');
  }, [fn, xMin, xMax, yMin, yMax]);

  const axisXPos = Math.max(padL, Math.min(width - padR, toSvgX(0)));
  const axisYPos = Math.max(padT, Math.min(height - padB, toSvgY(0)));
  const showXAxis = yMin <= 0 && yMax >= 0;
  const showYAxis = xMin <= 0 && xMax >= 0;

  return (
    <div className={`relative w-full select-none ${className}`}>
      {badge && (
        <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md bg-white/90 border border-[#cbd5e1] text-[11px] font-mono-tabular font-semibold text-[#0c2138] shadow-xs">
          {badge}
        </span>
      )}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block rounded-lg bg-[#f8fbfe] border border-[#dce8f2]"
        role="img"
        aria-label={badge ? `Funktionsgraph ${badge}` : 'Funktionsgraph'}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={padL} y={padT} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {/* Subtle grid */}
        {xTicks.map((tx) => {
          const sx = toSvgX(tx);
          return (
            <line
              key={`gx-${tx}`}
              x1={sx}
              y1={padT}
              x2={sx}
              y2={height - padB}
              stroke="#e2ecf5"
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
              stroke="#e2ecf5"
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
            stroke="#64748b"
            strokeWidth="1.3"
          />
        )}
        {showYAxis && (
          <line
            x1={axisXPos}
            y1={padT}
            x2={axisXPos}
            y2={height - padB}
            stroke="#64748b"
            strokeWidth="1.3"
          />
        )}

        {/* Axis tick labels */}
        {xTicks.map((tx) => {
          const sx = toSvgX(tx);
          return (
            <text
              key={`tx-${tx}`}
              x={sx}
              y={height - 9}
              textAnchor="middle"
              fontSize="9.5"
              fill="#64748b"
              fontFamily="var(--font-mono)"
            >
              {tx}
            </text>
          );
        })}
        {yTicks.map((ty) => {
          const sy = toSvgY(ty);
          return (
            <text
              key={`ty-${ty}`}
              x={padL - 6}
              y={sy + 3}
              textAnchor="end"
              fontSize="9.5"
              fill="#64748b"
              fontFamily="var(--font-mono)"
            >
              {ty}
            </text>
          );
        })}

        {/* Axis names */}
        <text
          x={width - padR - 2}
          y={showXAxis ? Math.max(padT + 10, axisYPos - 5) : height - padB - 4}
          textAnchor="end"
          fontSize="10"
          fontWeight="600"
          fill="#475569"
          fontFamily="var(--font-mono)"
        >
          x
        </text>
        <text
          x={showYAxis ? Math.min(width - padR - 8, axisXPos + 6) : padL + 6}
          y={padT + 10}
          textAnchor="start"
          fontSize="10"
          fontWeight="600"
          fill="#475569"
          fontFamily="var(--font-mono)"
        >
          {axisLabelY}
        </text>

        {/* Function Curve */}
        <g clipPath={`url(#${clipId})`}>
          <path
            d={pathD}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}
