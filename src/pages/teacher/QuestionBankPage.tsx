import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreHorizontal, Pencil, Plus, Send, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/common';
import {
  Badge,
  Button,
  ConfirmationDialog,
  Dropdown,
  EmptyState,
  ErrorState,
  Pagination,
  SearchInput,
  Select,
  Table,
  TableSkeleton,
  Tabs,
} from '@/components/ui';
import type { BadgeVariant, TableColumn } from '@/components/ui';
import { useToast } from '@/hooks/useToast';
import { useCollection } from '@/hooks/useCollection';
import { useAuth } from '@/contexts/AuthContext';
import { pushAuditLog, questionRepository } from '@/repositories';
import {
  DIFFICULTY_LABELS,
  QUESTION_TYPE_LABELS,
} from '@/types';
import type { Difficulty, Question, QuestionStatus } from '@/types';

const PAGE_SIZE = 8;

const STATUS_VARIANTS: Record<QuestionStatus, BadgeVariant> = {
  Draft: 'default',
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'danger',
  Archived: 'outline',
};

const STATUS_TABS: Array<{ id: QuestionStatus | 'all'; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'Draft', label: 'Bản nháp' },
  { id: 'Pending', label: 'Chờ duyệt' },
  { id: 'Approved', label: 'Đã duyệt' },
  { id: 'Rejected', label: 'Từ chối' },
  { id: 'Archived', label: 'Lưu trữ' },
];

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('vi-VN');
}

