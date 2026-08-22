import React, { useEffect, useRef } from 'react';

interface Segment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: Segment[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerSub?: string;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  segments,
  size = 240,
  thickness = 28,
  centerLabel,
  centerSub,
}) => {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const groupRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const el = groupRef.current;
    if (!el) return;
    const circles = el.querySelectorAll('circle[data-anim]');
    circles.forEach((c) => {
      const targetOffset = c.getAttribute('stroke-dashoffset') || '0';
      c.setAttribute('stroke-dashoffset', String(circumference));
      requestAnimationFrame(() => {
        (c as HTMLElement).style.transition = 'stroke-dashoffset 0.85s cubic-bezier(0.22, 1, 0.36, 1)';
        c.setAttribute('stroke-dashoffset', targetOffset);
      });
    });
  }, [segments, circumference]);

  let accumulated = 0;
  const gap = total > 0 ? 2 : 0;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Background track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.05)"
          strokeWidth={thickness}
        />
        <g ref={groupRef}>
          {total > 0 &&
            segments.map((seg, idx) => {
              const segLength = (seg.value / total) * circumference;
              const strokeDash = `${Math.max(0, segLength - gap)} ${circumference - Math.max(0, segLength - gap)}`;
              const offset = -accumulated;
              accumulated += segLength;
              return (
                <circle
                  key={idx}
                  data-anim="true"
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={thickness}
                  strokeLinecap="round"
                  strokeDasharray={strokeDash}
                  strokeDashoffset={offset}
                />
              );
            })}
        </g>
      </svg>
      {(centerLabel || centerSub) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          {centerLabel && (
            <span className="font-mono text-2xl font-bold tracking-tight text-white">{centerLabel}</span>
          )}
          {centerSub && (
            <span className="mt-0.5 text-[10px] font-mono font-medium uppercase tracking-wider text-zinc-400">{centerSub}</span>
          )}
        </div>
      )}
    </div>
  );
};
