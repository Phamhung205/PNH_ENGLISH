import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  MoreHorizontal,
  Play,
  RefreshCw,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { PageHeader, StatTile } from '@/components/common';
import {
  Badge,
  Button,
  ConfirmationDialog,
  Dropdown,
  ErrorState,
  SearchInput,
  Select,
  Table,
  TableSkeleton,
  Tabs,
} from '@/components/ui';
import type { BadgeVariant, TableColumn } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import { aiJobRepository, pushAuditLog } from '@/repositories';
import {
  AI_JOB_STATUS_LABELS,
  AI_JOB_TYPE_LABELS,
  type AiJob,
  type AiJobStatus,
  type AiJobType,
} from '@/types';

const PAGE_SIZE = 8;

const STATUS_META: Record<AiJobStatus, { label: string; variant: BadgeVariant }> = {
  queued: { label: 'Đang chờ', variant: 'default' },
  processing: { label: 'Đang xử lý', variant: 'primary' },
  completed: { label: 'Hoàn thành', variant: 'success' },
  failed: { label: 'Thất bại', variant: 'danger' },
};

const TYPE_VARIANT: Record<AiJobType, BadgeVariant> = {
  document_processing: 'cyan',
  question_generation: 'primary',
  writing_evaluation: 'warning',
};

