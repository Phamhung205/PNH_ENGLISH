import { dashboardRepository } from '@/repositories/dashboardRepository';
import type {
  AssignmentStatus,
  BookProgressDto,
  RecentActivityDto,
  StudentDashboardDto,
} from '@/types/dashboard';

function recalculateBook(book: BookProgressDto): BookProgressDto {
  const completedLessons = book.lessons.filter((lesson) => lesson.completed).length;
  const totalLessons = Math.max(1, book.lessons.length);
  const progressPercent = Math.round((completedLessons / totalLessons) * 100);
  const remainingMinutes = book.lessons
    .filter((lesson) => !lesson.completed)
    .reduce((sum, lesson) => sum + lesson.durationMinutes, 0);

  return {
    ...book,
    completedLessons,
    totalLessons,
    progressPercent,
    estimatedMinutesLeft: remainingMinutes,
    lastAccessedLabel: 'Vừa cập nhật',
  };
}

function prependActivity(
  activities: RecentActivityDto[],
  next: RecentActivityDto
): RecentActivityDto[] {
  return [next, ...activities].slice(0, 6);
}

export const dashboardService = {
  async getStudentDashboard(
    classId: string,
    options?: { simulateError?: boolean }
  ): Promise<StudentDashboardDto> {
    if (options?.simulateError) {
      throw new Error(
        'Mô phỏng lỗi kết nối dữ liệu (ERR_MOCK_NETWORK). Nhấn Thử lại để khôi phục.'
      );
    }
    return dashboardRepository.fetchStudentDashboard(classId);
  },

  async toggleLessonCompletion(
    classId: string,
    bookId: string,
    lessonId: string
  ): Promise<{ data: StudentDashboardDto; completedLessonTitle?: string; isCompleted?: boolean }> {
    const current = await dashboardRepository.fetchStudentDashboard(classId);
    let completedLessonTitle: string | undefined;
    let isCompleted: boolean | undefined;
    let targetBookTitle = '';

    const updatedBooks = current.continueLearning.map((book) => {
      if (book.id !== bookId) return book;
      targetBookTitle = book.bookTitle;
      const updatedLessons = book.lessons.map((lesson) => {
        if (lesson.id !== lessonId) return lesson;
        isCompleted = !lesson.completed;
        completedLessonTitle = lesson.title;
        return { ...lesson, completed: isCompleted };
      });
      return recalculateBook({ ...book, lessons: updatedLessons });
    });

    let updatedActivities = current.recentActivities;
    let dailyGoalPercent = current.dailyGoalPercent;

    if (isCompleted && completedLessonTitle) {
      dailyGoalPercent = Math.min(100, current.dailyGoalPercent + 5);
      updatedActivities = prependActivity(current.recentActivities, {
        id: `act-${Date.now()}`,
        type: 'lesson_completed',
        title: `Hoàn thành ${completedLessonTitle}`,
        detail: `${targetBookTitle} · Cập nhật tiến độ học tập cục bộ.`,
        timestampLabel: 'Vừa xong',
        highlightBadge: '+5% mục tiêu',
        targetRoute: '/learning-books',
      });
    }

    const nextDashboard: StudentDashboardDto = {
      ...current,
      dailyGoalPercent,
      continueLearning: updatedBooks,
      recentActivities: updatedActivities,
    };

    const saved = await dashboardRepository.saveStudentDashboard(classId, nextDashboard);
    return { data: saved, completedLessonTitle, isCompleted };
  },

  async updateAssignmentStatus(
    classId: string,
    assignmentId: string,
    nextStatus: AssignmentStatus
  ): Promise<StudentDashboardDto> {
    const current = await dashboardRepository.fetchStudentDashboard(classId);
    const targetAssignment = current.upcomingAssignments.find(
      (item) => item.id === assignmentId
    );
    const wasCompleted = targetAssignment?.status === 'completed';

    const updatedAssignments = current.upcomingAssignments.map((item) =>
      item.id === assignmentId ? { ...item, status: nextStatus } : item
    );

    let updatedStats = current.stats;
    let updatedActivities = current.recentActivities;

    if (targetAssignment && nextStatus === 'completed' && !wasCompleted) {
      if (targetAssignment.type === 'Quiz') {
        updatedStats = current.stats.map((stat) => {
          if (stat.id !== 'total_quizzes') return stat;
          const numeric = Number.parseInt(stat.value, 10);
          return Number.isNaN(numeric)
            ? stat
            : { ...stat, value: String(numeric + 1) };
        });
      }

      updatedActivities = prependActivity(current.recentActivities, {
        id: `act-${Date.now()}`,
        type:
          targetAssignment.type === 'Writing'
            ? 'writing_submitted'
            : 'quiz_completed',
        title: `Hoàn thành ${targetAssignment.type}: ${targetAssignment.title}`,
        detail: `Lớp ${targetAssignment.classCode} · Đã lưu trạng thái hoàn thành.`,
        timestampLabel: 'Vừa xong',
        highlightBadge: 'Đã hoàn thành',
        targetRoute:
          targetAssignment.type === 'Writing'
            ? '/writing'
            : targetAssignment.type === 'Exam'
              ? '/exams'
              : '/quiz',
      });
    }

    const nextDashboard: StudentDashboardDto = {
      ...current,
      stats: updatedStats,
      upcomingAssignments: updatedAssignments,
      recentActivities: updatedActivities,
    };

    return dashboardRepository.saveStudentDashboard(classId, nextDashboard);
  },

  async resetStudentDashboard(classId: string): Promise<StudentDashboardDto> {
    return dashboardRepository.resetStudentDashboard(classId);
  },
};
