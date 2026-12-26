import type { ContentPreviewProps } from './types';
import type { A2ListeningP4 } from '../types';
import { AnswerKeyNote, PreviewFrame, PreviewOption } from './PreviewPrimitives';

/** Preview Listening Part 4 – mô phỏng trải nghiệm học viên (đoạn audio ngắn). */
export function ListeningP4Preview({ question, showAnswerKey }: ContentPreviewProps<A2ListeningP4>) {
  const { content } = question;

  return (
    <PreviewFrame className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="eh-eyebrow">Listening · Part 4</span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          Đoạn audio ngắn
        </span>
      </div>

      <div className="space-y-4">
        {content.questions.map((item, index) => (
          <div
            key={item.id}
            className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-surface-darkcard"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Câu {index + 1}
            </span>

            {item.audio ? (
              <audio controls src={item.audio.url} className="w-full">
                <track kind="captions" />
              </audio>
            ) : (
              <p className="text-sm italic text-slate-500 dark:text-slate-400">
                Chưa có audio cho câu này.
              </p>
            )}

            <p className="font-medium text-slate-800 dark:text-slate-100">{item.prompt || '—'}</p>

            <div className="space-y-2">
              {item.options.map((option) => (
                <PreviewOption
                  key={option.label}
                  label={option.label}
                  text={option.text}
                  correct={item.correctAnswer === option.label}
                  revealed={showAnswerKey}
                />
              ))}
            </div>

            {showAnswerKey && item.explanation && (
              <AnswerKeyNote>
                <span dangerouslySetInnerHTML={{ __html: item.explanation }} />
              </AnswerKeyNote>
            )}
          </div>
        ))}
      </div>
    </PreviewFrame>
  );
}
