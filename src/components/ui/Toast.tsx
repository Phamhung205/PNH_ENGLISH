import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import type { ToastMessage, ToastVariant } from '@/types';
import { cn } from '@/utils/cn';

const VARIANT_META: Record<
  ToastVariant,
  { icon: typeof Info; container: string; iconColor: string }
> = {
  info: {
    icon: Info,
    container:
      'border-brand-200 bg-white dark:border-brand-800/70 dark:bg-surface-darkelevated',
    iconColor: 'text-brand-600 dark:text-brand-400',
  },
  success: {
    icon: CheckCircle2,
    container:
      'border-emerald-200 bg-white dark:border-emerald-800/70 dark:bg-surface-darkelevated',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  warning: {
    icon: AlertTriangle,
    container:
      'border-amber-200 bg-white dark:border-amber-800/70 dark:bg-surface-darkelevated',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  error: {
    icon: AlertCircle,
    container:
      'border-rose-200 bg-white dark:border-rose-800/70 dark:bg-surface-darkelevated',
    iconColor: 'text-rose-600 dark:text-rose-400',
  },
};

export function ToastCard({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}) {
  const meta = VARIANT_META[toast.variant];
  const Icon = meta.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border p-3.5 shadow-elevated animate-slide-in-right',
        meta.container
      )}
    >
      <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', meta.iconColor)} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {toast.title}
        </p>
        {toast.description && (
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {toast.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Đóng thông báo"
        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastViewport() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6">
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
}
