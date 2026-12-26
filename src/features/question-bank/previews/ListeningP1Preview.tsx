import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { ContentPreviewProps } from './types';
import type { A2ListeningP1 } from '../types';
import { AnswerKeyNote, PreviewFrame } from './PreviewPrimitives';

/** Preview Listening Part 1 – mô phỏng trải nghiệm học viên (3 tranh A/B/C). */
export function ListeningP1Preview({ question, showAnswerKey }: ContentPreviewProps<A2ListeningP1>) {
  const { content } = question;

  return (
    <PreviewFrame className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="eh-eyebrow">Listening · Part 1</span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          Nghe và chọn tranh
        </span>
      </div>

      {content.audio ? (
        <audio controls src={content.audio.url} className="w-full">
          <track kind="captions" />
        </audio>
      ) : (
        <p className="text-sm italic text-slate-500 dark:text-slate-400">Chưa có audio cho đề.</p>
      )}

      <div className="space-y-4">
        {content.questions.map((item, index) => (
          <div key={item.id} className="space-y-2">
            <p className="font-medium text-slate-800 dark:text-slate-100">
              {index + 1}. {item.prompt || '—'}
            </p>

            {item.images.length === 0 ? (
              <p className="text-sm italic text-slate-400 dark:text-slate-500">Chưa có hình ảnh.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {item.images.map((image, imageIndex) => {
                  const label = String.fromCharCode(65 + imageIndex);
                  const correct = showAnswerKey && item.correctAnswer === label;
                  return (
                    <div
                      key={image.id}
                      className={cn(
                        'relative overflow-hidden rounded-xl border',
                        correct
                          ? 'border-emerald-300 dark:border-emerald-700'
                          : 'border-slate-200 dark:border-slate-700'
                      )}
                    >
                      <img
                        src={image.url}
                        alt={image.fileName}
                        className="h-28 w-full object-cover"
                        loading="lazy"
                      />
                      <span
                        className={cn(
                          'absolute left-1.5 top-1.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold',
                          correct ? 'bg-emerald-600 text-white' : 'bg-slate-900/70 text-white'
                        )}
                      >
                        {label}
                      </span>
                      {correct && (
                        <CheckCircle2 className="absolute right-1.5 top-1.5 h-4 w-4 text-emerald-500" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {showAnswerKey && item.explanation && (
              <AnswerKeyNote>
                <span dangerouslySetInnerHTML={{ __html: item.explanation }} />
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
