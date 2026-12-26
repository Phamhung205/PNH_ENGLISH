import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useClickOutside } from '@/hooks/useClickOutside';
import { cn } from '@/utils/cn';

export interface DropdownItem {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  onClick?: () => void;
  danger?: boolean;
  disabled?: boolean;
  active?: boolean;
  dividerBefore?: boolean;
}

export interface DropdownProps {
  trigger: ReactNode;
  items?: DropdownItem[];
  header?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  align?: 'left' | 'right';
  menuWidthClass?: string;
  className?: string;
}

export function Dropdown({
  trigger,
  items,
  header,
  footer,
  children,
  align = 'right',
  menuWidthClass = 'w-60',
  className,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useClickOutside(containerRef, () => setOpen(false), open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div ref={containerRef} className={cn('relative inline-flex', className)}>
      <div
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex cursor-pointer"
        aria-expanded={open}
      >
        {trigger}
      </div>

      {open && (
        <div
          role="menu"
          className={cn(
            'absolute top-full z-50 mt-2 rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-elevated animate-fade-in dark:border-slate-700/80 dark:bg-surface-darkelevated',
            align === 'right' ? 'right-0' : 'left-0',
            menuWidthClass
          )}
        >
          {header && (
            <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-700/70">
              {header}
            </div>
          )}

          {children ? (
            <div onClick={() => setOpen(false)}>{children}</div>
          ) : (
            <div className="py-1">
              {items?.map((item) => (
                <div key={item.id}>
                  {item.dividerBefore && (
                    <div className="my-1 border-t border-slate-100 dark:border-slate-700/70" />
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      if (item.disabled) return;
                      item.onClick?.();
                      setOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition-colors',
                      item.disabled && 'cursor-not-allowed opacity-45',
                      item.danger
                        ? 'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40'
                        : item.active
                          ? 'bg-brand-50 text-brand-700 font-medium dark:bg-brand-950/60 dark:text-brand-300'
                          : 'text-slate-700 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-slate-800/70'
                    )}
                  >
                    {item.icon && (
                      <span className="mt-0.5 shrink-0 opacity-80">{item.icon}</span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{item.label}</span>
                      {item.description && (
                        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                          {item.description}
                        </span>
                      )}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {footer && (
            <div className="border-t border-slate-100 px-3 py-2 dark:border-slate-700/70">
              {footer}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
