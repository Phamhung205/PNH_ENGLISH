import { apiClient } from './apiClient';
import type { LeaderboardSnapshot } from '@/types';

export const leaderboardService = {
  /** Latest leaderboard snapshot per class (or a specific class). */
  listSnapshots: (classId?: string) =>
    apiClient.list<LeaderboardSnapshot>('/leaderboard/snapshots', {
      query: classId ? { classId } : undefined,
    }),

  getSnapshot: (classId: string) =>
    apiClient.get<LeaderboardSnapshot | null>(`/leaderboard/snapshots/${classId}`),
};
