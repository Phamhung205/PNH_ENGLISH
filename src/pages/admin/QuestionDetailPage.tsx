import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  Check,
  Clock,
  History,
  Pencil,
  ShieldAlert,
  Tag,
  Trash2,
} from 'lucide-react';
import { PageHeader, SectionHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  ConfirmationDialog,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  RichTextEditor,
  Select,
  Skeleton,
} from '@/components/ui';
import type { BadgeVariant } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import {
  bookRepository,
  pushAuditLog,
  questionRepository,
  uid,
  unitRepository,
} from '@/repositories';
import {
  DIFFICULTY_LABELS,
  QUESTION_TYPE_LABELS,
  type Difficulty,
  type QuestionStatus,
} from '@/types';

const STATUS_META: Record<QuestionStatus, { label: string; variant: BadgeVariant }> = {
  Draft: { label: 'Bản nháp', variant: 'default' },
  Pending: { label: 'Chờ duyệt', variant: 'warning' },
  Approved: { label: 'Đã duyệt', variant: 'success' },
  Rejected: { label: 'Bị từ chối', variant: 'danger' },
  Archived: { label: 'Lưu trữ', variant: 'outline' },
};

const DECISION_META: Record<'Approved' | 'Rejected', { label: string; variant: BadgeVariant }> = {
  Approved: { label: 'Phê duyệt', variant: 'success' },
  Rejected: { label: 'Từ chối', variant: 'danger' },
};

