import type { ReactNode } from 'react';
import type { ContentPreviewProps } from './types';
import type { A2ListeningP2, NoteGap } from '../types';
import { AnswerKeyNote, PreviewFrame } from './PreviewPrimitives';

function renderNote(template: string, gaps: NoteGap[], showAnswerKey: boolean): ReactNode {
  const tokens = template.split(/(\{\{\s*\d+\s*\}\})/g);
  return tokens.map((token, index) => {
    const match = token.match(/^\{\{\s*(\d+)\s*\}\}$/);
    if (!match) {
      return <span key={index}>{token}</span>;
    }
    const gapIndex = Number.parseInt(match[1], 10);
    const gap = gaps.find((item) => item.index === gapIndex);
    const reveal = showAnswerKey && Boolean(gap?.correctAnswer);
    return (
      <span
        key={index}
        className={
          reveal
            ? 'mx-0.5 rounded bg-emerald-100 px-1.5 font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
            : 'mx-0.5 rounded bg-slate-100 px-1.5 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
        }
      >
        {reveal && gap ? gap.correctAnswer : '________'}
      </span>
    );
  });
}

/** Preview Listening Part 2 – mô phỏng trải nghiệm học viên (điền ghi chú). */
export function ListeningP2Preview({ question, showAnswerKey }: ContentPreviewProps<A2ListeningP2>) {
  const { content } = question;

  return (
    <PreviewFrame className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="eh-eyebrow">Listening · Part 2</span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          Điền vào bảng ghi chú
        </span>
      </div>

      {content.audio ? (
        <audio controls src={content.audio.url} className="w-full">
          <track kind="captions" />
        </audio>
      ) : (
        <p className="text-sm italic text-slate-500 dark:text-slate-400">Chưa có audio cho đề.</p>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-surface-darkcard">
        <h4 className="mb-3 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          {content.noteTitle || '—'}
        </h4>
        <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          {content.noteTemplate
            ? renderNote(content.noteTemplate, content.gaps, Boolean(showAnswerKey))
            : '—'}
        </div>
      </div>

      {showAnswerKey && content.gaps.length > 0 && (
        <AnswerKeyNote>
          <ul className="space-y-1">
            {content.gaps.map((gap) => (
              <li key={gap.id}>
                <span className="font-semibold">{gap.index}.</span> {gap.correctAnswer || '—'}
                {gap.acceptedAnswers.length > 0 && ` (${gap.acceptedAnswers.join(', ')})`}
                {gap.explanation && ` — ${gap.explanation}`}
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
