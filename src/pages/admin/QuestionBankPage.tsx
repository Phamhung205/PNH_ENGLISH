import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Archive,
  Check,
  Eye,
  FilePlus2,
  HelpCircle,
  MoreHorizontal,
  Pencil,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { PageHeader, StatTile } from '@/components/common';
import {
  Badge,
  Button,
  ConfirmationDialog,
  Dropdown,
  ErrorState,
  Modal,
  Pagination,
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
import { pushAuditLog, questionRepository, uid } from '@/repositories';
import {
  DIFFICULTY_LABELS,
  QUESTION_TYPE_LABELS,
  type Difficulty,
  type Question,
  type QuestionStatus,
  type QuestionType,
} from '@/types';

const PAGE_SIZE = 8;

const STATUS_META: Record<QuestionStatus, { label: string; variant: BadgeVariant }> = {
  Draft: { label: 'Bản nháp', variant: 'default' },
  Pending: { label: 'Chờ duyệt', variant: 'warning' },
  Approved: { label: 'Đã duyệt', variant: 'success' },
  Rejected: { label: 'Bị từ chối', variant: 'danger' },
  Archived: { label: 'Lưu trữ', variant: 'outline' },
};

const DIFFICULTY_VARIANT: Record<Difficulty, BadgeVariant> = {
  Easy: 'success',
  Medium: 'warning',
  Hard: 'danger',
};

const STATUS_TABS: Array<{ id: 'all' | QuestionStatus; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'Draft', label: 'Bản nháp' },
  { id: 'Pending', label: 'Chờ duyệt' },
  { id: 'Approved', label: 'Đã duyệt' },
  { id: 'Rejected', label: 'Bị từ chối' },
  { id: 'Archived', label: 'Lưu trữ' },
];

