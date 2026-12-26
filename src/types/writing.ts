export type WritingType =
  | 'paragraph'
  | 'essay'
  | 'email'
  | 'sentence_transformation'
  | 'topic';

export type WritingSource = 'practice' | 'assignment';

export type WritingStatus =
  | 'draft'
  | 'submitted'
  | 'ai_graded'
  | 'teacher_graded'
  | 'returned';

export const WRITING_STATUS_LABELS: Record<WritingStatus, string> = {
  draft: 'Bản nháp',
  submitted: 'Đã nộp',
  ai_graded: 'AI đã chấm',
  teacher_graded: 'GV đã chấm',
  returned: 'Đã trả bài',
};

export const WRITING_TYPE_LABELS: Record<WritingType, string> = {
  paragraph: 'Đoạn văn',
  essay: 'Bài luận',
  email: 'Email',
  sentence_transformation: 'Biến đổi câu',
  topic: 'Viết theo chủ đề',
};

export interface WritingTask {
  id: string;
  title: string;
  type: WritingType;
  prompt: string;
  instructions: string[];
  minWords: number;
  maxWords: number;
  timeLimitMinutes?: number;
  suggestedOutline?: string[];
  sampleAnswer?: string;
  source: WritingSource;
  classId?: string;
  dueDateIso?: string;
  createdBy: string;
  createdAt: string;
}

export type AiCriterionKey =
  | 'task_achievement'
  | 'organization'
  | 'grammar'
  | 'vocabulary'
  | 'coherence';

export interface AiCriterionScore {
  key: AiCriterionKey;
  label: string;
  score: number;
  maxScore: number;
  comment: string;
}

export interface GrammarErrorItem {
  excerpt: string;
  correction: string;
  note: string;
}

export interface VocabSuggestionItem {
  original: string;
  suggestion: string;
  note: string;
}

export interface CorrectedSentence {
  before: string;
  after: string;
}

export interface AiFeedback {
  totalScore: number;
  criteria: AiCriterionScore[];
  overallFeedback: string;
  grammarErrors: GrammarErrorItem[];
  vocabularySuggestions: VocabSuggestionItem[];
  correctedSentences: CorrectedSentence[];
  improvementAdvice: string[];
  sampleRewrite: string;
  generatedAt: string;
}

export interface TeacherReview {
  score: number;
  feedback: string;
  reviewerId: string;
  reviewerName: string;
  reviewedAt: string;
}

export interface Essay {
  id: string;
  taskId: string;
  taskTitle: string;
  studentId: string;
  studentName: string;
  classId: string;
  classCode: string;
  content: string;
  wordCount: number;
  status: WritingStatus;
  source: WritingSource;
  submittedAt?: string;
  lastSavedAt: string;
  aiFeedback?: AiFeedback;
  aiScore?: number;
  teacherReview?: TeacherReview;
  teacherScore?: number;
  finalScore: number | null;
}
