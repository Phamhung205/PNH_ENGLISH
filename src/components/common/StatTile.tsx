import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface StatTileProps {
  label: string;
  value: string | number;
  unit?: string;
  description?: string;
  trendLabel?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  icon?: ReactNode;
  className?: string;
}

const TREND_STYLES: Record<'up' | 'down' | 'neutral', string> = {
  up: 'text-emerald-600 dark:text-emerald-400',
  down: 'text-rose-600 dark:text-rose-400',
  neutral: 'text-slate-500 dark:text-slate-400',
};

/** Compact metric tile with editorial typography. */
export function StatTile({
  label,
  value,
  unit,
  description,
  trendLabel,
  trendDirection = 'neutral',
  icon,
  className,
}: StatTileProps) {
  const TrendIcon =
    trendDirection === 'up' ? ArrowUpRight : trendDirection === 'down' ? ArrowDownRight : Minus;

  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft transition-colors dark:border-slate-800 dark:bg-surface-darkcard',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="eh-eyebrow">{label}</p>
        {icon && (
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400">
            {icon}
          </span>
        )}
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {value}
        </span>
        {unit && <span className="text-sm font-medium text-slate-400 dark:text-slate-500">{unit}</span>}
      </div>
      <div className="mt-2 flex items-center gap-2">
        {trendLabel && (
          <span className={cn('inline-flex items-center gap-1 text-xs font-medium', TREND_STYLES[trendDirection])}>
            <TrendIcon className="h-3.5 w-3.5" />
            {trendLabel}
          </span>
        )}
        {description && (
          <span className="truncate text-xs text-slate-500 dark:text-slate-400">{description}</span>
        )}
      </div>
    </div>
  );
}
