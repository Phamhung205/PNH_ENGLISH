import { Input } from '@/components/ui';
import { Plus, Trash2 } from 'lucide-react';
import { uid } from '@/repositories';
import { cn } from '@/utils/cn';
import { FieldShell } from './FieldShell';
import type { RubricCriterion } from '../types';

export interface RubricEditorProps {
  value: RubricCriterion[];
  onChange: (next: RubricCriterion[]) => void;
  error?: string;
  disabled?: boolean;
}

function newCriterion(): RubricCriterion {
  return { id: uid('rubric'), criterion: '', description: '', maxScore: 1, guidance: '' };
}

/** Bảng tiêu chí chấm Writing (rubric) kèm tổng điểm tối đa. */
export function RubricEditor({ value, onChange, error, disabled }: RubricEditorProps) {
  const total = value.reduce((sum, item) => sum + (Number(item.maxScore) || 0), 0);

  const patch = (id: string, changes: Partial<RubricCriterion>) => {
    onChange(value.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  };

  return (
    <FieldShell
      label="Tiêu chí chấm điểm (Rubric)"
      required
      error={error}
      hint={`Tổng điểm tối đa: ${total} điểm`}
      action={
        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
          {total} điểm
        </span>
      }
    >
      <div className="space-y-3">
        {value.map((item, index) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200 bg-slate-50/40 p-3 dark:border-slate-700 dark:bg-slate-900/40"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                {index + 1}
              </span>
              <Input
                value={item.criterion}
                disabled={disabled}
                onChange={(event) => patch(item.id, { criterion: event.target.value })}
                placeholder="Tên tiêu chí (VD: Grammar)"
                inputSize="sm"
                containerClassName="flex-1"
              />
              <div className="w-24 shrink-0">
                <Input
                  type="number"
                  min={0}
                  value={item.maxScore}
                  disabled={disabled}
                  onChange={(event) =>
                    patch(item.id, { maxScore: Number(event.target.value) })
                  }
                  inputSize="sm"
                  containerClassName="w-24"
                />
              </div>
              <button
                type="button"
                aria-label="Xoá tiêu chí"
                disabled={disabled || value.length <= 1}
                onClick={() => onChange(value.filter((entry) => entry.id !== item.id))}
                className="shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Input
                value={item.description}
                disabled={disabled}
                onChange={(event) => patch(item.id, { description: event.target.value })}
                placeholder="Mô tả tiêu chí"
                inputSize="sm"
              />
              <Input
                value={item.guidance ?? ''}
                disabled={disabled}
                onChange={(event) => patch(item.id, { guidance: event.target.value })}
                placeholder="Hướng dẫn chấm (tuỳ chọn)"
                inputSize="sm"
              />
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange([...value, newCriterion()])}
        className={cn(
          'mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-950/50'
        )}
      >
        <Plus className="h-3.5 w-3.5" />
        Thêm tiêu chí
      </button>
    </FieldShell>
  );
}
