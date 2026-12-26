import { CheckCircle2, CloudUpload, Loader2, PencilLine } from 'lucide-react';
import { cn } from '@/utils/cn';

export type SaveState = 'idle' | 'dirty' | 'saving' | 'saved';

export interface SaveStatusIndicatorProps {
  state: SaveState;
  lastSavedLabel?: string;
  className?: string;
}

const STATE_CONFIG: Record<
  SaveState,
  { label: string; icon: typeof CheckCircle2; className: string }
> = {
  idle: {
    label: 'Chưa có thay đổi',
    icon: PencilLine,
    className: 'text-slate-500 dark:text-slate-400',
  },
  dirty: {
    label: 'Có thay đổi chưa lưu',
    icon: CloudUpload,
    className: 'text-amber-600 dark:text-amber-400',
  },
  saving: {
    label: 'Đang lưu…',
    icon: Loader2,
    className: 'text-brand-600 dark:text-brand-400',
  },
  saved: {
    label: 'Đã lưu',
    icon: CheckCircle2,
    className: 'text-emerald-600 dark:text-emerald-400',
  },
};

/** Thanh trạng thái lưu (Phần 7): cho biết form đang bẩn / đang lưu / đã lưu. */
export function SaveStatusIndicator({
  state,
  lastSavedLabel,
  className,
}: SaveStatusIndicatorProps) {
  const config = STATE_CONFIG[state];
  const Icon = config.icon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium',
        config.className,
        className
      )}
    >
      <Icon className={cn('h-3.5 w-3.5', state === 'saving' && 'animate-spin')} />
      {config.label}
      {state === 'saved' && lastSavedLabel ? ` · ${lastSavedLabel}` : ''}
    </span>
  );
}
