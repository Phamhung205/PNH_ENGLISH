import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
  inputSize?: 'sm' | 'md' | 'lg';
  containerClassName?: string;
}

const SIZE_CLASSES = {
  sm: 'h-8 text-xs',
  md: 'h-10 text-sm',
  lg: 'h-11 text-sm',
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      leftIcon,
      rightElement,
      inputSize = 'md',
      containerClassName,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className={cn('w-full space-y-1.5', containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 inline-flex text-slate-400 dark:text-slate-500">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            className={cn(
              'w-full rounded-xl border bg-white text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:bg-surface-darkcard dark:text-slate-100 dark:placeholder:text-slate-500',
              error
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/70'
                : 'border-slate-200 focus:border-brand-500 dark:border-slate-700 dark:focus:border-brand-400',
              SIZE_CLASSES[inputSize],
              leftIcon ? 'pl-9' : 'pl-3.5',
              rightElement ? 'pr-10' : 'pr-3.5',
              'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 dark:disabled:bg-slate-900/50',
              className
            )}
            {...props}
          />
          {rightElement && (
            <div className="absolute right-2.5 inline-flex items-center">
              {rightElement}
            </div>
          )}
        </div>
        {error ? (
          <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
        ) : (
          helperText && (
            <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
          )
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
