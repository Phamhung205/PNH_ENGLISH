import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  FileText,
  PenLine,
  Plus,
  UserRound,
  Users,
} from 'lucide-react';
import { PageHeader, SectionHeader, StatTile } from '@/components/common';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Table,
  TableSkeleton,
  Tabs,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import { useCollection } from '@/hooks/useCollection';
import { attemptRepository, classRepository, essayRepository, examRepository, quizRepository, writingTaskRepository } from '@/repositories';
import { describeApiError } from '@/services/apiClient';
import { classService } from '@/services/userService';
import { ACCOUNT_STATUS_LABELS } from '@/types';
import type { AccountStatus, ManagedUser } from '@/types';

const STATUS_VARIANTS: Record<AccountStatus, 'success' | 'warning' | 'danger'> = {
  active: 'success',
  locked: 'danger',
  pending: 'warning',
};

interface StudentRow extends ManagedUser {
  attemptCount: number;
  avgScore: number;
  essayCount: number;
}

export function ClassDetailPage() {
  const { classId = '' } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'overview' | 'students' | 'assignments'>('overview');

  const classes = useCollection(classRepository);
  const attempts = useCollection(attemptRepository);
  const essays = useCollection(essayRepository);
  const quizzes = useCollection(quizRepository);
  const exams = useCollection(examRepository);
  const tasks = useCollection(writingTaskRepository);

  const cls = useMemo(
    () => classes.items.find((item) => item.id === classId),
    [classes.items, classId]
  );

  const [students, setStudents] = useState<ManagedUser[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState<string | null>(null);

  const loadStudents = useCallback(async () => {
    if (!classId) {
      setStudents([]);
      setStudentsLoading(false);
      setStudentsError(null);
      return;
    }
    setStudentsLoading(true);
    setStudentsError(null);
    try {
      setStudents(await classService.listStudents(classId));
    } catch (err) {
      setStudentsError(describeApiError(err));
      setStudents([]);
    } finally {
      setStudentsLoading(false);
    }
  }, [classId]);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const classAttempts = useMemo(
    () => attempts.items.filter((item) => item.classId === classId),
    [attempts.items, classId]
  );

  const classEssays = useMemo(
    () => essays.items.filter((item) => item.classId === classId),
    [essays.items, classId]
  );

  const studentRows: StudentRow[] = useMemo(
    () =>
      students.map((student) => {
        const own = classAttempts.filter((item) => item.studentId === student.id);
        const avgScore = own.length
          ? Math.round((own.reduce((sum, item) => sum + item.score, 0) / own.length) * 10) / 10
          : 0;
        const essayCount = classEssays.filter((item) => item.studentId === student.id).length;
        return { ...student, attemptCount: own.length, avgScore, essayCount };
      }),
    [students, classAttempts, classEssays]
  );

  const classQuizzes = useMemo(
    () => quizzes.items.filter((item) => item.classIds.includes(classId)),
    [quizzes.items, classId]
  );
  const classExams = useMemo(
    () => exams.items.filter((item) => item.classIds.includes(classId)),
    [exams.items, classId]
  );
  const classTasks = useMemo(
    () => tasks.items.filter((item) => item.classId === classId),
    [tasks.items, classId]
  );

  const isLoading =
    classes.isLoading || attempts.isLoading || essays.isLoading || quizzes.isLoading || exams.isLoading || tasks.isLoading || studentsLoading;
  const error = classes.error || attempts.error || essays.error || quizzes.error || exams.error || tasks.error || studentsError;

  const reloadAll = () => {
    void classes.reload();
    void attempts.reload();
    void essays.reload();
    void quizzes.reload();
    void exams.reload();
    void tasks.reload();
    void loadStudents();
  };

  const studentColumns: TableColumn<StudentRow>[] = [
    {
      key: 'student',
      header: 'Sinh viên',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" status={row.onlineStatus} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
              {row.name}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{row.code}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) => (
        <Badge variant={STATUS_VARIANTS[row.status]} size="sm" dot>
          {ACCOUNT_STATUS_LABELS[row.status]}
        </Badge>
      ),
    },
    {
      key: 'attempts',
      header: 'Lượt làm bài',
      align: 'center',
      render: (row) => <span className="text-sm">{row.attemptCount}</span>,
    },
    {
      key: 'essays',
      header: 'Bài Writing',
      align: 'center',
      render: (row) => <span className="text-sm">{row.essayCount}</span>,
    },
    {
      key: 'score',
      header: 'Điểm TB',
      align: 'right',
      render: (row) => (
        <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
          {row.attemptCount ? row.avgScore : '—'}
        </span>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in" aria-busy="true">
        <PageHeader title="Chi tiết lớp học" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <TableSkeleton rows={5} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Chi tiết lớp học" />
        <ErrorState
          title="Không thể tải dữ liệu lớp học"
          description={error}
          errorCode="CLASS_DETAIL_ERROR"
          onRetry={reloadAll}
        />
      </div>
    );
  }

  if (!cls) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Chi tiết lớp học" />
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="Không tìm thấy lớp học"
          description={`Lớp với mã định danh "${classId}" không tồn tại hoặc đã bị xóa.`}
          action={
            <Button variant="primary" size="sm" onClick={() => navigate('/teacher/classes')}>
              Quay lại danh sách lớp
            </Button>
          }
        />
      </div>
    );
  }

  const avgClassScore = classAttempts.length
    ? Math.round((classAttempts.reduce((sum, item) => sum + item.score, 0) / classAttempts.length) * 10) / 10
    : 0;
  const completionRate = students.length
    ? Math.round((studentRows.filter((row) => row.attemptCount > 0).length / students.length) * 100)
    : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={cls.name}
        description={cls.description}
        badge={<Badge variant="cyan">{cls.code}</Badge>}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => navigate('/teacher/classes')}
            >
              Danh sách lớp
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => navigate('/teacher/assignments/create')}
            >
              Tạo bài tập
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          label="Sinh viên"
          value={students.length}
          description={cls.level}
          icon={<Users className="h-4 w-4" />}
        />
        <StatTile
          label="Điểm TB quiz"
          value={classAttempts.length ? avgClassScore : '—'}
          description={`${classAttempts.length} lượt làm bài`}
          icon={<ClipboardCheck className="h-4 w-4" />}
        />
        <StatTile
          label="Tỉ lệ tham gia"
          value={`${completionRate}%`}
          description="Sinh viên đã làm ít nhất một bài"
          icon={<UserRound className="h-4 w-4" />}
        />
      </div>

      <Tabs
        items={[
          { id: 'overview', label: 'Tổng quan' },
          { id: 'students', label: 'Sinh viên', badge: students.length },
          {
            id: 'assignments',
            label: 'Bài tập',
            badge: classQuizzes.length + classExams.length + classTasks.length,
          },
        ]}
        activeTab={tab}
        onChange={(id) => setTab(id as 'overview' | 'students' | 'assignments')}
        variant="underline"
      />

      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <Card padding="lg" className="xl:col-span-7">
            <CardHeader>
              <SectionHeader eyebrow="Thông tin" title="Hồ sơ lớp học" />
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="eh-eyebrow">Mã lớp</dt>
                  <dd className="mt-1 text-sm text-slate-800 dark:text-slate-200">{cls.code}</dd>
                </div>
                <div>
                  <dt className="eh-eyebrow">Học kỳ</dt>
                  <dd className="mt-1 text-sm text-slate-800 dark:text-slate-200">{cls.semester}</dd>
                </div>
                <div>
                  <dt className="eh-eyebrow">Giảng viên</dt>
                  <dd className="mt-1 text-sm text-slate-800 dark:text-slate-200">{cls.instructor}</dd>
                </div>
                <div>
                  <dt className="eh-eyebrow">Trình độ</dt>
                  <dd className="mt-1 text-sm text-slate-800 dark:text-slate-200">{cls.level}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card padding="lg" className="xl:col-span-5">
            <CardHeader>
              <SectionHeader eyebrow="Tóm tắt" title="Hoạt động lớp" />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-3 dark:border-slate-800">
                <span className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <ClipboardCheck className="h-4 w-4 text-brand-500" /> Quiz được giao
                </span>
                <span className="font-display font-semibold text-slate-900 dark:text-white">
                  {classQuizzes.length}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-3 dark:border-slate-800">
                <span className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <FileText className="h-4 w-4 text-cyanbrand-500" /> Đề thi được giao
                </span>
                <span className="font-display font-semibold text-slate-900 dark:text-white">
                  {classExams.length}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-3 dark:border-slate-800">
                <span className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <PenLine className="h-4 w-4 text-amber-500" /> Writing Task
                </span>
                <span className="font-display font-semibold text-slate-900 dark:text-white">
                  {classTasks.length}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'students' && (
        <Table
          columns={studentColumns}
          data={studentRows}
          rowKey={(row) => row.id}
          emptyTitle="Lớp chưa có sinh viên"
          emptyDescription="Chưa có sinh viên nào được ghi danh vào lớp học phần này."
        />
      )}

      {tab === 'assignments' && (
        <div className="space-y-6">
          <Card padding="lg">
            <CardHeader
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() => navigate('/teacher/assignments/create')}
                >
                  Giao bài mới
                </Button>
              }
            >
              <SectionHeader eyebrow="Đã giao" title="Bài tập của lớp" />
            </CardHeader>
            <CardContent className="space-y-3">
              {classQuizzes.length + classExams.length + classTasks.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  Lớp chưa được giao bài tập nào.
                </p>
              ) : (
                <>
                  {classQuizzes.map((quiz) => (
                    <div
                      key={quiz.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 px-4 py-3 dark:border-slate-800"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {quiz.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {quiz.questionIds.length} câu hỏi
                        </p>
                      </div>
                      <Badge variant="primary" size="sm">
                        Quiz
                      </Badge>
                    </div>
                  ))}
                  {classExams.map((exam) => (
                    <div
                      key={exam.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 px-4 py-3 dark:border-slate-800"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {exam.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {exam.durationMinutes} phút · {exam.questionIds.length} câu
                        </p>
                      </div>
                      <Badge variant="cyan" size="sm">
                        Exam
                      </Badge>
                    </div>
                  ))}
                  {classTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 px-4 py-3 dark:border-slate-800"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {task.minWords}–{task.maxWords} từ
                        </p>
                      </div>
                      <Badge variant="warning" size="sm">
                        Writing
                      </Badge>
                    </div>
                  ))}
                </>
              )}
            </CardContent>
          </Card>

          <Link
            to="/teacher/assignments"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            Quản lý toàn bộ bài tập <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
