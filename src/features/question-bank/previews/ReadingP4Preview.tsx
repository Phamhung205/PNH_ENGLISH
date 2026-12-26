import type { ReactNode } from 'react';
import type { ContentPreviewProps } from './types';
import type { A2ReadingP4 } from '../types';
import { AnswerKeyNote, PreviewFrame, PreviewOption } from './PreviewPrimitives';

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

/** Preview Reading Part 4 – điền khuyết với 3 lựa chọn. */
export function ReadingP4Preview({ question, showAnswerKey }: ContentPreviewProps<A2ReadingP4>) {
  const { content } = question;

  return (
    <PreviewFrame className="space-y-4">
      <span className="eh-eyebrow">Reading · Part 4</span>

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
            <div className="space-y-2">
              {gap.options.map((option) => (
                <PreviewOption
                  key={option.label}
                  label={option.label}
                  text={option.text}
                  correct={gap.correctAnswer === option.label}
                  revealed={showAnswerKey}
                />
              ))}
            </div>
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
