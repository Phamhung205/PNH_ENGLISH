import { cn } from '@/utils/cn';
import type { ChartProps } from './types';

/** Dependency-free grouped bar chart rendered with SVG. */
export function BarChart({ data, series, height = 220, className }: ChartProps) {
  const max = data.reduce((acc, point) => {
    series.forEach((s) => {
      const value = Number(point[s.key]);
      if (!Number.isNaN(value) && value > acc) acc = value;
    });
    return acc;
  }, 1);
  const safeMax = Math.ceil(max / 10) * 10 || 10;

  const groupWidth = 100 / Math.max(data.length, 1);
  const barGap = 2;
  const barWidth = (groupWidth - barGap * (series.length + 1)) / series.length;

  return (
    <div className={cn('w-full', className)}>
      <div className="mb-3 flex flex-wrap items-center gap-4">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
            {s.label}
          </span>
        ))}
      </div>

      <div className="relative w-full" style={{ height }}>
        <svg
          viewBox={`0 0 100 ${height}`}
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          role="img"
          aria-label="Biểu đồ cột"
        >
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
            <line
              key={ratio}
              x1={0}
              x2={100}
              y1={height - ratio * height}
              y2={height - ratio * height}
              stroke="currentColor"
              className="text-slate-200/70 dark:text-slate-800"
              strokeWidth={0.3}
            />
          ))}
          {data.map((point, groupIndex) => {
            const groupStart = groupIndex * groupWidth;
            return series.map((s, seriesIndex) => {
              const value = Number(point[s.key]) || 0;
              const barHeight = (value / safeMax) * height;
              const x = groupStart + barGap + seriesIndex * (barWidth + barGap);
              const y = height - barHeight;
              return (
                <rect
                  key={`${point.label}-${s.key}`}
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(barHeight, 0.5)}
                  rx={0.6}
                  fill={s.color}
                >
                  <title>{`${point.label} · ${s.label}: ${value}`}</title>
                </rect>
              );
            });
          })}
        </svg>
      </div>

      <div className="mt-2 flex w-full">
        {data.map((point) => (
          <span
            key={point.label}
            className="flex-1 text-center text-[11px] text-slate-500 dark:text-slate-400"
          >
            {point.label}
          </span>
        ))}
      </div>
    </div>
  );
}
