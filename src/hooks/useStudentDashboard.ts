import { useCallback, useEffect, useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { dashboardService } from '@/services/dashboardService';
import type { AssignmentStatus, StudentDashboardDto } from '@/types/dashboard';

export function useStudentDashboard(classId: string) {
  const { showToast } = useToast();
  const [data, setData] = useState<StudentDashboardDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await dashboardService.getStudentDashboard(classId);
        setData(result);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Không thể tải dữ liệu Dashboard.';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [classId]
  );

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const toggleLesson = useCallback(
    async (bookId: string, lessonId: string) => {
      setIsMutating(true);
      try {
        const result = await dashboardService.toggleLessonCompletion(
          classId,
          bookId,
          lessonId
        );
        setData(result.data);
        if (result.completedLessonTitle) {
          showToast({
            variant: result.isCompleted ? 'success' : 'info',
            title: result.isCompleted
              ? 'Đã hoàn thành bài học'
              : 'Đã bỏ đánh dấu hoàn thành',
            description: result.completedLessonTitle,
          });
        }
      } finally {
        setIsMutating(false);
      }
    },
    [classId, showToast]
  );

  const changeAssignmentStatus = useCallback(
    async (assignmentId: string, nextStatus: AssignmentStatus) => {
      setIsMutating(true);
      try {
        const updated = await dashboardService.updateAssignmentStatus(
          classId,
          assignmentId,
          nextStatus
        );
        setData(updated);
        const label =
          nextStatus === 'completed'
            ? 'Đã đánh dấu hoàn thành bài tập'
            : nextStatus === 'in_progress'
              ? 'Đã lưu trạng thái đang thực hiện'
              : 'Đã cập nhật trạng thái bài tập';
        showToast({
          variant: nextStatus === 'completed' ? 'success' : 'info',
          title: label,
          description: 'Tiến độ đã được lưu trên máy chủ.',
        });
      } finally {
        setIsMutating(false);
      }
    },
    [classId, showToast]
  );

  const resetDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const fresh = await dashboardService.resetStudentDashboard(classId);
      setData(fresh);
      showToast({
        variant: 'info',
        title: 'Đã làm mới Dashboard',
        description: 'Dữ liệu tiến độ của lớp hiện tại đã được tải lại từ máy chủ.',
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Không thể làm mới Dashboard.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [classId, showToast]);

  return {
    data,
    isLoading,
    isMutating,
    error,
    reload: loadDashboard,
    toggleLesson,
    changeAssignmentStatus,
    resetDashboard,
  };
}
