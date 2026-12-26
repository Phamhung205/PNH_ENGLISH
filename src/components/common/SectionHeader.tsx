import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  as?: 'h2' | 'h3';
}

/** Editorial section header used across portals — eyebrow rule + serif title. */
export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  className,
  as = 'h2',
}: SectionHeaderProps) {
  const Heading = as;
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow && (
          <div className="mb-2 flex items-center gap-2.5">
            <span className="eh-eyebrow">{eyebrow}</span>
            <span className="eh-rule" aria-hidden="true" />
          </div>
        )}
        <Heading className="font-display text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          {title}
        </Heading>
        {description && (
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
