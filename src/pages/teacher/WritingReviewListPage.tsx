import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PenLine } from 'lucide-react';
import { PageHeader, StatTile } from '@/components/common';
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  SearchInput,
  Select,
  Table,
  TableSkeleton,
} from '@/components/ui';
import type { BadgeVariant, TableColumn } from '@/components/ui';
import { useCollection } from '@/hooks/useCollection';
import { classRepository, essayRepository } from '@/repositories';
import { WRITING_STATUS_LABELS } from '@/types';
import type { Essay, WritingStatus } from '@/types';

const STATUS_VARIANTS: Record<WritingStatus, BadgeVariant> = {
  draft: 'default',
  submitted: 'warning',
  ai_graded: 'cyan',
  teacher_graded: 'success',
  returned: 'outline',
};

export function WritingReviewListPage() {
  const navigate = useNavigate();
  const essays = useCollection(essayRepository);
  const classes = useCollection(classRepository);

  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return essays.items.filter((essay) => {
      if (classFilter !== 'all' && essay.classId !== classFilter) return false;
      if (statusFilter !== 'all' && essay.status !== statusFilter) return false;
      if (!normalized) return true;
      return (
        essay.studentName.toLowerCase().includes(normalized) ||
        essay.taskTitle.toLowerCase().includes(normalized)
      );
    });
  }, [essays.items, classFilter, statusFilter, query]);

  const pendingCount = essays.items.filter(
    (item) => item.status === 'submitted' || item.status === 'ai_graded'
  ).length;
  const gradedCount = essays.items.filter((item) => item.status === 'teacher_graded').length;

  const isLoading = essays.isLoading || classes.isLoading;
  const error = essays.error || classes.error;

  const columns: TableColumn<Essay>[] = [
    {
      key: 'student',
      header: 'Sinh viên',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.studentName} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
              {row.studentName}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{row.classCode}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'task',
      header: 'Bài viết',
      render: (row) => (
        <div className="min-w-0 max-w-xs">
          <p className="line-clamp-2 text-sm text-slate-800 dark:text-slate-200">{row.taskTitle}</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{row.wordCount} từ</p>
        </div>
      ),
    },
    {
      key: 'aiScore',
      header: 'Điểm AI',
      align: 'center',
      render: (row) => (
        <span className="font-display text-sm font-semibold text-cyanbrand-600 dark:text-cyanbrand-400">
          {row.aiScore !== undefined ? row.aiScore : '—'}
        </span>
      ),
    },
    {
      key: 'teacherScore',
      header: 'Điểm GV',
      align: 'center',
      render: (row) => (
        <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
          {row.teacherScore !== undefined ? row.teacherScore : '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) => (
        <Badge variant={STATUS_VARIANTS[row.status]} size="sm" dot>
          {WRITING_STATUS_LABELS[row.status]}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (row) => (
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<PenLine className="h-3.5 w-3.5" />}
          onClick={() => navigate(`/teacher/writing-review/${row.id}`)}
        >
          Chấm bài
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Chấm bài Writing"
        description="Danh sách bài viết của sinh viên — chấm điểm thủ công và gửi nhận xét."
        badge={<Badge variant="warning">{pendingCount} bài chờ chấm</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          label="Tổng bài viết"
          value={essays.items.length}
          description="Bài viết trong hệ thống"
          icon={<PenLine className="h-4 w-4" />}
        />
        <StatTile
          label="Chờ chấm"
          value={pendingCount}
          description="Đã nộp hoặc AI đã chấm"
        />
        <StatTile
          label="GV đã chấm"
          value={gradedCount}
          description="Bài đã có điểm giảng viên"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Tìm theo sinh viên, tên bài..."
        />
        <Select
          value={classFilter}
          onChange={(event) => setClassFilter(event.target.value)}
          options={[
            { value: 'all', label: 'Tất cả lớp' },
            ...classes.items.map((cls) => ({ value: cls.id, label: `${cls.code} · ${cls.name}` })),
          ]}
        />
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={[
            { value: 'all', label: 'Tất cả trạng thái' },
            ...(Object.keys(WRITING_STATUS_LABELS) as WritingStatus[]).map((key) => ({
              value: key,
              label: WRITING_STATUS_LABELS[key],
            })),
          ]}
        />
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <ErrorState
          title="Không thể tải danh sách bài viết"
          description={error}
          errorCode="WRITING_REVIEW_LIST_ERROR"
          onRetry={() => {
            void essays.reload();
            void classes.reload();
          }}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<PenLine className="h-6 w-6" />}
          title="Không có bài viết phù hợp"
          description="Hãy thay đổi bộ lọc để xem các bài viết khác."
        />
      ) : (
        <Table columns={columns} data={filtered} rowKey={(row) => row.id} />
      )}
    </div>
  );
}
