import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useEffect, useState } from 'react';

function getColor(value) {
  if (value <= 30) return '#10B981'; // emerald
  if (value <= 60) return '#F59E0B'; // amber
  return '#EF4444'; // red
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const rad = (deg) => (deg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startAngle));
  const y1 = cy + r * Math.sin(rad(startAngle));
  const x2 = cx + r * Math.cos(rad(endAngle));
  const y2 = cy + r * Math.sin(rad(endAngle));
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
}

export default function RiskMeter({ value = 0, label = 'Risk Score' }) {
  const [displayValue, setDisplayValue] = useState(0);
  const motionValue = useMotionValue(0);

  const clampedValue = Math.max(0, Math.min(100, value));

  useEffect(() => {
    const controls = animate(motionValue, clampedValue, {
      duration: 1.2,
      ease: 'easeOut',
      onUpdate: (v) => setDisplayValue(Math.round(v)),
    });
    return controls.stop;
  }, [clampedValue, motionValue]);

  const cx = 100;
  const cy = 100;
  const r = 80;
  const startAngle = 180; // left
  const endAngle = 360; // right

  const bgArc = describeArc(cx, cy, r, startAngle, endAngle);

  const fillEndAngle = startAngle + (displayValue / 100) * 180;
  const fillArc = displayValue > 0 ? describeArc(cx, cy, r, startAngle, fillEndAngle) : '';

  const color = getColor(displayValue);

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 120" className="w-48 h-auto" aria-label={`${label}: ${displayValue}`}>
        {/* Background arc */}
        <path
          d={bgArc}
          fill="none"
          stroke="currentColor"
          className="text-slate-700 dark:text-slate-700 text-slate-300"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Filled arc */}
        {displayValue > 0 && (
          <path
            d={fillArc}
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            style={{
              filter: `drop-shadow(0 0 6px ${color}40)`,
            }}
          />
        )}
        {/* Value text */}
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          className="fill-white dark:fill-white fill-slate-900 text-3xl font-bold"
          style={{ fontSize: '32px', fontWeight: 700 }}
        >
          {displayValue}
        </text>
      </svg>
      <p className="text-sm font-medium text-slate-400 dark:text-slate-400 text-slate-500 -mt-2">
        {label}
      </p>
    </div>
  );
}
