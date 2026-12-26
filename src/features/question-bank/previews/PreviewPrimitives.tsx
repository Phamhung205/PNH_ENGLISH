import type { ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/utils/cn';

/** Khung mô phỏng trải nghiệm học viên cho Preview. */
export function PreviewFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/30',
        className
      )}
    >
      {children}
    </div>
  );
}

/** Hiển thị đoạn văn HTML (bài đọc, thông báo…). */
export function PreviewPassage({ html, className }: { html: string; className?: string }) {
  return (
    <div
      className={cn(
        'text-sm leading-relaxed text-slate-700 dark:text-slate-200 [&_p]:my-1.5 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5',
        className
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Một lựa chọn A/B/C ở dạng chỉ đọc cho học viên. */
export function PreviewOption({
  label,
  text,
  correct = false,
  revealed = false,
}: {
  label: string;
  text: string;
  correct?: boolean;
  revealed?: boolean;
}) {
  const highlight = revealed && correct;
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors',
        highlight
          ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/25'
          : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-surface-darkcard'
      )}
    >
      <span
        className={cn(
          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
          highlight
            ? 'border-emerald-400 bg-emerald-100 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
            : 'border-slate-300 text-slate-500 dark:border-slate-600 dark:text-slate-400'
        )}
      >
        {label}
      </span>
      <span className="text-slate-700 dark:text-slate-200">{text || '—'}</span>
      {highlight && <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-emerald-500" />}
    </div>
  );
}

/** Khối đáp án đúng + giải thích, chỉ hiển thị cho ADMIN/TEACHER. */
export function AnswerKeyNote({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300">
      <span className="font-semibold uppercase tracking-wide">Answer key · </span>
      {children}
    </div>
  );
}
