import { Plus, Trash2 } from 'lucide-react';
import { Button, Input, RichTextEditor, Select } from '@/components/ui';
import { SCRIPT_POLICIES } from '../constants';
import type {
  A2ListeningP5,
  AudioScriptPolicy,
  LetterOption,
  ListeningP5Content,
  MatchPersonRow,
  P5AnswerRow,
} from '../types';
import { AudioUploader } from '../components/AudioUploader';
import { FieldShell } from '../components/FieldShell';
import { SectionCard } from '../components/SectionCard';
import { createP5Answer, createP5Person } from '../utils/factory';
import type { ContentFormProps } from './types';

/** Listening Part 5 – nghe và ghép người với lựa chọn A–H. */
export function ListeningP5Form({ question, onChange, errors, disabled }: ContentFormProps<A2ListeningP5>) {
  const setContent = (patch: Partial<ListeningP5Content>) =>
    onChange({ ...question, content: { ...question.content, ...patch } });

  const { content } = question;

  /* Người / câu hỏi */
  const updatePerson = (index: number, patch: Partial<MatchPersonRow>) =>
    setContent({
      people: content.people.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });

  const addPerson = () =>
    setContent({ people: [...content.people, createP5Person(content.people.length + 1)] });

  const removePerson = (index: number) =>
    setContent({
      people: content.people
        .filter((_, i) => i !== index)
        .map((item, i) => ({ ...item, order: i + 1 })),
    });

  /* Lựa chọn A–H */
  const updateOption = (index: number, patch: Partial<LetterOption>) =>
    setContent({
      options: content.options.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });

  const addOption = () =>
    setContent({
      options: [
        ...content.options,
        { label: String.fromCharCode(65 + content.options.length), text: '' },
      ],
    });

  const removeOption = (index: number) =>
    setContent({ options: content.options.filter((_, i) => i !== index) });

  /* Đáp án ghép */
  const updateAnswer = (index: number, patch: Partial<P5AnswerRow>) =>
    setContent({
      answers: content.answers.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });

  const addAnswer = () =>
    setContent({ answers: [...content.answers, createP5Answer(content.answers.length + 1)] });

  const removeAnswer = (index: number) =>
    setContent({
      answers: content.answers
        .filter((_, i) => i !== index)
        .map((item, i) => ({ ...item, order: i + 1 })),
    });

  const personOptions = content.people.map((person) => ({
    value: person.name,
    label: person.name || `Người ${person.order}`,
  }));

  const labelOptions = content.options.map((option) => ({
    value: option.label,
    label: `${option.label}${option.text ? ` – ${option.text}` : ''}`,
  }));

  return (
    <div className="space-y-5">
      <SectionCard
        id="sec-audio"
        eyebrow="Listening · Part 5"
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
        id="sec-people"
        eyebrow="Danh sách"
        title="Người / câu hỏi"
        description="Danh sách người hoặc câu hỏi cần ghép với lựa chọn."
        errorCount={content.people.length === 0 ? 1 : 0}
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={addPerson}
          >
            Thêm người
          </Button>
        }
      >
        {errors['content.people'] && (
          <p className="mb-3 text-xs text-rose-600 dark:text-rose-400">{errors['content.people']}</p>
        )}

        {content.people.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Chưa có người / câu hỏi nào.</p>
        ) : (
          <div className="space-y-2.5">
            {content.people.map((person, index) => (
              <div key={person.id} className="flex items-center gap-2">
                <span className="w-6 shrink-0 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {index + 1}
                </span>
                <Input
                  value={person.name}
                  disabled={disabled}
                  containerClassName="flex-1"
                  onChange={(event) => updatePerson(index, { name: event.target.value })}
                  placeholder="VD: Anna / What does Anna want to buy?"
                />
                <button
                  type="button"
                  aria-label={`Xoá người ${index + 1}`}
                  disabled={disabled}
                  onClick={() => removePerson(index)}
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard
        id="sec-options"
        eyebrow="Lựa chọn"
        title="Lựa chọn A–H"
        description="Các lựa chọn cho học viên ghép tương ứng. Mặc định 8 lựa chọn A–H."
        errorCount={content.options.length < 2 ? 1 : 0}
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={addOption}
          >
            Thêm lựa chọn
          </Button>
        }
      >
        <div className="space-y-4">
          {errors['content.options'] && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{errors['content.options']}</p>
          )}

          <div className="space-y-2.5">
            {content.options.map((option, index) => (
              <div key={option.label} className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-300 text-sm font-semibold text-slate-600 dark:border-slate-600 dark:text-slate-300">
                  {option.label}
                </span>
                <Input
                  value={option.text}
                  disabled={disabled}
                  containerClassName="flex-1"
                  onChange={(event) => updateOption(index, { text: event.target.value })}
                  placeholder={`Nội dung lựa chọn ${option.label}`}
                />
                <button
                  type="button"
                  aria-label={`Xoá lựa chọn ${option.label}`}
                  disabled={disabled}
                  onClick={() => removeOption(index)}
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={content.allowReuse}
              disabled={disabled}
              onChange={(event) => setContent({ allowReuse: event.target.checked })}
              className="h-4 w-4 rounded accent-brand-600"
            />
            Cho phép dùng lại lựa chọn (một lựa chọn ghép cho nhiều người)
          </label>
        </div>
      </SectionCard>

      <SectionCard
        id="sec-answers"
        eyebrow="Đáp án"
        title="Đáp án ghép"
        description="Ghép mỗi người / câu hỏi với một lựa chọn đúng."
        errorCount={content.answers.length === 0 ? 1 : 0}
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={addAnswer}
          >
            Thêm đáp án
          </Button>
        }
      >
        {errors['content.answers'] && (
          <p className="mb-3 text-xs text-rose-600 dark:text-rose-400">{errors['content.answers']}</p>
        )}

        {content.answers.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Chưa có đáp án ghép nào.</p>
        ) : (
          <div className="space-y-3">
            {content.answers.map((answer, index) => (
              <div
                key={answer.id}
                className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Đáp án {index + 1}
                  </span>
                  <button
                    type="button"
                    aria-label={`Xoá đáp án ${index + 1}`}
                    disabled={disabled}
                    onClick={() => removeAnswer(index)}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <FieldShell
                    label="Người / câu hỏi"
                    required
                    error={errors[`content.answers.${index}.person`]}
                  >
                    <Select
                      value={answer.person}
                      disabled={disabled}
                      placeholder="Chọn người / câu hỏi"
                      onChange={(event) => updateAnswer(index, { person: event.target.value })}
                      options={personOptions}
                    />
                  </FieldShell>

                  <FieldShell
                    label="Lựa chọn đúng"
                    required
                    error={errors[`content.answers.${index}.correctLabel`]}
                  >
                    <Select
                      value={answer.correctLabel}
                      disabled={disabled}
                      placeholder="Chọn lựa chọn"
                      onChange={(event) => updateAnswer(index, { correctLabel: event.target.value })}
                      options={labelOptions}
                    />
                  </FieldShell>
                </div>

                <FieldShell label="Giải thích đáp án">
                  <Input
                    value={answer.explanation}
                    disabled={disabled}
                    onChange={(event) => updateAnswer(index, { explanation: event.target.value })}
                    placeholder="Giải thích ngắn gọn…"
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
