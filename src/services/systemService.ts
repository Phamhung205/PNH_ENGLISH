import { apiClient } from './apiClient';
import type { AiJob, AuditLogEntry, AiSettings, SystemSettings } from '@/types';

export const auditService = {
  list: (query?: { actor?: string; action?: string; entity?: string }) =>
    apiClient.list<AuditLogEntry>('/audit-logs', {
      query: query as Record<string, string | undefined>,
    }),

  create: (entry: Omit<AuditLogEntry, 'id'> & { id?: string }) =>
    apiClient.post<AuditLogEntry>('/audit-logs', entry),

  remove: (id: string) => apiClient.delete(`/audit-logs/${id}`),
};

export const aiJobService = {
  list: (query?: { status?: string; type?: string }) =>
    apiClient.list<AiJob>('/ai-jobs', { query: query as Record<string, string | undefined> }),

  getById: (id: string) => apiClient.get<AiJob>(`/ai-jobs/${id}`),

  create: (job: Omit<AiJob, 'id'> & { id?: string }) => apiClient.post<AiJob>('/ai-jobs', job),

  update: (id: string, patch: Partial<AiJob>) => apiClient.patch<AiJob>(`/ai-jobs/${id}`, patch),
};

export const settingsService = {
  getSystem: () => apiClient.get<SystemSettings>('/settings/system'),

  updateSystem: (settings: SystemSettings) =>
    apiClient.put<SystemSettings>('/settings/system', settings),

  getAi: () => apiClient.get<AiSettings>('/settings/ai'),

  updateAi: (settings: AiSettings) => apiClient.put<AiSettings>('/settings/ai', settings),
};

/** Teacher/Admin reporting aggregates. */
export const reportService = {
  getClassOverview: (classId: string) =>
    apiClient.get<Record<string, unknown>>(`/reports/classes/${classId}/overview`),
};
