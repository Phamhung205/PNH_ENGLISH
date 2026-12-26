import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  ClipboardCheck,
  PenTool,
  Layers,
  TrendingUp,
  Trophy,
  Bell,
  UserCircle,
  Users,
  FileCheck2,
  Database,
  GraduationCap,
  ListChecks,
  BarChart3,
  Cpu,
  ScrollText,
  Settings,
  UserCog,
  Library,
  Sparkles,
} from 'lucide-react';
import type { NavGroup, NavItem, UserRole } from '@/types';

const ALL_ROLES: UserRole[] = ['STUDENT', 'TEACHER', 'ADMIN'];
const STAFF: UserRole[] = ['TEACHER', 'ADMIN'];
const ADMIN_ONLY: UserRole[] = ['ADMIN'];
const STUDENT_ONLY: UserRole[] = ['STUDENT'];

export const NAVIGATION_GROUPS: NavGroup[] = [
  {
    id: 'learning',
    label: 'Không gian học tập',
    roles: STUDENT_ONLY,
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        path: '/student/dashboard',
        icon: LayoutDashboard,
        roles: STUDENT_ONLY,
        description: 'Tổng quan hoạt động học tập, mục tiêu tuần và tiến độ cá nhân.',
      },
      {
        id: 'learning-books',
        label: 'Learning Books',
        path: '/student/learning-books',
        icon: BookOpen,
        roles: STUDENT_ONLY,
        description: 'Giáo trình số, tài liệu đọc hiểu và bài giảng theo học phần.',
      },
      {
        id: 'quiz',
        label: 'Quiz',
        path: '/student/quiz',
        icon: HelpCircle,
        roles: STUDENT_ONLY,
        description: 'Luyện tập trắc nghiệm theo Unit, chủ đề và từ vựng.',
      },
      {
        id: 'exams',
        label: 'Exams',
        path: '/student/exams',
        icon: ClipboardCheck,
        roles: STUDENT_ONLY,
        description: 'Kỳ thi đánh giá năng lực, thi giữa kỳ và mô phỏng chuẩn đầu ra.',
      },
      {
        id: 'writing',
        label: 'Writing',
        path: '/student/writing',
        icon: PenTool,
        roles: STUDENT_ONLY,
        description: 'Thực hành viết học thuật và nhận phản hồi AI chi tiết.',
      },
      {
        id: 'vocabulary',
        label: 'Vocabulary',
        path: '/student/vocabulary',
        icon: Layers,
        roles: STUDENT_ONLY,
        description: 'Hệ thống từ vựng học thuật, flashcards và ôn tập ngắt quãng.',
      },
    ],
  },
  {
    id: 'progress',
    label: 'Tiến độ & Cộng đồng',
    roles: STUDENT_ONLY,
    items: [
      {
        id: 'progress',
        label: 'Progress',
        path: '/student/progress',
        icon: TrendingUp,
        roles: STUDENT_ONLY,
        description: 'Theo dõi mục tiêu điểm số, chuỗi ngày học và kỹ năng thành phần.',
      },
      {
        id: 'classes',
        label: 'Classes',
        path: '/student/classes',
        icon: GraduationCap,
        roles: STUDENT_ONLY,
        description: 'Danh sách lớp học phần đang tham gia và giảng viên phụ trách.',
      },
      {
        id: 'assignments',
        label: 'Assignments',
        path: '/student/assignments',
        icon: ListChecks,
        roles: STUDENT_ONLY,
        description: 'Bài tập được giao, hạn nộp và trạng thái hoàn thành.',
      },
      {
        id: 'leaderboard',
        label: 'Class Leaderboard',
        path: '/student/leaderboard',
        icon: Trophy,
        roles: STUDENT_ONLY,
        description: 'Bảng xếp hạng thi đua tích cực trong lớp học phần.',
      },
    ],
  },
  {
    id: 'teaching',
    label: 'Giảng dạy',
    roles: STAFF,
    items: [
      {
        id: 'teacher-dashboard',
        label: 'Dashboard',
        path: '/teacher/dashboard',
        icon: LayoutDashboard,
        roles: STAFF,
        description: 'Tổng quan lớp học, bài cần chấm và mức độ hoạt động của sinh viên.',
      },
      {
        id: 'teacher-classes',
        label: 'Class Management',
        path: '/teacher/classes',
        icon: Users,
        roles: STAFF,
        description: 'Quản lý lớp được phân công, danh sách sinh viên và tiến độ.',
      },
      {
        id: 'teacher-assignments',
        label: 'Assignments',
        path: '/teacher/assignments',
        icon: ListChecks,
        roles: STAFF,
        description: 'Giao bài Quiz, Writing và Exam cho lớp phụ trách.',
      },
      {
        id: 'teacher-question-bank',
        label: 'Question Bank',
        path: '/teacher/question-bank',
        icon: Database,
        roles: STAFF,
        description: 'Ngân hàng câu hỏi trong phạm vi giảng dạy — tạo và chỉnh sửa.',
      },
      {
        id: 'teacher-review',
        label: 'Question Review',
        path: '/teacher/review',
        icon: FileCheck2,
        roles: STAFF,
        description: 'Duyệt hoặc từ chối câu hỏi đang chờ trong phạm vi phụ trách.',
      },
      {
        id: 'teacher-writing-review',
        label: 'Writing Review',
        path: '/teacher/writing-review',
        icon: PenTool,
        roles: STAFF,
        description: 'Chấm điểm bài viết, giữ điểm AI riêng và gửi nhận xét.',
      },
      {
        id: 'teacher-reports',
        label: 'Reports',
        path: '/teacher/reports',
        icon: BarChart3,
        roles: STAFF,
        description: 'Báo cáo kết quả học tập và phân tích điểm số của lớp.',
      },
      {
        id: 'teacher-leaderboard',
        label: 'Leaderboard',
        path: '/teacher/leaderboard',
        icon: Trophy,
        roles: STAFF,
        description: 'Bảng xếp hạng thi đua giữa các lớp được phân công.',
      },
    ],
  },
  {
    id: 'admin-people',
    label: 'Người dùng & Lớp',
    roles: ADMIN_ONLY,
    items: [
      {
        id: 'admin-dashboard',
        label: 'Dashboard',
        path: '/admin/dashboard',
        icon: LayoutDashboard,
        roles: ADMIN_ONLY,
        description: 'Tổng quan toàn hệ thống ENGLISH HUB.',
      },
      {
        id: 'admin-users',
        label: 'User Management',
        path: '/admin/users',
        icon: Users,
        roles: ADMIN_ONLY,
        description: 'Quản lý tài khoản sinh viên, giảng viên và quản trị viên.',
      },
      {
        id: 'admin-roles',
        label: 'Role Management',
        path: '/admin/roles',
        icon: UserCog,
        roles: ADMIN_ONLY,
        description: 'Phân quyền và mô tả quyền hạn theo vai trò.',
      },
      {
        id: 'admin-classes',
        label: 'Class Management',
        path: '/admin/classes',
        icon: GraduationCap,
        roles: ADMIN_ONLY,
        description: 'Quản lý lớp học phần, phân công giảng viên trên toàn trường.',
      },
    ],
  },
  {
    id: 'admin-content',
    label: 'Học liệu & Ngân hàng câu hỏi',
    roles: ADMIN_ONLY,
    items: [
      {
        id: 'admin-books',
        label: 'Book Management',
        path: '/admin/books',
        icon: Library,
        roles: ADMIN_ONLY,
        description: 'Quản lý giáo trình, chương và Unit học tập.',
      },
      {
        id: 'admin-question-bank',
        label: 'Question Bank',
        path: '/admin/question-bank',
        icon: Database,
        roles: ADMIN_ONLY,
        badge: 'New',
        description: 'Ngân hàng câu hỏi toàn hệ thống — CRUD, duyệt, import và phiên bản.',
      },
      {
        id: 'admin-quizzes',
        label: 'Quiz Management',
        path: '/admin/quizzes',
        icon: HelpCircle,
        roles: ADMIN_ONLY,
        description: 'Quản lý toàn bộ Quiz, trạng thái và cấu hình làm bài.',
      },
      {
        id: 'admin-exams',
        label: 'Exam Management',
        path: '/admin/exams',
        icon: ClipboardCheck,
        roles: ADMIN_ONLY,
        description: 'Quản lý đề thi, thời gian mở/đóng và quy chế thi.',
      },
    ],
  },
  {
    id: 'admin-system',
    label: 'Hệ thống',
    roles: ADMIN_ONLY,
    items: [
      {
        id: 'admin-ai-processing',
        label: 'AI Processing',
        path: '/admin/ai-processing',
        icon: Cpu,
        roles: ADMIN_ONLY,
        description: 'Hàng đợi xử lý tài liệu, sinh câu hỏi và chấm Writing mô phỏng.',
      },
      {
        id: 'admin-ai-settings',
        label: 'AI Settings',
        path: '/admin/ai-settings',
        icon: Sparkles,
        roles: ADMIN_ONLY,
        description: 'Cấu hình rubric AI, ngưỡng tin cậy và prompt template.',
      },
      {
        id: 'admin-notifications',
        label: 'System Notifications',
        path: '/admin/notifications',
        icon: Bell,
        roles: ADMIN_ONLY,
        description: 'Gửi thông báo tới toàn hệ thống, nhóm vai trò hoặc lớp.',
      },
      {
        id: 'admin-audit',
        label: 'Audit Logs',
        path: '/admin/audit-logs',
        icon: ScrollText,
        roles: ADMIN_ONLY,
        description: 'Nhật ký hoạt động và truy vết thao tác quản trị.',
      },
      {
        id: 'admin-settings',
        label: 'System Settings',
        path: '/admin/settings',
        icon: Settings,
        roles: ADMIN_ONLY,
        description: 'Cấu hình chung, thương hiệu, học tập và thông báo.',
      },
      {
        id: 'admin-leaderboard',
        label: 'Leaderboard',
        path: '/admin/leaderboard',
        icon: Trophy,
        roles: ADMIN_ONLY,
        description: 'Xếp hạng thi đua toàn hệ thống theo tuần.',
      },
    ],
  },
  {
    id: 'account',
    label: 'Cá nhân',
    roles: ALL_ROLES,
    items: [
      {
        id: 'notifications',
        label: 'Notifications',
        path: '/notifications',
        icon: Bell,
        roles: ALL_ROLES,
        description: 'Trung tâm thông báo học tập, hạn nộp bài và cập nhật từ giảng viên.',
      },
      {
        id: 'profile',
        label: 'Profile',
        path: '/profile',
        icon: UserCircle,
        roles: ALL_ROLES,
        description: 'Hồ sơ cá nhân và thông tin lớp học.',
      },
      {
        id: 'settings',
        label: 'Settings',
        path: '/settings',
        icon: Settings,
        roles: ALL_ROLES,
        description: 'Tùy chọn giao diện, ngôn ngữ và thông báo.',
      },
    ],
  },
];

export function getNavigationForRole(role: UserRole): NavGroup[] {
  return NAVIGATION_GROUPS.filter((group) => group.roles.includes(role))
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.roles.includes(role)),
    }))
    .filter((group) => group.items.length > 0);
}

export function getAllNavItems(): NavItem[] {
  return NAVIGATION_GROUPS.flatMap((group) => group.items);
}

export function findNavItemByPath(pathname: string): NavItem | undefined {
  return getAllNavItems().find(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`)
  );
}

/** Home route for a role — used after login / role switch / root redirect. */
export function getRoleHome(role: UserRole): string {
  if (role === 'ADMIN') return '/admin/dashboard';
  if (role === 'TEACHER') return '/teacher/dashboard';
  return '/student/dashboard';
}
