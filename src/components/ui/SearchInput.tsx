import { forwardRef, type InputHTMLAttributes } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'size'> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  shortcutHint?: string;
  inputSize?: 'sm' | 'md';
  containerClassName?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      value,
      onChange,
      onClear,
      shortcutHint,
      inputSize = 'md',
      placeholder = 'Tìm kiếm học liệu, quiz, từ vựng...',
      containerClassName,
      className,
      ...props
    },
    ref
  ) => {
    const handleClear = () => {
      onChange('');
      onClear?.();
    };

    return (
      <div className={cn('relative flex items-center w-full', containerClassName)}>
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400 dark:text-slate-500"
          aria-hidden="true"
        />
        <input
          ref={ref}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-9 text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700/90 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-brand-400 dark:focus:bg-surface-darkcard [&::-webkit-search-cancel-button]:hidden',
            inputSize === 'sm' ? 'h-9 text-xs' : 'h-10 text-sm',
            value || shortcutHint ? 'pr-14' : 'pr-3.5',
            className
          )}
          {...props}
        />
        <div className="absolute right-2.5 flex items-center gap-1.5">
          {value ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Xóa từ khóa tìm kiếm"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            shortcutHint && (
              <kbd className="hidden sm:inline-flex items-center rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                {shortcutHint}
              </kbd>
            )
          )}
        </div>
      </div>
    );
  }
);

SearchInput.displayName = 'SearchInput';