const STATUS_TABS: Array<{ id: 'all' | AiJobStatus; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'queued', label: 'Đang chờ' },
  { id: 'processing', label: 'Đang xử lý' },
  { id: 'completed', label: 'Hoàn thành' },
  { id: 'failed', label: 'Thất bại' },
];

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')} · ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function AiProcessingPage() {
  const { showToast } = useToast();
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { items, isLoading, error, reload, update, remove } = useCollection(aiJobRepository, {
    sort: (a, b) => b.submittedAt.localeCompare(a.submittedAt),
  });

  const [statusTab, setStatusTab] = useState<'all' | AiJobStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | AiJobType>('all');
  const [search, setSearch] = useState('');
  const [pendingDelete, setPendingDelete] = useState<AiJob | null>(null);

  const statusCounts = useMemo(() => {
    const counts: Record<AiJobStatus, number> = { queued: 0, processing: 0, completed: 0, failed: 0 };
    items.forEach((job) => {
      counts[job.status] += 1;
    });
    return counts;
  }, [items]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return items.filter((job) => {
      if (statusTab !== 'all' && job.status !== statusTab) return false;
      if (typeFilter !== 'all' && job.type !== typeFilter) return false;
      if (keyword) {
        const haystack = `${job.inputName} ${job.submittedBy} ${job.resultSummary ?? ''}`.toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      return true;
    });
  }, [items, statusTab, typeFilter, search]);

  const handleRetry = async (job: AiJob) => {
    await update(job.id, {
      status: 'queued',
      progress: 0,
      error: undefined,
      resultSummary: 'Đã đưa trở lại hàng đợi để xử lý lại.',
      retryCount: job.retryCount + 1,
    });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'update',
      entity: 'AI Job',
      entityId: job.id,
      summary: `Thử lại AI job ${job.id} (lần ${job.retryCount + 1}).`,
    });
    showToast({ variant: 'info', title: 'Đã đưa job trở lại hàng đợi', description: job.id });
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    const job = pendingDelete;
    await remove(job.id);
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'delete',
      entity: 'AI Job',
      entityId: job.id,
      summary: `Hủy và xóa AI job ${job.id}.`,
    });
    showToast({ variant: 'error', title: 'Đã xóa AI job', description: job.id });
    setPendingDelete(null);
  };

  const simulateProgress = async () => {
    const active = items.filter((job) => job.status === 'queued' || job.status === 'processing');
    if (active.length === 0) {
      showToast({ variant: 'info', title: 'Không có job nào đang hoạt động để mô phỏng' });
      return;
    }
    const now = new Date().toISOString();
    await Promise.all(
      active.map((job) => {
        if (job.status === 'queued') {
          return update(job.id, { status: 'processing', progress: 15, resultSummary: 'Bắt đầu xử lý (mô phỏng).' });
        }
        const nextProgress = Math.min(100, job.progress + 30);
        if (nextProgress >= 100) {
          return update(job.id, {
            status: 'completed',
            progress: 100,
            completedAt: now,
            resultSummary: 'Hoàn thành xử lý (mô phỏng).',
            error: undefined,
          });
        }
        return update(job.id, { progress: nextProgress, resultSummary: `Đang xử lý (${nextProgress}%) — mô phỏng.` });
      })
    );
    showToast({
      variant: 'success',
      title: 'Đã mô phỏng tiến trình',
      description: `${active.length} job được cập nhật.`,
    });
  };

  const columns: TableColumn<AiJob>[] = [
    {
      key: 'input',
      header: 'Tài liệu / Input',
      render: (job) => (
        <div className="max-w-[220px]">
          <p className="truncate font-medium text-slate-800 dark:text-slate-100">{job.inputName}</p>
          <p className="mt-0.5 text-xs text-slate-400">#{job.id}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Loại',
      render: (job) => <Badge variant={TYPE_VARIANT[job.type]}>{AI_JOB_TYPE_LABELS[job.type]}</Badge>,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (job) => <Badge variant={STATUS_META[job.status].variant}>{AI_JOB_STATUS_LABELS[job.status]}</Badge>,
    },
    {
      key: 'progress',
      header: 'Tiến trình',
      widthClass: 'w-[160px]',
      render: (job) => (
        <div className="space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full ${
                job.status === 'failed'
                  ? 'bg-rose-500'
                  : job.status === 'completed'
                    ? 'bg-emerald-500'
                    : 'bg-brand-500'
              }`}
              style={{ width: `${job.progress}%` }}
            />
          </div>
          <span className="text-xs text-slate-400">{job.progress}%</span>
        </div>
      ),
    },
    {
      key: 'submittedBy',
      header: 'Người gửi',
      render: (job) => <span className="text-xs text-slate-600 dark:text-slate-300">{job.submittedBy}</span>,
    },
    {
      key: 'submittedAt',
      header: 'Gửi lúc',
      render: (job) => <span className="text-xs text-slate-500 dark:text-slate-400">{formatDateTime(job.submittedAt)}</span>,
    },
    {
      key: 'result',
      header: 'Kết quả / Lỗi',
      render: (job) => (
        <div className="max-w-[240px]">
          {job.error ? (
            <span className="flex items-start gap-1.5 text-xs text-rose-600 dark:text-rose-400">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {job.error}
            </span>
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">{job.resultSummary ?? '—'}</span>
          )}
        </div>
      ),
    },
    {
      key: 'retry',
      header: 'Thử lại',
      align: 'center',
      render: (job) => <span className="text-xs text-slate-500 dark:text-slate-400">{job.retryCount}</span>,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (job) => (
        <Dropdown
          trigger={
            <Button variant="ghost" size="sm" aria-label="Hành động">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          }
          items={[
            {
              id: 'retry',
              label: 'Thử lại',
              icon: <RotateCcw className="h-4 w-4" />,
              disabled: job.status === 'processing',
              onClick: () => void handleRetry(job),
            },
            {
              id: 'delete',
              label: 'Hủy / Xóa',
              icon: <Trash2 className="h-4 w-4" />,
              danger: true,
              dividerBefore: true,
              onClick: () => setPendingDelete(job),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="AI Processing"
        description="Hàng đợi xử lý tài liệu, sinh câu hỏi và chấm Writing (mô phỏng). Theo dõi tiến trình và xử lý lỗi."
        badge={<Badge variant="cyan">{statusCounts.processing + statusCounts.queued} đang hoạt động</Badge>}
        actions={
          <>
            <Button variant="outline" leftIcon={<RefreshCw className="h-4 w-4" />} onClick={() => void reload()}>
              Làm mới
            </Button>
            <Button leftIcon={<Play className="h-4 w-4" />} onClick={() => void simulateProgress()}>
              Mô phỏng tiến trình
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Đang chờ" value={statusCounts.queued} icon={<Cpu className="h-4 w-4" />} description="Trong hàng đợi" />
        <StatTile label="Đang xử lý" value={statusCounts.processing} icon={<Play className="h-4 w-4" />} description="Đang chạy" />
        <StatTile label="Hoàn thành" value={statusCounts.completed} icon={<Cpu className="h-4 w-4" />} description="Xử lý xong" />
        <StatTile label="Thất bại" value={statusCounts.failed} icon={<AlertTriangle className="h-4 w-4" />} description="Cần thử lại" />
      </div>

      <div className="space-y-4">
        <Tabs
          items={STATUS_TABS.map((tab) => ({
            id: tab.id,
            label: tab.label,
            badge: tab.id === 'all' ? items.length : statusCounts[tab.id],
          }))}
          activeTab={statusTab}
          onChange={(id) => setStatusTab(id as 'all' | AiJobStatus)}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="sm:flex-1">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Tìm theo tài liệu, người gửi, kết quả..."
            />
          </div>
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | AiJobType)}
            containerClassName="w-52"
            options={[
              { value: 'all', label: 'Tất cả loại tác vụ' },
              ...(Object.keys(AI_JOB_TYPE_LABELS) as AiJobType[]).map((key) => ({
                value: key,
                label: AI_JOB_TYPE_LABELS[key],
              })),
            ]}
          />
        </div>
      </div>

      {error ? (
        <ErrorState description={error} onRetry={() => void reload()} />
      ) : isLoading ? (
        <TableSkeleton rows={5} />
      ) : (
        <Table
          columns={columns}
          data={filtered.slice(0, PAGE_SIZE)}
          rowKey={(row) => row.id}
          emptyTitle="Hàng đợi trống"
          emptyDescription="Chưa có tác vụ AI nào hoặc không có mục phù hợp bộ lọc."
        />
      )}

      <ConfirmationDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void handleDelete()}
        title="Xóa AI job?"
        description={
          pendingDelete
            ? `Tác vụ ${pendingDelete.id} ("${pendingDelete.inputName}") sẽ bị hủy và xóa khỏi hàng đợi.`
            : undefined
        }
        confirmLabel="Xóa job"
        variant="danger"
      />
    </div>
  );
}
