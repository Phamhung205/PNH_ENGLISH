import { Link } from 'react-router-dom';
import { APP_BRAND } from '@/config/constants';
import { cn } from '@/utils/cn';

export interface BrandLogoProps {
  collapsed?: boolean;
  showSlogan?: boolean;
  to?: string;
  className?: string;
}

export function BrandLogo({
  collapsed = false,
  showSlogan = true,
  to = '/dashboard',
  className,
}: BrandLogoProps) {
  return (
    <Link
      to={to}
      className={cn(
        'group inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
        collapsed && 'justify-center',
        className
      )}
      title={APP_BRAND.name}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-900/90 bg-slate-900 dark:border-slate-100/90 dark:bg-slate-100">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5 6.5C5 5.4 5.9 4.5 7 4.5H11.5C12.3 4.5 13 5.17 13 6V19C11.9 18.1 10.3 17.6 8.5 17.6H6.5C5.67 17.6 5 16.93 5 16.1V6.5Z"
            className="fill-white dark:fill-slate-900"
            fillOpacity="0.95"
          />
          <path
            d="M19 6.5C19 5.4 18.1 4.5 17 4.5H12.5C11.7 4.5 11 5.17 11 6V19C12.1 18.1 13.7 17.6 15.5 17.6H17.5C18.3 17.6 19 16.93 19 16.1V6.5Z"
            className="fill-white dark:fill-slate-900"
            fillOpacity="0.6"
          />
        </svg>
      </span>

      {!collapsed && (
        <span className="min-w-0 leading-none">
          <span className="block font-serif text-[17px] font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            English Hub
          </span>
          {showSlogan && (
            <span className="mt-1 block truncate text-[10px] font-medium uppercase tracking-eyebrow text-slate-400 dark:text-slate-500">
              {APP_BRAND.slogan}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
