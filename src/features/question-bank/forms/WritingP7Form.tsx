import { Input, RichTextEditor } from '@/components/ui';
import type { ContentFormProps } from './types';
import type { A2WritingP7, WritingP7Content } from '../types';
import { FieldShell } from '../components/FieldShell';
import { MediaImageUploader } from '../components/MediaImageUploader';
import { RubricEditor } from '../components/RubricEditor';
import { SectionCard } from '../components/SectionCard';

/** Writing Part 7 – Viết câu chuyện dựa trên chuỗi tranh. */
export function WritingP7Form({ question, onChange, errors, disabled }: ContentFormProps<A2WritingP7>) {
  const setContent = (patch: Partial<WritingP7Content>) =>
    onChange({ ...question, content: { ...question.content, ...patch } });

  const { content } = question;

  return (
    <div className="space-y-5">
      <SectionCard
        id="sec-task"
        eyebrow="Writing · Part 7"
        title="Đề bài"
        description="Hướng dẫn và chuỗi tranh gợi ý nội dung câu chuyện."
      >
        <div className="space-y-4">
          <FieldShell
            label="Tiêu đề đề bài"
            htmlFor="p7-task-title"
            required
            error={errors['content.taskTitle']}
          >
            <Input
              id="p7-task-title"
              value={content.taskTitle}
              disabled={disabled}
              onChange={(event) => setContent({ taskTitle: event.target.value })}
              placeholder="VD: Write a story about your last holiday"
            />
          </FieldShell>

          <FieldShell label="Hướng dẫn">
            <RichTextEditor
              value={content.instruction}
              onChange={(html) => setContent({ instruction: html })}
              placeholder="Hướng dẫn cụ thể cho học viên…"
              minHeightClass="min-h-[100px]"
            />
          </FieldShell>

          <MediaImageUploader
            label="Chuỗi tranh"
            hint="Tối đa 3 ảnh, sắp xếp theo thứ tự câu chuyện."
            error={errors['content.images']}
            value={content.images}
            disabled={disabled}
            max={3}
            onChange={(images) => setContent({ images })}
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
            htmlFor="p7-min-words"
            required
            error={errors['content.minWords']}
          >
            <Input
              id="p7-min-words"
              type="number"
              min={1}
              value={content.minWords}
              disabled={disabled}
              onChange={(event) => setContent({ minWords: Number(event.target.value) })}
            />
          </FieldShell>

          <FieldShell label="Số từ tối đa" htmlFor="p7-max-words" hint="Để trống nếu không giới hạn.">
            <Input
              id="p7-max-words"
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
              placeholder="Nhập câu chuyện mẫu…"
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
