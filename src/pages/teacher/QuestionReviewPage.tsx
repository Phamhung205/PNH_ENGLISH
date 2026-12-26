import { useMemo, useState } from 'react';
import { Archive, CheckCircle2, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/common';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Modal,
  Table,
  TableSkeleton,
  Tabs,
} from '@/components/ui';
import type { BadgeVariant, TableColumn } from '@/components/ui';
import { useToast } from '@/hooks/useToast';
import { useCollection } from '@/hooks/useCollection';
import { useAuth } from '@/contexts/AuthContext';
import { pushAuditLog, questionRepository, uid } from '@/repositories';
import { DIFFICULTY_LABELS, QUESTION_TYPE_LABELS } from '@/types';
import type { Question, QuestionStatus } from '@/types';

const STATUS_VARIANTS: Record<QuestionStatus, BadgeVariant> = {
  Draft: 'default',
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'danger',
  Archived: 'outline',
};

type ReviewTab = 'Pending' | 'Approved' | 'Rejected';

function getAnswerPreview(question: Question): string {
  if (question.options.length) {
    const correct = question.options.find((opt) => opt.isCorrect);
    return correct ? correct.label : '—';
  }
  return question.correctAnswer ?? '—';
}

export function QuestionReviewPage() {
  const { showToast } = useToast();
  const { user, role } = useAuth();
  const teacherId = user?.id ?? '';
  const teacherName = user?.name ?? 'Người dùng';
  const actorRoleLabel = role === 'ADMIN' ? 'Quản trị viên' : 'Giảng viên';
  const { items, isLoading, error, reload, update } = useCollection(questionRepository);

  const [tab, setTab] = useState<ReviewTab>('Pending');
  const [rejectTarget, setRejectTarget] = useState<Question | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const active = useMemo(() => items.filter((item) => !item.deleted), [items]);

  const counts = useMemo(
    () => ({
      Pending: active.filter((item) => item.status === 'Pending').length,
      Approved: active.filter((item) => item.status === 'Approved').length,
      Rejected: active.filter((item) => item.status === 'Rejected').length,
    }),
    [active]
  );

  const rows = useMemo(() => active.filter((item) => item.status === tab), [active, tab]);

  const handleApprove = async (question: Question) => {
    setBusy(true);
    const now = new Date().toISOString();
    try {
      await update(question.id, {
        status: 'Approved',
        reviewerId: teacherId,
        reviewerName: teacherName,
        reviewReason: undefined,
        reviewedAt: now,
        updatedAt: now,
        reviewHistory: [
          ...question.reviewHistory,
          {
            id: uid('rev'),
            reviewerId: teacherId,
            reviewerName: teacherName,
            decision: 'Approved',
            reviewedAt: now,
          },
        ],
      });
      pushAuditLog({
        actor: teacherName,
        actorRole: actorRoleLabel,
        action: 'approve',
        entity: 'Câu hỏi',
        entityId: question.id,
        summary: `Phê duyệt câu hỏi ${question.id}`,
      });
      showToast({ variant: 'success', title: 'Đã phê duyệt', description: question.id });
    } finally {
      setBusy(false);
    }
  };

  const handleArchive = async (question: Question) => {
    setBusy(true);
    const now = new Date().toISOString();
    try {
      await update(question.id, { status: 'Archived', updatedAt: now });
      pushAuditLog({
        actor: teacherName,
        actorRole: actorRoleLabel,
        action: 'update',
        entity: 'Câu hỏi',
        entityId: question.id,
        summary: `Lưu trữ câu hỏi ${question.id}`,
      });
      showToast({ variant: 'info', title: 'Đã lưu trữ', description: question.id });
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget || !reason.trim()) return;
    setBusy(true);
    const now = new Date().toISOString();
    try {
      await update(rejectTarget.id, {
        status: 'Rejected',
        reviewerId: teacherId,
        reviewerName: teacherName,
        reviewReason: reason.trim(),
        reviewedAt: now,
        updatedAt: now,
        reviewHistory: [
          ...rejectTarget.reviewHistory,
          {
            id: uid('rev'),
            reviewerId: teacherId,
            reviewerName: teacherName,
            decision: 'Rejected',
            reason: reason.trim(),
            reviewedAt: now,
          },
        ],
      });
      pushAuditLog({
        actor: teacherName,
        actorRole: actorRoleLabel,
        action: 'reject',
        entity: 'Câu hỏi',
        entityId: rejectTarget.id,
        summary: `Từ chối câu hỏi ${rejectTarget.id}`,
      });
      showToast({ variant: 'warning', title: 'Đã từ chối', description: rejectTarget.id });
      setRejectTarget(null);
      setReason('');
    } finally {
      setBusy(false);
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
      header: 'Câu hỏi & đáp án',
      render: (row) => (
        <div className="min-w-0 max-w-lg">
          <p className="line-clamp-2 text-sm text-slate-800 dark:text-slate-200">{row.content}</p>
          <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
            Đáp án: {getAnswerPreview(row)}
          </p>
          {row.status === 'Rejected' && row.reviewReason && (
            <p className="mt-1 text-xs text-rose-500 dark:text-rose-400">Lý do: {row.reviewReason}</p>
          )}
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Loại',
      render: (row) => (
        <div className="space-y-1">
          <Badge variant="outline" size="sm">
            {QUESTION_TYPE_LABELS[row.type]}
          </Badge>
          <p className="text-xs text-slate-500 dark:text-slate-400">{DIFFICULTY_LABELS[row.difficulty]}</p>
        </div>
      ),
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
      key: 'actions',
      header: 'Thao tác',
      align: 'right',
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {row.status !== 'Approved' && (
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
              onClick={() => void handleApprove(row)}
            >
              Duyệt
            </Button>
          )}
          {row.status === 'Pending' && (
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              leftIcon={<XCircle className="h-3.5 w-3.5" />}
              onClick={() => {
                setRejectTarget(row);
                setReason('');
              }}
            >
              Từ chối
            </Button>
          )}
          {row.status !== 'Archived' && (
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              leftIcon={<Archive className="h-3.5 w-3.5" />}
              onClick={() => void handleArchive(row)}
            >
              Lưu trữ
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Duyệt câu hỏi"
        description="Phê duyệt, từ chối hoặc lưu trữ câu hỏi đang chờ trong ngân hàng câu hỏi."
        badge={<Badge variant="warning">{counts.Pending} chờ duyệt</Badge>}
      />

      <Tabs
        items={[
          { id: 'Pending', label: 'Chờ duyệt', badge: counts.Pending },
          { id: 'Approved', label: 'Đã duyệt', badge: counts.Approved },
          { id: 'Rejected', label: 'Từ chối', badge: counts.Rejected },
        ]}
        activeTab={tab}
        onChange={(id) => setTab(id as ReviewTab)}
        variant="underline"
      />

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <ErrorState
          title="Không thể tải hàng chờ duyệt"
          description={error}
          errorCode="QUESTION_REVIEW_ERROR"
          onRetry={() => void reload()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Không có câu hỏi trong mục này"
          description="Hàng chờ đang trống. Hãy quay lại sau khi có câu hỏi mới được gửi duyệt."
        />
      ) : (
        <Table columns={columns} data={rows} rowKey={(row) => row.id} />
      )}

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Từ chối câu hỏi"
        description={rejectTarget ? `Câu hỏi ${rejectTarget.id}` : ''}
        footer={
          <>
            <Button variant="ghost" onClick={() => setRejectTarget(null)} disabled={busy}>
              Hủy
            </Button>
            <Button
              variant="danger"
              onClick={() => void handleReject()}
              loading={busy}
              disabled={!reason.trim()}
            >
              Xác nhận từ chối
            </Button>
          </>
        }
      >
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Lý do từ chối
          </label>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={4}
            placeholder="Nêu rõ lý do để giảng viên chỉnh sửa..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
          />
        </div>
      </Modal>
    </div>
  );
}
