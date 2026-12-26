import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, History, ListChecks, Target, TrendingUp } from 'lucide-react';
import { PageHeader, StatTile } from '@/components/common';
import {
  Badge,
  Button,
  ErrorState,
  EmptyState,
  SearchInput,
  Table,
  TableSkeleton,
  Tabs,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { attemptRepository } from '@/repositories';
import type { AssessmentAttempt } from '@/types';

const STATUS_LABELS: Record<AssessmentAttempt['status'], string> = {
  in_progress: 'Đang làm',
  submitted: 'Đã nộp',
  auto_submitted: 'Tự động nộp',
};

const STATUS_VARIANT: Record<AssessmentAttempt['status'], 'default' | 'primary' | 'warning'> = {
  in_progress: 'warning',
  submitted: 'primary',
  auto_submitted: 'default',
};

function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

type HistoryTab = 'all' | 'passed' | 'failed';

export function QuizHistoryPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const studentId = user?.id ?? '';
  const { items, isLoading, error, reload } = useCollection(attemptRepository);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<HistoryTab>('all');

  const mine = useMemo(
    () =>
      items
        .filter((attempt) => attempt.kind === 'quiz' && attempt.studentId === studentId)
        .sort((a, b) => {
          const left = new Date(b.submittedAt ?? b.startedAt).getTime();
          const right = new Date(a.submittedAt ?? a.startedAt).getTime();
          return left - right;
        }),
    [items, studentId]
  );

  const stats = useMemo(() => {
    if (mine.length === 0) {
      return { count: 0, average: 0, best: 0, accuracy: 0 };
    }
    const totalScore = mine.reduce((sum, attempt) => sum + attempt.score, 0);
    const totalAccuracy = mine.reduce((sum, attempt) => sum + attempt.accuracy, 0);
    return {
      count: mine.length,
      average: Math.round(totalScore / mine.length),
      best: Math.max(...mine.map((attempt) => attempt.score)),
      accuracy: Math.round((totalAccuracy / mine.length) * 10) / 10,
    };
  }, [mine]);

  const passedCount = useMemo(
    () => mine.filter((attempt) => attempt.score >= 60).length,
    [mine]
  );
  const failedCount = mine.length - passedCount;

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return mine.filter((attempt) => {
      const matchesTab =
        tab === 'all' ||
        (tab === 'passed' && attempt.score >= 60) ||
        (tab === 'failed' && attempt.score < 60);
      const matchesQuery = !query || attempt.title.toLowerCase().includes(query);
      return matchesTab && matchesQuery;
    });
  }, [mine, tab, search]);

  const columns: TableColumn<AssessmentAttempt>[] = [
    {
      key: 'quiz',
      header: 'Quiz',
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900 dark:text-slate-100">{row.title}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">{row.classCode}</p>
        </div>
      ),
    },
    {
      key: 'submittedAt',
      header: 'Thời điểm nộp',
      render: (row) => (
        <span className="text-sm text-slate-500 dark:text-slate-400">
          {formatDateTime(row.submittedAt ?? row.startedAt)}
        </span>
      ),
    },
    {
      key: 'result',
      header: 'Kết quả đúng',
      align: 'center',
      render: (row) => (
        <span className="eh-figure text-sm text-slate-700 dark:text-slate-200">
          {row.correctCount}/{row.totalQuestions}
        </span>
      ),
    },
    {
      key: 'score',
      header: 'Điểm',
      align: 'center',
      render: (row) => (
        <span
          className={
            row.score >= 60
              ? 'eh-figure text-sm text-emerald-700 dark:text-emerald-300'
              : 'eh-figure text-sm text-rose-700 dark:text-rose-300'
          }
        >
          {row.score}%
        </span>
      ),
    },
    {
      key: 'accuracy',
      header: 'Độ chính xác',
      align: 'center',
      render: (row) => <span className="eh-figure text-sm">{row.accuracy}%</span>,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) => (
        <Badge variant={STATUS_VARIANT[row.status]} size="sm">
          {STATUS_LABELS[row.status]}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/student/quiz/${row.refId}/result/${row.id}`)}
        >
          Xem kết quả
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Lịch sử làm Quiz"
        description="Tổng hợp toàn bộ lượt làm quiz của bạn — điểm số, độ chính xác và chi tiết từng bài."
        badge={<Badge variant="primary">{mine.length} lượt</Badge>}
        actions={
          <Link to="/student/quiz">
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Danh sách Quiz
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          label="Tổng lượt làm"
          value={stats.count}
          icon={<ListChecks className="h-4 w-4" />}
        />
        <StatTile
          label="Điểm trung bình"
          value={stats.average}
          unit="%"
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <StatTile
          label="Điểm cao nhất"
          value={stats.best}
          unit="%"
          icon={<Target className="h-4 w-4" />}
        />
        <StatTile
          label="Độ chính xác TB"
          value={stats.accuracy}
          unit="%"
          icon={<History className="h-4 w-4" />}
        />
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          items={[
            { id: 'all', label: 'Tất cả', badge: mine.length },
            { id: 'passed', label: 'Đạt (≥ 60%)', badge: passedCount },
            { id: 'failed', label: 'Chưa đạt', badge: failedCount },
          ]}
          activeTab={tab}
          onChange={(id) => setTab(id as HistoryTab)}
          variant="pills"
        />
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Tìm theo tên quiz..."
          containerClassName="lg:w-72"
        />
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <ErrorState
          title="Không thể tải lịch sử làm bài"
          description={error}
          errorCode="QUIZ_HISTORY_ERROR"
          onRetry={() => void reload()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<History className="h-6 w-6" />}
          title="Chưa có lượt làm bài nào"
          description="Bạn chưa có lượt làm quiz ở mục này. Hãy bắt đầu luyện tập để theo dõi tiến bộ."
          action={
            <Link to="/student/quiz">
              <Button size="sm">Bắt đầu làm Quiz</Button>
            </Link>
          }
        />
      ) : (
        <Table columns={columns} data={filtered} rowKey={(row) => row.id} />
      )}
    </div>
  );
}
