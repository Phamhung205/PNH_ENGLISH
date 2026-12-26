import { useMemo, useState } from 'react';
import { ArrowRight, ListChecks } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Table,
  TableSkeleton,
  Tabs,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import {
  attemptRepository,
  essayRepository,
  examRepository,
  quizRepository,
  writingTaskRepository,
} from '@/repositories';
import { getExamPhase } from '@/types';
import type { AssignmentStatus, AssignmentType } from '@/types';

const DUE_SOON_DAYS = 3;

interface AssignmentItem {
  id: string;
  title: string;
  type: AssignmentType;
  dueIso?: string;
  dueLabel: string;
  status: AssignmentStatus;
  meta: string;
  route: string;
}

const TYPE_VARIANT: Record<AssignmentType, 'primary' | 'cyan' | 'warning'> = {
  Quiz: 'primary',
  Writing: 'cyan',
  Exam: 'warning',
};

const STATUS_META: Record<
  AssignmentStatus,
  { label: string; variant: 'default' | 'primary' | 'warning' | 'success' }
> = {
  not_started: { label: 'Chưa bắt đầu', variant: 'default' },
  in_progress: { label: 'Đang làm', variant: 'primary' },
  due_soon: { label: 'Sắp đến hạn', variant: 'warning' },
  completed: { label: 'Hoàn thành', variant: 'success' },
};

function isDueSoon(iso?: string): boolean {
  if (!iso) return false;
  const diff = new Date(iso).getTime() - Date.now();
  return diff > 0 && diff <= DUE_SOON_DAYS * 24 * 60 * 60 * 1000;
}

