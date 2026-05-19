import React from 'react';

export default function ProgressBar({ value, max = 100, colorClass = 'indigo', height = 8, showLabel = false }) {
  const pct = Math.min(Math.max((value / max) * 100, 0), 100);

  let fillClass = colorClass;
  if (colorClass === 'auto') {
    if (pct >= 90) fillClass = 'emerald';
    else if (pct >= 60) fillClass = 'amber';
    else fillClass = 'rose';
  }

  return (
    <div className="flex items-center gap-3">
      <div className="progress-track flex-1" style={{ height }}>
        <div className={`progress-fill ${fillClass}`} style={{ width: `${pct}%` }} />
      </div>
      {showLabel && (
        <span className="text-xs font-semibold text-slate-300 min-w-[40px] text-right">
          {Math.round(pct)}%
        </span>
      )}
    </div>
  );
}
