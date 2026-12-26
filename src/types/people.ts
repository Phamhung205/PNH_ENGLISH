import type { UserRole } from './index';

export type AccountStatus = 'active' | 'locked' | 'pending';

export const ACCOUNT_STATUS_LABELS: Record<AccountStatus, string> = {
  active: 'Đang hoạt động',
  locked: 'Đã khóa',
  pending: 'Chờ kích hoạt',
};

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  code: string;
  department: string;
  university?: string;
  className?: string;
  avatarUrl?: string;
  status: AccountStatus;
  onlineStatus: 'online' | 'offline' | 'busy';
  lastActiveIso: string;
  createdAt: string;
}

export interface ManagedClass {
  id: string;
  code: string;
  name: string;
  semester: string;
  instructor: string;
  instructorId: string;
  level: string;
  memberCount: number;
  description: string;
  archived: boolean;
  createdAt: string;
}

export interface ClassEnrollment {
  classId: string;
  studentId: string;
  joinedAt: string;
}
