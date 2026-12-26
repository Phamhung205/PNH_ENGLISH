import type { ContentPreviewProps } from './types';
import type { A2ReadingP3 } from '../types';
import { AnswerKeyNote, PreviewFrame, PreviewOption, PreviewPassage } from './PreviewPrimitives';

/** Preview Reading Part 3 – bài đọc dài kèm các câu hỏi trắc nghiệm. */
export function ReadingP3Preview({ question, showAnswerKey }: ContentPreviewProps<A2ReadingP3>) {
  const { content } = question;

  return (
    <PreviewFrame className="space-y-4">
      <span className="eh-eyebrow">Reading · Part 3</span>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-surface-darkcard">
        {content.readingTitle && (
          <h4 className="mb-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {content.readingTitle}
          </h4>
        )}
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
        {content.passageHtml && <PreviewPassage html={content.passageHtml} />}
      </div>

      <div className="space-y-4">
        {content.subQuestions.map((block, index) => (
          <div key={block.id} className="space-y-2">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {index + 1}. {block.prompt || '—'}
            </p>
            <div className="space-y-2">
              {block.options.map((option) => (
                <PreviewOption
                  key={option.label}
                  label={option.label}
                  text={option.text}
                  correct={block.correctAnswer === option.label}
                  revealed={showAnswerKey}
                />
              ))}
            </div>
            {showAnswerKey && block.explanation && (
              <AnswerKeyNote>
                <span dangerouslySetInnerHTML={{ __html: block.explanation }} />
              </AnswerKeyNote>
            )}
          </div>
        ))}
      </div>
    </PreviewFrame>
  );
}
