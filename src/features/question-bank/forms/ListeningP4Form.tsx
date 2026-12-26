import { Plus, Trash2 } from 'lucide-react';
import { Button, Input, RichTextEditor } from '@/components/ui';
import { uid } from '@/repositories/mockStore';
import type { A2ListeningP4, ListeningExtractQuestion, ListeningP4Content } from '../types';
import { AbcOptionEditor } from '../components/AbcOptionEditor';
import { AudioUploader } from '../components/AudioUploader';
import { FieldShell } from '../components/FieldShell';
import { SectionCard } from '../components/SectionCard';
import { createAbcOptions } from '../utils/factory';
import type { ContentFormProps } from './types';

function createExtractQuestion(): ListeningExtractQuestion {
  return {
    id: uid('item'),
    audio: null,
    prompt: '',
    options: createAbcOptions(),
    correctAnswer: '',
    explanation: '',
  };
}

/** Listening Part 4 – mỗi câu có một đoạn audio riêng và 3 lựa chọn A/B/C. */
export function ListeningP4Form({ question, onChange, errors, disabled }: ContentFormProps<A2ListeningP4>) {
  const setContent = (patch: Partial<ListeningP4Content>) =>
    onChange({ ...question, content: { ...question.content, ...patch } });

  const { content } = question;

  const updateQuestion = (index: number, patch: Partial<ListeningExtractQuestion>) =>
    setContent({
      questions: content.questions.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });

  const addQuestion = () => setContent({ questions: [...content.questions, createExtractQuestion()] });

  const removeQuestion = (index: number) =>
    setContent({ questions: content.questions.filter((_, i) => i !== index) });

  return (
    <div className="space-y-5">
      <SectionCard
        id="sec-questions"
        eyebrow="Listening · Part 4"
        title="Các đoạn audio & câu hỏi"
        description="Mỗi câu có một đoạn audio riêng cùng 3 lựa chọn A/B/C."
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

                <AudioUploader
                  value={item.audio}
                  label="Audio của câu"
                  disabled={disabled}
                  error={errors[`content.questions.${index}.audio`]}
                  onChange={(audio) => updateQuestion(index, { audio })}
                />

                <FieldShell
                  label="Câu hỏi"
                  required
                  error={errors[`content.questions.${index}.prompt`]}
                >
                  <Input
                    value={item.prompt}
                    disabled={disabled}
                    onChange={(event) => updateQuestion(index, { prompt: event.target.value })}
                    placeholder="VD: What time does the museum open?"
                  />
                </FieldShell>

                <FieldShell label="Các lựa chọn (A/B/C)" required>
                  <AbcOptionEditor
                    options={item.options}
                    correctAnswer={item.correctAnswer}
                    disabled={disabled}
                    error={errors[`content.questions.${index}.options`]}
                    correctError={errors[`content.questions.${index}.correctAnswer`]}
                    onChange={(options, correctAnswer) =>
                      updateQuestion(index, { options, correctAnswer })
                    }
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
