import { apiClient } from './apiClient';
import type {
  BookLearningState,
  ProgressChartPoint,
  ProgressMetrics,
  LearningActivity,
} from '@/types';
import type { ProgressPeriod } from '@/types/dashboard';

/** Per-book learning state (completed units, current unit, progress %). */
export const learningProgressService = {
  getBookState: (bookId: string) =>
    apiClient.get<BookLearningState | null>(`/progress/books/${bookId}`),

  saveBookState: (state: BookLearningState) =>
    apiClient.put<BookLearningState>(`/progress/books/${state.bookId}`, state),
};

/** Aggregate progress analytics for dashboards / reports. */
export const progressService = {
  getMetrics: (query?: { classId?: string; studentId?: string }) =>
    apiClient.get<ProgressMetrics>('/progress/metrics', {
      query: query as Record<string, string | undefined>,
    }),

  getChart: (period: ProgressPeriod, query?: { classId?: string }) =>
    apiClient.list<ProgressChartPoint>('/progress/chart', {
      query: { period, ...query } as Record<string, string | undefined>,
    }),

  getActivities: (query?: { classId?: string; limit?: number }) =>
    apiClient.list<LearningActivity>('/progress/activities', {
      query: query as Record<string, string | number | undefined>,
    }),
};
