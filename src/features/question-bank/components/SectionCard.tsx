import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface SectionCardProps {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
  errorCount?: number;
  className?: string;
  children: ReactNode;
}

/** Khối mục trong form theo phong cách Editorial, có thể thu gọn. */
export function SectionCard({
  id,
  eyebrow,
  title,
  description,
  action,
  collapsible = false,
  defaultOpen = true,
  errorCount = 0,
  className,
  children,
}: SectionCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const showBody = !collapsible || open;

  return (
    <section
      id={id}
      className={cn(
        'scroll-mt-24 rounded-xl border border-slate-200/90 bg-white shadow-soft dark:border-slate-800 dark:bg-surface-darkcard',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
        <div className="min-w-0">
          {eyebrow && <p className="eh-eyebrow mb-1">{eyebrow}</p>}
          <h3 className="flex items-center font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {title}
            {errorCount > 0 && (
              <span className="ml-2 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                {errorCount} lỗi
              </span>
            )}
          </h3>
          {description && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {action}
          {collapsible && (
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? 'Thu gọn mục' : 'Mở rộng mục'}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <ChevronDown
                className={cn('h-4 w-4 transition-transform', open && 'rotate-180')}
              />
            </button>
          )}
        </div>
      </div>
      {showBody && <div className="px-5 py-4">{children}</div>}
    </section>
  );
}
