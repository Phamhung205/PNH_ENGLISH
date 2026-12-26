import type {
  BookProgressDto,
  LeaderboardEntryDto,
  LessonOutlineDto,
  StudentDashboardDto,
} from '@/types/dashboard';

export const SCORE_WEIGHTS = {
  quiz: 0.5,
  writing: 0.3,
  accuracy: 0.2,
} as const;

export function calculateWeightedScore(
  quizScore: number,
  writingScore: number,
  accuracyScore: number
): number {
  const total =
    quizScore * SCORE_WEIGHTS.quiz +
    writingScore * SCORE_WEIGHTS.writing +
    accuracyScore * SCORE_WEIGHTS.accuracy;
  return Number(total.toFixed(1));
}

function buildLeaderboardEntry(
  params: Omit<LeaderboardEntryDto, 'totalScore'>
): LeaderboardEntryDto {
  return {
    ...params,
    totalScore: calculateWeightedScore(
      params.quizScore,
      params.writingScore,
      params.accuracyScore
    ),
  };
}

function buildLessonOutlines(
  prefix: string,
  total: number,
  completedCount: number,
  topics: string[]
): LessonOutlineDto[] {
  return Array.from({ length: total }, (_, idx) => ({
    id: `${prefix}-les-${idx + 1}`,
    title: `Bài ${idx + 1}: ${topics[idx % topics.length]}`,
    durationMinutes: 8 + ((idx * 3) % 9),
    completed: idx < completedCount,
  }));
}

function buildBookProgress(
  params: Omit<BookProgressDto, 'completedLessons' | 'progressPercent' | 'lessons'> & {
    completedCount: number;
    topics: string[];
  }
): BookProgressDto {
  const lessons = buildLessonOutlines(
    params.id,
    params.totalLessons,
    params.completedCount,
    params.topics
  );
  const completedLessons = lessons.filter((l) => l.completed).length;
  const progressPercent = Math.round(
    (completedLessons / Math.max(1, params.totalLessons)) * 100
  );

  return {
    id: params.id,
    bookTitle: params.bookTitle,
    currentUnit: params.currentUnit,
    unitSummary: params.unitSummary,
    completedLessons,
    totalLessons: params.totalLessons,
    progressPercent,
    estimatedMinutesLeft: params.estimatedMinutesLeft,
    lastAccessedLabel: params.lastAccessedLabel,
    targetRoute: params.targetRoute,
    lessons,
  };
}

