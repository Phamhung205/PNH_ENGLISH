import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { TOPIC_TAGS } from '../constants';
import { FieldShell } from './FieldShell';
import { cn } from '@/utils/cn';

export interface TagSelectorProps {
  value: string[];
  onChange: (next: string[]) => void;
  error?: string;
  disabled?: boolean;
}

/** Chọn Topic Tags từ danh sách gợi ý, hỗ trợ tạo tag mới. */
export function TagSelector({ value, onChange, error, disabled }: TagSelectorProps) {
  const [custom, setCustom] = useState('');
  const suggestions = TOPIC_TAGS.filter((tag) => !value.includes(tag));

  const toggle = (tag: string) => {
    if (disabled) return;
    onChange(value.includes(tag) ? value.filter((item) => item !== tag) : [...value, tag]);
  };

  const addCustom = () => {
    const trimmed = custom.trim();
    if (!trimmed || value.includes(trimmed)) {
      setCustom('');
      return;
    }
    onChange([...value, trimmed]);
    setCustom('');
  };

  return (
    <FieldShell
      label="Topic Tags"
      error={error}
      hint="Chọn một hoặc nhiều chủ đề để phân loại câu hỏi."
    >
      {value.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 py-0.5 pl-2.5 pr-1.5 text-xs font-medium text-brand-700 dark:border-brand-800/70 dark:bg-brand-950/60 dark:text-brand-300"
            >
              {tag}
              <button
                type="button"
                aria-label={`Xoá tag ${tag}`}
                disabled={disabled}
                onClick={() => toggle(tag)}
                className="rounded-full p-0.5 hover:bg-brand-100 dark:hover:bg-brand-900/60"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {suggestions.map((tag) => (
          <button
            key={tag}
            type="button"
            disabled={disabled}
            onClick={() => toggle(tag)}
            className={cn(
              'rounded-full border border-dashed border-slate-300 px-2.5 py-0.5 text-xs font-medium text-slate-500 transition-colors hover:border-brand-400 hover:text-brand-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-brand-500'
            )}
          >
            + {tag}
          </button>
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        <input
          value={custom}
          disabled={disabled}
          onChange={(event) => setCustom(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              addCustom();
            }
          }}
          placeholder="Tạo tag mới…"
          className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
        />
        <button
          type="button"
          disabled={disabled || !custom.trim()}
          onClick={addCustom}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-100 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-45 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Thêm tag
        </button>
      </div>
    </FieldShell>
  );
}
