import type { A2Question, FieldErrors } from '../types';
import { findMalformedPlaceholders, parsePlaceholderIndices } from './placeholder';
import { stripHtml } from './format';

/**
 * Quy ước khoá lỗi (field path) để form hiển thị ngay dưới trường tương ứng:
 *  - "title", "level", "tags"
 *  - "content.<field>"
 *  - "content.<array>.<index>.<field>"
 *  - "audio" (audio cấp đề), "content.questions.<index>.audio" (audio cấp câu)
 */

function isBlank(value?: string | null): boolean {
  return !value || stripHtml(value).trim().length === 0;
}

function validateAbcBlock(
  block: { prompt: string; options: { text: string }[]; correctAnswer: string; explanation: string },
  path: string,
  errors: FieldErrors
): void {
  if (isBlank(block.prompt)) errors[`${path}.prompt`] = 'Vui lòng nhập nội dung câu hỏi.';
  const filled = block.options.filter((opt) => !isBlank(opt.text));
  if (filled.length < block.options.length) {
    errors[`${path}.options`] = 'Vui lòng nhập đầy đủ cả 3 đáp án A, B, C.';
  }
  if (!block.correctAnswer) errors[`${path}.correctAnswer`] = 'Chọn một đáp án đúng.';
  if (isBlank(block.explanation)) errors[`${path}.explanation`] = 'Cần giải thích đáp án.';
}

function validatePlaceholderTemplate(
  template: string,
  gapIndices: number[],
  path: string,
  errors: FieldErrors
): void {
  const malformed = findMalformedPlaceholders(template);
  if (malformed.length) {
    errors[path] = 'Có placeholder sai định dạng. Định dạng đúng là {{1}}, {{2}}…';
    return;
  }
  const indices = parsePlaceholderIndices(template);
  if (indices.length === 0) {
    errors[path] = 'Cần ít nhất một placeholder dạng {{1}}, {{2}}…';
    return;
  }
  const missing = indices.filter((index) => !gapIndices.includes(index));
  if (missing.length) {
    errors[path] = `Chưa có câu trả lời cho chỗ trống ${missing.join(', ')}. Hãy bấm "Đồng bộ".`;
  }
}

