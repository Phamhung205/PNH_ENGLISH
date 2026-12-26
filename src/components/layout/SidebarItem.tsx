import { NavLink } from 'react-router-dom';
import type { NavItem } from '@/types';
import { cn } from '@/utils/cn';

export interface SidebarItemProps {
  item: NavItem;
  collapsed?: boolean;
  onSelect?: () => void;
}

export function SidebarItem({
  item,
  collapsed = false,
  onSelect,
}: SidebarItemProps) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      onClick={onSelect}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center gap-3 rounded-lg py-2.5 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
          collapsed ? 'justify-center px-2' : 'px-3',
          isActive
            ? 'bg-slate-100/80 font-semibold text-slate-900 dark:bg-slate-800/70 dark:text-slate-50'
            : 'font-medium text-slate-500 hover:bg-slate-100/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100'
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-brand-600 dark:bg-cyanbrand-400"
              aria-hidden="true"
            />
          )}
          <Icon
            className={cn(
              'h-[18px] w-[18px] shrink-0 transition-colors',
              isActive
                ? 'text-brand-600 dark:text-cyanbrand-400'
                : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
            )}
            aria-hidden="true"
          />
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.badge && (
                <span
                  className={cn(
                    'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'bg-cyanbrand-50 text-cyanbrand-700 dark:bg-cyanbrand-950 dark:text-cyanbrand-300'
                  )}
                >
                  {item.badge}
                </span>
              )}
            </>
          )}
        </>
      )}
    </NavLink>
  );
}
