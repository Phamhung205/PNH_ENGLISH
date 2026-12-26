import { apiClient } from './apiClient';
import type { Classroom, ManagedUser, UserRole } from '@/types';
import type { ManagedClass, ClassEnrollment } from '@/types/people';

export interface ManagedUserQuery {
  role?: UserRole;
  status?: string;
  search?: string;
  classId?: string;
}

export const userService = {
  list: (query?: ManagedUserQuery) =>
    apiClient.list<ManagedUser>('/users', { query: query as Record<string, string | undefined> }),

  getById: (id: string) => apiClient.get<ManagedUser>(`/users/${id}`),

  create: (user: Omit<ManagedUser, 'id'> & { id?: string }) =>
    apiClient.post<ManagedUser>('/users', user),

  update: (id: string, patch: Partial<ManagedUser>) =>
    apiClient.patch<ManagedUser>(`/users/${id}`, patch),

  remove: (id: string) => apiClient.delete(`/users/${id}`),
};

export const classService = {
  /** Classes visible to the current user (student enrollments / teacher / admin). */
  listMine: () => apiClient.list<Classroom>('/classes/me'),

  /** Admin: full managed class directory. */
  list: () => apiClient.list<ManagedClass>('/classes'),

  getById: (id: string) => apiClient.get<ManagedClass>(`/classes/${id}`),

  create: (cls: Omit<ManagedClass, 'id'> & { id?: string }) =>
    apiClient.post<ManagedClass>('/classes', cls),

  update: (id: string, patch: Partial<ManagedClass>) =>
    apiClient.patch<ManagedClass>(`/classes/${id}`, patch),

  archive: (id: string) => apiClient.patch<ManagedClass>(`/classes/${id}`, { archived: true }),

  remove: (id: string) => apiClient.delete(`/classes/${id}`),

  /** Students enrolled in a class. */
  listStudents: (classId: string) =>
    apiClient.list<ManagedUser>(`/classes/${classId}/students`),
};

export const enrollmentService = {
  list: (query?: { classId?: string; studentId?: string }) =>
    apiClient.list<ClassEnrollment & { id: string }>('/enrollments', {
      query: query as Record<string, string | undefined>,
    }),

  create: (enrollment: ClassEnrollment & { id?: string }) =>
    apiClient.post<ClassEnrollment & { id: string }>('/enrollments', enrollment),

  remove: (id: string) => apiClient.delete(`/enrollments/${id}`),
};