function formatDue(iso?: string): string {
  if (!iso) return 'Không có hạn';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Không có hạn';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function AssignmentsPage() {
  const navigate = useNavigate();
  const {
    user,
    activeClass,
    classesStatus,
    classesError,
    reloadClasses,
  } = useAuth();
  const [tab, setTab] = useState<'all' | AssignmentType>('all');
  const studentId = user?.id ?? '';

  const {
    items: tasks,
    isLoading: tasksLoading,
    error: tasksError,
    reload: reloadTasks,
  } = useCollection(writingTaskRepository);
  const {
    items: quizzes,
    isLoading: quizzesLoading,
    error: quizzesError,
    reload: quizzesReload,
  } = useCollection(quizRepository);
  const {
    items: exams,
    isLoading: examsLoading,
    error: examsError,
    reload: examsReload,
  } = useCollection(examRepository);
  const {
    items: essays,
    isLoading: essaysLoading,
    error: essaysError,
    reload: essaysReload,
  } = useCollection(essayRepository);
  const {
    items: attempts,
    isLoading: attemptsLoading,
    error: attemptsError,
    reload: attemptsReload,
  } = useCollection(attemptRepository);

  const isLoading =
    tasksLoading || quizzesLoading || examsLoading || essaysLoading || attemptsLoading;
  const loadError =
    tasksError ?? quizzesError ?? examsError ?? essaysError ?? attemptsError;

  const items = useMemo<AssignmentItem[]>(() => {
    const result: AssignmentItem[] = [];
    if (!activeClass) return result;

    tasks
      .filter((task) => task.source === 'assignment' && task.classId === activeClass.id)
      .forEach((task) => {
        const essay = essays.find(
          (item) => item.taskId === task.id && item.studentId === studentId
        );
        let status: AssignmentStatus = 'not_started';
        if (essay) {
          status = essay.status === 'draft' ? 'in_progress' : 'completed';
        } else if (isDueSoon(task.dueDateIso)) {
          status = 'due_soon';
        }
        result.push({
          id: task.id,
          title: task.title,
          type: 'Writing',
          dueIso: task.dueDateIso,
          dueLabel: formatDue(task.dueDateIso),
          status,
          meta: `${task.minWords}–${task.maxWords} từ${task.timeLimitMinutes ? ` · ${task.timeLimitMinutes} phút` : ''}`,
          route: `/student/writing/${task.id}`,
        });
      });

    quizzes
      .filter((quiz) => quiz.status === 'published' && quiz.classIds.includes(activeClass.id))
      .forEach((quiz) => {
        const attempt = attempts.find(
          (item) => item.kind === 'quiz' && item.refId === quiz.id && item.studentId === studentId
        );
        let status: AssignmentStatus = 'not_started';
        if (attempt) {
          status = attempt.status === 'in_progress' ? 'in_progress' : 'completed';
        }
        result.push({
          id: quiz.id,
          title: quiz.title,
          type: 'Quiz',
          dueLabel: 'Không có hạn',
          status,
          meta: `${quiz.questionIds.length} câu${quiz.timeLimitMinutes ? ` · ${quiz.timeLimitMinutes} phút` : ''}`,
          route: `/student/quiz/${quiz.id}`,
        });
      });

    exams
      .filter((exam) => exam.status === 'published' && exam.classIds.includes(activeClass.id))
      .forEach((exam) => {
        const phase = getExamPhase(exam);
        const attempt = attempts.find(
          (item) => item.kind === 'exam' && item.refId === exam.id && item.studentId === studentId
        );
        let status: AssignmentStatus = 'not_started';
        if (attempt && attempt.status !== 'in_progress') {
          status = 'completed';
        } else if (attempt && attempt.status === 'in_progress') {
          status = 'in_progress';
        } else if (phase === 'open' && isDueSoon(exam.endAt)) {
          status = 'due_soon';
        }
        result.push({
          id: exam.id,
          title: exam.title,
          type: 'Exam',
          dueIso: exam.endAt,
          dueLabel: formatDue(exam.endAt),
          status,
          meta: `${exam.durationMinutes} phút · ${exam.totalPoints} điểm`,
          route: `/student/exams/${exam.id}`,
        });
      });

    return result.sort((a, b) => {
      const aTime = a.dueIso ? new Date(a.dueIso).getTime() : Infinity;
      const bTime = b.dueIso ? new Date(b.dueIso).getTime() : Infinity;
      return aTime - bTime;
    });
  }, [tasks, quizzes, exams, essays, attempts, activeClass, studentId]);

  const counts = useMemo(
    () => ({
      all: items.length,
      Quiz: items.filter((item) => item.type === 'Quiz').length,
      Writing: items.filter((item) => item.type === 'Writing').length,
      Exam: items.filter((item) => item.type === 'Exam').length,
    }),
    [items]
  );

  const filtered = useMemo(
    () => (tab === 'all' ? items : items.filter((item) => item.type === tab)),
    [items, tab]
  );

  const columns: TableColumn<AssignmentItem>[] = [
    {
      key: 'title',
      header: 'Bài tập',
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900 dark:text-slate-100">{row.title}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">{row.meta}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Loại',
      render: (row) => (
        <Badge variant={TYPE_VARIANT[row.type]} size="sm">
          {row.type}
        </Badge>
      ),
    },
    {
      key: 'due',
      header: 'Hạn nộp',
      render: (row) => (
        <span className="text-sm text-slate-500 dark:text-slate-400">{row.dueLabel}</span>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) => (
        <Badge variant={STATUS_META[row.status].variant} size="sm">
          {STATUS_META[row.status].label}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: (row) => (
        <Button
          variant={row.status === 'completed' ? 'ghost' : 'primary'}
          size="sm"
          rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
          onClick={() => navigate(row.route)}
        >
          {row.status === 'completed' ? 'Xem lại' : 'Làm bài'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Assignments"
        description={
          activeClass
            ? `Bài tập được giao cho lớp ${activeClass.code} — Quiz, Writing và Exam kèm hạn nộp.`
            : 'Bài tập được giao cho lớp học của bạn — Quiz, Writing và Exam kèm hạn nộp.'
        }
        badge={<Badge variant="primary">{counts.all} bài tập</Badge>}
      />

      {!activeClass ? (
        classesStatus === 'error' ? (
          <ErrorState
            title="Không thể tải danh sách lớp học"
            description={classesError ?? 'Không tải được lớp học của bạn.'}
            errorCode="CLASSES_ERROR"
            onRetry={() => void reloadClasses()}
          />
        ) : classesStatus === 'idle' || classesStatus === 'loading' ? (
          <TableSkeleton rows={5} />
        ) : (
          <EmptyState
            icon={<ListChecks className="h-6 w-6" />}
            title="Chưa có lớp học"
            description="Bạn chưa được xếp vào lớp học nào nên chưa có bài tập được giao."
          />
        )
      ) : (
        <>
          <Tabs
            items={[
              { id: 'all', label: 'Tất cả', badge: counts.all },
              { id: 'Quiz', label: 'Quiz', badge: counts.Quiz },
              { id: 'Writing', label: 'Writing', badge: counts.Writing },
              { id: 'Exam', label: 'Exam', badge: counts.Exam },
            ]}
            activeTab={tab}
            onChange={(id) => setTab(id as 'all' | AssignmentType)}
            variant="pills"
          />

          {isLoading ? (
            <TableSkeleton rows={5} />
          ) : loadError ? (
            <ErrorState
              title="Không thể tải bài tập"
              description={loadError}
              onRetry={() => {
                void reloadTasks();
                void quizzesReload();
                void examsReload();
                void essaysReload();
                void attemptsReload();
              }}
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<ListChecks className="h-6 w-6" />}
              title="Chưa có bài tập"
              description="Lớp hiện tại chưa có bài tập nào ở mục này."
            />
          ) : (
            <Table columns={columns} data={filtered} rowKey={(row) => row.id} />
          )}
        </>
      )}
    </div>
  );
}