const ENG101_DASHBOARD: StudentDashboardDto = {
  classId: 'cls-eng101',
  streakDays: 9,
  dailyGoalPercent: 78,
  stats: [
    {
      id: 'total_quizzes',
      label: 'Total Quizzes',
      value: '24',
      unit: 'bài',
      description: 'Đã hoàn thành trong học kỳ này',
      trendLabel: '+4 tuần này',
      trendDirection: 'up',
    },
    {
      id: 'average_score',
      label: 'Average Score',
      value: '8.6',
      unit: '/ 10',
      description: 'Điểm trung bình các bài Quiz',
      trendLabel: '+0.4 điểm',
      trendDirection: 'up',
    },
    {
      id: 'writing_score',
      label: 'Writing Score',
      value: '8.2',
      unit: '/ 10',
      description: 'Đánh giá trung bình kỹ năng Writing',
      trendLabel: '+0.3 điểm',
      trendDirection: 'up',
    },
    {
      id: 'vocabulary_count',
      label: 'Vocabulary',
      value: '428',
      unit: 'từ',
      description: 'Từ vựng học thuật đã ghi nhớ',
      trendLabel: '+36 từ mới',
      trendDirection: 'up',
    },
  ],
  progress: {
    weekly: [
      { label: 'T2', quizPerformance: 76, writingPerformance: 72, vocabularyCount: 18 },
      { label: 'T3', quizPerformance: 81, writingPerformance: 75, vocabularyCount: 24 },
      { label: 'T4', quizPerformance: 79, writingPerformance: 78, vocabularyCount: 20 },
      { label: 'T5', quizPerformance: 85, writingPerformance: 80, vocabularyCount: 30 },
      { label: 'T6', quizPerformance: 88, writingPerformance: 82, vocabularyCount: 26 },
      { label: 'T7', quizPerformance: 84, writingPerformance: 84, vocabularyCount: 34 },
      { label: 'CN', quizPerformance: 90, writingPerformance: 86, vocabularyCount: 28 },
    ],
    monthly: [
      { label: 'Tuần 1', quizPerformance: 74, writingPerformance: 70, vocabularyCount: 82 },
      { label: 'Tuần 2', quizPerformance: 79, writingPerformance: 75, vocabularyCount: 96 },
      { label: 'Tuần 3', quizPerformance: 84, writingPerformance: 80, vocabularyCount: 118 },
      { label: 'Tuần 4', quizPerformance: 88, writingPerformance: 84, vocabularyCount: 132 },
    ],
  },
  continueLearning: [
    buildBookProgress({
      id: 'book-eng101-1',
      bookTitle: 'Academic English Foundation',
      currentUnit: 'Unit 4: Cohesion & Paragraph Flow',
      unitSummary:
        'Thực hành liên kết đoạn văn học thuật bằng từ nối logic, đại từ thay thế và cấu trúc câu chủ đề rõ ràng.',
      completedCount: 7,
      totalLessons: 10,
      estimatedMinutesLeft: 18,
      lastAccessedLabel: 'Học cách đây 2 giờ',
      targetRoute: '/learning-books',
      topics: [
        'Topic Sentences in Academic Paragraphs',
        'Cohesive Devices & Transition Signals',
        'Reference Words & Lexical Chains',
        'Developing Supporting Evidence',
        'Paragraph Unity Practice',
      ],
    }),
    buildBookProgress({
      id: 'book-eng101-2',
      bookTitle: 'Essential Academic Vocabulary B1–B2',
      currentUnit: 'Unit 6: Technology & Higher Education',
      unitSummary:
        'Mở rộng vốn từ vựng học thuật về chuyển đổi số giáo dục, nghiên cứu đại học và kỹ năng phản biện.',
      completedCount: 9,
      totalLessons: 12,
      estimatedMinutesLeft: 12,
      lastAccessedLabel: 'Học hôm qua',
      targetRoute: '/learning-books',
      topics: [
        'Digital Learning Collocations',
        'Research & Methodology Verbs',
        'Academic Word List Sublist 4',
        'Context Clues & Word Formation',
      ],
    }),
    buildBookProgress({
      id: 'book-eng101-3',
      bookTitle: 'Practical Grammar for University Students',
      currentUnit: 'Unit 3: Complex Clauses & Inversion',
      unitSummary:
        'Làm chủ mệnh đề quan hệ rút gọn, câu điều kiện hỗn hợp và đảo ngữ nhấn mạnh trong văn viết trang trọng.',
      completedCount: 4,
      totalLessons: 10,
      estimatedMinutesLeft: 25,
      lastAccessedLabel: 'Học 3 ngày trước',
      targetRoute: '/learning-books',
      topics: [
        'Reduced Relative Clauses',
        'Participle Clauses in Formal Prose',
        'Negative Inversion Patterns',
        'Mixed Conditionals Review',
      ],
    }),
  ],
  upcomingAssignments: [
    {
      id: 'asg-1',
      title: 'Quiz Unit 4: Academic Collocations',
      type: 'Quiz',
      classCode: 'ENG101-A',
      dueDateIso: '2026-12-26T23:59:00',
      dueLabel: 'Ngày mai · 23:59',
      status: 'due_soon',
      durationOrLimit: '15 phút · 20 câu',
      description:
        'Kiểm tra khả năng kết hợp từ học thuật (collocations) và từ nối trong đoạn văn Unit 4.',
    },
    {
      id: 'asg-2',
      title: 'Opinion Essay: AI in University Classrooms',
      type: 'Writing',
      classCode: 'ENG101-A',
      dueDateIso: '2026-12-28T21:00:00',
      dueLabel: '28/12 · 21:00',
      status: 'in_progress',
      durationOrLimit: '250–300 từ',
      description:
        'Viết bài luận ngắn trình bày quan điểm về việc ứng dụng AI hỗ trợ học tập trong giảng đường đại học.',
    },
    {
      id: 'asg-3',
      title: 'Midterm Listening & Reading Mock Exam',
      type: 'Exam',
      classCode: 'ENG101-A',
      dueDateIso: '2026-12-30T19:00:00',
      dueLabel: '30/12 · 19:00',
      status: 'not_started',
      durationOrLimit: '60 phút · Giám sát',
      description:
        'Bài thi thử giữa kỳ gồm 2 phần Nghe hiểu và Đọc hiểu học thuật theo chuẩn đầu ra B1–B2.',
    },
  ],
  leaderboardTop5: [
    buildLeaderboardEntry({
      studentId: 'stu-top-1',
      rank: 1,
      studentName: 'Phạm Khánh Linh',
      studentCode: 'SV2210119',
      quizScore: 95,
      writingScore: 91,
      accuracyScore: 94,
    }),
    buildLeaderboardEntry({
      studentId: 'stu-top-2',
      rank: 2,
      studentName: 'Trần Gia Huy',
      studentCode: 'SV2210305',
      quizScore: 92,
      writingScore: 88,
      accuracyScore: 90,
    }),
    buildLeaderboardEntry({
      studentId: 'stu-top-3',
      rank: 3,
      studentName: 'Võ Ngọc Minh Thư',
      studentCode: 'SV2210248',
      quizScore: 90,
      writingScore: 87,
      accuracyScore: 88,
    }),
    buildLeaderboardEntry({
      studentId: 'stu-top-4',
      rank: 4,
      studentName: 'Lê Hoàng Phúc',
      studentCode: 'SV2210512',
      quizScore: 88,
      writingScore: 85,
      accuracyScore: 87,
    }),
    buildLeaderboardEntry({
      studentId: 'stu-top-5',
      rank: 5,
      studentName: 'Đặng Bảo Châu',
      studentCode: 'SV2210604',
      quizScore: 87,
      writingScore: 84,
      accuracyScore: 86,
    }),
  ],
  currentUserStanding: buildLeaderboardEntry({
    studentId: 'stu-2026-01',
    rank: 7,
    studentName: 'Nguyễn Minh Anh',
    studentCode: 'SV2210482',
    quizScore: 86,
    writingScore: 82,
    accuracyScore: 85,
    isCurrentUser: true,
  }),
  recentActivities: [
    {
      id: 'act-1',
      type: 'ai_feedback',
      title: 'Nhận nhận xét từ AI cho bài Writing #2',
      detail: 'AI đề xuất nâng cấp 4 cụm từ nối học thuật ở đoạn thân bài.',
      timestampLabel: '25 phút trước',
      highlightBadge: 'Band 8.2',
      targetRoute: '/writing',
    },
    {
      id: 'act-2',
      type: 'quiz_completed',
      title: 'Hoàn thành Quiz: Relative Clauses & Modifiers',
      detail: 'Đạt 18/20 câu đúng với độ chính xác 90%.',
      timestampLabel: '2 giờ trước',
      highlightBadge: '9.0 điểm',
      targetRoute: '/quiz',
    },
    {
      id: 'act-3',
      type: 'vocabulary_learned',
      title: 'Ôn tập 24 từ vựng chủ đề Research Methods',
      detail: 'Hoàn tất phiên Spaced Repetition ngày thứ 9 liên tiếp.',
      timestampLabel: 'Hôm qua · 20:40',
      highlightBadge: '+24 từ',
      targetRoute: '/vocabulary',
    },
    {
      id: 'act-4',
      type: 'lesson_completed',
      title: 'Hoàn thành Bài 7 — Academic English Foundation',
      detail: 'Unit 4: Topic Sentences & Supporting Evidence.',
      timestampLabel: 'Hôm qua · 16:15',
      targetRoute: '/learning-books',
    },
    {
      id: 'act-5',
      type: 'writing_submitted',
      title: 'Nộp bài Writing: Remote Learning Benefits',
      detail: 'Đã gửi tới ThS. Trần Hoàng Nam để chấm điểm rubric.',
      timestampLabel: '2 ngày trước',
      highlightBadge: '286 từ',
      targetRoute: '/writing',
    },
  ],
};

