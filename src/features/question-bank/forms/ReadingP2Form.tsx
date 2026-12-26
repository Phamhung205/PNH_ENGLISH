import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Button, Input, RichTextEditor, Select } from '@/components/ui';
import { ABC_LABELS } from '../constants';
import { FieldShell } from '../components/FieldShell';
import { MediaImageUploader } from '../components/MediaImageUploader';
import { SectionCard } from '../components/SectionCard';
import { createMatchRowAt, createPersonFor } from '../utils/factory';
import type { A2ReadingP2, Abc, MatchPerson, MatchRow, ReadingP2Content } from '../types';
import type { ContentFormProps } from './types';

/** Reading Part 2 – Matching (nối thông tin với đúng người/đối tượng). */
export function ReadingP2Form({ question, onChange, errors, disabled }: ContentFormProps<A2ReadingP2>) {
  const setContent = (patch: Partial<ReadingP2Content>) =>
    onChange({ ...question, content: { ...question.content, ...patch } });

  const { content } = question;

  const updatePerson = (index: number, patch: Partial<MatchPerson>) =>
    setContent({
      people: content.people.map((person, i) => (i === index ? { ...person, ...patch } : person)),
    });

  const addPerson = () => {
    const label = ABC_LABELS.find((item) => !content.people.some((person) => person.label === item));
    if (!label) return;
    setContent({ people: [...content.people, createPersonFor(label)] });
  };

  const removePerson = (index: number) =>
    setContent({
      people: content.people
        .filter((_, i) => i !== index)
        .map((person, i) => ({ ...person, label: ABC_LABELS[i] })),
    });

  const updateRow = (index: number, patch: Partial<MatchRow>) =>
    setContent({
      rows: content.rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    });

  const addRow = () =>
    setContent({ rows: [...content.rows, createMatchRowAt(content.rows.length + 1)] });

  const removeRow = (index: number) =>
    setContent({
      rows: content.rows.filter((_, i) => i !== index).map((row, i) => ({ ...row, order: i + 1 })),
    });

  const moveRow = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= content.rows.length) return;
    const next = [...content.rows];
    [next[index], next[target]] = [next[target], next[index]];
    setContent({ rows: next.map((row, i) => ({ ...row, order: i + 1 })) });
  };

  const allPeopleUsed = content.people.length >= ABC_LABELS.length;
  const personOptions = content.people.map((person) => ({
    value: person.label,
    label: `${person.label} – ${person.name || 'Chưa đặt tên'}`,
  }));

  return (
    <div className="space-y-5">
      <SectionCard
        id="sec-people"
        eyebrow="Reading · Part 2"
        title="Đối tượng (A/B/C)"
        description="Các đối tượng mà học viên phải nối với thông tin tương ứng."
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || allPeopleUsed}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={addPerson}
          >
            Thêm đối tượng
          </Button>
        }
      >
        <div className="space-y-4">
          {content.people.map((person, index) => (
            <div
              key={person.id}
              className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                  {person.label}
                </span>
                <button
                  type="button"
                  aria-label="Xoá đối tượng"
                  disabled={disabled || content.people.length <= 1}
                  onClick={() => removePerson(index)}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <FieldShell label="Tên" required error={errors[`content.people.${index}.name`]}>
                  <Input
                    value={person.name}
                    disabled={disabled}
                    onChange={(event) => updatePerson(index, { name: event.target.value })}
                    placeholder="VD: Sarah"
                  />
                </FieldShell>
                <FieldShell label="Thông tin thêm">
                  <Input
                    value={person.extra ?? ''}
                    disabled={disabled}
                    onChange={(event) => updatePerson(index, { extra: event.target.value })}
                    placeholder="VD: 15 tuổi, thích bóng đá…"
                  />
                </FieldShell>
                <FieldShell
                  label="Mô tả"
                  required
                  error={errors[`content.people.${index}.description`]}
                  className="sm:col-span-2"
                >
                  <RichTextEditor
                    value={person.description}
                    onChange={(html) => updatePerson(index, { description: html })}
                    placeholder="Mô tả ngắn về đối tượng…"
                    minHeightClass="min-h-[90px]"
                  />
                </FieldShell>
                <MediaImageUploader
                  label="Ảnh đại diện"
                  value={person.avatar ? [person.avatar] : []}
                  max={1}
                  disabled={disabled}
                  onChange={(media) => updatePerson(index, { avatar: media[0] ?? null })}
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        id="sec-rows"
        eyebrow="Câu hỏi"
        title="Các thông tin cần nối"
        description="Mỗi dòng là một thông tin học viên phải nối với đúng đối tượng."
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={addRow}
          >
            Thêm câu hỏi
          </Button>
        }
      >
        <div className="space-y-4">
          <label className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={content.allowReuse}
              disabled={disabled}
              onChange={(event) => setContent({ allowReuse: event.target.checked })}
              className="h-4 w-4 accent-brand-600"
            />
            Cho phép dùng lại đáp án cho nhiều câu hỏi
          </label>

          {errors['content.rows'] && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{errors['content.rows']}</p>
          )}

          {content.rows.map((row, index) => (
            <div
              key={row.id}
              className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Câu {row.order}
                </span>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    aria-label="Di chuyển lên"
                    disabled={disabled || index === 0}
                    onClick={() => moveRow(index, -1)}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Di chuyển xuống"
                    disabled={disabled || index === content.rows.length - 1}
                    onClick={() => moveRow(index, 1)}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Xoá câu hỏi"
                    disabled={disabled}
                    onClick={() => removeRow(index)}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
                <FieldShell
                  label="Nội dung câu hỏi"
                  required
                  error={errors[`content.rows.${index}.prompt`]}
                >
                  <Input
                    value={row.prompt}
                    disabled={disabled}
                    onChange={(event) => updateRow(index, { prompt: event.target.value })}
                    placeholder="VD: This person plays football every weekend."
                  />
                </FieldShell>
                <FieldShell
                  label="Đáp án đúng"
                  required
                  error={errors[`content.rows.${index}.correctLabel`]}
                >
                  <Select
                    value={row.correctLabel}
                    disabled={disabled}
                    placeholder="Chọn"
                    onChange={(event) =>
                      updateRow(index, { correctLabel: event.target.value as Abc })
                    }
                    options={personOptions}
                  />
                </FieldShell>
                <FieldShell label="Giải thích đáp án" className="sm:col-span-2">
                  <RichTextEditor
                    value={row.explanation}
                    onChange={(html) => updateRow(index, { explanation: html })}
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
