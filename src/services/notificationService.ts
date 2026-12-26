import { apiClient } from './apiClient';
import type { NotificationItem, SystemNotification } from '@/types';

export const notificationService = {
  /** Notifications for the current user. */
  list: () => apiClient.list<NotificationItem>('/notifications'),

  markRead: (id: string) => apiClient.patch(`/notifications/${id}/read`),

  markAllRead: () => apiClient.post('/notifications/read-all'),
};

/** Admin: system-wide broadcast notifications. */
export const systemNotificationService = {
  list: () => apiClient.list<SystemNotification>('/system-notifications'),

  getById: (id: string) => apiClient.get<SystemNotification>(`/system-notifications/${id}`),

  create: (item: Omit<SystemNotification, 'id'> & { id?: string }) =>
    apiClient.post<SystemNotification>('/system-notifications', item),

  update: (id: string, patch: Partial<SystemNotification>) =>
    apiClient.patch<SystemNotification>(`/system-notifications/${id}`, patch),

  remove: (id: string) => apiClient.delete(`/system-notifications/${id}`),
};
