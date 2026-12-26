import { useId } from 'react';
import { Input } from '@/components/ui';
import { cn } from '@/utils/cn';
import type { Abc, AbcOption } from '../types';

export interface AbcOptionEditorProps {
  options: AbcOption[];
  correctAnswer: Abc | '';
  onChange: (options: AbcOption[], correctAnswer: Abc | '') => void;
  error?: string;
  correctError?: string;
  disabled?: boolean;
}

/**
 * Bộ 3 lựa chọn A/B/C kèm chọn đáp án đúng.
 * Khoá lỗi nhóm: truyền `error` (nhập thiếu) và `correctError` (chưa chọn đáp án).
 */
export function AbcOptionEditor({
  options,
  correctAnswer,
  onChange,
  error,
  correctError,
  disabled,
}: AbcOptionEditorProps) {
  const groupName = useId();

  const setText = (label: Abc, text: string) => {
    onChange(
      options.map((option) => (option.label === label ? { ...option, text } : option)),
      correctAnswer
    );
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {options.map((option) => {
          const isCorrect = correctAnswer === option.label;
          return (
            <div
              key={option.label}
              className={cn(
                'flex items-center gap-3 rounded-xl border px-3 py-2 transition-colors',
                isCorrect
                  ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/20'
                  : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-surface-darkcard'
              )}
            >
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5">
                <input
                  type="radio"
                  name={groupName}
                  checked={isCorrect}
                  disabled={disabled}
                  onChange={() => onChange(options, option.label)}
                  className="h-4 w-4 accent-emerald-600"
                  aria-label={`Chọn ${option.label} là đáp án đúng`}
                />
                <span className="w-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                  {option.label}
                </span>
              </label>
              <Input
                value={option.text}
                disabled={disabled}
                onChange={(event) => setText(option.label, event.target.value)}
                placeholder={`Nội dung đáp án ${option.label}`}
                inputSize="sm"
                containerClassName="flex-1"
              />
            </div>
          );
        })}
      </div>
      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
      {correctError && <p className="text-xs text-rose-600 dark:text-rose-400">{correctError}</p>}
    </div>
  );
}
