export type TrendDirection = 'up' | 'down' | 'neutral';

export type ProgressPeriod = 'weekly' | 'monthly';

export type AssignmentType = 'Quiz' | 'Writing' | 'Exam';

export type AssignmentStatus =
  | 'not_started'
  | 'in_progress'
  | 'due_soon'
  | 'completed';

export type ActivityType =
  | 'quiz_completed'
  | 'writing_submitted'
  | 'vocabulary_learned'
  | 'lesson_completed'
  | 'ai_feedback';

/**
 * Designed to map cleanly to ASP.NET Core Web API DTOs (SQL Server backed).
 */
export interface StatMetricDto {
  id: 'total_quizzes' | 'average_score' | 'writing_score' | 'vocabulary_count';
  label: string;
  value: string;
  unit?: string;
  description: string;
  trendLabel: string;
  trendDirection: TrendDirection;
}

export interface ProgressSeriesPointDto {
  label: string;
  quizPerformance: number; // 0 - 100 scale
  writingPerformance: number; // 0 - 100 scale
  vocabularyCount: number; // words learned in period
}

export interface LessonOutlineDto {
  id: string;
  title: string;
  durationMinutes: number;
  completed: boolean;
}

export interface BookProgressDto {
  id: string;
  bookTitle: string;
  currentUnit: string;
  unitSummary: string;
  completedLessons: number;
  totalLessons: number;
  progressPercent: number;
  estimatedMinutesLeft: number;
  lastAccessedLabel: string;
  targetRoute: string;
  lessons: LessonOutlineDto[];
}

export interface UpcomingAssignmentDto {
  id: string;
  title: string;
  type: AssignmentType;
  classCode: string;
  dueDateIso: string;
  dueLabel: string;
  status: AssignmentStatus;
  durationOrLimit: string;
  description: string;
}

export interface LeaderboardEntryDto {
  studentId: string;
  rank: number;
  studentName: string;
  studentCode: string;
  avatarUrl?: string;
  quizScore: number; // 0 - 100 (weight 50%)
  writingScore: number; // 0 - 100 (weight 30%)
  accuracyScore: number; // 0 - 100 (weight 20%)
  totalScore: number; // weighted score
  isCurrentUser?: boolean;
}

export interface RecentActivityDto {
  id: string;
  type: ActivityType;
  title: string;
  detail: string;
  timestampLabel: string;
  highlightBadge?: string;
  targetRoute?: string;
}

export interface StudentDashboardDto {
  classId: string;
  streakDays: number;
  dailyGoalPercent: number;
  stats: StatMetricDto[];
  progress: Record<ProgressPeriod, ProgressSeriesPointDto[]>;
  continueLearning: BookProgressDto[];
  upcomingAssignments: UpcomingAssignmentDto[];
  leaderboardTop5: LeaderboardEntryDto[];
  currentUserStanding: LeaderboardEntryDto;
  recentActivities: RecentActivityDto[];
}
