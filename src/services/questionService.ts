import { apiClient } from './apiClient';
import type { Question } from '@/types';

export interface QuestionQuery {
  type?: string;
  status?: string;
  difficulty?: string;
  bookId?: string;
  unitId?: string;
  search?: string;
}

export const questionService = {
  list: (query?: QuestionQuery) =>
    apiClient.list<Question>('/questions', { query: query as Record<string, string | undefined> }),

  getById: (id: string) => apiClient.get<Question>(`/questions/${id}`),

  create: (question: Omit<Question, 'id'> & { id?: string }) =>
    apiClient.post<Question>('/questions', question),

  update: (id: string, patch: Partial<Question>) =>
    apiClient.patch<Question>(`/questions/${id}`, patch),

  remove: (id: string) => apiClient.delete(`/questions/${id}`),
};
