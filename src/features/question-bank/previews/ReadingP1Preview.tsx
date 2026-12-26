import type { ContentPreviewProps } from './types';
import type { A2ReadingP1 } from '../types';
import {
  AnswerKeyNote,
  PreviewFrame,
  PreviewOption,
  PreviewPassage,
} from './PreviewPrimitives';

/** Preview Reading Part 1 – mô phỏng trải nghiệm học viên. */
export function ReadingP1Preview({ question, showAnswerKey }: ContentPreviewProps<A2ReadingP1>) {
  const { content } = question;

  return (
    <PreviewFrame className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="eh-eyebrow">Reading · Part 1</span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          {content.documentType}
        </span>
      </div>

      {(content.media.length > 0 || content.documentText) && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-surface-darkcard">
          {content.media.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {content.media.map((media) => (
                <img
                  key={media.id}
                  src={media.url}
                  alt={media.fileName}
                  className="max-h-40 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                />
              ))}
            </div>
          )}
          {content.documentText && <PreviewPassage html={content.documentText} />}
        </div>
      )}

      <p className="font-medium text-slate-800 dark:text-slate-100">{content.question || '—'}</p>

      <div className="space-y-2">
        {content.options.map((option) => (
          <PreviewOption
            key={option.label}
            label={option.label}
            text={option.text}
            correct={content.correctAnswer === option.label}
            revealed={showAnswerKey}
          />
        ))}
      </div>

      {showAnswerKey && content.explanation && (
        <AnswerKeyNote>
          <span dangerouslySetInnerHTML={{ __html: content.explanation }} />
        </AnswerKeyNote>
      )}
    </PreviewFrame>
  );
}
