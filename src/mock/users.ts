import type { UserProfile, UserRole } from '@/types';

export const MOCK_USERS: Record<UserRole, UserProfile> = {
  STUDENT: {
    id: 'stu-2026-01',
    name: 'Nguyễn Minh Anh',
    email: 'minhanh.nguyen@univ.edu.vn',
    role: 'STUDENT',
    studentCode: 'SV2210482',
    department: 'Khoa Công nghệ Thông tin · K22',
    status: 'online',
  },
  TEACHER: {
    id: 'tea-2026-02',
    name: 'ThS. Trần Hoàng Nam',
    email: 'nam.tran@univ.edu.vn',
    role: 'TEACHER',
    studentCode: 'GV-ENG-014',
    department: 'Bộ môn Tiếng Anh Học thuật',
    status: 'online',
  },
  ADMIN: {
    id: 'adm-2026-03',
    name: 'Lê Thảo Vy',
    email: 'vy.le.admin@englishhub.edu.vn',
    role: 'ADMIN',
    studentCode: 'ADM-001',
    department: 'Trung tâm Điều hành EdTech',
    status: 'busy',
  },
};
