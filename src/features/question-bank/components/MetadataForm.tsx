import { Input, Select } from '@/components/ui';
import { LEVELS, getQuestionTypeMeta, getSkillMeta } from '../constants';
import { FieldShell } from './FieldShell';
import { TagSelector } from './TagSelector';
import { TestSelector } from './TestSelector';
import type { A2Level, A2Question, A2QuestionMeta, A2Test, FieldErrors } from '../types';

export type QuestionMetaPatch = Partial<
  Pick<A2QuestionMeta, 'title' | 'testId' | 'level' | 'tags' | 'description' | 'source'>
>;

export interface MetadataFormProps {
  question: A2Question;
  onPatch: (patch: QuestionMetaPatch) => void;
  errors: FieldErrors;
  tests: A2Test[];
  onCreateTest: (name: string) => void;
  disabled?: boolean;
}

/**
 * Khối phân loại dùng chung (Phần 3): Tiêu đề, Skill/Part/Type (chỉ đọc),
 * Bộ đề, Level, Topic Tags, Mô tả, Nguồn.
 */
export function MetadataForm({
  question,
  onPatch,
  errors,
  tests,
  onCreateTest,
  disabled,
}: MetadataFormProps) {
  const skillMeta = getSkillMeta(question.skill);
  const typeMeta = getQuestionTypeMeta(question.questionType);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/40">
        <span className={`text-xs font-semibold uppercase tracking-wide ${skillMeta.accent}`}>
          {question.skill}
        </span>
        <span className="text-slate-300 dark:text-slate-600">·</span>
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {typeMeta.label}
        </span>
        <span className="ml-auto text-xs text-slate-400">
          Skill, Part và dạng bài được cố định theo cấu trúc Cambridge A2 Key.
        </span>
      </div>

      <FieldShell label="Tiêu đề câu hỏi" htmlFor="qb-title" required error={errors.title}>
        <Input
          id="qb-title"
          value={question.title}
          disabled={disabled}
          error={errors.title}
          onChange={(event) => onPatch({ title: event.target.value })}
          placeholder="VD: Library notice — closing time"
        />
      </FieldShell>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldShell label="Level" required error={errors.level}>
          <Select
            value={question.level}
            disabled={disabled}
            onChange={(event) => onPatch({ level: event.target.value as A2Level })}
            options={LEVELS.map((level) => ({ value: level, label: level }))}
          />
        </FieldShell>

        <TestSelector
          value={question.testId}
          disabled={disabled}
          onChange={(testId) => onPatch({ testId })}
          tests={tests}
          onCreateTest={onCreateTest}
        />
      </div>

      <TagSelector
        value={question.tags}
        disabled={disabled}
        onChange={(tags) => onPatch({ tags })}
      />

      <FieldShell label="Mô tả ngắn" error={errors.description}>
        <Input
          value={question.description ?? ''}
          disabled={disabled}
          onChange={(event) => onPatch({ description: event.target.value })}
          placeholder="Ghi chú nội bộ về câu hỏi…"
        />
      </FieldShell>

      <FieldShell label="Nguồn" error={errors.source}>
        <Input
          value={question.source ?? ''}
          disabled={disabled}
          onChange={(event) => onPatch({ source: event.target.value })}
          placeholder="VD: Cambridge A2 Key – Test 1, Part 1"
        />
      </FieldShell>
    </div>
  );
}
