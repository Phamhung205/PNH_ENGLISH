import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { Dropdown } from '@/components/ui/Dropdown';
import { useTheme } from '@/hooks/useTheme';
import type { ThemeMode } from '@/types';
import { cn } from '@/utils/cn';

const THEME_OPTIONS: Array<{
  id: ThemeMode;
  label: string;
  description: string;
  icon: typeof Sun;
}> = [
  {
    id: 'system',
    label: 'Theo hệ thống',
    description: 'Tự động khớp giao diện thiết bị',
    icon: Monitor,
  },
  { id: 'light', label: 'Sáng', description: 'Nền Warm Ivory', icon: Sun },
  { id: 'dark', label: 'Tối', description: 'Nền Deep Charcoal', icon: Moon },
];

export interface ThemeSelectorProps {
  className?: string;
}

export function ThemeSelector({ className }: ThemeSelectorProps) {
  const { theme, setTheme } = useTheme();

  const ActiveIcon =
    theme === 'system' ? Monitor : theme === 'dark' ? Moon : Sun;

  return (
    <Dropdown
      align="right"
      menuWidthClass="w-64"
      className={className}
      header={
        <div>
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Giao diện
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Chọn chế độ hiển thị và lưu cho lần truy cập sau.
          </p>
        </div>
      }
      items={THEME_OPTIONS.map((option) => ({
        id: option.id,
        label: option.label,
        description: option.description,
        active: option.id === theme,
        icon: <option.icon className="h-4 w-4" />,
        onClick: () => setTheme(option.id),
      }))}
      trigger={
        <button
          type="button"
          aria-label="Chọn chế độ giao diện"
          title="Giao diện: Sáng / Tối / Hệ thống"
          className={cn(
            'inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700/80 dark:bg-surface-darkcard dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-cyanbrand-400'
          )}
        >
          <ActiveIcon className="h-4 w-4" />
          <span className="hidden text-xs font-medium lg:inline">
            {theme === 'system' ? 'Hệ thống' : theme === 'dark' ? 'Tối' : 'Sáng'}
          </span>
        </button>
      }
    >
      <div className="py-1">
        {THEME_OPTIONS.map((option) => {
          const isActive = option.id === theme;
          const Icon = option.icon;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setTheme(option.id)}
              className={cn(
                'flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                isActive
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                  : 'text-slate-700 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-slate-800/70'
              )}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0 opacity-80" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{option.label}</span>
                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                  {option.description}
                </span>
              </span>
              {isActive && (
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-cyanbrand-400" />
              )}
            </button>
          );
        })}
      </div>
    </Dropdown>
  );
}
