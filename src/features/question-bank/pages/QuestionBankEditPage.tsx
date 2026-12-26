import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, Save, Send, Trash2, XCircle } from 'lucide-react';
import { Button, Tabs } from '@/components/ui';
import { PageHeader } from '@/components/common';
import { useToast } from '@/hooks/useToast';
import { useA2Questions } from '../hooks/useA2Questions';
import { useA2Tests } from '../hooks/useA2Tests';
import { MetadataForm, SaveStatusIndicator, StatusBadge, type QuestionMetaPatch } from '../components';
import { QuestionContentForm } from '../forms/QuestionContentForm';
import { QuestionPreview } from '../previews/QuestionPreview';
import { getQuestionTypeMeta } from '../constants';
import { cloneQuestion } from '../services/questionBankService';
import { hasErrors, validateQuestion } from '../utils/validation';
import { formatDateTime } from '../utils/format';
import type { A2Question, A2Status, FieldErrors } from '../types';

export function QuestionBankEditPage() {
  const { questionId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { questions, isLoading, updateQuestion, changeStatus, deleteQuestions, role } =
    useA2Questions();
  const { items: tests, createTest } = useA2Tests();

  const base = role === 'ADMIN' ? '/admin/question-bank' : '/teacher/question-bank';
  const isAdmin = role === 'ADMIN';

  const [draft, setDraft] = useState<A2Question | null>(null);
  const [tab, setTab] = useState('edit');
  const [showAnswerKey, setShowAnswerKey] = useState(isAdmin);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    const found = questions.find((item) => item.id === questionId);
    if (found) {
      setDraft(cloneQuestion(found));
      setDirty(false);
      setErrors({});
    } else {
      setDraft(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionId, isLoading]);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200/90 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-surface-darkcard dark:text-slate-400">
        Đang tải câu hỏi…
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="space-y-6">
        <PageHeader title="Không tìm thấy câu hỏi" description={`Mã câu hỏi "${questionId}" không tồn tại hoặc đã bị xóa.`} />
        <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(base)}>
          Về danh sách
        </Button>
      </div>
    );
  }

  const typeMeta = getQuestionTypeMeta(draft.questionType);
  const current: A2Question = draft;

  function patch(next: A2Question) {
    setDraft(next);
    setDirty(true);
  }

  function patchMeta(meta: QuestionMetaPatch) {
    setDraft((prev) => (prev ? { ...prev, ...meta } : prev));
    setDirty(true);
  }

  async function persist(nextStatus?: A2Status): Promise<boolean> {
    const validation = validateQuestion(current);
    setErrors(validation);
    if (hasErrors(validation)) {
      showToast({
        title: 'Chưa thể lưu',
        description: 'Vui lòng khắc phục các lỗi được đánh dấu.',
        variant: 'error',
      });
      setTab('edit');
      return false;
    }
    setSaving(true);
    const next: A2Question = nextStatus ? { ...current, status: nextStatus } : current;
    const saved = await updateQuestion(next, { touch: true });
    setDraft(saved);
    setDirty(false);
    setSaving(false);
    return true;
  }

  async function handleSave(label: string, nextStatus?: A2Status) {
    const ok = await persist(nextStatus);
    if (ok) showToast({ title: label, description: current.id, variant: 'success' });
  }

  async function handleReview(decision: 'Approved' | 'Rejected') {
    if (dirty) {
      const ok = await persist();
      if (!ok) return;
    }
    await changeStatus(current.id, decision);
    showToast({
      title: decision === 'Approved' ? 'Đã phê duyệt câu hỏi' : 'Đã từ chối câu hỏi',
      description: current.id,
      variant: decision === 'Approved' ? 'success' : 'warning',
    });
    navigate(base);
  }

  async function handleDelete() {
    await deleteQuestions([current.id]);
    showToast({ title: 'Đã xóa câu hỏi', description: current.id, variant: 'success' });
    navigate(base);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={draft.title || 'Câu hỏi chưa đặt tiêu đề'}
        description={`${draft.skill} · ${typeMeta.label}`}
        badge={<StatusBadge status={draft.status} />}
        actions={
          <>
            <Button variant="ghost" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(base)}>
              Danh sách
            </Button>
            <Button variant="outline" leftIcon={<Eye className="h-4 w-4" />} onClick={() => navigate(`${base}/${draft.id}`)}>
              Chi tiết
            </Button>
            <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />} onClick={() => void handleDelete()}>
              Xóa
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          activeTab={tab}
          onChange={setTab}
          items={[
            { id: 'edit', label: 'Chỉnh sửa' },
            { id: 'preview', label: 'Xem trước' },
          ]}
        />
        <SaveStatusIndicator
          state={saving ? 'saving' : dirty ? 'dirty' : 'saved'}
          lastSavedLabel={formatDateTime(draft.updatedAt)}
        />
      </div>

      {tab === 'edit' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft lg:col-span-4 dark:border-slate-800 dark:bg-surface-darkcard">
            <h2 className="mb-4 font-display text-base font-semibold text-slate-900 dark:text-white">
              Phân loại & thông tin chung
            </h2>
            <MetadataForm
              question={draft}
              onPatch={patchMeta}
              errors={errors}
              tests={tests}
              onCreateTest={(name) => void createTest(name)}
              disabled={saving}
            />
          </section>

          <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft lg:col-span-8 dark:border-slate-800 dark:bg-surface-darkcard">
            <h2 className="mb-4 font-display text-base font-semibold text-slate-900 dark:text-white">
              Nội dung câu hỏi
            </h2>
            <QuestionContentForm question={draft} onChange={patch} errors={errors} disabled={saving} />
          </section>
        </div>
      ) : (
        <div className="space-y-4">
          <label className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={showAnswerKey}
              onChange={(event) => setShowAnswerKey(event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-800"
            />
            Hiện Answer Key (chỉ ADMIN/TEACHER)
          </label>
          <QuestionPreview question={draft} showAnswerKey={showAnswerKey} />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
        <Button
          variant="outline"
          leftIcon={<Save className="h-4 w-4" />}
          loading={saving}
          onClick={() => void handleSave('Đã lưu thay đổi')}
        >
          Lưu
        </Button>
        <Button
          variant="secondary"
          leftIcon={<Save className="h-4 w-4" />}
          loading={saving}
          onClick={() => void handleSave('Đã lưu bản nháp', 'Draft')}
        >
          Lưu nháp
        </Button>
        <Button
          leftIcon={<Send className="h-4 w-4" />}
          loading={saving}
          disabled={draft.status === 'Approved'}
          onClick={() => void handleSave('Đã gửi duyệt', 'Pending')}
        >
          Gửi duyệt
        </Button>
        {isAdmin && (
          <>
            <Button
              variant="outline"
              leftIcon={<XCircle className="h-4 w-4" />}
              loading={saving}
              onClick={() => void handleReview('Rejected')}
            >
              Từ chối
            </Button>
            <Button
              variant="primary"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              loading={saving}
              onClick={() => void handleReview('Approved')}
            >
              Phê duyệt
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
