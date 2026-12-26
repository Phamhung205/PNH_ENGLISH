import { Plus, Trash2 } from 'lucide-react';
import { Button, Input, RichTextEditor, Select } from '@/components/ui';
import { SCRIPT_POLICIES } from '../constants';
import type {
  A2ListeningP3,
  AbcQuestionBlock,
  AudioScriptPolicy,
  ListeningP3Content,
} from '../types';
import { AbcOptionEditor } from '../components/AbcOptionEditor';
import { AudioUploader } from '../components/AudioUploader';
import { FieldShell } from '../components/FieldShell';
import { SectionCard } from '../components/SectionCard';
import { createAbcBlock } from '../utils/factory';
import type { ContentFormProps } from './types';

/** Listening Part 3 – nghe hội thoại dài và trả lời đúng 5 câu hỏi trắc nghiệm. */
export function ListeningP3Form({ question, onChange, errors, disabled }: ContentFormProps<A2ListeningP3>) {
  const setContent = (patch: Partial<ListeningP3Content>) =>
    onChange({ ...question, content: { ...question.content, ...patch } });

  const { content } = question;

  const updateBlock = (index: number, patch: Partial<AbcQuestionBlock>) =>
    setContent({
      questions: content.questions.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });

  const addBlock = () => setContent({ questions: [...content.questions, createAbcBlock()] });

  const removeBlock = (index: number) =>
    setContent({ questions: content.questions.filter((_, i) => i !== index) });

  return (
    <div className="space-y-5">
      <SectionCard
        id="sec-audio"
        eyebrow="Listening · Part 3"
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
        id="sec-conversation"
        eyebrow="Hội thoại"
        title="Tiêu đề & 5 câu hỏi"
        description="Part 3 gồm đúng 5 câu hỏi trắc nghiệm A/B/C."
        errorCount={content.questions.length !== 5 ? 1 : 0}
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || content.questions.length >= 5}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={addBlock}
          >
            Thêm câu hỏi
          </Button>
        }
      >
        <div className="space-y-4">
          <FieldShell label="Tiêu đề hội thoại">
            <Input
              value={content.conversationTitle}
              disabled={disabled}
              onChange={(event) => setContent({ conversationTitle: event.target.value })}
              placeholder="VD: A conversation about the school concert"
            />
          </FieldShell>

          {errors['content.questions'] && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{errors['content.questions']}</p>
          )}

          {content.questions.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">Chưa có câu hỏi nào.</p>
          ) : (
            <div className="space-y-4">
              {content.questions.map((block, index) => (
                <div
                  key={block.id}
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
                      onClick={() => removeBlock(index)}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <FieldShell
                    label="Câu hỏi"
                    required
                    error={errors[`content.questions.${index}.prompt`]}
                  >
                    <Input
                      value={block.prompt}
                      disabled={disabled}
                      onChange={(event) => updateBlock(index, { prompt: event.target.value })}
                      placeholder="VD: Where will the concert take place?"
                    />
                  </FieldShell>

                  <FieldShell label="Các lựa chọn (A/B/C)" required>
                    <AbcOptionEditor
                      options={block.options}
                      correctAnswer={block.correctAnswer}
                      disabled={disabled}
                      error={errors[`content.questions.${index}.options`]}
                      correctError={errors[`content.questions.${index}.correctAnswer`]}
                      onChange={(options, correctAnswer) =>
                        updateBlock(index, { options, correctAnswer })
                      }
                    />
                  </FieldShell>

                  <FieldShell label="Giải thích đáp án">
                    <RichTextEditor
                      value={block.explanation}
                      onChange={(html) => updateBlock(index, { explanation: html })}
                      placeholder="Giải thích vì sao đáp án đúng…"
                      minHeightClass="min-h-[80px]"
                    />
                  </FieldShell>
                </div>
              ))}
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