function truncate(text: string, max = 72): string {
  const plain = text.replace(/<[^>]*>/g, '');
  return plain.length > max ? `${plain.slice(0, max)}…` : plain;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

type ReviewMode = 'approve' | 'reject';

interface ReviewTarget {
  mode: ReviewMode;
  question: Question;
}

export function QuestionBankPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorId = currentAdmin?.id ?? '';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { items, isLoading, error, reload, update } = useCollection(questionRepository, {
    sort: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  });

  const [statusTab, setStatusTab] = useState<'all' | QuestionStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [reviewTarget, setReviewTarget] = useState<ReviewTarget | null>(null);
  const [reviewReason, setReviewReason] = useState('');
  const [reviewSaving, setReviewSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Question | null>(null);

  const questions = useMemo(() => items.filter((q) => !q.deleted), [items]);

  const statusCounts = useMemo(() => {
    const counts: Record<QuestionStatus, number> = {
      Draft: 0,
      Pending: 0,
      Approved: 0,
      Rejected: 0,
      Archived: 0,
    };
    questions.forEach((q) => {
      counts[q.status] += 1;
    });
    return counts;
  }, [questions]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (statusTab !== 'all' && q.status !== statusTab) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (keyword) {
        const haystack = `${q.id} ${q.content} ${q.topic} ${q.tags.join(' ')}`.toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      return true;
    });
  }, [questions, statusTab, typeFilter, difficultyFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage]
  );

  const openReview = (mode: ReviewMode, question: Question) => {
    setReviewTarget({ mode, question });
    setReviewReason('');
  };

  const closeReview = () => {
    setReviewTarget(null);
    setReviewReason('');
  };

  const submitReview = async () => {
    if (!reviewTarget) return;
    const { mode, question } = reviewTarget;
    if (mode === 'reject' && !reviewReason.trim()) {
      showToast({ variant: 'warning', title: 'Cần nhập lý do từ chối' });
      return;
    }
    setReviewSaving(true);
    const now = new Date().toISOString();
    const decision: QuestionStatus = mode === 'approve' ? 'Approved' : 'Rejected';
    const reason = reviewReason.trim() || undefined;
    const nextVersion = question.version + 1;
    try {
      await update(question.id, {
        status: decision,
        reviewerId: actorId,
        reviewerName: actorName,
        reviewReason: reason,
        reviewedAt: now,
        updatedAt: now,
        version: nextVersion,
        versions: [
          ...question.versions,
          {
            version: nextVersion,
            status: decision,
            updatedAt: now,
            updatedBy: actorName,
            note: mode === 'approve' ? 'Duyệt đưa vào ngân hàng câu hỏi' : 'Từ chối câu hỏi',
          },
        ],
        reviewHistory: [
          ...question.reviewHistory,
          {
            id: uid('rev'),
            reviewerId: actorId,
            reviewerName: actorName,
            decision: mode === 'approve' ? 'Approved' : 'Rejected',
            reason,
            reviewedAt: now,
          },
        ],
      });
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: mode === 'approve' ? 'approve' : 'reject',
        entity: 'Câu hỏi',
        entityId: question.id,
        summary:
          mode === 'approve'
            ? `Phê duyệt câu hỏi ${question.id} vào ngân hàng chính thức.`
            : `Từ chối câu hỏi ${question.id}${reason ? `: ${reason}` : '.'}`,
      });
      showToast({
        variant: mode === 'approve' ? 'success' : 'info',
        title: mode === 'approve' ? 'Đã phê duyệt câu hỏi' : 'Đã từ chối câu hỏi',
        description: question.id,
      });
      closeReview();
    } finally {
      setReviewSaving(false);
    }
  };

  const handleArchive = async (question: Question) => {
    const now = new Date().toISOString();
    await update(question.id, { status: 'Archived', updatedAt: now });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'update',
      entity: 'Câu hỏi',
      entityId: question.id,
      summary: `Lưu trữ câu hỏi ${question.id}.`,
    });
    showToast({ variant: 'info', title: 'Đã lưu trữ câu hỏi', description: question.id });
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    const question = pendingDelete;
    await update(question.id, { deleted: true });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'delete',
      entity: 'Câu hỏi',
      entityId: question.id,
      summary: `Xóa câu hỏi ${question.id} khỏi ngân hàng câu hỏi.`,
    });
    showToast({ variant: 'error', title: 'Đã xóa câu hỏi', description: question.id });
    setPendingDelete(null);
  };

  const columns: TableColumn<Question>[] = [
    {
      key: 'id',
      header: 'ID',
      widthClass: 'w-[92px]',
      render: (q) => <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{q.id}</span>,
    },
    {
      key: 'content',
      header: 'Nội dung',
      render: (q) => (
        <div className="max-w-[320px]">
          <p className="text-sm text-slate-800 dark:text-slate-100" title={q.content}>
            {truncate(q.content)}
          </p>
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{q.topic}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Loại',
      render: (q) => (
        <span className="text-xs text-slate-600 dark:text-slate-300">{QUESTION_TYPE_LABELS[q.type]}</span>
      ),
    },
    {
      key: 'difficulty',
      header: 'Độ khó',
      render: (q) => <Badge variant={DIFFICULTY_VARIANT[q.difficulty]}>{DIFFICULTY_LABELS[q.difficulty]}</Badge>,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (q) => <Badge variant={STATUS_META[q.status].variant}>{STATUS_META[q.status].label}</Badge>,
    },
    {
      key: 'version',
      header: 'Ver',
      align: 'center',
      render: (q) => <span className="text-xs text-slate-500 dark:text-slate-400">v{q.version}</span>,
    },
    {
      key: 'timesUsed',
      header: 'Lượt dùng',
      align: 'center',
      render: (q) => <span className="text-xs text-slate-500 dark:text-slate-400">{q.timesUsed}</span>,
    },
    {
      key: 'note',
      header: 'Ghi chú duyệt',
      render: (q) => (
        <span className="line-clamp-2 max-w-[200px] text-xs text-slate-500 dark:text-slate-400">
          {q.reviewReason ?? '—'}
        </span>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Cập nhật',
      render: (q) => <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(q.updatedAt)}</span>,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (q) => (
        <Dropdown
          trigger={
            <Button variant="ghost" size="sm" aria-label="Hành động">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          }
          items={[
            {
              id: 'view',
              label: 'Xem chi tiết',
              icon: <Eye className="h-4 w-4" />,
              onClick: () => navigate(`/admin/question-bank/${q.id}`),
            },
            {
              id: 'edit',
              label: 'Sửa câu hỏi',
              icon: <Pencil className="h-4 w-4" />,
              onClick: () => navigate(`/admin/question-bank/${q.id}`),
            },
            ...(q.status === 'Pending'
              ? [
                  {
                    id: 'approve',
                    label: 'Duyệt nhanh',
                    icon: <Check className="h-4 w-4" />,
                    onClick: () => openReview('approve', q),
                  },
                  {
                    id: 'reject',
                    label: 'Từ chối',
                    icon: <ShieldAlert className="h-4 w-4" />,
                    danger: true,
                    onClick: () => openReview('reject', q),
                  },
                ]
              : []),
            ...(q.status !== 'Archived'
              ? [
                  {
                    id: 'archive',
                    label: 'Lưu trữ',
                    icon: <Archive className="h-4 w-4" />,
                    dividerBefore: true,
                    onClick: () => void handleArchive(q),
                  },
                ]
              : []),
            {
              id: 'delete',
              label: 'Xóa câu hỏi',
              icon: <Trash2 className="h-4 w-4" />,
              danger: true,
              dividerBefore: true,
              onClick: () => setPendingDelete(q),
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
        description="Quản lý toàn hệ thống: duyệt, phiên bản hóa, import và lưu trữ câu hỏi học thuật."
        badge={<Badge variant="primary">{questions.length} câu hỏi</Badge>}
        actions={
          <>
            <Button
              variant="outline"
              leftIcon={<Upload className="h-4 w-4" />}
              onClick={() => navigate('/admin/question-bank/import')}
            >
              Import
            </Button>
            <Button
              leftIcon={<FilePlus2 className="h-4 w-4" />}
              onClick={() => navigate('/admin/question-bank/create')}
            >
              Tạo câu hỏi
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          label="Tổng câu hỏi"
          value={questions.length}
          icon={<HelpCircle className="h-4 w-4" />}
          description="Toàn hệ thống"
        />
        <StatTile
          label="Đã duyệt"
          value={statusCounts.Approved}
          icon={<Check className="h-4 w-4" />}
          description="Sẵn sàng dùng trong Quiz & Exam"
        />
        <StatTile
          label="Chờ duyệt"
          value={statusCounts.Pending}
          icon={<ShieldAlert className="h-4 w-4" />}
          description="Cần phê duyệt"
        />
        <StatTile
          label="Bị từ chối"
          value={statusCounts.Rejected}
          icon={<Archive className="h-4 w-4" />}
          description="Cần chỉnh sửa lại"
        />
      </div>

      <div className="space-y-4">
        <Tabs
          items={STATUS_TABS.map((tab) => ({
            id: tab.id,
            label: tab.label,
            badge: tab.id === 'all' ? questions.length : statusCounts[tab.id],
          }))}
          activeTab={statusTab}
          onChange={(id) => {
            setStatusTab(id as 'all' | QuestionStatus);
            setPage(1);
          }}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="sm:flex-1">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Tìm theo ID, nội dung, chủ đề, tag..."
            />
          </div>
          <div className="flex gap-2.5">
            <Select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as 'all' | QuestionType);
                setPage(1);
              }}
              containerClassName="w-44"
              options={[
                { value: 'all', label: 'Tất cả loại' },
                ...(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((key) => ({
                  value: key,
                  label: QUESTION_TYPE_LABELS[key],
                })),
              ]}
            />
            <Select
              value={difficultyFilter}
              onChange={(e) => {
                setDifficultyFilter(e.target.value as 'all' | Difficulty);
                setPage(1);
              }}
              containerClassName="w-40"
              options={[
                { value: 'all', label: 'Tất cả độ khó' },
                ...(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((key) => ({
                  value: key,
                  label: DIFFICULTY_LABELS[key],
                })),
              ]}
            />
          </div>
        </div>
      </div>

      {error ? (
        <ErrorState description={error} onRetry={() => void reload()} />
      ) : isLoading ? (
        <TableSkeleton rows={6} />
      ) : (
        <div className="space-y-4">
          <Table
            columns={columns}
            data={paged}
            rowKey={(row) => row.id}
            emptyTitle="Không có câu hỏi phù hợp"
            emptyDescription="Thử đổi bộ lọc hoặc tạo câu hỏi mới cho ngân hàng."
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
          />
        </div>
      )}

      <Modal
        open={reviewTarget !== null}
        onClose={closeReview}
        title={reviewTarget?.mode === 'approve' ? 'Phê duyệt câu hỏi' : 'Từ chối câu hỏi'}
        description={
          reviewTarget
            ? `${reviewTarget.question.id} · ${QUESTION_TYPE_LABELS[reviewTarget.question.type]}`
            : undefined
        }
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={closeReview} disabled={reviewSaving}>
              Hủy
            </Button>
            <Button
              variant={reviewTarget?.mode === 'approve' ? 'primary' : 'danger'}
              loading={reviewSaving}
              onClick={() => void submitReview()}
            >
              {reviewTarget?.mode === 'approve' ? 'Phê duyệt' : 'Xác nhận từ chối'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {reviewTarget && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
              {truncate(reviewTarget.question.content, 200)}
            </div>
          )}
          <div className="space-y-1.5">
            <label
              htmlFor="review-reason"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {reviewTarget?.mode === 'approve' ? 'Ghi chú duyệt (tùy chọn)' : 'Lý do từ chối'}
            </label>
            <textarea
              id="review-reason"
              value={reviewReason}
              onChange={(e) => setReviewReason(e.target.value)}
              rows={3}
              placeholder="Nhập lý do hoặc ghi chú cho giảng viên..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
            />
          </div>
        </div>
      </Modal>

      <ConfirmationDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void handleDelete()}
        title="Xóa câu hỏi khỏi ngân hàng?"
        description={
          pendingDelete
            ? `Câu hỏi ${pendingDelete.id} sẽ bị ẩn khỏi ngân hàng câu hỏi. Thao tác này được ghi nhận vào nhật ký hoạt động.`
            : undefined
        }
        confirmLabel="Xóa câu hỏi"
        variant="danger"
      />
    </div>
  );
}
