import type { ContentPreviewProps } from './types';
import type { A2WritingP7 } from '../types';
import { AnswerKeyNote, PreviewFrame, PreviewPassage } from './PreviewPrimitives';

/** Preview Writing Part 7 – mô phỏng bài viết câu chuyện theo tranh. */
export function WritingP7Preview({ question, showAnswerKey }: ContentPreviewProps<A2WritingP7>) {
  const { content } = question;
  const wordLimit = content.maxWords
    ? `${content.minWords}–${content.maxWords} từ`
    : `tối thiểu ${content.minWords} từ`;

  return (
    <PreviewFrame className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="eh-eyebrow">Writing · Part 7</span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          {wordLimit}
        </span>
      </div>

      <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
        {content.taskTitle || '—'}
      </h4>

      {content.instruction && <PreviewPassage html={content.instruction} />}

      {content.images.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {content.images.map((image, index) => (
            <figure
              key={image.id}
              className="relative overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-surface-darkcard"
            >
              <span className="absolute left-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/70 text-xs font-semibold text-white">
                {index + 1}
              </span>
              <img
                src={image.url}
                alt={image.fileName}
                className="h-32 w-full object-cover"
                loading="lazy"
              />
            </figure>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-3 dark:border-slate-700 dark:bg-surface-darkcard">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
          Câu trả lời của học viên
        </p>
        <div className="mt-2 min-h-[90px] text-sm text-slate-400 dark:text-slate-500">
          Học viên viết câu chuyện ở đây… ({wordLimit})
        </div>
      </div>

      {showAnswerKey && (
        <AnswerKeyNote>
          {content.sampleAnswer && <PreviewPassage html={content.sampleAnswer} className="mb-2" />}
          {content.rubrics.length > 0 && (
            <table className="w-full border-collapse text-left text-[11px]">
              <thead>
                <tr>
                  <th className="border-b border-emerald-200/70 py-1 pr-2 font-semibold dark:border-emerald-800/70">
                    Tiêu chí
                  </th>
                  <th className="border-b border-emerald-200/70 py-1 pr-2 font-semibold dark:border-emerald-800/70">
                    Mô tả
                  </th>
                  <th className="border-b border-emerald-200/70 py-1 font-semibold dark:border-emerald-800/70">
                    Điểm
                  </th>
                </tr>
              </thead>
              <tbody>
                {content.rubrics.map((rubric) => (
                  <tr key={rubric.id} className="align-top">
                    <td className="border-b border-emerald-100 py-1 pr-2 dark:border-emerald-900/50">
                      {rubric.criterion || '—'}
                    </td>
                    <td className="border-b border-emerald-100 py-1 pr-2 dark:border-emerald-900/50">
                      {rubric.description || '—'}
                    </td>
                    <td className="border-b border-emerald-100 py-1 dark:border-emerald-900/50">
                      {rubric.maxScore}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </AnswerKeyNote>
      )}
    </PreviewFrame>
  );
}
