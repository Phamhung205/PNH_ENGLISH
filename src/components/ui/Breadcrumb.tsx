import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BreadcrumbItem } from '@/types';
import { cn } from '@/utils/cn';

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  showHomeIcon?: boolean;
  className?: string;
}

export function Breadcrumb({
  items,
  showHomeIcon = true,
  className,
}: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('min-w-0', className)}>
      <ol className="flex items-center gap-1.5 text-sm min-w-0">
        {showHomeIcon && (
          <li className="inline-flex items-center shrink-0">
            <Link
              to="/dashboard"
              aria-label="Trang chủ Dashboard"
              className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-brand-600 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-brand-400"
            >
              <Home className="h-4 w-4" />
            </Link>
          </li>
        )}

        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li
              key={`${item.label}-${idx}`}
              className="inline-flex items-center gap-1.5 min-w-0"
            >
              {(showHomeIcon || idx > 0) && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-slate-300 dark:text-slate-600"
                  aria-hidden="true"
                />
              )}
              {isLast || !item.path ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={cn(
                    'truncate',
                    isLast
                      ? 'font-medium text-slate-900 dark:text-slate-100'
                      : 'text-slate-500 dark:text-slate-400'
                  )}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.path}
                  className="truncate text-slate-500 transition-colors hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
