import { apiClient } from './apiClient';
import type { VocabProgress, VocabSet, VocabWord } from '@/types';

export const vocabWordService = {
  list: (query?: { search?: string; setId?: string }) =>
    apiClient.list<VocabWord>('/vocabulary/words', {
      query: query as Record<string, string | undefined>,
    }),

  getById: (id: string) => apiClient.get<VocabWord>(`/vocabulary/words/${id}`),

  create: (word: Omit<VocabWord, 'id'> & { id?: string }) =>
    apiClient.post<VocabWord>('/vocabulary/words', word),

  update: (id: string, patch: Partial<VocabWord>) =>
    apiClient.patch<VocabWord>(`/vocabulary/words/${id}`, patch),

  remove: (id: string) => apiClient.delete(`/vocabulary/words/${id}`),
};

export const vocabSetService = {
  list: (query?: { bookId?: string; unitId?: string }) =>
    apiClient.list<VocabSet>('/vocabulary/sets', {
      query: query as Record<string, string | undefined>,
    }),

  getById: (id: string) => apiClient.get<VocabSet>(`/vocabulary/sets/${id}`),

  create: (set: Omit<VocabSet, 'id'> & { id?: string }) =>
    apiClient.post<VocabSet>('/vocabulary/sets', set),

  update: (id: string, patch: Partial<VocabSet>) =>
    apiClient.patch<VocabSet>(`/vocabulary/sets/${id}`, patch),

  remove: (id: string) => apiClient.delete(`/vocabulary/sets/${id}`),
};

export const vocabProgressService = {
  list: () => apiClient.list<VocabProgress & { id: string }>('/vocabulary/progress'),

  getByWordId: (wordId: string) =>
    apiClient.get<VocabProgress & { id: string }>(`/vocabulary/progress/${wordId}`),

  upsert: (progress: VocabProgress & { id?: string }) =>
    apiClient.put<VocabProgress & { id: string }>('/vocabulary/progress', progress),

  remove: (id: string) => apiClient.delete(`/vocabulary/progress/${id}`),
};
