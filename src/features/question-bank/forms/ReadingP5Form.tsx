import { Input, RichTextEditor } from '@/components/ui';
import { BulletListEditor } from '../components/BulletListEditor';
import { FieldShell } from '../components/FieldShell';
import { PlaceholderEditor } from '../components/PlaceholderEditor';
import { SectionCard } from '../components/SectionCard';
import { createOpenGap } from '../utils/factory';
import { reconcileGaps } from '../utils/placeholder';
import type { A2ReadingP5, OpenGap, ReadingP5Content } from '../types';
import type { ContentFormProps } from './types';

/** Reading Part 5 – Open cloze (điền từ tự do vào chỗ trống). */
export function ReadingP5Form({ question, onChange, errors, disabled }: ContentFormProps<A2ReadingP5>) {
  const setContent = (patch: Partial<ReadingP5Content>) =>
    onChange({ ...question, content: { ...question.content, ...patch } });

  const { content } = question;

  const updateGap = (index: number, patch: Partial<OpenGap>) =>
    setContent({
      gaps: content.gaps.map((gap, i) => (i === index ? { ...gap, ...patch } : gap)),
    });

  const handleSync = () => {
    const { gaps } = reconcileGaps(content.passageTemplate, content.gaps, createOpenGap);
    setContent({ gaps });
  };

  return (
    <div className="space-y-5">
      <SectionCard
        id="sec-passage"
        eyebrow="Reading · Part 5"
        title="Đoạn văn điền từ"
        description="Dùng placeholder {{1}}, {{2}} … cho mỗi chỗ trống, sau đó bấm Đồng bộ chỗ trống."
      >
        <div className="space-y-4">
          <FieldShell label="Tiêu đề đoạn văn">
            <Input
              value={content.passageTitle}
              disabled={disabled}
              onChange={(event) => setContent({ passageTitle: event.target.value })}
              placeholder="VD: A trip to the mountains"
            />
          </FieldShell>

          <PlaceholderEditor
            value={content.passageTemplate}
            onChange={(next) => setContent({ passageTemplate: next })}
            onSync={handleSync}
            gapCount={content.gaps.length}
            templateError={errors['content.passageTemplate']}
            disabled={disabled}
            hint="Ví dụ: Last summer we {{1}} to the beach and stayed for a {{2}}."
          />
        </div>
      </SectionCard>

      <SectionCard
        id="sec-gaps"
        eyebrow="Đáp án"
        title="Chỗ trống & đáp án"
        description="Mỗi chỗ trống có đáp án chuẩn, các đáp án được chấp nhận và giải thích."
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
                  <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
                    <FieldShell
                      label="Đáp án chuẩn"
                      required
                      error={errors[`content.gaps.${index}.correctAnswer`]}
                    >
                      <Input
                        value={gap.correctAnswer}
                        disabled={disabled}
                        onChange={(event) =>
                          updateGap(index, { correctAnswer: event.target.value })
                        }
                        placeholder="VD: went"
                      />
                    </FieldShell>

                    <FieldShell label="Số từ tối đa">
                      <Input
                        type="number"
                        min={1}
                        value={String(gap.maxWords)}
                        disabled={disabled}
                        onChange={(event) => {
                          const parsed = Number.parseInt(event.target.value, 10);
                          updateGap(index, { maxWords: Number.isNaN(parsed) ? 0 : parsed });
                        }}
                        placeholder="1"
                      />
                    </FieldShell>
                  </div>

                  <BulletListEditor
                    label="Đáp án được chấp nhận"
                    hint="Các cách viết khác cũng được tính là đúng."
                    placeholder="VD: went"
                    addLabel="Thêm đáp án"
                    minItems={0}
                    value={gap.acceptedAnswers}
                    disabled={disabled}
                    onChange={(acceptedAnswers) => updateGap(index, { acceptedAnswers })}
                  />

                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={gap.caseSensitive}
                        disabled={disabled}
                        onChange={(event) =>
                          updateGap(index, { caseSensitive: event.target.checked })
                        }
                        className="h-4 w-4 accent-brand-600"
                      />
                      Phân biệt chữ hoa/thường
                    </label>
                    <label className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={gap.trimWhitespace}
                        disabled={disabled}
                        onChange={(event) =>
                          updateGap(index, { trimWhitespace: event.target.checked })
                        }
                        className="h-4 w-4 accent-brand-600"
                      />
                      Bỏ khoảng trắng thừa
                    </label>
                  </div>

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