const ENG204_DASHBOARD: StudentDashboardDto = {
  ...ENG101_DASHBOARD,
  classId: 'cls-eng204',
  streakDays: 12,
  dailyGoalPercent: 85,
  stats: [
    {
      id: 'total_quizzes',
      label: 'Total Quizzes',
      value: '18',
      unit: 'bài',
      description: 'Reading & IELTS Vocabulary Drills',
      trendLabel: '+3 tuần này',
      trendDirection: 'up',
    },
    {
      id: 'average_score',
      label: 'Average Score',
      value: '8.9',
      unit: '/ 10',
      description: 'Điểm trung bình Reading Quiz',
      trendLabel: '+0.6 điểm',
      trendDirection: 'up',
    },
    {
      id: 'writing_score',
      label: 'Writing Score',
      value: '7.8',
      unit: '/ 10',
      description: 'IELTS Task 1 & Task 2 trung bình',
      trendLabel: '+0.2 điểm',
      trendDirection: 'up',
    },
    {
      id: 'vocabulary_count',
      label: 'Vocabulary',
      value: '560',
      unit: 'từ',
      description: 'Từ vựng IELTS Academic C1',
      trendLabel: '+42 từ mới',
      trendDirection: 'up',
    },
  ],
  continueLearning: [
    buildBookProgress({
      id: 'book-eng204-1',
      bookTitle: 'IELTS Academic Writing Mastery',
      currentUnit: 'Unit 5: Data Comparison in Task 1',
      unitSummary:
        'Phân tích xu hướng biểu đồ kết hợp, cách chọn điểm nổi bật và ngôn ngữ so sánh số liệu chuẩn Band 7.5+.',
      completedCount: 8,
      totalLessons: 10,
      estimatedMinutesLeft: 14,
      lastAccessedLabel: 'Học cách đây 1 giờ',
      targetRoute: '/learning-books',
      topics: [
        'Overview Paragraph Formula',
        'Comparing Trends & Proportions',
        'Process & Map Vocabulary',
        'Task 1 Accuracy Checklist',
      ],
    }),
    buildBookProgress({
      id: 'book-eng204-2',
      bookTitle: 'IELTS Reading True/False/Not Given',
      currentUnit: 'Unit 3: Inference & Author Tone',
      unitSummary:
        'Phân biệt thông tin sai lệch (False) và không được nhắc tới (Not Given) thông qua từ khóa định vị nhanh.',
      completedCount: 5,
      totalLessons: 8,
      estimatedMinutesLeft: 20,
      lastAccessedLabel: 'Học hôm qua',
      targetRoute: '/learning-books',
      topics: [
        'Scanning Qualifying Adverbs',
        'Paraphrase Recognition',
        'Author Claim vs Fact',
      ],
    }),
  ],
  upcomingAssignments: [
    {
      id: 'asg-204-1',
      title: 'IELTS Task 2: Urbanization & Sustainability',
      type: 'Writing',
      classCode: 'ENG204-B',
      dueDateIso: '2026-12-27T22:00:00',
      dueLabel: '27/12 · 22:00',
      status: 'due_soon',
      durationOrLimit: '250+ từ · 40 phút',
      description:
        'Viết bài luận Problem-Solution về tốc độ đô thị hóa và giải pháp phát triển bền vững.',
    },
    {
      id: 'asg-204-2',
      title: 'Reading Passage 3: Cognitive Science',
      type: 'Quiz',
      classCode: 'ENG204-B',
      dueDateIso: '2026-12-29T23:59:00',
      dueLabel: '29/12 · 23:59',
      status: 'not_started',
      durationOrLimit: '20 phút · 14 câu',
      description:
        'Luyện đọc bài học thuật chuyên sâu dạng Matching Headings và Summary Completion.',
    },
  ],
  leaderboardTop5: [
    buildLeaderboardEntry({
      studentId: 'stu-204-1',
      rank: 1,
      studentName: 'Trần Gia Huy',
      studentCode: 'SV2210305',
      quizScore: 94,
      writingScore: 89,
      accuracyScore: 92,
    }),
    buildLeaderboardEntry({
      studentId: 'stu-2026-01',
      rank: 2,
      studentName: 'Nguyễn Minh Anh',
      studentCode: 'SV2210482',
      quizScore: 89,
      writingScore: 84,
      accuracyScore: 91,
      isCurrentUser: true,
    }),
    buildLeaderboardEntry({
      studentId: 'stu-204-3',
      rank: 3,
      studentName: 'Phạm Khánh Linh',
      studentCode: 'SV2210119',
      quizScore: 88,
      writingScore: 85,
      accuracyScore: 87,
    }),
    buildLeaderboardEntry({
      studentId: 'stu-204-4',
      rank: 4,
      studentName: 'Ngô Thanh Tùng',
      studentCode: 'SV2210771',
      quizScore: 86,
      writingScore: 80,
      accuracyScore: 85,
    }),
    buildLeaderboardEntry({
      studentId: 'stu-204-5',
      rank: 5,
      studentName: 'Hoàng Diệu My',
      studentCode: 'SV2210819',
      quizScore: 84,
      writingScore: 81,
      accuracyScore: 83,
    }),
  ],
  currentUserStanding: buildLeaderboardEntry({
    studentId: 'stu-2026-01',
    rank: 2,
    studentName: 'Nguyễn Minh Anh',
    studentCode: 'SV2210482',
    quizScore: 89,
    writingScore: 84,
    accuracyScore: 91,
    isCurrentUser: true,
  }),
};

