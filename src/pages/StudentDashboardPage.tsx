import { useMemo, useState } from 'react';
import { BookOpen, RefreshCw, Search, X } from 'lucide-react';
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
  Button,
  CardSkeleton,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  TableSkeleton,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useLayout } from '@/contexts/LayoutContext';
import { useStudentDashboard } from '@/hooks/useStudentDashboard';

function DashboardSkeleton() {
  return (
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
  );
}

export function StudentDashboardPage() {
  const { user, activeClass, classesStatus, classesError, reloadClasses } = useAuth();
  const { searchQuery, setSearchQuery } = useLayout();

  const {
    data,
    isLoading,
    isMutating,
    error,
    reload,
    toggleLesson,
    changeAssignmentStatus,
  } = useStudentDashboard(activeClass?.id ?? '');

  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(
    null
  );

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

  /* ---- Class-level states (no active class assigned) ---- */
  const classesLoading = classesStatus === 'idle' || classesStatus === 'loading';
  const showClassStates = !activeClass;

  return (
    <div className="space-y-6 animate-fade-in">
      {showClassStates ? (
        classesLoading ? (
          <DashboardSkeleton />
        ) : classesStatus === 'error' ? (
          <ErrorState
            title="Không thể tải danh sách lớp học"
            description={classesError ?? 'Không tải được lớp học của bạn.'}
            errorCode="CLASSES_ERROR"
            onRetry={() => void reloadClasses()}
          />
        ) : (
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title="Bạn chưa được xếp vào lớp học nào"
            description="Khi quản trị viên xếp bạn vào một lớp, dữ liệu Dashboard sẽ hiển thị tại đây."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => void reloadClasses()}
              >
                Tải lại
              </Button>
            }
          />
        )
      ) : (
        <>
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
          {isLoading && <DashboardSkeleton />}

          {/* Error State */}
          {!isLoading && error && (
            <ErrorState
              title="Không thể tải dữ liệu Student Dashboard"
              description={error}
              errorCode="DASHBOARD_ERROR"
              onRetry={() => void reload()}
            />
          )}

          {/* Loaded Content */}
          {!isLoading && !error && data && user && activeClass && (
            <>
              {/* A. Welcome Section */}
              <WelcomeSection
                user={user}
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

              {/* Refresh action */}
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void reload()}
                  leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                >
                  Làm mới
                </Button>
              </div>
            </>
          )}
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
