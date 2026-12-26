import { Input, RichTextEditor } from '@/components/ui';
import { AbcOptionEditor } from '../components/AbcOptionEditor';
import { FieldShell } from '../components/FieldShell';
import { PlaceholderEditor } from '../components/PlaceholderEditor';
import { SectionCard } from '../components/SectionCard';
import { createClozeGap } from '../utils/factory';
import { reconcileGaps } from '../utils/placeholder';
import type { A2ReadingP4, ClozeGap, ReadingP4Content } from '../types';
import type { ContentFormProps } from './types';

/** Reading Part 4 – Multiple-choice cloze (điền khuyết với 3 lựa chọn). */
export function ReadingP4Form({ question, onChange, errors, disabled }: ContentFormProps<A2ReadingP4>) {
  const setContent = (patch: Partial<ReadingP4Content>) =>
    onChange({ ...question, content: { ...question.content, ...patch } });

  const { content } = question;

  const updateGap = (index: number, patch: Partial<ClozeGap>) =>
    setContent({
      gaps: content.gaps.map((gap, i) => (i === index ? { ...gap, ...patch } : gap)),
    });

  const handleSync = () => {
    const { gaps } = reconcileGaps(content.passageTemplate, content.gaps, createClozeGap);
    setContent({ gaps });
  };

  return (
    <div className="space-y-5">
      <SectionCard
        id="sec-passage"
        eyebrow="Reading · Part 4"
        title="Đoạn văn điền khuyết"
        description="Dùng placeholder {{1}}, {{2}} … cho mỗi chỗ trống, sau đó bấm Đồng bộ chỗ trống."
      >
        <div className="space-y-4">
          <FieldShell label="Tiêu đề đoạn văn">
            <Input
              value={content.passageTitle}
              disabled={disabled}
              onChange={(event) => setContent({ passageTitle: event.target.value })}
              placeholder="VD: My best friend"
            />
          </FieldShell>

          <PlaceholderEditor
            value={content.passageTemplate}
            onChange={(next) => setContent({ passageTemplate: next })}
            onSync={handleSync}
            gapCount={content.gaps.length}
            templateError={errors['content.passageTemplate']}
            disabled={disabled}
            hint="Ví dụ: Tom usually {{1}} to school. He {{2}} English every day."
          />
        </div>
      </SectionCard>

      <SectionCard
        id="sec-gaps"
        eyebrow="Đáp án"
        title="Chỗ trống & đáp án"
        description="Mỗi chỗ trống có 3 lựa chọn A/B/C và một đáp án đúng."
      >
        {content.gaps.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Chưa có chỗ trống. Nhập placeholder vào đoạn văn rồi bấm “Đồng bộ chỗ trống”.
          </p>
        ) : (
          <div className="space-y-4">
            {content.gaps.map((gap, index) => (
              <div
                key={gap.id}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
              >
                <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {`Chỗ trống {{${gap.index}}}`}
                </span>

                <div className="mt-3 space-y-4">
                  <AbcOptionEditor
                    options={gap.options}
                    correctAnswer={gap.correctAnswer}
                    disabled={disabled}
                    error={errors[`content.gaps.${index}.options`]}
                    correctError={errors[`content.gaps.${index}.correctAnswer`]}
                    onChange={(options, correctAnswer) =>
                      updateGap(index, { options, correctAnswer })
                    }
                  />

                  <FieldShell label="Giải thích đáp án">
                    <RichTextEditor
                      value={gap.explanation}
                      onChange={(html) => updateGap(index, { explanation: html })}
                      placeholder="Giải thích vì sao đáp án đúng…"
                      minHeightClass="min-h-[70px]"
                    />
                  </FieldShell>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
