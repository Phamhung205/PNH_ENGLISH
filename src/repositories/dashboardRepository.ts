import { apiClient } from '@/services/apiClient';
import type { StudentDashboardDto } from '@/types/dashboard';

export interface IDashboardRepository {
  fetchStudentDashboard(classId: string): Promise<StudentDashboardDto>;
  saveStudentDashboard(
    classId: string,
    data: StudentDashboardDto
  ): Promise<StudentDashboardDto>;
  resetStudentDashboard(classId: string): Promise<StudentDashboardDto>;
}

/**
 * Backend implementation of IDashboardRepository (ASP.NET Core Web API).
 * Endpoints (conventional, to be confirmed with the backend contract):
 *   GET    /dashboard/student?classId={id}
 *   PUT    /dashboard/student            body: { classId, data }
 *   DELETE /dashboard/student?classId={id}  -> returns fresh dashboard
 * Errors propagate to the caller so the UI shows a real connection error
 * instead of fabricated dashboard data.
 */
class ApiDashboardRepository implements IDashboardRepository {
  async fetchStudentDashboard(classId: string): Promise<StudentDashboardDto> {
    const dashboard = await apiClient.get<StudentDashboardDto>('/dashboard/student', {
      query: { classId },
    });
    if (!dashboard) {
      throw new Error('Máy chủ không trả về dữ liệu Dashboard cho lớp đã chọn.');
    }
    return dashboard;
  }

  async saveStudentDashboard(
    classId: string,
    data: StudentDashboardDto
  ): Promise<StudentDashboardDto> {
    return apiClient.put<StudentDashboardDto>('/dashboard/student', { classId, data });
  }

  async resetStudentDashboard(classId: string): Promise<StudentDashboardDto> {
    const dashboard = await apiClient.delete<StudentDashboardDto>('/dashboard/student', {
      query: { classId },
    });
    if (!dashboard) {
      // Some backends return 204; re-fetch as a fallback.
      return this.fetchStudentDashboard(classId);
    }
    return dashboard;
  }
}

export const dashboardRepository: IDashboardRepository = new ApiDashboardRepository();
