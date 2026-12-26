import { useMemo, useState } from 'react';
import { PenLine } from 'lucide-react';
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
import { essayRepository } from '@/repositories';
import { WRITING_STATUS_LABELS } from '@/types';
import type { WritingStatus, Essay } from '@/types';

const STATUS_VARIANT: Record<WritingStatus, 'default' | 'primary' | 'success' | 'warning' | 'cyan'> = {
  draft: 'default',
  submitted: 'primary',
  ai_graded: 'cyan',
  teacher_graded: 'success',
  returned: 'warning',
};

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function WritingHistoryPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const studentId = user?.id ?? '';
  const { items, isLoading, error, reload } = useCollection(essayRepository);
  const [tab, setTab] = useState<'all' | WritingStatus>('all');

  const mine = useMemo(
    () =>
      items
        .filter((essay) => essay.studentId === studentId)
        .sort((a, b) => (b.lastSavedAt > a.lastSavedAt ? 1 : -1)),
    [items, studentId]
  );

  const statusCounts = useMemo(() => {
    const counts: Partial<Record<WritingStatus, number>> = {};
    mine.forEach((essay) => {
      counts[essay.status] = (counts[essay.status] ?? 0) + 1;
    });
    return counts;
  }, [mine]);

  const filtered = useMemo(
    () => (tab === 'all' ? mine : mine.filter((essay) => essay.status === tab)),
    [mine, tab]
  );

  const columns: TableColumn<Essay>[] = [
    {
      key: 'task',
      header: 'Đề bài',
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900 dark:text-slate-100">{row.taskTitle}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">{row.classCode}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Ngày',
      render: (row) => (
        <span className="text-sm text-slate-500 dark:text-slate-400">
          {formatDate(row.submittedAt ?? row.lastSavedAt)}
        </span>
      ),
    },
    {
      key: 'wordCount',
      header: 'Số từ',
      align: 'center',
      render: (row) => <span className="eh-figure text-sm">{row.wordCount}</span>,
    },
    {
      key: 'score',
      header: 'Điểm',
      align: 'center',
      render: (row) => (
        <span className="eh-figure text-sm text-slate-900 dark:text-slate-100">
          {row.finalScore ?? row.aiScore ?? '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) => (
        <Badge variant={STATUS_VARIANT[row.status]} size="sm">
          {WRITING_STATUS_LABELS[row.status]}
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
          disabled={!row.aiFeedback && row.status === 'draft'}
          onClick={() => navigate(`/student/writing/feedback/${row.id}`)}
        >
          Xem phản hồi
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Lịch sử bài viết"
        description="Theo dõi toàn bộ bài viết đã nộp, trạng thái chấm và điểm số theo từng đề bài."
        badge={<Badge variant="primary">{mine.length} bài</Badge>}
      />

      <Tabs
        items={[
          { id: 'all', label: 'Tất cả', badge: mine.length },
          ...(Object.keys(STATUS_VARIANT) as WritingStatus[]).map((status) => ({
            id: status,
            label: WRITING_STATUS_LABELS[status],
            badge: statusCounts[status] ?? 0,
          })),
        ]}
        activeTab={tab}
        onChange={(id) => setTab(id as 'all' | WritingStatus)}
        variant="pills"
      />

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <ErrorState
          title="Không thể tải lịch sử bài viết"
          description={error}
          onRetry={() => void reload()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<PenLine className="h-6 w-6" />}
          title="Chưa có bài viết nào"
          description="Bạn chưa có bài viết ở trạng thái này. Hãy bắt đầu viết và nộp bài để nhận phản hồi."
          action={
            <Button variant="outline" size="sm" onClick={() => navigate('/student/writing')}>
              Bắt đầu viết
            </Button>
          }
        />
      ) : (
        <Table columns={columns} data={filtered} rowKey={(row) => row.id} />
      )}
    </div>
  );
}
