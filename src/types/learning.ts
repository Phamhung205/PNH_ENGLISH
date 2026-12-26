import type { ActivityType } from './dashboard';

export interface ProgressMetrics {
  totalLearningHours: number;
  completedQuizzes: number;
  averageQuizScore: number;
  averageWritingScore: number;
  vocabularyLearned: number;
  accuracyRate: number;
}

export interface ProgressChartPoint {
  label: string;
  quiz: number;
  writing: number;
  vocabulary: number;
}

export interface LearningActivity {
  id: string;
  type: ActivityType;
  title: string;
  detail: string;
  timestampIso: string;
  timestampLabel: string;
  targetRoute?: string;
  highlightBadge?: string;
}

export interface LeaderboardEntry {
  studentId: string;
  rank: number;
  studentName: string;
  studentCode: string;
  avatarUrl?: string;
  quizScore: number;
  writingScore: number;
  accuracyScore: number;
  totalScore: number;
  isCurrentUser?: boolean;
}

export interface LeaderboardSnapshot {
  id: string;
  classId: string;
  classCode: string;
  weekLabel: string;
  weekStart: string;
  weekEnd: string;
  entries: LeaderboardEntry[];
}

/**
 * Weighted weekly score: Quiz 50% + Writing 30% + Accuracy 20%.
 * Missing component groups are re-normalized across available groups (not defaulted to 0).
 */
export function calculateWeeklyScore(
  quizScore: number | null,
  writingScore: number | null,
  accuracyScore: number | null
): number {
  const parts: Array<{ value: number; weight: number }> = [];
  if (quizScore !== null && !Number.isNaN(quizScore)) parts.push({ value: quizScore, weight: 0.5 });
  if (writingScore !== null && !Number.isNaN(writingScore))
    parts.push({ value: writingScore, weight: 0.3 });
  if (accuracyScore !== null && !Number.isNaN(accuracyScore))
    parts.push({ value: accuracyScore, weight: 0.2 });

  if (parts.length === 0) return 0;
  const totalWeight = parts.reduce((sum, part) => sum + part.weight, 0);
  const weighted = parts.reduce((sum, part) => sum + part.value * part.weight, 0);
  return Math.round((weighted / totalWeight) * 10) / 10;
}
