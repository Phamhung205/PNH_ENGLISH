import { Button } from '@/components/ui';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/utils/cn';
import { parsePlaceholderIndices } from '../utils/placeholder';
import { FieldShell } from './FieldShell';

export interface PlaceholderEditorProps {
  value: string;
  onChange: (next: string) => void;
  onSync: () => void;
  gapCount: number;
  templateError?: string;
  label?: string;
  hint?: string;
  rows?: number;
  disabled?: boolean;
}

/**
 * Trình soạn văn bản có placeholder {{1}}, {{2}} …
 * Nút "Đồng bộ chỗ trống" sẽ đối chiếu placeholder trong văn bản với dữ liệu gap.
 */
export function PlaceholderEditor({
  value,
  onChange,
  onSync,
  gapCount,
  templateError,
  label = 'Đoạn văn có chỗ trống',
  hint,
  rows = 5,
  disabled,
}: PlaceholderEditorProps) {
  const detected = parsePlaceholderIndices(value);
  const needsSync = detected.length !== gapCount;

  return (
    <FieldShell
      label={label}
      required
      error={templateError}
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          onClick={onSync}
        >
          Đồng bộ chỗ trống
        </Button>
      }
      hint={hint}
    >
      <textarea
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        spellCheck={false}
        className={cn(
          'w-full rounded-xl border bg-white px-3.5 py-2.5 font-mono text-sm leading-relaxed text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:bg-surface-darkcard dark:text-slate-100',
          templateError
            ? 'border-rose-400 focus:border-rose-500 dark:border-rose-500/70'
            : 'border-slate-200 focus:border-brand-500 dark:border-slate-700 dark:focus:border-brand-400'
        )}
      />
      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
        <span
          className={cn(
            'rounded-full px-2 py-0.5 font-medium',
            needsSync
              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
          )}
        >
          Phát hiện {detected.length} chỗ trống · Đã cấu hình {gapCount}
        </span>
        <span className="text-slate-400 dark:text-slate-500">
          Định dạng: {'{{1}}'}, {'{{2}}'} …
        </span>
      </div>
    </FieldShell>
  );
}
