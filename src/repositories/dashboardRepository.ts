import { getStudentDashboardMock } from '@/mock/studentDashboard';
import type { StudentDashboardDto } from '@/types/dashboard';

export interface IDashboardRepository {
  fetchStudentDashboard(classId: string): Promise<StudentDashboardDto>;
  saveStudentDashboard(
    classId: string,
    data: StudentDashboardDto
  ): Promise<StudentDashboardDto>;
  resetStudentDashboard(classId: string): Promise<StudentDashboardDto>;
}

const STORAGE_PREFIX = 'english_hub_mock_dashboard_v1_';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

/**
 * Local Mock implementation of IDashboardRepository.
 * Replace this class with an ApiDashboardRepository (ASP.NET Core Web API) in Phase 2.
 */
class MockDashboardRepository implements IDashboardRepository {
  async fetchStudentDashboard(classId: string): Promise<StudentDashboardDto> {
    await delay(180);
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${classId}`);
      if (raw) {
        try {
          return JSON.parse(raw) as StudentDashboardDto;
        } catch {
          window.localStorage.removeItem(`${STORAGE_PREFIX}${classId}`);
        }
      }
    }
    return getStudentDashboardMock(classId);
  }

  async saveStudentDashboard(
    classId: string,
    data: StudentDashboardDto
  ): Promise<StudentDashboardDto> {
    await delay(90);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        `${STORAGE_PREFIX}${classId}`,
        JSON.stringify(data)
      );
    }
    return data;
  }

  async resetStudentDashboard(classId: string): Promise<StudentDashboardDto> {
    await delay(120);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(`${STORAGE_PREFIX}${classId}`);
    }
    return getStudentDashboardMock(classId);
  }
}

export const dashboardRepository: IDashboardRepository =
  new MockDashboardRepository();
