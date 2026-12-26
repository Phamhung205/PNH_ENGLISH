import { useMemo, useState } from 'react';
import { AlertTriangle, Info, RefreshCw, RotateCcw, Search, X } from 'lucide-react';
import {
  AssignmentDetailModal,
  ContinueLearning,
  LeaderboardPreview,
  LearningProgressChart,
  LearningStats,
  LessonDetailModal,
  RecentActivities,
  UpcomingAssignments,
  WelcomeSection,
} from '@/components/dashboard';
import {
  Badge,
  Button,
  CardSkeleton,
  ErrorState,
  LoadingSkeleton,
  TableSkeleton,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLayout } from '@/contexts/LayoutContext';
import { useStudentDashboard } from '@/hooks/useStudentDashboard';
import { MOCK_USERS } from '@/mock/users';

export function StudentDashboardPage() {
  const { user, role, switchRole, activeClass } = useAuth();
  const { searchQuery, setSearchQuery } = useLayout();

  const {
    data,
    isLoading,
    isMutating,
    error,
    reload,
    toggleLesson,
    changeAssignmentStatus,
    resetDemoData,
  } = useStudentDashboard(activeClass.id);

  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(
    null
  );

  const studentProfile = role === 'STUDENT' ? user : MOCK_USERS.STUDENT;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredBooks = useMemo(() => {
    if (!data) return [];
    if (!normalizedQuery) return data.continueLearning;
    return data.continueLearning.filter(
      (book) =>
        book.bookTitle.toLowerCase().includes(normalizedQuery) ||
        book.currentUnit.toLowerCase().includes(normalizedQuery)
    );
  }, [data, normalizedQuery]);

  const filteredAssignments = useMemo(() => {
    if (!data) return [];
    if (!normalizedQuery) return data.upcomingAssignments;
    return data.upcomingAssignments.filter(
      (item) =>
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.type.toLowerCase().includes(normalizedQuery)
    );
  }, [data, normalizedQuery]);

  const filteredActivities = useMemo(() => {
    if (!data) return [];
    if (!normalizedQuery) return data.recentActivities;
    return data.recentActivities.filter(
      (act) =>
        act.title.toLowerCase().includes(normalizedQuery) ||
        act.detail.toLowerCase().includes(normalizedQuery)
    );
  }, [data, normalizedQuery]);

  const selectedBook = useMemo(
    () =>
      data?.continueLearning.find((book) => book.id === selectedBookId) ?? null,
    [data, selectedBookId]
  );

  const selectedAssignment = useMemo(
    () =>
      data?.upcomingAssignments.find((item) => item.id === selectedAssignmentId) ??
      null,
    [data, selectedAssignmentId]
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {role !== 'STUDENT' && (
        <div className="flex flex-col gap-3 rounded-xl border border-brand-200 bg-brand-50/80 px-4 py-3 text-sm text-brand-900 sm:flex-row sm:items-center sm:justify-between dark:border-brand-800/70 dark:bg-brand-950/50 dark:text-brand-100">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-cyanbrand-400" />
            <p className="text-xs sm:text-sm">
              Bạn đang xem trước <strong>Student Dashboard</strong> dưới chế độ tài khoản{' '}
              <strong>{role}</strong>.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => switchRole('STUDENT')}
            className="shrink-0 self-start sm:self-auto"
          >
            Chuyển về vai trò STUDENT
          </Button>
        </div>
      )}

      {/* Global Search Active Banner */}
      {normalizedQuery && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyanbrand-200 bg-cyanbrand-50/70 px-4 py-2.5 text-xs text-cyanbrand-900 dark:border-cyanbrand-800/60 dark:bg-cyanbrand-950/40 dark:text-cyanbrand-200">
          <div className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span>
              Đang lọc nội dung Dashboard theo từ khóa:{' '}
              <strong>"{searchQuery.trim()}"</strong>
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSearchQuery('')}
            leftIcon={<X className="h-3.5 w-3.5" />}
          >
            Xóa tìm kiếm
          </Button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-6" aria-busy="true" aria-label="Đang tải Student Dashboard">
          <LoadingSkeleton variant="rectangular" className="h-44 w-full" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="space-y-6 xl:col-span-8">
              <CardSkeleton />
              <TableSkeleton rows={3} />
            </div>
            <div className="space-y-6 xl:col-span-4">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <ErrorState
          title="Không thể tải dữ liệu Student Dashboard"
          description={error}
          errorCode="MOCK_SERVICE_ERROR"
          onRetry={() => void reload()}
        />
      )}

      {/* Loaded Content */}
      {!isLoading && !error && data && (
        <>
          {/* A. Welcome Section */}
          <WelcomeSection
            user={studentProfile}
            activeClass={activeClass}
            streakDays={data.streakDays}
            dailyGoalPercent={data.dailyGoalPercent}
          />

          {/* B. Learning Overview — editorial metrics, not identical cards */}
          <LearningStats
            stats={data.stats}
            currentUserStanding={data.currentUserStanding}
          />

          {/* C. Learning Journey — full-width, image-led feature */}
          <ContinueLearning
            books={filteredBooks}
            searchActive={Boolean(normalizedQuery)}
            onClearSearch={() => setSearchQuery('')}
            onInspectBook={(book) => setSelectedBookId(book.id)}
          />

          {/* D–F. Asymmetric editorial grid (8 / 4) */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Primary column (8/12 on xl) */}
            <div className="space-y-6 xl:col-span-8">
              <LearningProgressChart progress={data.progress} />
              <UpcomingAssignments
                assignments={filteredAssignments}
                onInspectAssignment={(item) => setSelectedAssignmentId(item.id)}
              />
            </div>

            {/* Secondary column (4/12 on xl) */}
            <div className="space-y-6 xl:col-span-4">
              <LeaderboardPreview
                topStudents={data.leaderboardTop5}
                currentUserStanding={data.currentUserStanding}
                classCode={activeClass.code}
              />
              <RecentActivities activities={filteredActivities} />
            </div>
          </div>

          {/* Subtle Frontend Simulation Toolbar */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white/80 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-surface-darkcard/80 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" size="sm">
                Frontend Mock Mode
              </Badge>
              <span>
                Mọi thao tác tiến độ bài học và trạng thái bài tập được lưu cục bộ trên trình duyệt.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void reload()}
                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              >
                Làm mới (Loading)
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void reload({ simulateError: true })}
                leftIcon={<AlertTriangle className="h-3.5 w-3.5" />}
              >
                Thử Error State
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void resetDemoData()}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                Khôi phục dữ liệu mẫu
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Interactive Detail Modals */}
      <LessonDetailModal
        book={selectedBook}
        open={Boolean(selectedBook)}
        isMutating={isMutating}
        onClose={() => setSelectedBookId(null)}
        onToggleLesson={toggleLesson}
      />

      <AssignmentDetailModal
        assignment={selectedAssignment}
        open={Boolean(selectedAssignment)}
        isMutating={isMutating}
        onClose={() => setSelectedAssignmentId(null)}
        onChangeStatus={changeAssignmentStatus}
      />
    </div>
  );
}
