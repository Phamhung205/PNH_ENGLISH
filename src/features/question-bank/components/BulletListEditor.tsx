import { Button, Input } from '@/components/ui';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { FieldShell } from './FieldShell';

export interface BulletListEditorProps {
  value: string[];
  onChange: (next: string[]) => void;
  error?: string;
  label?: string;
  hint?: string;
  placeholder?: string;
  addLabel?: string;
  minItems?: number;
  disabled?: boolean;
}

/** Danh sách gạch đầu dòng (bullet points) cho Writing Part 6. */
export function BulletListEditor({
  value,
  onChange,
  error,
  label,
  hint,
  placeholder = 'Nhập nội dung gạch đầu dòng…',
  addLabel = 'Thêm gạch đầu dòng',
  minItems = 1,
  disabled,
}: BulletListEditorProps) {
  const items = value;

  const update = (index: number, text: string) => {
    onChange(items.map((item, idx) => (idx === index ? text : item)));
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <FieldShell label={label} required error={error} hint={hint}>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              {index + 1}
            </span>
            <Input
              value={item}
              disabled={disabled}
              onChange={(event) => update(index, event.target.value)}
              placeholder={placeholder}
              inputSize="sm"
              containerClassName="flex-1"
            />
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                aria-label="Di chuyển lên"
                disabled={disabled || index === 0}
                onClick={() => move(index, -1)}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:hover:bg-slate-800"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Di chuyển xuống"
                disabled={disabled || index === items.length - 1}
                onClick={() => move(index, 1)}
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:hover:bg-slate-800"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Xoá dòng"
                disabled={disabled || items.length <= minItems}
                onClick={() => onChange(items.filter((_, idx) => idx !== index))}
                className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={disabled}
        className="mt-2"
        leftIcon={<Plus className="h-3.5 w-3.5" />}
        onClick={() => onChange([...items, ''])}
      >
        {addLabel}
      </Button>
    </FieldShell>
  );
}
