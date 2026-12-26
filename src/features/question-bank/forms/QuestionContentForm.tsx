import type { A2Question, FieldErrors } from '../types';
import { ReadingP1Form } from './ReadingP1Form';
import { ReadingP2Form } from './ReadingP2Form';
import { ReadingP3Form } from './ReadingP3Form';
import { ReadingP4Form } from './ReadingP4Form';
import { ReadingP5Form } from './ReadingP5Form';
import { WritingP6Form } from './WritingP6Form';
import { WritingP7Form } from './WritingP7Form';
import { ListeningP1Form } from './ListeningP1Form';
import { ListeningP2Form } from './ListeningP2Form';
import { ListeningP3Form } from './ListeningP3Form';
import { ListeningP4Form } from './ListeningP4Form';
import { ListeningP5Form } from './ListeningP5Form';

export interface QuestionContentFormProps {
  question: A2Question;
  onChange: (next: A2Question) => void;
  errors: FieldErrors;
  disabled?: boolean;
}

/**
 * Bộ điều phối render đúng Dynamic Form theo `questionType`.
 * Mỗi dạng bài là một component riêng biệt (không dùng chung một form).
 */
export function QuestionContentForm({
  question,
  onChange,
  errors,
  disabled,
}: QuestionContentFormProps) {
  switch (question.questionType) {
    case 'reading_p1':
      return <ReadingP1Form question={question} onChange={onChange} errors={errors} disabled={disabled} />;
    case 'reading_p2':
      return <ReadingP2Form question={question} onChange={onChange} errors={errors} disabled={disabled} />;
    case 'reading_p3':
      return <ReadingP3Form question={question} onChange={onChange} errors={errors} disabled={disabled} />;
    case 'reading_p4':
      return <ReadingP4Form question={question} onChange={onChange} errors={errors} disabled={disabled} />;
    case 'reading_p5':
      return <ReadingP5Form question={question} onChange={onChange} errors={errors} disabled={disabled} />;
    case 'writing_p6':
      return <WritingP6Form question={question} onChange={onChange} errors={errors} disabled={disabled} />;
    case 'writing_p7':
      return <WritingP7Form question={question} onChange={onChange} errors={errors} disabled={disabled} />;
    case 'listening_p1':
      return <ListeningP1Form question={question} onChange={onChange} errors={errors} disabled={disabled} />;
    case 'listening_p2':
      return <ListeningP2Form question={question} onChange={onChange} errors={errors} disabled={disabled} />;
    case 'listening_p3':
      return <ListeningP3Form question={question} onChange={onChange} errors={errors} disabled={disabled} />;
    case 'listening_p4':
      return <ListeningP4Form question={question} onChange={onChange} errors={errors} disabled={disabled} />;
    case 'listening_p5':
      return <ListeningP5Form question={question} onChange={onChange} errors={errors} disabled={disabled} />;
    default:
      return null;
  }
}
