import { Input, RichTextEditor } from '@/components/ui';
import type { ContentFormProps } from './types';
import type { A2WritingP6, WritingP6Content } from '../types';
import { BulletListEditor } from '../components/BulletListEditor';
import { FieldShell } from '../components/FieldShell';
import { RubricEditor } from '../components/RubricEditor';
import { SectionCard } from '../components/SectionCard';

/** Writing Part 6 – Viết email / tin nhắn ngắn theo gợi ý. */
export function WritingP6Form({ question, onChange, errors, disabled }: ContentFormProps<A2WritingP6>) {
  const setContent = (patch: Partial<WritingP6Content>) =>
    onChange({ ...question, content: { ...question.content, ...patch } });

  const { content } = question;

  return (
    <div className="space-y-5">
      <SectionCard
        id="sec-task"
        eyebrow="Writing · Part 6"
        title="Đề bài"
        description="Tình huống, người nhận và các gạch đầu dòng mà học viên phải viết."
      >
        <div className="space-y-4">
          <FieldShell
            label="Tiêu đề đề bài"
            htmlFor="p6-task-title"
            required
            error={errors['content.taskTitle']}
          >
            <Input
              id="p6-task-title"
              value={content.taskTitle}
              disabled={disabled}
              onChange={(event) => setContent({ taskTitle: event.target.value })}
              placeholder="VD: Write an email to your English friend"
            />
          </FieldShell>

          <FieldShell label="Tình huống" required error={errors['content.situation']}>
            <RichTextEditor
              value={content.situation}
              onChange={(html) => setContent({ situation: html })}
              placeholder="Mô tả bối cảnh / lý do viết…"
              minHeightClass="min-h-[100px]"
            />
          </FieldShell>

          <FieldShell label="Người nhận" htmlFor="p6-recipient">
            <Input
              id="p6-recipient"
              value={content.recipient}
              disabled={disabled}
              onChange={(event) => setContent({ recipient: event.target.value })}
              placeholder="VD: your friend Sam"
            />
          </FieldShell>

          <BulletListEditor
            label="Các gạch đầu dòng cần viết"
            value={content.bulletPoints}
            disabled={disabled}
            onChange={(bulletPoints) => setContent({ bulletPoints })}
            placeholder="VD: say why you are writing"
            minItems={1}
          />
        </div>
      </SectionCard>

      <SectionCard
        id="sec-limits"
        eyebrow="Giới hạn số từ"
        title="Yêu cầu độ dài"
        description="Khoảng số từ quy định cho bài viết của học viên."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldShell
            label="Số từ tối thiểu"
            htmlFor="p6-min-words"
            required
            error={errors['content.minWords']}
          >
            <Input
              id="p6-min-words"
              type="number"
              min={1}
              value={content.minWords}
              disabled={disabled}
              onChange={(event) => setContent({ minWords: Number(event.target.value) })}
            />
          </FieldShell>

          <FieldShell
            label="Số từ tối đa"
            htmlFor="p6-max-words"
            error={errors['content.maxWords']}
            hint="Để trống nếu không giới hạn."
          >
            <Input
              id="p6-max-words"
              type="number"
              min={1}
              value={content.maxWords ?? ''}
              disabled={disabled}
              onChange={(event) =>
                setContent({
                  maxWords: event.target.value === '' ? undefined : Number(event.target.value),
                })
              }
            />
          </FieldShell>
        </div>
      </SectionCard>

      <SectionCard
        id="sec-answer"
        eyebrow="Đáp án & tiêu chí"
        title="Đáp án mẫu và tiêu chí chấm điểm"
        description="Chỉ ADMIN/TEACHER xem được phần này."
      >
        <div className="space-y-4">
          <FieldShell label="Đáp án mẫu">
            <RichTextEditor
              value={content.sampleAnswer}
              onChange={(html) => setContent({ sampleAnswer: html })}
              placeholder="Nhập bài viết mẫu…"
              minHeightClass="min-h-[140px]"
            />
          </FieldShell>

          <RubricEditor
            value={content.rubrics}
            disabled={disabled}
            onChange={(rubrics) => setContent({ rubrics })}
          />

          <FieldShell label="Hướng dẫn / gợi ý">
            <RichTextEditor
              value={content.guidance}
              onChange={(html) => setContent({ guidance: html })}
              placeholder="Gợi ý cho học viên hoặc giáo viên…"
              minHeightClass="min-h-[100px]"
            />
          </FieldShell>
        </div>
      </SectionCard>
    </div>
  );
}
