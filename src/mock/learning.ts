import type {
  LeaderboardEntry,
  LeaderboardSnapshot,
  LearningActivity,
  ProgressChartPoint,
  ProgressMetrics,
} from '@/types';
import { calculateWeeklyScore } from '@/types';
import { MOCK_MANAGED_CLASSES, getStudentsOfClass } from './people';

const NOW = '2026-09-01T08:00:00+07:00';

export const MOCK_PROGRESS_METRICS: ProgressMetrics = {
  totalLearningHours: 42.5,
  completedQuizzes: 18,
  averageQuizScore: 79,
  averageWritingScore: 8.1,
  vocabularyLearned: 216,
  accuracyRate: 82,
};

export const MOCK_PROGRESS_WEEKLY: ProgressChartPoint[] = [
  { label: 'T2', quiz: 72, writing: 70, vocabulary: 12 },
  { label: 'T3', quiz: 78, writing: 74, vocabulary: 18 },
  { label: 'T4', quiz: 74, writing: 76, vocabulary: 14 },
  { label: 'T5', quiz: 83, writing: 79, vocabulary: 22 },
  { label: 'T6', quiz: 86, writing: 82, vocabulary: 26 },
  { label: 'T7', quiz: 81, writing: 80, vocabulary: 20 },
  { label: 'CN', quiz: 88, writing: 85, vocabulary: 30 },
];

export const MOCK_PROGRESS_MONTHLY: ProgressChartPoint[] = [
  { label: 'Tuần 1', quiz: 70, writing: 68, vocabulary: 40 },
  { label: 'Tuần 2', quiz: 76, writing: 73, vocabulary: 52 },
  { label: 'Tuần 3', quiz: 81, writing: 78, vocabulary: 61 },
  { label: 'Tuần 4', quiz: 85, writing: 82, vocabulary: 73 },
];

export const MOCK_LEARNING_ACTIVITIES: LearningActivity[] = [
  {
    id: 'act-1',
    type: 'quiz_completed',
    title: 'Hoàn thành Grammar Quiz — Passive & Modals',
    detail: 'Điểm 67% · 4/6 câu đúng',
    timestampIso: '2026-12-21T14:15:00+07:00',
    timestampLabel: '21/12 · 14:15',
    targetRoute: '/quiz/quiz-2',
    highlightBadge: '67%',
  },
  {
    id: 'act-2',
    type: 'writing_submitted',
    title: 'Nộp bài Opinion Essay — Technology in Education',
    detail: '96 từ · Đã được giảng viên chấm 8/10',
    timestampIso: '2026-12-18T20:40:00+07:00',
    timestampLabel: '18/12 · 20:40',
    targetRoute: '/writing/feedback/essay-1',
    highlightBadge: '8.0',
  },
  {
    id: 'act-3',
    type: 'ai_feedback',
    title: 'Nhận phản hồi AI cho đoạn văn Study Routine',
    detail: 'AI Score 8.2/10 · 2 gợi ý cải thiện',
    timestampIso: '2026-12-16T19:05:00+07:00',
    timestampLabel: '16/12 · 19:05',
    targetRoute: '/writing/feedback/essay-2',
    highlightBadge: 'AI',
  },
  {
    id: 'act-4',
    type: 'vocabulary_learned',
    title: 'Học 25 từ vựng chủ đề Academic',
    detail: 'Chuỗi học tập tăng lên 12 ngày',
    timestampIso: '2026-12-20T09:00:00+07:00',
    timestampLabel: '20/12 · 09:00',
    targetRoute: '/vocabulary',
  },
  {
    id: 'act-5',
    type: 'lesson_completed',
    title: 'Hoàn thành Unit: Skimming & Scanning',
    detail: 'Academic English Foundation · Chương 1',
    timestampIso: '2026-12-17T16:30:00+07:00',
    timestampLabel: '17/12 · 16:30',
    targetRoute: '/learning-books/book-1',
  },
  {
    id: 'act-6',
    type: 'quiz_completed',
    title: 'Hoàn thành Vocabulary Practice — Academic Word List',
    detail: 'Điểm 88% · 7/8 câu đúng',
    timestampIso: '2026-12-19T09:12:00+07:00',
    timestampLabel: '19/12 · 09:12',
    targetRoute: '/quiz/quiz-3',
    highlightBadge: '88%',
  },
];

function buildLeaderboard(classId: string, classCode: string, weekOffset: number, seed: number): LeaderboardSnapshot {
  const students = getStudentsOfClass(classId);
  const entries: LeaderboardEntry[] = students.map((student, index) => {
    const base = 60 + ((index * 7 + seed) % 35);
    const quizScore = Math.min(100, base + 6);
    const writingScore = Math.min(100, base + ((index + seed) % 5) - 2);
    const accuracyScore = Math.min(100, base + 3);
    const totalScore = calculateWeeklyScore(quizScore, writingScore, accuracyScore);
    return {
      studentId: student.id,
      rank: 0,
      studentName: student.name,
      studentCode: student.code,
      quizScore,
      writingScore,
      accuracyScore,
      totalScore,
      isCurrentUser: student.id === 'stu-01',
    };
  });

  entries.sort((a, b) => b.totalScore - a.totalScore);
  entries.forEach((entry, index) => {
    entry.rank = index + 1;
  });

  const weekStart = weekOffset === 0 ? '2026-12-22' : '2026-12-15';
  const weekEnd = weekOffset === 0 ? '2026-12-28' : '2026-12-21';

  return {
    id: `lb-${classId}-w${weekOffset}`,
    classId,
    classCode,
    weekLabel: weekOffset === 0 ? 'Tuần hiện tại (22/12 – 28/12)' : 'Tuần trước (15/12 – 21/12)',
    weekStart,
    weekEnd,
    entries,
  };
}

export const MOCK_LEADERBOARD_SNAPSHOTS: LeaderboardSnapshot[] =
  MOCK_MANAGED_CLASSES.flatMap((cls, index) => [
    buildLeaderboard(cls.id, cls.code, 0, index * 3),
    buildLeaderboard(cls.id, cls.code, 1, index * 3 + 5),
  ]);

export const MOCK_DEMO_TIMESTAMP = NOW;