export function QuestionBankPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, role } = useAuth();
  const teacherName = user?.name ?? 'Người dùng';
  const actorRoleLabel = role === 'ADMIN' ? 'Quản trị viên' : 'Giảng viên';
  const { items, isLoading, error, reload, update } = useCollection(questionRepository);

  const [statusTab, setStatusTab] = useState<QuestionStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Question | null>(null);
  const [pending, setPending] = useState(false);

  const visibleItems = useMemo(() => items.filter((item) => !item.deleted), [items]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: visibleItems.length };
    for (const tab of STATUS_TABS) {
      if (tab.id === 'all') continue;
      counts[tab.id] = visibleItems.filter((item) => item.status === tab.id).length;
    }
    return counts;
  }, [visibleItems]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return visibleItems.filter((item) => {
      if (statusTab !== 'all' && item.status !== statusTab) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter) return false;
      if (!normalized) return true;
      return (
        item.id.toLowerCase().includes(normalized) ||
        item.content.toLowerCase().includes(normalized) ||
        item.topic.toLowerCase().includes(normalized)
      );
    });
  }, [visibleItems, statusTab, typeFilter, difficultyFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetPage = () => setPage(1);

  const handleSubmitReview = async (question: Question) => {
    setPending(true);
    try {
      await update(question.id, {
        status: 'Pending',
        updatedAt: new Date().toISOString(),
        versions: [
          ...question.versions,
          {
            version: question.version,
            status: 'Pending',
            updatedAt: new Date().toISOString(),
            updatedBy: teacherName,
            note: 'Gửi duyệt',
          },
        ],
      });
      pushAuditLog({
        actor: teacherName,
        actorRole: actorRoleLabel,
        action: 'update',
        entity: 'Câu hỏi',
        entityId: question.id,
        summary: `Gửi duyệt câu hỏi ${question.id}`,
      });
      showToast({ variant: 'success', title: 'Đã gửi duyệt', description: `${question.id} đang chờ phê duyệt.` });
    } finally {
      setPending(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setPending(true);
    try {
      await update(deleteTarget.id, { deleted: true, updatedAt: new Date().toISOString() });
      pushAuditLog({
        actor: teacherName,
        actorRole: actorRoleLabel,
        action: 'delete',
        entity: 'Câu hỏi',
        entityId: deleteTarget.id,
        summary: `Xóa câu hỏi ${deleteTarget.id}`,
      });
      showToast({ variant: 'success', title: 'Đã xóa câu hỏi', description: deleteTarget.id });
      setDeleteTarget(null);
    } finally {
      setPending(false);
    }
  };

  const columns: TableColumn<Question>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (row) => (
        <span className="font-mono text-xs font-medium text-slate-700 dark:text-slate-300">{row.id}</span>
      ),
    },
    {
      key: 'content',
      header: 'Nội dung',
      render: (row) => (
        <div className="min-w-0 max-w-md">
          <p className="line-clamp-2 text-sm text-slate-800 dark:text-slate-200">{row.content}</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{row.topic}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Loại',
      render: (row) => (
        <Badge variant="outline" size="sm">
          {QUESTION_TYPE_LABELS[row.type]}
        </Badge>
      ),
    },
    {
      key: 'difficulty',
      header: 'Độ khó',
      render: (row) => <span className="text-sm">{DIFFICULTY_LABELS[row.difficulty]}</span>,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) => (
        <Badge variant={STATUS_VARIANTS[row.status]} size="sm" dot>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'version',
      header: 'Ver',
      align: 'center',
      render: (row) => <span className="text-sm">v{row.version}</span>,
    },
    {
      key: 'timesUsed',
      header: 'Đã dùng',
      align: 'center',
      render: (row) => <span className="text-sm">{row.timesUsed}</span>,
    },
    {
      key: 'updatedAt',
      header: 'Cập nhật',
      align: 'right',
      render: (row) => (
        <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(row.updatedAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (row) => (
        <Dropdown
          align="right"
          trigger={
            <Button variant="ghost" size="sm" aria-label="Thao tác">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          }
          items={[
            {
              id: 'edit',
              label: 'Xem / Sửa',
              icon: <Pencil className="h-3.5 w-3.5" />,
              onClick: () => navigate(`/teacher/question-bank/${row.id}`),
            },
            {
              id: 'submit',
              label: 'Gửi duyệt',
              icon: <Send className="h-3.5 w-3.5" />,
              disabled: row.status !== 'Draft',
              onClick: () => void handleSubmitReview(row),
            },
            {
              id: 'delete',
              label: 'Xóa',
              icon: <Trash2 className="h-3.5 w-3.5" />,
              danger: true,
              dividerBefore: true,
              onClick: () => setDeleteTarget(row),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Ngân hàng câu hỏi"
        description="Câu hỏi trong phạm vi giảng dạy — soạn thảo, gửi duyệt và quản lý phiên bản."
        badge={<Badge variant="primary">{visibleItems.length} câu hỏi</Badge>}
        actions={
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => navigate('/teacher/question-bank/create')}
          >
            Tạo câu hỏi
          </Button>
        }
      />

      <Tabs
        items={STATUS_TABS.map((tab) => ({ id: tab.id, label: tab.label, badge: statusCounts[tab.id] }))}
        activeTab={statusTab}
        onChange={(id) => {
          setStatusTab(id as QuestionStatus | 'all');
          resetPage();
        }}
        variant="underline"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <SearchInput
            value={query}
            onChange={(value) => {
              setQuery(value);
              resetPage();
            }}
            placeholder="Tìm theo ID, nội dung, chủ đề..."
          />
        </div>
        <Select
          value={typeFilter}
          onChange={(event) => {
            setTypeFilter(event.target.value);
            resetPage();
          }}
          options={[
            { value: 'all', label: 'Tất cả loại' },
            ...(Object.keys(QUESTION_TYPE_LABELS) as Array<keyof typeof QUESTION_TYPE_LABELS>).map((key) => ({
              value: key,
              label: QUESTION_TYPE_LABELS[key],
            })),
          ]}
        />
        <Select
          value={difficultyFilter}
          onChange={(event) => {
            setDifficultyFilter(event.target.value);
            resetPage();
          }}
          options={[
            { value: 'all', label: 'Tất cả độ khó' },
            ...(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((key) => ({
              value: key,
              label: DIFFICULTY_LABELS[key],
            })),
          ]}
        />
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <ErrorState
          title="Không thể tải ngân hàng câu hỏi"
          description={error}
          errorCode="QUESTION_BANK_ERROR"
          onRetry={() => void reload()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Không có câu hỏi phù hợp"
          description="Hãy thay đổi bộ lọc hoặc tạo câu hỏi mới cho ngân hàng."
          action={
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => navigate('/teacher/question-bank/create')}
            >
              Tạo câu hỏi
            </Button>
          }
        />
      ) : (
        <>
          <Table columns={columns} data={paged} rowKey={(row) => row.id} />
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
          />
        </>
      )}

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        title="Xóa câu hỏi?"
        description={
          deleteTarget
            ? `Câu hỏi ${deleteTarget.id} sẽ được chuyển vào trạng thái đã xóa.`
            : ''
        }
        confirmLabel="Xóa"
        variant="danger"
        loading={pending}
      />
    </div>
  );
}
