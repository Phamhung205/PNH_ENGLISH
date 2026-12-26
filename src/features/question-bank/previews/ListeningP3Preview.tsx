import type { ContentPreviewProps } from './types';
import type { A2ListeningP3 } from '../types';
import { AnswerKeyNote, PreviewFrame, PreviewOption } from './PreviewPrimitives';

/** Preview Listening Part 3 – mô phỏng trải nghiệm học viên (hội thoại dài). */
export function ListeningP3Preview({ question, showAnswerKey }: ContentPreviewProps<A2ListeningP3>) {
  const { content } = question;

  return (
    <PreviewFrame className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="eh-eyebrow">Listening · Part 3</span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          Hội thoại dài
        </span>
      </div>

      {content.audio ? (
        <audio controls src={content.audio.url} className="w-full">
          <track kind="captions" />
        </audio>
      ) : (
        <p className="text-sm italic text-slate-500 dark:text-slate-400">Chưa có audio cho đề.</p>
      )}

      <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
        {content.conversationTitle || '—'}
      </h4>

      <div className="space-y-4">
        {content.questions.map((block, index) => (
          <div key={block.id} className="space-y-2">
            <p className="font-medium text-slate-800 dark:text-slate-100">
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

      {showAnswerKey && content.audioScript && (
        <AnswerKeyNote>
          <span className="font-semibold">Audio script: </span>
          <span dangerouslySetInnerHTML={{ __html: content.audioScript }} />
        </AnswerKeyNote>
      )}
    </PreviewFrame>
  );
}
