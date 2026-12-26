import type { ContentPreviewProps } from './types';
import type { A2ReadingP2 } from '../types';
import { AnswerKeyNote, PreviewFrame, PreviewOption, PreviewPassage } from './PreviewPrimitives';

/** Preview Reading Part 2 – mô phỏng trải nghiệm học viên khi nối đáp án. */
export function ReadingP2Preview({ question, showAnswerKey }: ContentPreviewProps<A2ReadingP2>) {
  const { content } = question;

  return (
    <PreviewFrame className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="eh-eyebrow">Reading · Part 2</span>
        {content.allowReuse && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            Có thể dùng lại đáp án
          </span>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {content.people.map((person) => (
          <div
            key={person.id}
            className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-surface-darkcard"
          >
            <div className="mb-2 flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                {person.label}
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-100">
                {person.name || '—'}
              </span>
            </div>
            {person.avatar && (
              <img
                src={person.avatar.url}
                alt={person.avatar.fileName}
                className="mb-2 h-28 w-full rounded-lg border border-slate-200 object-cover dark:border-slate-700"
              />
            )}
            {person.description && <PreviewPassage html={person.description} />}
            {person.extra && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{person.extra}</p>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {content.rows.map((row) => (
          <div key={row.id} className="space-y-2">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {row.order}. {row.prompt || '—'}
            </p>
            <div className="space-y-2">
              {content.people.map((person) => (
                <PreviewOption
                  key={person.label}
                  label={person.label}
                  text={person.name || '—'}
                  correct={row.correctLabel === person.label}
                  revealed={showAnswerKey}
                />
              ))}
            </div>
            {showAnswerKey && row.explanation && (
              <AnswerKeyNote>
                <span dangerouslySetInnerHTML={{ __html: row.explanation }} />
              </AnswerKeyNote>
            )}
          </div>
        ))}
      </div>
    </PreviewFrame>
  );
}
