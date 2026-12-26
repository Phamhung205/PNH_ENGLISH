import { cn } from '@/utils/cn';
import type { ChartProps } from './types';

/** Dependency-free multi-series line chart rendered with SVG. */
export function LineChart({ data, series, height = 220, className }: ChartProps) {
  const max = data.reduce((acc, point) => {
    series.forEach((s) => {
      const value = Number(point[s.key]);
      if (!Number.isNaN(value) && value > acc) acc = value;
    });
    return acc;
  }, 1);
  const safeMax = Math.ceil(max / 10) * 10 || 10;

  const stepX = data.length > 1 ? 100 / (data.length - 1) : 100;

  const pathFor = (key: string) => {
    return data
      .map((point, index) => {
        const value = Number(point[key]) || 0;
        const x = index * stepX;
        const y = height - (value / safeMax) * height;
        return `${index === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ');
  };

  return (
    <div className={cn('w-full', className)}>
      <div className="mb-3 flex flex-wrap items-center gap-4">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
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
          aria-label="Biểu đồ đường"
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
          {series.map((s) => (
            <path
              key={s.key}
              d={pathFor(s.key)}
              fill="none"
              stroke={s.color}
              strokeWidth={1.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {series.map((s) =>
            data.map((point, index) => {
              const value = Number(point[s.key]) || 0;
              const x = index * stepX;
              const y = height - (value / safeMax) * height;
              return (
                <circle key={`${s.key}-${point.label}`} cx={x} cy={y} r={1.4} fill={s.color}>
                  <title>{`${point.label} · ${s.label}: ${value}`}</title>
                </circle>
              );
            })
          )}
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
