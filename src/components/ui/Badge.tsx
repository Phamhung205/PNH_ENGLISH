import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'cyan'
  | 'success'
  | 'warning'
  | 'danger'
  | 'outline';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  dot?: boolean;
  icon?: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default:
    'bg-slate-100 text-slate-700 border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  primary:
    'bg-brand-50 text-brand-700 border-brand-200/80 dark:bg-brand-950/70 dark:text-brand-300 dark:border-brand-800/70',
  cyan:
    'bg-cyanbrand-50 text-cyanbrand-700 border-cyanbrand-200/80 dark:bg-cyanbrand-950/70 dark:text-cyanbrand-300 dark:border-cyanbrand-800/70',
  success:
    'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
  warning:
    'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
  danger:
    'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
  outline:
    'bg-transparent text-slate-600 border-slate-300 dark:text-slate-300 dark:border-slate-600',
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-slate-500',
  primary: 'bg-brand-500',
  cyan: 'bg-cyanbrand-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  outline: 'bg-slate-400',
};

export function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  icon,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs',
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn('h-1.5 w-1.5 rounded-full shrink-0', DOT_CLASSES[variant])}
          aria-hidden="true"
        />
      )}
      {icon && <span className="shrink-0 inline-flex">{icon}</span>}
      {children}
    </span>
  );
}
