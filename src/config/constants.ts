import type { UserRole } from '@/types';

export const APP_BRAND = {
  name: 'ENGLISH HUB',
  shortName: 'EH',
  slogan: 'Learn English – Practice – Improve.',
  version: 'v1.0 Foundation',
} as const;

export const STORAGE_KEYS = {
  theme: 'english_hub_theme',
  sidebarCollapsed: 'english_hub_sidebar_collapsed',
  activeRole: 'english_hub_demo_role',
  activeClassId: 'english_hub_active_class_id',
} as const;

export const ROLE_META: Record<
  UserRole,
  {
    label: string;
    shortLabel: string;
    description: string;
    badgeVariant: 'primary' | 'cyan' | 'warning';
  }
> = {
  STUDENT: {
    label: 'Sinh viên (Student)',
    shortLabel: 'STUDENT',
    description: 'Học tập, làm bài tập, thi thử và theo dõi tiến độ cá nhân.',
    badgeVariant: 'primary',
  },
  TEACHER: {
    label: 'Giảng viên (Teacher)',
    shortLabel: 'TEACHER',
    description: 'Quản lý lớp học, chấm bài Writing, tạo đề Quiz & Exams.',
    badgeVariant: 'cyan',
  },
  ADMIN: {
    label: 'Quản trị viên (Admin)',
    shortLabel: 'ADMIN',
    description: 'Điều phối hệ thống, phân quyền người dùng và học liệu toàn trường.',
    badgeVariant: 'warning',
  },
};
