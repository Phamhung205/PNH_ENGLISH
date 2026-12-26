import { useId } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Input, RichTextEditor, Select } from '@/components/ui';
import { cn } from '@/utils/cn';
import { uid } from '@/repositories/mockStore';
import { ABC_LABELS, SCRIPT_POLICIES } from '../constants';
import type {
  A2ListeningP1,
  Abc,
  AudioScriptPolicy,
  ListeningP1Content,
  ListeningPictureQuestion,
} from '../types';
import { AudioUploader } from '../components/AudioUploader';
import { FieldShell } from '../components/FieldShell';
import { MediaImageUploader } from '../components/MediaImageUploader';
import { SectionCard } from '../components/SectionCard';
import type { ContentFormProps } from './types';

function createPictureQuestion(): ListeningPictureQuestion {
  return { id: uid('item'), prompt: '', images: [], correctAnswer: '', explanation: '' };
}

function PictureAnswerPicker({
  value,
  onChange,
  disabled,
}: {
  value: Abc | '';
  onChange: (next: Abc) => void;
  disabled?: boolean;
}) {
  const groupName = useId();
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {ABC_LABELS.map((label) => {
        const isCorrect = value === label;
        return (
          <label
            key={label}
            className={cn(
              'inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors',
              isCorrect
                ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/20'
                : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-surface-darkcard'
            )}
          >
            <input
              type="radio"
              name={groupName}
              checked={isCorrect}
              disabled={disabled}
              onChange={() => onChange(label)}
              className="h-4 w-4 accent-emerald-600"
            />
            <span className="font-semibold text-slate-600 dark:text-slate-300">{label}</span>
          </label>
        );
      })}
    </div>
  );
}

/** Listening Part 1 – nghe và chọn đáp án đúng trong 3 tranh (A/B/C). */
export function ListeningP1Form({ question, onChange, errors, disabled }: ContentFormProps<A2ListeningP1>) {
  const setContent = (patch: Partial<ListeningP1Content>) =>
    onChange({ ...question, content: { ...question.content, ...patch } });

  const { content } = question;

  const updateQuestion = (index: number, patch: Partial<ListeningPictureQuestion>) =>
    setContent({
      questions: content.questions.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });

  const addQuestion = () => setContent({ questions: [...content.questions, createPictureQuestion()] });

  const removeQuestion = (index: number) =>
    setContent({ questions: content.questions.filter((_, i) => i !== index) });

  return (
    <div className="space-y-5">
      <SectionCard
        id="sec-audio"
        eyebrow="Listening · Part 1"
        title="Audio & kịch bản"
        description="Tải tệp audio cho đề và thiết lập chính sách hiển thị kịch bản."
      >
        <div className="space-y-4">
          <AudioUploader
            value={content.audio}
            error={errors['audio']}
            disabled={disabled}
            onChange={(audio) => setContent({ audio })}
          />

          <FieldShell
            label="Chính sách hiển thị kịch bản"
            hint="Kịch bản chỉ hiển thị cho học viên theo chính sách đã chọn."
          >
            <Select
              value={content.scriptPolicy}
              disabled={disabled}
              onChange={(event) =>
                setContent({ scriptPolicy: event.target.value as AudioScriptPolicy })
              }
              options={SCRIPT_POLICIES}
            />
          </FieldShell>

          <FieldShell label="Kịch bản audio (script)">
            <RichTextEditor
              value={content.audioScript}
              onChange={(html) => setContent({ audioScript: html })}
              placeholder="Nhập lời thoại / nội dung kịch bản…"
              minHeightClass="min-h-[140px]"
            />
          </FieldShell>
        </div>
      </SectionCard>

      <SectionCard
        id="sec-questions"
        eyebrow="Câu hỏi"
        title="Câu hỏi & tranh (A/B/C)"
        description="Mỗi câu gồm một câu hỏi và đúng 3 tranh; chọn tranh đúng làm đáp án."
        errorCount={content.questions.length === 0 ? 1 : 0}
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={addQuestion}
          >
            Thêm câu hỏi
          </Button>
        }
      >
        {errors['content.questions'] && (
          <p className="mb-3 text-xs text-rose-600 dark:text-rose-400">{errors['content.questions']}</p>
        )}

        {content.questions.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Chưa có câu hỏi nào.</p>
        ) : (
          <div className="space-y-4">
            {content.questions.map((item, index) => (
              <div
                key={item.id}
                className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Câu {index + 1}
                  </span>
                  <button
                    type="button"
                    aria-label={`Xoá câu ${index + 1}`}
                    disabled={disabled}
                    onClick={() => removeQuestion(index)}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <FieldShell label="Câu hỏi">
                  <Input
                    value={item.prompt}
                    disabled={disabled}
                    onChange={(event) => updateQuestion(index, { prompt: event.target.value })}
                    placeholder="VD: What will the girl buy?"
                  />
                </FieldShell>

                <MediaImageUploader
                  label="Ba tranh (A/B/C)"
                  value={item.images}
                  max={3}
                  disabled={disabled}
                  error={errors[`content.questions.${index}.images`]}
                  hint="Ảnh theo thứ tự: A, B, C."
                  onChange={(images) => updateQuestion(index, { images })}
                />

                <FieldShell
                  label="Đáp án đúng"
                  required
                  error={errors[`content.questions.${index}.correctAnswer`]}
                >
                  <PictureAnswerPicker
                    value={item.correctAnswer}
                    disabled={disabled}
                    onChange={(correctAnswer) => updateQuestion(index, { correctAnswer })}
                  />
                </FieldShell>

                <FieldShell label="Giải thích đáp án">
                  <RichTextEditor
                    value={item.explanation}
                    onChange={(html) => updateQuestion(index, { explanation: html })}
                    placeholder="Giải thích vì sao đáp án đúng…"
                    minHeightClass="min-h-[80px]"
                  />
                </FieldShell>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