type ReviewMode = 'approve' | 'reject';

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()} · ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function QuestionDetailPage() {
  const { questionId } = useParams<{ questionId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorId = currentAdmin?.id ?? '';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { items, isLoading, error, reload, update } = useCollection(questionRepository);
  const { items: books } = useCollection(bookRepository);
  const { items: units } = useCollection(unitRepository);

  const [reviewMode, setReviewMode] = useState<ReviewMode | null>(null);
  const [reviewReason, setReviewReason] = useState('');
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [editExplanation, setEditExplanation] = useState('');
  const [editDifficulty, setEditDifficulty] = useState<Difficulty>('Medium');
  const [editTopic, setEditTopic] = useState('');
  const [editTags, setEditTags] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const question = useMemo(
    () => items.find((q) => q.id === questionId),
    [items, questionId]
  );

  const bookTitle = useMemo(
    () => books.find((b) => b.id === question?.bookId)?.title,
    [books, question?.bookId]
  );
  const unitTitle = useMemo(
    () => units.find((u) => u.id === question?.unitId)?.title,
    [units, question?.unitId]
  );

  const openEdit = () => {
    if (!question) return;
    setEditContent(question.content);
    setEditExplanation(question.explanation);
    setEditDifficulty(question.difficulty);
    setEditTopic(question.topic);
    setEditTags(question.tags.join(', '));
    setEditing(true);
  };

  const handleEditSave = async () => {
    if (!question) return;
    if (!editContent.trim() || !editTopic.trim()) {
      showToast({ variant: 'warning', title: 'Nội dung và chủ đề không được để trống' });
      return;
    }
    const now = new Date().toISOString();
    const nextVersion = question.version + 1;
    await update(question.id, {
      content: editContent.trim(),
      explanation: editExplanation.trim(),
      difficulty: editDifficulty,
      topic: editTopic.trim(),
      tags: editTags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      updatedAt: now,
      version: nextVersion,
      versions: [
        ...question.versions,
        {
          version: nextVersion,
          status: question.status,
          updatedAt: now,
          updatedBy: actorName,
          note: 'Chỉnh sửa nội dung câu hỏi',
        },
      ],
    });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'update',
      entity: 'Câu hỏi',
      entityId: question.id,
      summary: `Cập nhật nội dung câu hỏi ${question.id} lên phiên bản v${nextVersion}.`,
    });
    showToast({ variant: 'success', title: 'Đã cập nhật câu hỏi', description: question.id });
    setEditing(false);
  };

  const submitReview = async () => {
    if (!question || !reviewMode) return;
    if (reviewMode === 'reject' && !reviewReason.trim()) {
      showToast({ variant: 'warning', title: 'Cần nhập lý do từ chối' });
      return;
    }
    const now = new Date().toISOString();
    const decision: QuestionStatus = reviewMode === 'approve' ? 'Approved' : 'Rejected';
    const reason = reviewReason.trim() || undefined;
    const nextVersion = question.version + 1;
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
          note: reviewMode === 'approve' ? 'Duyệt đưa vào ngân hàng câu hỏi' : 'Từ chối câu hỏi',
        },
      ],
      reviewHistory: [
        ...question.reviewHistory,
        {
          id: uid('rev'),
          reviewerId: actorId,
          reviewerName: actorName,
          decision: reviewMode === 'approve' ? 'Approved' : 'Rejected',
          reason,
          reviewedAt: now,
        },
      ],
    });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: reviewMode === 'approve' ? 'approve' : 'reject',
      entity: 'Câu hỏi',
      entityId: question.id,
      summary:
        reviewMode === 'approve'
          ? `Phê duyệt câu hỏi ${question.id} vào ngân hàng chính thức.`
          : `Từ chối câu hỏi ${question.id}${reason ? `: ${reason}` : '.'}`,
    });
    showToast({
      variant: reviewMode === 'approve' ? 'success' : 'info',
      title: reviewMode === 'approve' ? 'Đã phê duyệt câu hỏi' : 'Đã từ chối câu hỏi',
    });
    setReviewMode(null);
    setReviewReason('');
  };

  const handleArchive = async () => {
    if (!question) return;
    await update(question.id, { status: 'Archived', updatedAt: new Date().toISOString() });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'update',
      entity: 'Câu hỏi',
      entityId: question.id,
      summary: `Lưu trữ câu hỏi ${question.id}.`,
    });
    showToast({ variant: 'info', title: 'Đã lưu trữ câu hỏi' });
  };

  const handleDelete = async () => {
    if (!question) return;
    await update(question.id, { deleted: true });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'delete',
      entity: 'Câu hỏi',
      entityId: question.id,
      summary: `Xóa câu hỏi ${question.id} khỏi ngân hàng câu hỏi.`,
    });
    showToast({ variant: 'error', title: 'Đã xóa câu hỏi' });
    navigate('/admin/question-bank');
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Skeleton className="h-9 w-64" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Skeleton variant="rectangular" className="h-48" />
            <Skeleton variant="rectangular" className="h-32" />
          </div>
          <Skeleton variant="rectangular" className="h-64" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <ErrorState description={error} onRetry={() => void reload()} />
      </div>
    );
  }

  if (!question) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Chi tiết câu hỏi" description="Không tìm thấy câu hỏi theo mã yêu cầu." />
        <EmptyState
          title="Không tìm thấy câu hỏi"
          description={`Câu hỏi ${questionId ?? ''} không tồn tại hoặc đã bị xóa khỏi ngân hàng.`}
          action={
            <Button leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate('/admin/question-bank')}>
              Về ngân hàng câu hỏi
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={question.id}
        description={`${QUESTION_TYPE_LABELS[question.type]} · ${question.topic}`}
        badge={
          <>
            <Badge variant={STATUS_META[question.status].variant}>{STATUS_META[question.status].label}</Badge>
            <Badge variant="outline">v{question.version}</Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="outline"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => navigate('/admin/question-bank')}
            >
              Quay lại
            </Button>
            <Button variant="outline" leftIcon={<Pencil className="h-4 w-4" />} onClick={openEdit}>
              Sửa nhanh
            </Button>
            <Button leftIcon={<Check className="h-4 w-4" />} onClick={() => { setReviewMode('approve'); setReviewReason(''); }}>
              Phê duyệt
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card padding="lg">
            <SectionHeader eyebrow="Nội dung" title="Câu hỏi & đáp án" as="h3" />
            {question.passage && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm italic leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
                {question.passage}
              </div>
            )}
            <div
              className="mt-4 text-sm leading-relaxed text-slate-800 dark:text-slate-100"
              dangerouslySetInnerHTML={{ __html: question.content }}
            />
            {question.imageUrl && (
              <img
                src={question.imageUrl}
                alt="Minh họa câu hỏi"
                className="mt-4 max-h-64 rounded-xl border border-slate-200 object-cover dark:border-slate-800"
              />
            )}

            {question.options.length > 0 && (
              <ul className="mt-5 space-y-2">
                {question.options.map((opt, index) => (
                  <li
                    key={opt.id}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
                      opt.isCorrect
                        ? 'border-emerald-300 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                        : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-surface-darkcard dark:text-slate-200'
                    }`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/30 text-xs font-semibold">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="flex-1">{opt.label}</span>
                    {opt.isCorrect && <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />}
                  </li>
                ))}
              </ul>
            )}

            {(question.correctAnswer || question.acceptedAnswers?.length) && (
              <div className="mt-5 space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                {question.keyword && (
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Từ khóa: <span className="font-semibold text-slate-800 dark:text-slate-100">{question.keyword}</span>
                  </p>
                )}
                {question.correctAnswer && (
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Đáp án đúng:{' '}
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">{question.correctAnswer}</span>
                  </p>
                )}
                {question.acceptedAnswers && question.acceptedAnswers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {question.acceptedAnswers.map((answer) => (
                      <Badge key={answer} variant="cyan">
                        {answer}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mt-5 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <p className="eh-eyebrow mb-2">Giải thích đáp án</p>
              <div
                className="text-sm leading-relaxed text-slate-700 dark:text-slate-200"
                dangerouslySetInnerHTML={{ __html: question.explanation }}
              />
            </div>
          </Card>

          <Card padding="lg">
            <SectionHeader eyebrow="Lịch sử" title="Phiên bản câu hỏi" as="h3" />
            <ol className="mt-5 space-y-4">
              {question.versions
                .slice()
                .reverse()
                .map((version) => (
                  <li key={version.version} className="relative flex gap-4 pl-1">
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-300">
                      v{version.version}
                    </span>
                    <div className="min-w-0 flex-1 border-b border-slate-100 pb-3 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={STATUS_META[version.status].variant} size="sm">
                          {STATUS_META[version.status].label}
                        </Badge>
                        <span className="text-xs text-slate-400">{formatDateTime(version.updatedAt)}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        {version.note ?? 'Cập nhật câu hỏi'} — <span className="font-medium">{version.updatedBy}</span>
                      </p>
                    </div>
                  </li>
                ))}
            </ol>
          </Card>

          <Card padding="lg">
            <SectionHeader eyebrow="Kiểm duyệt" title="Lịch sử duyệt" as="h3" />
            {question.reviewHistory.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Câu hỏi chưa được kiểm duyệt.</p>
            ) : (
              <ul className="mt-5 space-y-3">
                {question.reviewHistory
                  .slice()
                  .reverse()
                  .map((record) => (
                    <li
                      key={record.id}
                      className="flex items-start gap-3 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                    >
                      <span className="mt-0.5 text-slate-400">
                        <History className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={DECISION_META[record.decision].variant} size="sm">
                            {DECISION_META[record.decision].label}
                          </Badge>
                          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                            {record.reviewerName}
                          </span>
                          <span className="text-xs text-slate-400">{formatDateTime(record.reviewedAt)}</span>
                        </div>
                        {record.reason && (
                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{record.reason}</p>
                        )}
                      </div>
                    </li>
                  ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card padding="lg">
            <SectionHeader eyebrow="Thuộc tính" title="Metadata" as="h3" />
            <dl className="mt-5 space-y-3.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Độ khó</dt>
                <dd>
                  <Badge variant={question.difficulty === 'Hard' ? 'danger' : question.difficulty === 'Medium' ? 'warning' : 'success'}>
                    {DIFFICULTY_LABELS[question.difficulty]}
                  </Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Lượt sử dụng</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">{question.timesUsed}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Giáo trình</dt>
                <dd className="text-right font-medium text-slate-800 dark:text-slate-100">{bookTitle ?? '—'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Unit</dt>
                <dd className="text-right font-medium text-slate-800 dark:text-slate-100">{unitTitle ?? '—'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Nguồn trang</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">{question.sourcePage ?? '—'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Người tạo</dt>
                <dd className="text-right font-medium text-slate-800 dark:text-slate-100">{question.createdByName}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Cập nhật</dt>
                <dd className="text-right font-medium text-slate-800 dark:text-slate-100">
                  {formatDateTime(question.updatedAt)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-4 dark:border-slate-800">
              <Tag className="h-3.5 w-3.5 text-slate-400" />
              {question.tags.length === 0 ? (
                <span className="text-xs text-slate-400">Không có tag</span>
              ) : (
                question.tags.map((tag) => (
                  <Badge key={tag} variant="default" size="sm">
                    {tag}
                  </Badge>
                ))
              )}
            </div>
          </Card>

          <Card padding="lg">
            <SectionHeader eyebrow="Kiểm duyệt" title="Trạng thái duyệt" as="h3" />
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <Clock className="h-4 w-4 text-slate-400" />
                {question.reviewedAt ? formatDateTime(question.reviewedAt) : 'Chưa kiểm duyệt'}
              </div>
              {question.reviewerName && (
                <p className="text-slate-600 dark:text-slate-300">
                  Người duyệt: <span className="font-medium text-slate-800 dark:text-slate-100">{question.reviewerName}</span>
                </p>
              )}
              {question.reviewReason && (
                <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
                  {question.reviewReason}
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<ShieldAlert className="h-3.5 w-3.5" />}
                onClick={() => {
                  setReviewMode('reject');
                  setReviewReason('');
                }}
                disabled={question.status === 'Rejected'}
              >
                Từ chối
              </Button>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Archive className="h-3.5 w-3.5" />}
                onClick={() => void handleArchive()}
                disabled={question.status === 'Archived'}
              >
                Lưu trữ
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                onClick={() => setConfirmDelete(true)}
              >
                Xóa
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={reviewMode !== null}
        onClose={() => setReviewMode(null)}
        title={reviewMode === 'approve' ? 'Phê duyệt câu hỏi' : 'Từ chối câu hỏi'}
        description={`${question.id} · ${QUESTION_TYPE_LABELS[question.type]}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setReviewMode(null)}>
              Hủy
            </Button>
            <Button
              variant={reviewMode === 'approve' ? 'primary' : 'danger'}
              onClick={() => void submitReview()}
            >
              {reviewMode === 'approve' ? 'Phê duyệt' : 'Xác nhận từ chối'}
            </Button>
          </>
        }
      >
        <div className="space-y-1.5">
          <label htmlFor="detail-review-reason" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            {reviewMode === 'approve' ? 'Ghi chú duyệt (tùy chọn)' : 'Lý do từ chối'}
          </label>
          <textarea
            id="detail-review-reason"
            value={reviewReason}
            onChange={(e) => setReviewReason(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
            placeholder="Nhập lý do hoặc ghi chú..."
          />
        </div>
      </Modal>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Chỉnh sửa nhanh câu hỏi"
        description={question.id}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Hủy
            </Button>
            <Button onClick={() => void handleEditSave()}>Lưu thay đổi</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <p className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">Nội dung câu hỏi</p>
            <RichTextEditor value={editContent} onChange={setEditContent} minHeightClass="min-h-[120px]" />
          </div>
          <div>
            <p className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">Giải thích</p>
            <RichTextEditor value={editExplanation} onChange={setEditExplanation} minHeightClass="min-h-[100px]" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Độ khó"
              value={editDifficulty}
              onChange={(e) => setEditDifficulty(e.target.value as Difficulty)}
              options={(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((key) => ({
                value: key,
                label: DIFFICULTY_LABELS[key],
              }))}
            />
            <Input label="Chủ đề" value={editTopic} onChange={(e) => setEditTopic(e.target.value)} />
          </div>
          <Input
            label="Tags (cách nhau bởi dấu phẩy)"
            value={editTags}
            onChange={(e) => setEditTags(e.target.value)}
          />
        </div>
      </Modal>

      <ConfirmationDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => void handleDelete()}
        title="Xóa câu hỏi khỏi ngân hàng?"
        description={`Câu hỏi ${question.id} sẽ bị ẩn khỏi ngân hàng câu hỏi và ghi nhận vào nhật ký hoạt động.`}
        confirmLabel="Xóa câu hỏi"
        variant="danger"
      />
    </div>
  );
}
