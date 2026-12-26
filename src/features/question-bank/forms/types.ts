import type { A2Question, FieldErrors } from '../types';

/** Props chung cho mọi Dynamic Form của 12 dạng bài A2 Key. */
export interface ContentFormProps<T extends A2Question> {
  question: T;
  onChange: (next: T) => void;
  errors: FieldErrors;
  disabled?: boolean;
}
