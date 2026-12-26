import { Plus, Trash2 } from 'lucide-react';
import { Button, Input, RichTextEditor } from '@/components/ui';
import { AbcOptionEditor } from '../components/AbcOptionEditor';
import { FieldShell } from '../components/FieldShell';
import { MediaImageUploader } from '../components/MediaImageUploader';
import { SectionCard } from '../components/SectionCard';
import { createAbcBlock } from '../utils/factory';
import type { A2ReadingP3, AbcQuestionBlock, ReadingP3Content } from '../types';
import type { ContentFormProps } from './types';

/** Reading Part 3 – Long text multiple choice (một bài đọc dài + nhiều câu hỏi A/B/C). */
export function ReadingP3Form({ question, onChange, errors, disabled }: ContentFormProps<A2ReadingP3>) {
  const setContent = (patch: Partial<ReadingP3Content>) =>
    onChange({ ...question, content: { ...question.content, ...patch } });

  const { content } = question;

  const updateBlock = (index: number, patch: Partial<AbcQuestionBlock>) =>
    setContent({
      subQuestions: content.subQuestions.map((block, i) =>
        i === index ? { ...block, ...patch } : block
      ),
    });

  const addBlock = () => setContent({ subQuestions: [...content.subQuestions, createAbcBlock()] });

  const removeBlock = (index: number) =>
    setContent({ subQuestions: content.subQuestions.filter((_, i) => i !== index) });

  return (
    <div className="space-y-5">
      <SectionCard
        id="sec-passage"
        eyebrow="Reading · Part 3"
        title="Bài đọc"
        description="Văn bản dài mà học viên phải đọc và trả lời các câu hỏi phía dưới."
      >
        <div className="space-y-4">
          <FieldShell label="Tiêu đề bài đọc" required error={errors['content.readingTitle']}>
            <Input
              value={content.readingTitle}
              disabled={disabled}
              onChange={(event) => setContent({ readingTitle: event.target.value })}
              placeholder="VD: A letter from Sarah"
            />
          </FieldShell>

          <FieldShell label="Nội dung bài đọc" required error={errors['content.passageHtml']}>
            <RichTextEditor
              value={content.passageHtml}
              onChange={(html) => setContent({ passageHtml: html })}
              placeholder="Nhập nội dung bài đọc…"
              minHeightClass="min-h-[220px]"
            />
          </FieldShell>

          <MediaImageUploader
            label="Hình ảnh minh hoạ"
            value={content.media}
            max={3}
            disabled={disabled}
            onChange={(media) => setContent({ media })}
          />
        </div>
      </SectionCard>

      <SectionCard
        id="sec-subquestions"
        eyebrow="Câu hỏi"
        title="Câu hỏi trắc nghiệm"
        description="Mỗi câu hỏi có 3 lựa chọn A/B/C và một đáp án đúng."
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={addBlock}
          >
            Thêm câu hỏi
          </Button>
        }
      >
        <div className="space-y-4">
          {errors['content.subQuestions'] && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors['content.subQuestions']}
            </p>
          )}

          {content.subQuestions.map((block, index) => (
            <div
              key={block.id}
              className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Câu {index + 1}
                </span>
                <button
                  type="button"
                  aria-label="Xoá câu hỏi"
                  disabled={disabled || content.subQuestions.length <= 1}
                  onClick={() => removeBlock(index)}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-4">
                <FieldShell
                  label="Nội dung câu hỏi"
                  required
                  error={errors[`content.subQuestions.${index}.prompt`]}
                >
                  <Input
                    value={block.prompt}
                    disabled={disabled}
                    onChange={(event) => updateBlock(index, { prompt: event.target.value })}
                    placeholder="VD: When did Sarah start learning English?"
                  />
                </FieldShell>

                <FieldShell
                  label="Các lựa chọn (A/B/C)"
                  required
                  hint="Chọn nút tròn bên trái để đánh dấu đáp án đúng."
                >
                  <AbcOptionEditor
                    options={block.options}
                    correctAnswer={block.correctAnswer}
                    disabled={disabled}
                    error={errors[`content.subQuestions.${index}.options`]}
                    correctError={errors[`content.subQuestions.${index}.correctAnswer`]}
                    onChange={(options, correctAnswer) =>
                      updateBlock(index, { options, correctAnswer })
                    }
                  />
                </FieldShell>

                <FieldShell
                  label="Giải thích đáp án"
                  required
                  error={errors[`content.subQuestions.${index}.explanation`]}
                >
                  <RichTextEditor
                    value={block.explanation}
                    onChange={(html) => updateBlock(index, { explanation: html })}
                    placeholder="Giải thích vì sao đáp án đúng…"
                    minHeightClass="min-h-[80px]"
                  />
                </FieldShell>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
