import type { A2Question } from '../types';
import { ReadingP1Preview } from './ReadingP1Preview';
import { ReadingP2Preview } from './ReadingP2Preview';
import { ReadingP3Preview } from './ReadingP3Preview';
import { ReadingP4Preview } from './ReadingP4Preview';
import { ReadingP5Preview } from './ReadingP5Preview';
import { WritingP6Preview } from './WritingP6Preview';
import { WritingP7Preview } from './WritingP7Preview';
import { ListeningP1Preview } from './ListeningP1Preview';
import { ListeningP2Preview } from './ListeningP2Preview';
import { ListeningP3Preview } from './ListeningP3Preview';
import { ListeningP4Preview } from './ListeningP4Preview';
import { ListeningP5Preview } from './ListeningP5Preview';

export interface QuestionPreviewProps {
  question: A2Question;
  showAnswerKey?: boolean;
}

/** Bộ điều phối render đúng Preview theo `questionType` (12 dạng). */
export function QuestionPreview({ question, showAnswerKey }: QuestionPreviewProps) {
  switch (question.questionType) {
    case 'reading_p1':
      return <ReadingP1Preview question={question} showAnswerKey={showAnswerKey} />;
    case 'reading_p2':
      return <ReadingP2Preview question={question} showAnswerKey={showAnswerKey} />;
    case 'reading_p3':
      return <ReadingP3Preview question={question} showAnswerKey={showAnswerKey} />;
    case 'reading_p4':
      return <ReadingP4Preview question={question} showAnswerKey={showAnswerKey} />;
    case 'reading_p5':
      return <ReadingP5Preview question={question} showAnswerKey={showAnswerKey} />;
    case 'writing_p6':
      return <WritingP6Preview question={question} showAnswerKey={showAnswerKey} />;
    case 'writing_p7':
      return <WritingP7Preview question={question} showAnswerKey={showAnswerKey} />;
    case 'listening_p1':
      return <ListeningP1Preview question={question} showAnswerKey={showAnswerKey} />;
    case 'listening_p2':
      return <ListeningP2Preview question={question} showAnswerKey={showAnswerKey} />;
    case 'listening_p3':
      return <ListeningP3Preview question={question} showAnswerKey={showAnswerKey} />;
    case 'listening_p4':
      return <ListeningP4Preview question={question} showAnswerKey={showAnswerKey} />;
    case 'listening_p5':
      return <ListeningP5Preview question={question} showAnswerKey={showAnswerKey} />;
    default:
      return null;
  }
}
