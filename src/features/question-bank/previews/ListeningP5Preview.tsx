import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { ContentPreviewProps } from './types';
import type { A2ListeningP5 } from '../types';
import { AnswerKeyNote, PreviewFrame } from './PreviewPrimitives';

/** Preview Listening Part 5 – mô phỏng trải nghiệm học viên (ghép người với A–H). */
export function ListeningP5Preview({ question, showAnswerKey }: ContentPreviewProps<A2ListeningP5>) {
  const { content } = question;

  return (
    <PreviewFrame className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="eh-eyebrow">Listening · Part 5</span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          Ghép người với lựa chọn
        </span>
      </div>

      {content.audio ? (
        <audio controls src={content.audio.url} className="w-full">
          <track kind="captions" />
        </audio>
      ) : (
        <p className="text-sm italic text-slate-500 dark:text-slate-400">Chưa có audio cho đề.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Người / câu hỏi
          </h4>
          {content.people.length === 0 ? (
            <p className="text-sm italic text-slate-400 dark:text-slate-500">Chưa có dữ liệu.</p>
          ) : (
            <ol className="space-y-2">
              {content.people.map((person, index) => {
                const answer = content.answers.find((item) => item.person === person.name);
                const matched = answer ? answer.correctLabel : '';
                return (
                  <li
                    key={person.id}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm',
                      showAnswerKey && matched
                        ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/20'
                        : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-surface-darkcard'
                    )}
                  >
                    <span className="text-slate-700 dark:text-slate-200">
                      {index + 1}. {person.name || '—'}
                    </span>
                    {showAnswerKey && matched && (
                      <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                        {matched}
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <div className="space-y-2">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Lựa chọn
          </h4>
          <ul className="space-y-2">
            {content.options.map((option) => (
              <li
                key={option.label}
                className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-surface-darkcard"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-slate-300 text-xs font-semibold text-slate-500 dark:border-slate-600 dark:text-slate-400">
                  {option.label}
                </span>
                <span className="text-slate-700 dark:text-slate-200">{option.text || '—'}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {showAnswerKey && content.answers.some((answer) => answer.explanation) && (
        <AnswerKeyNote>
          <ul className="space-y-1">
            {content.answers.map((answer) => (
              <li key={answer.id}>
                <span className="font-semibold">
                  {answer.person || '—'} → {answer.correctLabel || '—'}
                </span>
                {answer.explanation && `: ${answer.explanation}`}
              </li>
            ))}
          </ul>
        </AnswerKeyNote>
      )}

      {showAnswerKey && content.audioScript && (
        <AnswerKeyNote>
          <span className="font-semibold">Audio script: </span>
          <span dangerouslySetInnerHTML={{ __html: content.audioScript }} />
        </AnswerKeyNote>
      )}
    </PreviewFrame>
  );
}
