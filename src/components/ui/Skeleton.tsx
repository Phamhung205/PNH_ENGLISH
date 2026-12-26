import { cn } from '@/utils/cn';

export interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular';
  className?: string;
}

export function LoadingSkeleton({ variant = 'text', className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse bg-slate-200/85 dark:bg-slate-800',
        variant === 'circular' && 'rounded-full',
        variant === 'rectangular' && 'rounded-xl',
        variant === 'text' && 'h-4 w-full rounded-lg',
        className
      )}
    />
  );
}

export const Skeleton = LoadingSkeleton;

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-surface-darkcard',
        className
      )}
    >
      <div className="flex items-center gap-3">
        <LoadingSkeleton variant="circular" className="h-10 w-10 shrink-0" />
        <div className="flex-1 space-y-2">
          <LoadingSkeleton className="h-4 w-2/5" />
          <LoadingSkeleton className="h-3 w-3/5" />
        </div>
      </div>
      <div className="mt-4 space-y-2.5">
        <LoadingSkeleton className="h-3.5 w-full" />
        <LoadingSkeleton className="h-3.5 w-4/5" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-surface-darkcard space-y-3">
      <LoadingSkeleton className="h-8 w-full rounded-xl" />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-4 py-1.5">
          <LoadingSkeleton className="h-4 w-1/4" />
          <LoadingSkeleton className="h-4 w-1/3" />
          <LoadingSkeleton className="h-4 w-1/5" />
          <LoadingSkeleton className="h-4 w-1/6" />
        </div>
      ))}
    </div>
  );
}
