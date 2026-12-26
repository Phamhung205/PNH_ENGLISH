import { apiClient } from './apiClient';
import type { Essay, WritingTask } from '@/types';

export const writingTaskService = {
  list: (query?: { classId?: string; source?: string }) =>
    apiClient.list<WritingTask>('/writing-tasks', {
      query: query as Record<string, string | undefined>,
    }),

  getById: (id: string) => apiClient.get<WritingTask>(`/writing-tasks/${id}`),

  create: (task: Omit<WritingTask, 'id'> & { id?: string }) =>
    apiClient.post<WritingTask>('/writing-tasks', task),

  update: (id: string, patch: Partial<WritingTask>) =>
    apiClient.patch<WritingTask>(`/writing-tasks/${id}`, patch),

  remove: (id: string) => apiClient.delete(`/writing-tasks/${id}`),
};

export const essayService = {
  list: (query?: { taskId?: string; studentId?: string; status?: string; classId?: string }) =>
    apiClient.list<Essay>('/essays', { query: query as Record<string, string | undefined> }),

  getById: (id: string) => apiClient.get<Essay>(`/essays/${id}`),

  create: (essay: Omit<Essay, 'id'> & { id?: string }) => apiClient.post<Essay>('/essays', essay),

  update: (id: string, patch: Partial<Essay>) => apiClient.patch<Essay>(`/essays/${id}`, patch),
};
