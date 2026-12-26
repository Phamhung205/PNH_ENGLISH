import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Copy, Eye, Pencil, Send, Trash2, XCircle } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { PageHeader } from '@/components/common';
import { useToast } from '@/hooks/useToast';
import { useA2Questions } from '../hooks/useA2Questions';
import { useA2Tests } from '../hooks/useA2Tests';
import { StatusBadge } from '../components';
import { QuestionPreview } from '../previews/QuestionPreview';
import { getQuestionTypeMeta } from '../constants';
import { formatDateTime } from '../utils/format';
import type { A2Question } from '../types';

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <span className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</span>
      <span className="text-right text-sm text-slate-700 dark:text-slate-200">{value}</span>
    </div>
  );
}

export function QuestionBankDetailPage() {
  const { questionId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { questions, isLoading, error, reload, changeStatus, duplicateOne, deleteQuestions, role } =
    useA2Questions();
  const { items: tests } = useA2Tests();

  const base = role === 'ADMIN' ? '/admin/question-bank' : '/teacher/question-bank';
  const isAdmin = role === 'ADMIN';

  const question = questions.find((item) => item.id === questionId);
  const [showAnswerKey, setShowAnswerKey] = useState(isAdmin);

  const testName = useMemo(() => {
    if (!question?.testId) return 'Chưa gắn bộ đề';
    return tests.find((test) => test.id === question.testId)?.name ?? question.testId;
  }, [question, tests]);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200/90 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-surface-darkcard dark:text-slate-400">
        Đang tải câu hỏi…
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title="Không thể tải câu hỏi" description={error} />
        <Button variant="outline" onClick={() => void reload()}>
          Thử lại
        </Button>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Không tìm thấy câu hỏi"
          description={`Mã câu hỏi "${questionId}" không tồn tại hoặc đã bị xóa.`}
        />
        <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(base)}>
          Về danh sách
        </Button>
      </div>
    );
  }

  const typeMeta = getQuestionTypeMeta(question.questionType);
  const history = [...question.reviewHistory].reverse();

  async function handleStatus(status: A2Question['status'], label: string) {
    await changeStatus(question!.id, status);
    showToast({ title: label, description: question!.id, variant: 'success' });
  }

  async function handleDuplicate() {
    const created = await duplicateOne(question!.id);
    if (created) {
      showToast({ title: 'Đã nhân bản câu hỏi', description: created.id, variant: 'success' });
      navigate(`${base}/${created.id}/edit`);
    }
  }

  async function handleDelete() {
    await deleteQuestions([question!.id]);
    showToast({ title: 'Đã xóa câu hỏi', description: question!.id, variant: 'success' });
    navigate(base);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={question.title || 'Câu hỏi chưa đặt tiêu đề'}
        description={`${question.skill} · ${typeMeta.label}`}
        badge={<StatusBadge status={question.status} />}
        actions={
          <>
            <Button variant="ghost" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(base)}>
              Danh sách
            </Button>
            <Button variant="outline" leftIcon={<Copy className="h-4 w-4" />} onClick={() => void handleDuplicate()}>
              Nhân bản
            </Button>
            <Button variant="outline" leftIcon={<Pencil className="h-4 w-4" />} onClick={() => navigate(`${base}/${question.id}/edit`)}>
              Chỉnh sửa
            </Button>
            {(question.status === 'Draft' || question.status === 'Rejected') && (
              <Button leftIcon={<Send className="h-4 w-4" />} onClick={() => void handleStatus('Pending', 'Đã gửi duyệt')}>
                Gửi duyệt
              </Button>
            )}
            {isAdmin && question.status === 'Pending' && (
              <>
                <Button
                  variant="outline"
                  leftIcon={<XCircle className="h-4 w-4" />}
                  onClick={() => void handleStatus('Rejected', 'Đã từ chối câu hỏi')}
                >
                  Từ chối
                </Button>
                <Button
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                  onClick={() => void handleStatus('Approved', 'Đã phê duyệt câu hỏi')}
                >
                  Phê duyệt
                </Button>
              </>
            )}
            <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />} onClick={() => void handleDelete()}>
              Xóa
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 shadow-soft dark:border-slate-800 dark:bg-surface-darkcard">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <Eye className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              Chế độ xem trước như học viên
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <input
                type="checkbox"
                checked={showAnswerKey}
                onChange={(event) => setShowAnswerKey(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-800"
              />
              Answer Key
            </label>
          </div>
          <QuestionPreview question={question} showAnswerKey={showAnswerKey} />
        </div>

        <div className="space-y-4 lg:col-span-4">
          <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-surface-darkcard">
            <h2 className="mb-2 font-display text-base font-semibold text-slate-900 dark:text-white">
              Thông tin quản trị
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              <MetaRow label="Mã câu hỏi" value={question.id} />
              <MetaRow label="Skill" value={question.skill} />
              <MetaRow label="Part" value={`Part ${question.part}`} />
              <MetaRow label="Dạng bài" value={typeMeta.shortLabel} />
              <MetaRow label="Bộ đề" value={testName} />
              <MetaRow label="Level" value={question.level} />
              <MetaRow label="Nguồn" value={question.source || '—'} />
              <MetaRow label="Người tạo" value={question.createdByName} />
              <MetaRow label="Cập nhật" value={formatDateTime(question.updatedAt)} />
              <MetaRow label="Phiên bản" value={`v${question.version}`} />
            </div>
            {question.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {question.tags.map((tag) => (
                  <Badge key={tag} variant="outline" size="sm">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
            {question.description && (
              <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {question.description}
              </p>
            )}
          </section>

          <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-surface-darkcard">
            <h2 className="mb-3 font-display text-base font-semibold text-slate-900 dark:text-white">
              Lịch sử duyệt
            </h2>
            {history.length === 0 ? (
              <p className="text-sm text-slate-400">Chưa có bản ghi duyệt nào.</p>
            ) : (
              <ol className="space-y-3">
                {history.map((record) => (
                  <li key={record.id} className="flex gap-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        record.decision === 'Approved'
                          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                          : 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                      }`}
                    >
                      {record.decision === 'Approved' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        {record.decision === 'Approved' ? 'Phê duyệt' : 'Từ chối'} · {record.reviewerName}
                      </p>
                      {record.reason && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">{record.reason}</p>
                      )}
                      <p className="text-xs text-slate-400">{formatDateTime(record.reviewedAt)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
