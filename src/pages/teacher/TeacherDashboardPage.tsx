import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  ClipboardCheck,
  FileText,
  HelpCircle,
  PenLine,
  Users,
} from 'lucide-react';
import { PageHeader, SectionHeader, StatTile } from '@/components/common';
import {
  Avatar,
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardSkeleton,
  ErrorState,
} from '@/components/ui';
import type { BadgeVariant } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import {
  auditRepository,
  classRepository,
  essayRepository,
  examRepository,
  questionRepository,
  quizRepository,
  writingTaskRepository,
} from '@/repositories';
import { AUDIT_ACTION_LABELS, WRITING_STATUS_LABELS } from '@/types';
import type { WritingStatus } from '@/types';

const WRITING_STATUS_VARIANTS: Record<WritingStatus, BadgeVariant> = {
  draft: 'default',
  submitted: 'warning',
  ai_graded: 'cyan',
  teacher_graded: 'success',
  returned: 'outline',
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Chào buổi sáng';
  if (hour < 14) return 'Chào buổi trưa';
  if (hour < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

const QUICK_LINKS = [
  {
    to: '/teacher/classes',
    label: 'Quản lý lớp học',
    description: 'Danh sách lớp, sinh viên và tiến độ giảng dạy.',
    icon: Users,
  },
  {
    to: '/teacher/assignments',
    label: 'Giao bài tập',
    description: 'Tạo Quiz, Exam và Writing Task cho lớp phụ trách.',
    icon: ClipboardCheck,
  },
  {
    to: '/teacher/question-bank',
    label: 'Ngân hàng câu hỏi',
    description: 'Soạn thảo và quản lý câu hỏi trong phạm vi giảng dạy.',
    icon: BookOpenCheck,
  },
  {
    to: '/teacher/reports',
    label: 'Báo cáo kết quả',
    description: 'Phân tích điểm số và mức độ hoàn thành của lớp.',
    icon: FileText,
  },
];

export function TeacherDashboardPage() {
  const { user, role } = useAuth();

  const classes = useCollection(classRepository);
  const questions = useCollection(questionRepository);
  const essays = useCollection(essayRepository);
  const quizzes = useCollection(quizRepository);
  const exams = useCollection(examRepository);
  const tasks = useCollection(writingTaskRepository);
  const audit = useCollection(auditRepository);

  const isLoading =
    classes.isLoading ||
    questions.isLoading ||
    essays.isLoading ||
    quizzes.isLoading ||
    exams.isLoading ||
    tasks.isLoading ||
    audit.isLoading;

  const error =
    classes.error ||
    questions.error ||
    essays.error ||
    quizzes.error ||
    exams.error ||
    tasks.error ||
    audit.error;

  const reloadAll = () => {
    void classes.reload();
    void questions.reload();
    void essays.reload();
    void quizzes.reload();
    void exams.reload();
    void tasks.reload();
    void audit.reload();
  };

  const totalStudents = useMemo(
    () => classes.items.reduce((sum, cls) => sum + cls.memberCount, 0),
    [classes.items]
  );

  const pendingQuestions = useMemo(
    () => questions.items.filter((item) => item.status === 'Pending' && !item.deleted),
    [questions.items]
  );

  const essaysToGrade = useMemo(
    () =>
      essays.items.filter(
        (item) => item.status === 'submitted' || item.status === 'ai_graded'
      ),
    [essays.items]
  );

  const createdAssessments = quizzes.items.length + exams.items.length;

  const recentActivity = useMemo(() => audit.items.slice(0, 6), [audit.items]);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in" aria-busy="true">
        <PageHeader
          title="Bảng điều khiển giảng dạy"
          description="Đang tổng hợp hoạt động giảng dạy của bạn..."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-4 xl:col-span-7">
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <div className="space-y-4 xl:col-span-5">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Bảng điều khiển giảng dạy" />
        <ErrorState
          title="Không thể tải dữ liệu giảng dạy"
          description={error}
          errorCode="TEACHER_DASHBOARD_ERROR"
          onRetry={reloadAll}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={`${getGreeting()}, ${user?.name ?? 'giảng viên'}`}
        description="Tổng quan lớp học, bài cần chấm và mức độ hoạt động của sinh viên trong học kỳ này."
        badge={<Badge variant="cyan">Học kỳ HK1 · 2026–2027</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Lớp phụ trách"
          value={classes.items.length}
          description="Lớp học phần đang giảng dạy"
          icon={<Users className="h-4 w-4" />}
        />
        <StatTile
          label="Sinh viên"
          value={totalStudents}
          description="Tổng số sinh viên trong các lớp"
          icon={<Users className="h-4 w-4" />}
        />
        <StatTile
          label="Câu hỏi chờ duyệt"
          value={pendingQuestions.length}
          description="Cần phê duyệt để đưa vào ngân hàng"
          icon={<HelpCircle className="h-4 w-4" />}
        />
        <StatTile
          label="Bài Writing chờ chấm"
          value={essaysToGrade.length}
          description="Bài đã nộp hoặc AI đã chấm sơ bộ"
          icon={<PenLine className="h-4 w-4" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-7">
          <Card padding="lg">
            <CardHeader
              action={
                <Link
                  to="/teacher/writing-review"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
                >
                  Xem tất cả <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            >
              <SectionHeader
                eyebrow="Cần xử lý"
                title="Bài cần chấm"
                description="Bài viết đã nộp hoặc đã được AI chấm, đang chờ giảng viên phản hồi."
              />
            </CardHeader>
            <CardContent className="space-y-3">
              {essaysToGrade.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  Không còn bài viết nào cần chấm. Bạn đã xử lý hết hàng đợi.
                </p>
              ) : (
                essaysToGrade.map((essay) => (
                  <Link
                    key={essay.id}
                    to={`/teacher/writing-review/${essay.id}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 transition-colors hover:border-brand-300 hover:bg-brand-50/40 dark:border-slate-800 dark:bg-surface-darkcard dark:hover:border-brand-700 dark:hover:bg-brand-950/20"
                  >
                    <Avatar name={essay.studentName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {essay.studentName}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {essay.taskTitle} · {essay.wordCount} từ
                      </p>
                    </div>
                    {essay.aiScore !== undefined && (
                      <span className="font-display text-sm font-semibold text-cyanbrand-600 dark:text-cyanbrand-400">
                        AI {essay.aiScore}
                      </span>
                    )}
                    <Badge variant={WRITING_STATUS_VARIANTS[essay.status]} size="sm">
                      {WRITING_STATUS_LABELS[essay.status]}
                    </Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card padding="lg">
            <CardHeader
              action={
                <Link
                  to="/teacher/review"
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
                >
                  Đi tới duyệt câu hỏi <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            >
              <SectionHeader
                eyebrow="Hàng chờ"
                title="Câu hỏi chờ duyệt"
                description="Câu hỏi do bạn soạn cần được phê duyệt trước khi dùng."
              />
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingQuestions.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  Không có câu hỏi nào đang chờ duyệt.
                </p>
              ) : (
                pendingQuestions.map((question) => (
                  <Link
                    key={question.id}
                    to="/teacher/review"
                    className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-3 transition-colors hover:border-brand-300 hover:bg-brand-50/40 dark:border-slate-800 dark:bg-surface-darkcard dark:hover:border-brand-700 dark:hover:bg-brand-950/20"
                  >
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
                      <HelpCircle className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm text-slate-800 dark:text-slate-200">
                        {question.content}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {question.id} · {question.topic}
                      </p>
                    </div>
                    <Badge variant="warning" size="sm">
                      Chờ duyệt
                    </Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-5">
          <Card padding="lg">
            <CardHeader>
              <SectionHeader
                eyebrow="Hoạt động"
                title="Gần đây"
                description="Nhật ký thao tác mới nhất trong hệ thống."
              />
            </CardHeader>
            <CardContent>
              {recentActivity.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Chưa có hoạt động nào được ghi nhận.
                </p>
              ) : (
                <ol className="relative space-y-4 border-l border-slate-200 pl-5 dark:border-slate-800">
                  {recentActivity.map((entry) => (
                    <li key={entry.id} className="relative">
                      <span
                        className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-500 ring-4 ring-white dark:ring-surface-darkcard"
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" size="sm">
                          {AUDIT_ACTION_LABELS[entry.action]}
                        </Badge>
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          {entry.timestampLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                        {entry.summary}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {entry.actor}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>

          <Card padding="lg">
            <CardHeader>
              <SectionHeader
                eyebrow="Truy cập nhanh"
                title="Lối tắt giảng dạy"
              />
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {QUICK_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="group flex flex-col gap-2 rounded-xl border border-slate-200/80 bg-white p-4 transition-colors hover:border-brand-300 hover:bg-brand-50/40 dark:border-slate-800 dark:bg-surface-darkcard dark:hover:border-brand-700 dark:hover:bg-brand-950/20"
                  >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {link.label}
                    </span>
                    <span className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {link.description}
                    </span>
                  </Link>
                );
              })}
            </CardContent>
          </Card>

          <Card variant="muted" padding="lg">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="eh-eyebrow">Quiz & Đề đã tạo</p>
                <p className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-white">
                  {createdAssessments}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {quizzes.items.length} Quiz · {exams.items.length} Đề thi ·{' '}
                  {tasks.items.length} Writing Task
                </p>
              </div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white text-brand-600 shadow-soft dark:bg-surface-darkcard dark:text-brand-400">
                <ClipboardCheck className="h-5 w-5" />
              </span>
            </div>
          </Card>
        </div>
      </div>

      <p className="text-xs text-slate-400 dark:text-slate-500">
        Đang đăng nhập với vai trò {role === 'ADMIN' ? 'Quản trị viên' : 'Giảng viên'}
        {user?.email ? ` · ${user.email}` : ''}.
      </p>
    </div>
  );
}