/** Kiểm tra toàn bộ dữ liệu câu hỏi A2 trước khi lưu. */
export function validateQuestion(question: A2Question): FieldErrors {
  const errors: FieldErrors = {};

  if (isBlank(question.title)) errors.title = 'Vui lòng nhập tiêu đề câu hỏi.';
  if (!question.questionType) errors.questionType = 'Chưa chọn dạng bài.';

  switch (question.questionType) {
    case 'reading_p1': {
      const c = question.content;
      if (isBlank(c.documentText) && c.media.length === 0) {
        errors['content.documentText'] = 'Cần nhập nội dung văn bản hoặc tải lên hình ảnh.';
      }
      if (isBlank(c.question)) errors['content.question'] = 'Vui lòng nhập câu hỏi.';
      const filled = c.options.filter((opt) => !isBlank(opt.text));
      if (filled.length < c.options.length) {
        errors['content.options'] = 'Vui lòng nhập đầy đủ cả 3 đáp án A, B, C.';
      }
      if (!c.correctAnswer) errors['content.correctAnswer'] = 'Chọn một đáp án đúng.';
      if (isBlank(c.explanation)) errors['content.explanation'] = 'Cần giải thích đáp án.';
      break;
    }
    case 'reading_p2': {
      const c = question.content;
      c.people.forEach((person, index) => {
        if (isBlank(person.name)) errors[`content.people.${index}.name`] = 'Nhập tên đối tượng.';
        if (isBlank(person.description)) errors[`content.people.${index}.description`] = 'Nhập mô tả.';
      });
      if (c.rows.length === 0) errors['content.rows'] = 'Cần ít nhất một câu hỏi.';
      c.rows.forEach((row, index) => {
        if (isBlank(row.prompt)) errors[`content.rows.${index}.prompt`] = 'Nhập nội dung câu hỏi.';
        if (!row.correctLabel) errors[`content.rows.${index}.correctLabel`] = 'Chọn đáp án đúng.';
      });
      break;
    }
    case 'reading_p3': {
      const c = question.content;
      if (isBlank(c.readingTitle)) errors['content.readingTitle'] = 'Nhập tiêu đề bài đọc.';
      if (isBlank(c.passageHtml)) errors['content.passageHtml'] = 'Nhập nội dung bài đọc.';
      if (c.subQuestions.length === 0) errors['content.subQuestions'] = 'Cần ít nhất một câu hỏi.';
      c.subQuestions.forEach((block, index) =>
        validateAbcBlock(block, `content.subQuestions.${index}`, errors)
      );
      break;
    }
    case 'reading_p4': {
      const c = question.content;
      if (isBlank(c.passageTemplate)) {
        errors['content.passageTemplate'] = 'Nhập đoạn văn có placeholder.';
      } else {
        validatePlaceholderTemplate(
          c.passageTemplate,
          c.gaps.map((gap) => gap.index),
          'content.passageTemplate',
          errors
        );
      }
      c.gaps.forEach((gap, index) => {
        const filled = gap.options.filter((opt) => !isBlank(opt.text));
        if (filled.length < gap.options.length) {
          errors[`content.gaps.${index}.options`] = 'Nhập đủ 3 lựa chọn.';
        }
        if (!gap.correctAnswer) errors[`content.gaps.${index}.correctAnswer`] = 'Chọn đáp án đúng.';
      });
      break;
    }
    case 'reading_p5': {
      const c = question.content;
      if (isBlank(c.passageTemplate)) {
        errors['content.passageTemplate'] = 'Nhập đoạn văn có placeholder.';
      } else {
        validatePlaceholderTemplate(
          c.passageTemplate,
          c.gaps.map((gap) => gap.index),
          'content.passageTemplate',
          errors
        );
      }
      c.gaps.forEach((gap, index) => {
        if (isBlank(gap.correctAnswer)) {
          errors[`content.gaps.${index}.correctAnswer`] = 'Nhập đáp án chuẩn.';
        }
      });
      break;
    }
    case 'writing_p6': {
      const c = question.content;
      if (isBlank(c.taskTitle)) errors['content.taskTitle'] = 'Nhập tiêu đề đề bài.';
      if (isBlank(c.situation)) errors['content.situation'] = 'Nhập nội dung tình huống.';
      if (!c.minWords || c.minWords < 1) errors['content.minWords'] = 'Số từ tối thiểu phải lớn hơn 0.';
      if (c.maxWords && c.maxWords < c.minWords) {
        errors['content.maxWords'] = 'Số từ tối đa phải lớn hơn hoặc bằng số từ tối thiểu.';
      }
      break;
    }
    case 'writing_p7': {
      const c = question.content;
      if (isBlank(c.taskTitle)) errors['content.taskTitle'] = 'Nhập tiêu đề đề bài.';
      if (c.images.length === 0) errors['content.images'] = 'Cần ít nhất một hình ảnh.';
      if (c.images.length > 3) errors['content.images'] = 'Chỉ cho phép tối đa 3 hình ảnh.';
      if (!c.minWords || c.minWords < 1) errors['content.minWords'] = 'Số từ tối thiểu phải lớn hơn 0.';
      break;
    }
    case 'listening_p1': {
      const c = question.content;
      if (!c.audio) errors.audio = 'Cần tải lên audio cho đề.';
      if (c.questions.length === 0) errors['content.questions'] = 'Cần ít nhất một câu hỏi.';
      c.questions.forEach((item, index) => {
        if (item.images.length < 3) {
          errors[`content.questions.${index}.images`] = 'Cần đủ 3 ảnh A, B, C.';
        }
        if (!item.correctAnswer) {
          errors[`content.questions.${index}.correctAnswer`] = 'Chọn đáp án đúng.';
        }
      });
      break;
    }
    case 'listening_p2': {
      const c = question.content;
      if (!c.audio) errors.audio = 'Cần tải lên audio cho đề.';
      if (isBlank(c.noteTitle)) errors['content.noteTitle'] = 'Nhập tiêu đề bảng ghi chú.';
      if (isBlank(c.noteTemplate)) {
        errors['content.noteTemplate'] = 'Nhập nội dung ghi chú có placeholder.';
      } else {
        validatePlaceholderTemplate(
          c.noteTemplate,
          c.gaps.map((gap) => gap.index),
          'content.noteTemplate',
          errors
        );
      }
      c.gaps.forEach((gap, index) => {
        if (isBlank(gap.correctAnswer)) {
          errors[`content.gaps.${index}.correctAnswer`] = 'Nhập đáp án chuẩn.';
        }
      });
      break;
    }
    case 'listening_p3': {
      const c = question.content;
      if (!c.audio) errors.audio = 'Cần tải lên audio cho đề.';
      if (c.questions.length !== 5) {
        errors['content.questions'] = 'Part 3 phải có đúng 5 câu hỏi.';
      }
      c.questions.forEach((block, index) =>
        validateAbcBlock(block, `content.questions.${index}`, errors)
      );
      break;
    }
    case 'listening_p4': {
      const c = question.content;
      if (c.questions.length === 0) errors['content.questions'] = 'Cần ít nhất một câu hỏi.';
      c.questions.forEach((item, index) => {
        if (!item.audio) errors[`content.questions.${index}.audio`] = 'Mỗi câu cần audio riêng.';
        validateAbcBlock(item, `content.questions.${index}`, errors);
      });
      break;
    }
    case 'listening_p5': {
      const c = question.content;
      if (!c.audio) errors.audio = 'Cần tải lên audio cho đề.';
      if (c.people.length === 0) errors['content.people'] = 'Cần ít nhất một người/câu hỏi.';
      if (c.options.length < 2) errors['content.options'] = 'Cần ít nhất 2 lựa chọn.';
      if (c.answers.length === 0) errors['content.answers'] = 'Cần ít nhất một đáp án ghép.';
      c.answers.forEach((answer, index) => {
        if (isBlank(answer.person)) errors[`content.answers.${index}.person`] = 'Chọn người/câu hỏi.';
        if (!answer.correctLabel) errors[`content.answers.${index}.correctLabel`] = 'Chọn đáp án đúng.';
      });
      break;
    }
    default:
      break;
  }

  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
