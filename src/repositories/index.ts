import { createRepository, resetAllDemoData, uid } from './mockStore';
import { MOCK_BOOKS, MOCK_CHAPTERS, MOCK_UNITS, MOCK_UNIT_CONTENTS } from '@/mock/books';
import { MOCK_QUESTIONS } from '@/mock/questions';
import { MOCK_QUIZZES, MOCK_EXAMS, MOCK_ATTEMPTS } from '@/mock/quizzes';
import { MOCK_WRITING_TASKS, MOCK_ESSAYS } from '@/mock/writing';
import { MOCK_VOCAB_WORDS, MOCK_VOCAB_SETS, MOCK_VOCAB_PROGRESS } from '@/mock/vocabulary';
import { MOCK_DIRECTORY_USERS, MOCK_MANAGED_CLASSES, MOCK_ENROLLMENTS } from '@/mock/people';
import { MOCK_AUDIT_LOGS, MOCK_AI_JOBS, MOCK_SYSTEM_NOTIFICATIONS } from '@/mock/system';
import type {
  AssessmentAttempt,
  AuditLogEntry,
  Book,
  Chapter,
  ClassEnrollment,
  Essay,
  Exam,
  ManagedClass,
  ManagedUser,
  Question,
  Quiz,
  Unit,
  UnitContent,
  VocabProgress,
  VocabSet,
  VocabWord,
  WritingTask,
  AiJob,
  SystemNotification,
} from '@/types';

/** Every domain collection is persisted to localStorage via createRepository. */
export const bookRepository = createRepository<Book>('books', MOCK_BOOKS);
export const chapterRepository = createRepository<Chapter>('chapters', MOCK_CHAPTERS);
export const unitRepository = createRepository<Unit>('units', MOCK_UNITS);

export const questionRepository = createRepository<Question>('questions', MOCK_QUESTIONS);
export const quizRepository = createRepository<Quiz>('quizzes', MOCK_QUIZZES);
export const examRepository = createRepository<Exam>('exams', MOCK_EXAMS);
export const attemptRepository = createRepository<AssessmentAttempt>('attempts', MOCK_ATTEMPTS);

export const writingTaskRepository = createRepository<WritingTask>('writing_tasks', MOCK_WRITING_TASKS);
export const essayRepository = createRepository<Essay>('essays', MOCK_ESSAYS);

export const vocabWordRepository = createRepository<VocabWord>('vocab_words', MOCK_VOCAB_WORDS);
export const vocabSetRepository = createRepository<VocabSet>('vocab_sets', MOCK_VOCAB_SETS);

export const userRepository = createRepository<ManagedUser>('users', MOCK_DIRECTORY_USERS);
export const classRepository = createRepository<ManagedClass>('classes', MOCK_MANAGED_CLASSES);
export const enrollmentRepository = createRepository<ClassEnrollment & { id: string }>(
  'enrollments',
  MOCK_ENROLLMENTS.map((item, index) => ({ id: `enr-${index + 1}`, ...item }))
);

export const auditRepository = createRepository<AuditLogEntry>('audit_logs', MOCK_AUDIT_LOGS);
export const aiJobRepository = createRepository<AiJob>('ai_jobs', MOCK_AI_JOBS);
export const systemNotificationRepository = createRepository<SystemNotification>(
  'system_notifications',
  MOCK_SYSTEM_NOTIFICATIONS
);

/** Unit content is read-only reference material (seeded, not mutated). */
export function getUnitContentMap(): Record<string, UnitContent> {
  return MOCK_UNIT_CONTENTS.reduce<Record<string, UnitContent>>((acc, content) => {
    acc[content.unitId] = content;
    return acc;
  }, {});
}

export const vocabProgressRepository = createRepository<VocabProgress & { id: string }>(
  'vocab_progress',
  MOCK_VOCAB_PROGRESS.map((item) => ({ id: item.wordId, ...item }))
);

let auditCounter = 0;

/** Append an audit entry — used by mutating operations across the app. */
export function pushAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestampIso' | 'timestampLabel'>): void {
  auditCounter += 1;
  const iso = new Date().toISOString();
  const now = new Date();
  const label = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')} · ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const items = auditRepository.list();
  items.unshift({
    id: `audit-live-${Date.now()}-${auditCounter}`,
    timestampIso: iso,
    timestampLabel: label,
    ...entry,
  });
  auditRepository.saveAll(items.slice(0, 200));
}

export function nextQuestionId(existing: Question[]): string {
  const numeric = existing
    .map((q) => Number.parseInt(q.id.replace(/[^0-9]/g, ''), 10))
    .filter((n) => !Number.isNaN(n));
  const next = (numeric.length ? Math.max(...numeric) : 0) + 1;
  return `Q-${String(next).padStart(4, '0')}`;
}

export { resetAllDemoData, uid };
