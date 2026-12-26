import { apiClient } from './apiClient';
import type { Book, Chapter, Unit, UnitContent } from '@/types';

export const bookService = {
  list: (query?: { search?: string; level?: string; archived?: boolean }) =>
    apiClient.list<Book>('/books', { query: query as Record<string, string | boolean | undefined> }),

  getById: (id: string) => apiClient.get<Book>(`/books/${id}`),

  create: (book: Omit<Book, 'id'> & { id?: string }) => apiClient.post<Book>('/books', book),

  update: (id: string, patch: Partial<Book>) => apiClient.patch<Book>(`/books/${id}`, patch),

  remove: (id: string) => apiClient.delete(`/books/${id}`),
};

export const chapterService = {
  list: (bookId?: string) =>
    apiClient.list<Chapter>('/chapters', { query: bookId ? { bookId } : undefined }),

  getById: (id: string) => apiClient.get<Chapter>(`/chapters/${id}`),

  create: (chapter: Omit<Chapter, 'id'> & { id?: string }) =>
    apiClient.post<Chapter>('/chapters', chapter),

  update: (id: string, patch: Partial<Chapter>) =>
    apiClient.patch<Chapter>(`/chapters/${id}`, patch),

  remove: (id: string) => apiClient.delete(`/chapters/${id}`),
};

export const unitService = {
  list: (bookId?: string) =>
    apiClient.list<Unit>('/units', { query: bookId ? { bookId } : undefined }),

  getById: (id: string) => apiClient.get<Unit>(`/units/${id}`),

  create: (unit: Omit<Unit, 'id'> & { id?: string }) => apiClient.post<Unit>('/units', unit),

  update: (id: string, patch: Partial<Unit>) => apiClient.patch<Unit>(`/units/${id}`, patch),

  remove: (id: string) => apiClient.delete(`/units/${id}`),

  /** Reference content attached to a unit (vocabulary, grammar, reading...). */
  getContent: (unitId: string) => apiClient.get<UnitContent>(`/units/${unitId}/content`),
};
