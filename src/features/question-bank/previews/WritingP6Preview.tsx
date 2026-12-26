import type { ContentPreviewProps } from './types';
import type { A2WritingP6 } from '../types';
import { AnswerKeyNote, PreviewFrame, PreviewPassage } from './PreviewPrimitives';

/** Preview Writing Part 6 – mô phỏng bài viết email/tin nhắn cho học viên. */
export function WritingP6Preview({ question, showAnswerKey }: ContentPreviewProps<A2WritingP6>) {
  const { content } = question;
  const wordLimit = content.maxWords
    ? `${content.minWords}–${content.maxWords} từ`
    : `tối thiểu ${content.minWords} từ`;

  return (
    <PreviewFrame className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="eh-eyebrow">Writing · Part 6</span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          {wordLimit}
        </span>
      </div>

      <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
        {content.taskTitle || '—'}
      </h4>

      {content.situation && <PreviewPassage html={content.situation} />}

      {content.recipient && (
        <p className="text-sm text-slate-600 dark:text-slate-300">
          <span className="font-medium text-slate-700 dark:text-slate-200">Người nhận: </span>
          {content.recipient}
        </p>
      )}

      {content.bulletPoints.length > 0 && (
        <ul className="space-y-1.5">
          {content.bulletPoints.map((point, index) => (
            <li
              key={index}
              className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                {index + 1}
              </span>
              <span>{point || '—'}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-3 dark:border-slate-700 dark:bg-surface-darkcard">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
          Câu trả lời của học viên
        </p>
        <div className="mt-2 min-h-[90px] text-sm text-slate-400 dark:text-slate-500">
          Học viên viết ở đây… ({wordLimit})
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
