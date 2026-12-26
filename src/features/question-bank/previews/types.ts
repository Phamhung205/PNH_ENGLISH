import type { A2Question } from '../types';

/** Props chung cho mọi Preview component của 12 dạng bài A2 Key. */
export interface ContentPreviewProps<T extends A2Question> {
  question: T;
  /** Chỉ ADMIN/TEACHER thấy đáp án đúng + giải thích. */
  showAnswerKey?: boolean;
}
