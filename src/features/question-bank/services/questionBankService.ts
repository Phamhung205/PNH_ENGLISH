import { getQuestionTypeMeta } from '../constants';
import type { CreateContext } from '../utils/factory';
import type { A2Question, A2Skill, A2Status, QuestionTypeCode } from '../types';

const SKILL_LETTER: Record<A2Skill, string> = {
  Reading: 'R',
  Writing: 'W',
  Listening: 'L',
};

/**
 * Sinh ID kế tiếp theo mẫu `A2Q-<SKILL><PART>-<nnnn>` (ví dụ: A2Q-R1-0015).
 * Dùng tiền tố skill + part để ID phản ánh đúng dạng bài.
 */
export function generateQuestionId(
  existing: A2Question[],
  questionType: QuestionTypeCode
): string {
  const meta = getQuestionTypeMeta(questionType);
  const prefix = `A2Q-${SKILL_LETTER[meta.skill]}${meta.part}-`;
  const numbers = existing
    .filter((item) => item.id.startsWith(prefix))
    .map((item) => Number.parseInt(item.id.slice(prefix.length), 10))
    .filter((value) => !Number.isNaN(value));
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return `${prefix}${String(next).padStart(4, '0')}`;
}

/** Sao chép sâu một câu hỏi (an toàn với cấu trúc JSON thuần). */
export function cloneQuestion(source: A2Question): A2Question {
  return JSON.parse(JSON.stringify(source)) as A2Question;
}

/** Nhân bản câu hỏi: ID mới, trạng thái Draft, xoá lịch sử duyệt. */
export function duplicateQuestion(
  source: A2Question,
  existing: A2Question[],
  ctx: CreateContext
): A2Question {
  const now = new Date().toISOString();
  const clone = cloneQuestion(source);
  return {
    ...clone,
    id: generateQuestionId(existing, source.questionType),
    title: source.title ? `${source.title} (bản sao)` : 'Bản sao',
    status: 'Draft',
    createdBy: ctx.createdBy,
    createdByName: ctx.createdByName,
    createdAt: now,
    updatedAt: now,
    version: 1,
    reviewHistory: [],
  };
}

/** Cập nhật mốc thời gian và tăng version khi lưu thay đổi nội dung. */
export function withTouch(question: A2Question): A2Question {
  return {
    ...question,
    updatedAt: new Date().toISOString(),
    version: question.version + 1,
  };
}

/** Câu hỏi có được chỉnh sửa bởi người dùng hiện tại không. */
export function isEditableStatus(status: A2Status): boolean {
  return status !== 'Archived';
}
