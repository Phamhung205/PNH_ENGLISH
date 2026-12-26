import { Input, RichTextEditor, Select } from '@/components/ui';
import { DOCUMENT_TYPES } from '../constants';
import type { ContentFormProps } from './types';
import type { A2ReadingP1, ReadingP1Content } from '../types';
import { AbcOptionEditor } from '../components/AbcOptionEditor';
import { FieldShell } from '../components/FieldShell';
import { MediaImageUploader } from '../components/MediaImageUploader';
import { SectionCard } from '../components/SectionCard';

/** Reading Part 1 – Short messages / notices (trắc nghiệm A/B/C). */
export function ReadingP1Form({ question, onChange, errors, disabled }: ContentFormProps<A2ReadingP1>) {
  const setContent = (patch: Partial<ReadingP1Content>) =>
    onChange({ ...question, content: { ...question.content, ...patch } });

  const { content } = question;

  return (
    <div className="space-y-5">
      <SectionCard
        id="sec-source"
        eyebrow="Reading · Part 1"
        title="Nội dung nguồn"
        description="Thông báo, tin nhắn, biển báo hoặc email ngắn mà học viên phải đọc."
      >
        <div className="space-y-4">
          <FieldShell label="Loại văn bản" htmlFor="p1-doctype">
            <Select
              id="p1-doctype"
              value={content.documentType}
              disabled={disabled}
              onChange={(event) =>
                setContent({ documentType: event.target.value as ReadingP1Content['documentType'] })
              }
              options={DOCUMENT_TYPES.map((type) => ({ value: type, label: type }))}
            />
          </FieldShell>

          <FieldShell
            label="Văn bản"
            error={errors['content.documentText']}
            hint="Có thể nhập văn bản, tải ảnh, hoặc cả hai."
          >
            <RichTextEditor
              value={content.documentText}
              onChange={(html) => setContent({ documentText: html })}
              placeholder="Nhập nội dung thông báo / tin nhắn…"
              minHeightClass="min-h-[140px]"
            />
          </FieldShell>

          <MediaImageUploader
            label="Hình ảnh minh hoạ"
            value={content.media}
            disabled={disabled}
            max={3}
            onChange={(media) => setContent({ media })}
          />
        </div>
      </SectionCard>

      <SectionCard
        id="sec-question"
        eyebrow="Câu hỏi"
        title="Câu hỏi & đáp án"
        description="Một câu hỏi trắc nghiệm với 3 lựa chọn và đáp án đúng."
      >
        <div className="space-y-4">
          <FieldShell label="Câu hỏi" required error={errors['content.question']}>
            <Input
              value={content.question}
              disabled={disabled}
              onChange={(event) => setContent({ question: event.target.value })}
              placeholder="VD: When will the library be open again?"
            />
          </FieldShell>

          <FieldShell
            label="Các lựa chọn (A/B/C)"
            required
            hint="Chọn nút tròn bên trái để đánh dấu đáp án đúng."
          >
            <AbcOptionEditor
              options={content.options}
              correctAnswer={content.correctAnswer}
              disabled={disabled}
              error={errors['content.options']}
              correctError={errors['content.correctAnswer']}
              onChange={(options, correctAnswer) => setContent({ options, correctAnswer })}
            />
          </FieldShell>

          <FieldShell label="Giải thích đáp án" required error={errors['content.explanation']}>
            <RichTextEditor
              value={content.explanation}
              onChange={(html) => setContent({ explanation: html })}
              placeholder="Giải thích vì sao đáp án đúng…"
              minHeightClass="min-h-[100px]"
            />
          </FieldShell>
        </div>
      </SectionCard>
    </div>
  );
}
