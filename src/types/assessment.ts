import type { Difficulty } from './common';

export type QuestionType =
  | 'multiple_choice'
  | 'vocabulary'
  | 'grammar'
  | 'reading'
  | 'fill_blank'
  | 'sentence_transformation'
  | 'true_false'
  | 'mixed';

export type QuestionStatus = 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Archived';

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: 'Trắc nghiệm',
  vocabulary: 'Từ vựng',
  grammar: 'Ngữ pháp',
  reading: 'Đọc hiểu',
  fill_blank: 'Điền khuyết',
  sentence_transformation: 'Biến đổi câu',
  true_false: 'Đúng / Sai',
  mixed: 'Tổng hợp',
};

export interface QuestionOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface QuestionVersion {
  version: number;
  status: QuestionStatus;
  updatedAt: string;
  updatedBy: string;
  note?: string;
}

export interface QuestionReviewRecord {
  id: string;
  reviewerId: string;
  reviewerName: string;
  decision: 'Approved' | 'Rejected';
  reason?: string;
  reviewedAt: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  content: string;
  imageUrl?: string;
  options: QuestionOption[];
  correctAnswer?: string;
  acceptedAnswers?: string[];
  keyword?: string;
  passage?: string;
  explanation: string;
  difficulty: Difficulty;
  topic: string;
  bookId?: string;
  chapterId?: string;
  unitId?: string;
  tags: string[];
  sourcePage?: string;
  status: QuestionStatus;
  createdBy: string;
  createdByName: string;
  reviewerId?: string;
  reviewerName?: string;
  reviewReason?: string;
  reviewedAt?: string;
  updatedAt: string;
  version: number;
  versions: QuestionVersion[];
  reviewHistory: QuestionReviewRecord[];
  deleted: boolean;
  timesUsed: number;
}

export type QuizMode =
  | 'unit'
  | 'topic'
  | 'vocabulary'
  | 'grammar'
  | 'reading'
  | 'mixed'
  | 'assignment';

export interface Quiz {
  id: string;
  title: string;
  description: string;
  mode: QuizMode;
  bookId?: string;
  chapterId?: string;
  unitId?: string;
  topic?: string;
  questionType: QuestionType | 'mixed';
  difficulty?: Difficulty;
  questionIds: string[];
  timeLimitMinutes?: number;
  maxAttempts: number;
  allowRetry: boolean;
  showAnswers: boolean;
  passingScore: number;
  classIds: string[];
  createdBy: string;
  createdByName: string;
  createdAt: string;
  status: 'draft' | 'published' | 'archived';
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  questionIds: string[];
  totalPoints: number;
  maxAttempts: number;
  startAt: string;
  endAt: string;
  autoSubmit: boolean;
  showAnswers: boolean;
  shuffle: boolean;
  rules: string[];
  classIds: string[];
  createdBy: string;
  createdByName: string;
  createdAt: string;
  status: 'draft' | 'published' | 'archived';
}

export type AttemptStatus = 'in_progress' | 'submitted' | 'auto_submitted';

export interface AttemptAnswer {
  questionId: string;
  selectedOptionId?: string;
  textAnswer?: string;
  markedForReview: boolean;
  correct: boolean | null;
  earnedPoints: number;
}

export interface AssessmentAttempt {
  id: string;
  kind: 'quiz' | 'exam';
  refId: string;
  title: string;
  studentId: string;
  studentName: string;
  classId: string;
  classCode: string;
  questionIds: string[];
  answers: AttemptAnswer[];
  startedAt: string;
  submittedAt?: string;
  timeSpentSeconds: number;
  durationLimitMinutes?: number;
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  accuracy: number;
  status: AttemptStatus;
}

export function getExamPhase(exam: Exam, now: Date = new Date()): 'upcoming' | 'open' | 'closed' {
  const start = new Date(exam.startAt).getTime();
  const end = new Date(exam.endAt).getTime();
  const current = now.getTime();
  if (current < start) return 'upcoming';
  if (current > end) return 'closed';
  return 'open';
}
