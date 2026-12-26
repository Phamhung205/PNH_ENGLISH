import { createApiRepository } from './apiRepository';
import {
  bookService,
  chapterService,
  unitService,
} from '@/services/contentService';
import { questionService } from '@/services/questionService';
import { attemptService, examService, quizService } from '@/services/assessmentService';
import { essayService, writingTaskService } from '@/services/writingService';
import {
  vocabProgressService,
  vocabSetService,
  vocabWordService,
} from '@/services/vocabularyService';
import { classService, enrollmentService, userService } from '@/services/userService';
import { aiJobService, auditService } from '@/services/systemService';
import { systemNotificationService } from '@/services/notificationService';
import { uid } from '@/utils/id';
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
  VocabProgress,
  VocabSet,
  VocabWord,
  WritingTask,
  AiJob,
  SystemNotification,
} from '@/types';

/**
 * Domain repositories — thin adapters over the API services in `src/services`.
 * All persistence goes to the backend; there is no localStorage fallback.
 */
export const bookRepository = createApiRepository<Book>('books', {
  list: () => bookService.list(),
  getById: (id) => bookService.getById(id),
  create: (item) => bookService.create(item),
  update: (id, patch) => bookService.update(id, patch),
  remove: (id) => bookService.remove(id),
});

export const chapterRepository = createApiRepository<Chapter>('chapters', {
  list: () => chapterService.list(),
  getById: (id) => chapterService.getById(id),
  create: (item) => chapterService.create(item),
  update: (id, patch) => chapterService.update(id, patch),
  remove: (id) => chapterService.remove(id),
});

export const unitRepository = createApiRepository<Unit>('units', {
  list: () => unitService.list(),
  getById: (id) => unitService.getById(id),
  create: (item) => unitService.create(item),
  update: (id, patch) => unitService.update(id, patch),
  remove: (id) => unitService.remove(id),
});

export const questionRepository = createApiRepository<Question>('questions', {
  list: () => questionService.list(),
  getById: (id) => questionService.getById(id),
  create: (item) => questionService.create(item),
  update: (id, patch) => questionService.update(id, patch),
  remove: (id) => questionService.remove(id),
});

export const quizRepository = createApiRepository<Quiz>('quizzes', {
  list: () => quizService.list(),
  getById: (id) => quizService.getById(id),
  create: (item) => quizService.create(item),
  update: (id, patch) => quizService.update(id, patch),
  remove: (id) => quizService.remove(id),
});

export const examRepository = createApiRepository<Exam>('exams', {
  list: () => examService.list(),
  getById: (id) => examService.getById(id),
  create: (item) => examService.create(item),
  update: (id, patch) => examService.update(id, patch),
  remove: (id) => examService.remove(id),
});

export const attemptRepository = createApiRepository<AssessmentAttempt>('attempts', {
  list: () => attemptService.list(),
  getById: (id) => attemptService.getById(id),
  create: (item) => attemptService.create(item),
  update: (id, patch) => attemptService.update(id, patch),
});

export const writingTaskRepository = createApiRepository<WritingTask>('writing_tasks', {
  list: () => writingTaskService.list(),
  getById: (id) => writingTaskService.getById(id),
  create: (item) => writingTaskService.create(item),
  update: (id, patch) => writingTaskService.update(id, patch),
  remove: (id) => writingTaskService.remove(id),
});

export const essayRepository = createApiRepository<Essay>('essays', {
  list: () => essayService.list(),
  getById: (id) => essayService.getById(id),
  create: (item) => essayService.create(item),
  update: (id, patch) => essayService.update(id, patch),
});

export const vocabWordRepository = createApiRepository<VocabWord>('vocab_words', {
  list: () => vocabWordService.list(),
  getById: (id) => vocabWordService.getById(id),
  create: (item) => vocabWordService.create(item),
  update: (id, patch) => vocabWordService.update(id, patch),
  remove: (id) => vocabWordService.remove(id),
});

export const vocabSetRepository = createApiRepository<VocabSet>('vocab_sets', {
  list: () => vocabSetService.list(),
  getById: (id) => vocabSetService.getById(id),
  create: (item) => vocabSetService.create(item),
  update: (id, patch) => vocabSetService.update(id, patch),
  remove: (id) => vocabSetService.remove(id),
});

export const userRepository = createApiRepository<ManagedUser>('users', {
  list: () => userService.list(),
  getById: (id) => userService.getById(id),
  create: (item) => userService.create(item),
  update: (id, patch) => userService.update(id, patch),
  remove: (id) => userService.remove(id),
});

export const classRepository = createApiRepository<ManagedClass>('classes', {
  list: () => classService.list(),
  getById: (id) => classService.getById(id),
  create: (item) => classService.create(item),
  update: (id, patch) => classService.update(id, patch),
  remove: (id) => classService.remove(id),
});

export const enrollmentRepository = createApiRepository<ClassEnrollment & { id: string }>(
  'enrollments',
  {
    list: () => enrollmentService.list(),
    create: (item) => enrollmentService.create(item),
    remove: (id) => enrollmentService.remove(id),
  }
);

export const auditRepository = createApiRepository<AuditLogEntry>('audit_logs', {
  list: () => auditService.list(),
  create: (item) => auditService.create(item),
  remove: (id) => auditService.remove(id),
});

export const aiJobRepository = createApiRepository<AiJob>('ai_jobs', {
  list: () => aiJobService.list(),
  getById: (id) => aiJobService.getById(id),
  create: (item) => aiJobService.create(item),
  update: (id, patch) => aiJobService.update(id, patch),
});

export const systemNotificationRepository = createApiRepository<SystemNotification>(
  'system_notifications',
  {
    list: () => systemNotificationService.list(),
    getById: (id) => systemNotificationService.getById(id),
    create: (item) => systemNotificationService.create(item),
    update: (id, patch) => systemNotificationService.update(id, patch),
    remove: (id) => systemNotificationService.remove(id),
  }
);

export const vocabProgressRepository = createApiRepository<VocabProgress & { id: string }>(
  'vocab_progress',
  {
    list: () => vocabProgressService.list(),
    getById: (id) => vocabProgressService.getByWordId(id),
    create: (item) => vocabProgressService.upsert(item),
    update: async (id, patch) => {
      const existing = await vocabProgressService.getByWordId(id).catch(() => null);
      return vocabProgressService.upsert({
        wordId: existing?.wordId ?? id,
        state: 'new',
        favorite: false,
        reviewCount: 0,
        ...existing,
        ...patch,
        id,
      });
    },
    remove: (id) => vocabProgressService.remove(id),
    saveAll: async (items) => {
      for (const item of items) {
        await vocabProgressService.upsert(item);
      }
    },
  }
);

/**
 * Append an audit entry — fire-and-forget POST to the backend.
 * Failures are swallowed so business operations are never blocked by logging.
 */
export function pushAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestampIso' | 'timestampLabel'>): void {
  const now = new Date();
  const label = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')} · ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  void auditService
    .create({
      id: uid('audit'),
      timestampIso: now.toISOString(),
      timestampLabel: label,
      ...entry,
    })
    .catch(() => undefined);
}

export function nextQuestionId(existing: Question[]): string {
  const numeric = existing
    .map((q) => Number.parseInt(q.id.replace(/[^0-9]/g, ''), 10))
    .filter((n) => !Number.isNaN(n));
  const next = (numeric.length ? Math.max(...numeric) : 0) + 1;
  return `Q-${String(next).padStart(4, '0')}`;
}

export { uid };
