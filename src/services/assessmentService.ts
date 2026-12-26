import { apiClient } from './apiClient';
import type { AssessmentAttempt, Exam, Quiz } from '@/types';

export const quizService = {
  list: (query?: { status?: string; classId?: string; search?: string }) =>
    apiClient.list<Quiz>('/quizzes', { query: query as Record<string, string | undefined> }),

  getById: (id: string) => apiClient.get<Quiz>(`/quizzes/${id}`),

  create: (quiz: Omit<Quiz, 'id'> & { id?: string }) => apiClient.post<Quiz>('/quizzes', quiz),

  update: (id: string, patch: Partial<Quiz>) => apiClient.patch<Quiz>(`/quizzes/${id}`, patch),

  remove: (id: string) => apiClient.delete(`/quizzes/${id}`),
};

export const examService = {
  list: (query?: { status?: string; classId?: string; search?: string }) =>
    apiClient.list<Exam>('/exams', { query: query as Record<string, string | undefined> }),

  getById: (id: string) => apiClient.get<Exam>(`/exams/${id}`),

  create: (exam: Omit<Exam, 'id'> & { id?: string }) => apiClient.post<Exam>('/exams', exam),

  update: (id: string, patch: Partial<Exam>) => apiClient.patch<Exam>(`/exams/${id}`, patch),

  remove: (id: string) => apiClient.delete(`/exams/${id}`),
};

export const attemptService = {
  list: (query?: { kind?: 'quiz' | 'exam'; refId?: string; studentId?: string }) =>
    apiClient.list<AssessmentAttempt>('/attempts', {
      query: query as Record<string, string | undefined>,
    }),

  getById: (id: string) => apiClient.get<AssessmentAttempt>(`/attempts/${id}`),

  create: (attempt: Omit<AssessmentAttempt, 'id'> & { id?: string }) =>
    apiClient.post<AssessmentAttempt>('/attempts', attempt),

  update: (id: string, patch: Partial<AssessmentAttempt>) =>
    apiClient.patch<AssessmentAttempt>(`/attempts/${id}`, patch),
};
