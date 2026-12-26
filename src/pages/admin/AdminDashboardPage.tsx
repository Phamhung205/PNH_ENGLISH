import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Database,
  GraduationCap,
  Library,
  LogIn,
  PenLine,
  ScrollText,
  UserCog,
  Users,
} from 'lucide-react';
import {
  BarChart,
  LineChart,
  type ChartPoint,
  type ChartSeries,
} from '@/components/charts';
import { PageHeader, SectionHeader, StatTile } from '@/components/common';
import {
  Avatar,
  Badge,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  TableSkeleton,
} from '@/components/ui';
import { ROLE_META } from '@/config/constants';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import {
  attemptRepository,
  auditRepository,
  bookRepository,
  classRepository,
  essayRepository,
  questionRepository,
  userRepository,
} from '@/repositories';
import { AUDIT_ACTION_LABELS, type UserRole } from '@/types';

const COBALT = '#2e48a8';
const TEAL = '#0f9d8f';

const ROLE_ORDER: UserRole[] = ['STUDENT', 'TEACHER', 'ADMIN'];
const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function weekdayIndex(iso?: string): number | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}

export function AdminDashboardPage() {
  const { user, role } = useAuth();

  const users = useCollection(userRepository);
  const classes = useCollection(classRepository);
  const books = useCollection(bookRepository);
  const questions = useCollection(questionRepository);
  const essays = useCollection(essayRepository);
  const attempts = useCollection(attemptRepository);
  const auditLogs = useCollection(auditRepository);

  const isLoading =
    users.isLoading ||
    classes.isLoading ||
    books.isLoading ||
    questions.isLoading ||
    essays.isLoading ||
    attempts.isLoading ||
    auditLogs.isLoading;

  const error =
    users.error ??
    classes.error ??
    books.error ??
    questions.error ??
    essays.error ??
    attempts.error ??
    auditLogs.error;

  const reloadAll = () => {
    void Promise.all([
      users.reload(),
      classes.reload(),
      books.reload(),
      questions.reload(),
      essays.reload(),
      attempts.reload(),
      auditLogs.reload(),
    ]);
  };

  const activeUsers = users.items.filter((item) => item.status === 'active').length;
  const pendingEssays = useMemo(
    () =>
      essays.items.filter(
        (essay) => essay.status === 'submitted' || essay.status === 'ai_graded'
      ).length,
    [essays.items]
  );
  const recentLogins = useMemo(
    () => auditLogs.items.filter((entry) => entry.action === 'login').length,
    [auditLogs.items]
  );

  const roleBars: ChartPoint[] = useMemo(
    () =>
      ROLE_ORDER.map((roleKey) => ({
        label: ROLE_META[roleKey].shortLabel,
        count: users.items.filter((item) => item.role === roleKey).length,
      })),
    [users.items]
  );

  const barSeries: ChartSeries[] = [
    { key: 'count', label: 'Số người dùng', color: COBALT },
  ];

  const trendData: ChartPoint[] = useMemo(() => {
    const essaysByDay = [0, 0, 0, 0, 0, 0, 0];
    const attemptsByDay = [0, 0, 0, 0, 0, 0, 0];

    essays.items.forEach((essay) => {
      const idx = weekdayIndex(essay.submittedAt);
      if (idx !== null) essaysByDay[idx] += 1;
    });
    attempts.items.forEach((attempt) => {
      const idx = weekdayIndex(attempt.submittedAt ?? attempt.startedAt);
      if (idx !== null) attemptsByDay[idx] += 1;
    });

    return WEEKDAY_LABELS.map((label, index) => ({
      label,
      essays: essaysByDay[index],
      attempts: attemptsByDay[index],
    }));
  }, [essays.items, attempts.items]);

  const trendSeries: ChartSeries[] = [
    { key: 'essays', label: 'Bài viết đã nộp', color: COBALT },
    { key: 'attempts', label: 'Lượt làm bài', color: TEAL },
  ];

  const recentActivities = auditLogs.items.slice(0, 5);

  const quickLinks = [
    {
      to: '/admin/users',
      label: 'Quản lý người dùng',
      description: 'Tài khoản, vai trò và trạng thái truy cập.',
      icon: Users,
    },
    {
      to: '/admin/roles',
      label: 'Phân quyền vai trò',
      description: 'Ma trận quyền và gán vai trò cho tài khoản.',
      icon: UserCog,
    },
    {
      to: '/admin/classes',
      label: 'Quản lý lớp học',
      description: 'Học phần, giảng viên và danh sách sinh viên.',
      icon: GraduationCap,
    },
    {
      to: '/admin/books',
      label: 'Quản lý giáo trình',
      description: 'Giáo trình, chương và Unit học tập.',
      icon: Library,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={`Xin chào, ${user?.name ?? 'Quản trị viên'}`}
        description="Tổng quan toàn hệ thống ENGLISH HUB — người dùng, học liệu, hoạt động chấm chữa và truy vết quản trị."
        badge={
          role ? (
            <Badge variant={ROLE_META[role].badgeVariant} dot>
              {ROLE_META[role].label}
            </Badge>
          ) : undefined
        }
        actions={
          <Link
            to="/admin/audit-logs"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ScrollText className="h-4 w-4" />
            Nhật ký hệ thống
          </Link>
        }
      />

      {isLoading ? (
        <div className="space-y-6" aria-busy="true" aria-label="Đang tải tổng quan hệ thống">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <CardSkeleton key={index} />
            ))}
          </div>
          <TableSkeleton rows={4} />
        </div>
      ) : error ? (
        <ErrorState
          title="Không thể tải dữ liệu tổng quan"
          description={error}
          onRetry={reloadAll}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatTile
              label="Tổng người dùng"
              value={users.items.length}
              description="Toàn bộ tài khoản trong hệ thống"
              trendLabel={`${activeUsers} đang hoạt động`}
              trendDirection="up"
              icon={<Users className="h-4 w-4" />}
            />
            <StatTile
              label="Số lớp học phần"
              value={classes.items.length}
              description="Lớp đang vận hành theo học kỳ"
              icon={<GraduationCap className="h-4 w-4" />}
            />
            <StatTile
              label="Số giáo trình"
              value={books.items.length}
              description="Giáo trình số đang lưu hành"
              icon={<Library className="h-4 w-4" />}
            />
            <StatTile
              label="Câu hỏi ngân hàng"
              value={questions.items.length}
              description="Câu hỏi trên toàn hệ thống"
              icon={<Database className="h-4 w-4" />}
            />
            <StatTile
              label="Bài viết chờ chấm"
              value={pendingEssays}
              description="Writing đang đợi giảng viên duyệt"
              trendLabel={pendingEssays > 0 ? 'Cần xử lý' : 'Đã xử lý hết'}
              trendDirection={pendingEssays > 0 ? 'down' : 'neutral'}
              icon={<PenLine className="h-4 w-4" />}
            />
            <StatTile
              label="Lượt đăng nhập"
              value={recentLogins}
              description="Phiên đăng nhập ghi nhận gần đây"
              icon={<LogIn className="h-4 w-4" />}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="space-y-6 xl:col-span-8">
              <Card>
                <SectionHeader
                  eyebrow="Nhịp độ học tập"
                  title="Xu hướng hoạt động trong tuần"
                  description="Số bài viết được nộp và lượt làm bài theo từng thứ trong tuần."
                />
                <div className="mt-6">
                  <LineChart data={trendData} series={trendSeries} height={240} />
                </div>
              </Card>

              <Card>
                <SectionHeader
                  eyebrow="Cơ cấu tài khoản"
                  title="Phân bố người dùng theo vai trò"
                  description="Tỷ trọng sinh viên, giảng viên và quản trị viên trong hệ thống."
                />
                <div className="mt-6">
                  <BarChart data={roleBars} series={barSeries} height={220} />
                </div>
              </Card>
            </div>

            <div className="space-y-6 xl:col-span-4">
              <Card>
                <SectionHeader
                  as="h3"
                  eyebrow="Truy vết"
                  title="Hoạt động gần đây"
                />
                {recentActivities.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      icon={<ScrollText className="h-6 w-6" />}
                      title="Chưa có hoạt động"
                      description="Nhật ký hệ thống sẽ xuất hiện tại đây khi có thao tác quản trị."
                    />
                  </div>
                ) : (
                  <ul className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
                    {recentActivities.map((entry) => (
                      <li key={entry.id} className="flex gap-3 py-3 first:pt-0">
                        <Avatar name={entry.actor} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                              {entry.actor}
                            </span>
                            <Badge variant="outline" size="sm">
                              {AUDIT_ACTION_LABELS[entry.action]}
                            </Badge>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                            {entry.summary}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                            {entry.timestampLabel} · {entry.entity}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card>
                <SectionHeader as="h3" eyebrow="Lối vào nhanh" title="Đi tới quản trị" />
                <div className="mt-5 space-y-2">
                  {quickLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 transition-colors hover:border-brand-300 hover:bg-brand-50/40 dark:border-slate-800 dark:bg-surface-darkcard dark:hover:border-brand-700 dark:hover:bg-slate-800/60"
                      >
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                            {item.label}
                          </span>
                          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                            {item.description}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
