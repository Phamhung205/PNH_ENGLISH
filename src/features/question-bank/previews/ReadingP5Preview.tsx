import type { ReactNode } from 'react';
import type { ContentPreviewProps } from './types';
import type { A2ReadingP5 } from '../types';
import { AnswerKeyNote, PreviewFrame } from './PreviewPrimitives';

const PLACEHOLDER_PATTERN = /\{\{\s*(\d+)\s*\}\}/g;

/** Render đoạn văn, biến các placeholder {{n}} thành ô trống đánh số. */
function TemplateWithBlanks({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  let last = 0;
  let key = 0;
  let match: RegExpExecArray | null;
  const pattern = new RegExp(PLACEHOLDER_PATTERN);

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    nodes.push(
      <span
        key={`blank-${key++}`}
        className="mx-0.5 inline-flex min-w-[2.5rem] items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-100 px-1.5 text-xs font-semibold text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400"
      >
        {match[1]}
      </span>
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <>{nodes}</>;
}

/** Preview Reading Part 5 – điền từ tự do vào chỗ trống. */
export function ReadingP5Preview({ question, showAnswerKey }: ContentPreviewProps<A2ReadingP5>) {
  const { content } = question;

  return (
    <PreviewFrame className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="eh-eyebrow">Reading · Part 5</span>
        {showAnswerKey && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            Đáp án mở
          </span>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-surface-darkcard">
        {content.passageTitle && (
          <h4 className="mb-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {content.passageTitle}
          </h4>
        )}
        {content.passageTemplate ? (
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            <TemplateWithBlanks text={content.passageTemplate} />
          </div>
        ) : (
          <p className="text-sm text-slate-400">—</p>
        )}
      </div>

      <div className="space-y-4">
        {content.gaps.map((gap) => (
          <div key={gap.id} className="space-y-2">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {`Chỗ trống {{${gap.index}}}`}
            </p>
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-600 dark:bg-surface-darkcard">
              {showAnswerKey ? (
                <span className="font-medium text-emerald-700 dark:text-emerald-300">
                  {gap.correctAnswer || '—'}
                </span>
              ) : (
                <span className="text-slate-400">Nhập câu trả lời của bạn…</span>
              )}
            </div>
            {gap.maxWords > 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tối đa {gap.maxWords} từ
              </p>
            )}
            {showAnswerKey && gap.acceptedAnswers.length > 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chấp nhận: {gap.acceptedAnswers.join(', ')}
              </p>
            )}
            {showAnswerKey && gap.explanation && (
              <AnswerKeyNote>
                <span dangerouslySetInnerHTML={{ __html: gap.explanation }} />
              </AnswerKeyNote>
            )}
          </div>
        ))}
      </div>
    </PreviewFrame>
  );
}