const ENG302_DASHBOARD: StudentDashboardDto = {
  ...ENG101_DASHBOARD,
  classId: 'cls-eng302',
  streakDays: 6,
  dailyGoalPercent: 64,
  stats: [
    {
      id: 'total_quizzes',
      label: 'Total Quizzes',
      value: '14',
      unit: 'bài',
      description: 'Technical Reading & Terminology',
      trendLabel: '+2 tuần này',
      trendDirection: 'up',
    },
    {
      id: 'average_score',
      label: 'Average Score',
      value: '8.4',
      unit: '/ 10',
      description: 'Điểm Quiz chuyên ngành CNTT',
      trendLabel: 'Ổn định',
      trendDirection: 'neutral',
    },
    {
      id: 'writing_score',
      label: 'Writing Score',
      value: '8.5',
      unit: '/ 10',
      description: 'Technical Documentation & Specs',
      trendLabel: '+0.5 điểm',
      trendDirection: 'up',
    },
    {
      id: 'vocabulary_count',
      label: 'Vocabulary',
      value: '315',
      unit: 'từ',
      description: 'Thuật ngữ Software & Cloud',
      trendLabel: '+28 từ mới',
      trendDirection: 'up',
    },
  ],
};

export const MOCK_STUDENT_DASHBOARDS: Record<string, StudentDashboardDto> = {
  'cls-eng101': ENG101_DASHBOARD,
  'cls-eng204': ENG204_DASHBOARD,
  'cls-eng302': ENG302_DASHBOARD,
};

export function getStudentDashboardMock(classId: string): StudentDashboardDto {
  const source = MOCK_STUDENT_DASHBOARDS[classId] ?? ENG101_DASHBOARD;
  return JSON.parse(JSON.stringify(source)) as StudentDashboardDto;
}
