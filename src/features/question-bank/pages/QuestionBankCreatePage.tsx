import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, FileText, Save, Send } from 'lucide-react';
import { Button, ConfirmationDialog } from '@/components/ui';
import { PageHeader } from '@/components/common';
import { useToast } from '@/hooks/useToast';
import { useA2Questions } from '../hooks/useA2Questions';
import { useA2Tests } from '../hooks/useA2Tests';
import { MetadataForm, SaveStatusIndicator, type QuestionMetaPatch } from '../components';
import { QuestionContentForm } from '../forms/QuestionContentForm';
import { SKILLS, getQuestionTypeMeta, getQuestionTypesForSkill } from '../constants';
import { createDefaultQuestion } from '../utils/factory';
import { generateQuestionId } from '../services/questionBankService';
import { hasErrors, validateQuestion } from '../utils/validation';
import type { A2Question, A2Skill, FieldErrors, QuestionTypeCode } from '../types';

const STEPS = ['Chọn kỹ năng', 'Chọn dạng bài', 'Soạn nội dung'];

export function QuestionBankCreatePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { questions, createQuestion, actorId, actorName, role } = useA2Questions();
  const { items: tests, createTest } = useA2Tests();

  const base = role === 'ADMIN' ? '/admin/question-bank' : '/teacher/question-bank';

  const [step, setStep] = useState(0);
  const [skill, setSkill] = useState<A2Skill | null>(null);
  const [type, setType] = useState<QuestionTypeCode | null>(null);
  const [question, setQuestion] = useState<A2Question | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [pendingReset, setPendingReset] = useState<A2Skill | null>(null);

  const typeOptions = useMemo(
    () => (skill ? getQuestionTypesForSkill(skill) : []),
    [skill]
  );

  function handleSelectSkill(nextSkill: A2Skill) {
    if (nextSkill === skill) return;
    if (question) {
      setPendingReset(nextSkill);
      return;
    }
    setSkill(nextSkill);
    setType(null);
  }

  function confirmReset() {
    if (pendingReset) {
      setSkill(pendingReset);
      setType(null);
      setQuestion(null);
      setErrors({});
      setStep(1);
    }
    setPendingReset(null);
  }

  function handleSelectType(nextType: QuestionTypeCode) {
    if (nextType === type && question) return;
    const created = createDefaultQuestion(nextType, {
      createdBy: actorId,
      createdByName: actorName,
    });
    setType(nextType);
    setQuestion(created);
    setErrors({});
    setStep(2);
  }

  function patchMeta(patch: QuestionMetaPatch) {
    setQuestion((prev) => (prev ? { ...prev, ...patch } : prev));
  }

  async function handleSave(target: 'Draft' | 'Pending') {
    if (!question) return;
    const validation = validateQuestion(question);
    setErrors(validation);
    if (hasErrors(validation)) {
      showToast({
        title: 'Chưa thể lưu',
        description: 'Vui lòng khắc phục các lỗi được đánh dấu trong biểu mẫu.',
        variant: 'error',
      });
      setStep(2);
      return;
    }

    setSaving(true);
    const id = generateQuestionId(questions, question.questionType);
    const record: A2Question = { ...question, id, status: target };
    await createQuestion(record);
    setSaving(false);
    showToast({
      title: target === 'Draft' ? 'Đã lưu bản nháp' : 'Đã gửi duyệt',
      description: id,
      variant: 'success',
    });
    navigate(`${base}/${id}`);
  }

  const typeMeta = type ? getQuestionTypeMeta(type) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Thêm câu hỏi A2 Key"
        description="Quy trình 3 bước: chọn kỹ năng → chọn dạng bài → soạn nội dung chi tiết."
        actions={
          <Button variant="ghost" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(base)}>
            Về danh sách
          </Button>
        }
      />

      {/* Stepper */}
      <ol className="flex flex-wrap items-center gap-3">
        {STEPS.map((label, index) => {
          const isDone = index < step;
          const isActive = index === step;
          return (
            <li key={label} className="flex items-center gap-3">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold ${
                  isDone
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : isActive
                      ? 'border-brand-600 text-brand-700 dark:border-brand-400 dark:text-brand-300'
                      : 'border-slate-300 text-slate-400 dark:border-slate-600'
                }`}
              >
                {isDone ? <Check className="h-4 w-4" /> : index + 1}
              </span>
              <span
                className={`text-sm font-medium ${
                  isActive ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {label}
              </span>
              {index < STEPS.length - 1 && (
                <span className="hidden h-px w-8 bg-slate-200 sm:block dark:bg-slate-700" />
              )}
            </li>
          );
        })}
      </ol>

      {/* Step 1: Skill */}
      {step === 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {SKILLS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectSkill(item.id)}
              className={`rounded-xl border p-5 text-left transition-colors hover:shadow-soft ${
                skill === item.id
                  ? `${item.accentSoft}`
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-surface-darkcard'
              }`}
            >
              <p className={`eh-eyebrow ${item.accent}`}>{item.label}</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
              <p className="mt-3 text-xs font-medium text-slate-400">
                {getQuestionTypesForSkill(item.id).length} dạng bài
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Step 2: Type */}
      {step === 1 && skill && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {typeOptions.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => handleSelectType(item.code)}
                className={`rounded-xl border p-4 text-left transition-colors hover:shadow-soft ${
                  type === item.code
                    ? 'border-brand-400 bg-brand-50/70 dark:border-brand-700 dark:bg-brand-950/40'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-surface-darkcard'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {item.label}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>
              </button>
            ))}
          </div>
          <Button variant="ghost" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => setStep(0)}>
            Quay lại chọn kỹ năng
          </Button>
        </div>
      )}

      {/* Step 3: Content */}
      {step === 2 && question && typeMeta && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-3 shadow-soft dark:border-slate-800 dark:bg-surface-darkcard">
            <div className="flex items-center gap-2 text-sm">
              <span className="eh-eyebrow">{question.skill}</span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span className="font-medium text-slate-700 dark:text-slate-200">{typeMeta.label}</span>
            </div>
            <SaveStatusIndicator state={Object.keys(errors).length ? 'dirty' : 'idle'} />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft lg:col-span-4 dark:border-slate-800 dark:bg-surface-darkcard">
              <h2 className="mb-4 font-display text-base font-semibold text-slate-900 dark:text-white">
                Phân loại & thông tin chung
              </h2>
              <MetadataForm
                question={question}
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
              <QuestionContentForm
                question={question}
                onChange={(next) => setQuestion(next)}
                errors={errors}
                disabled={saving}
              />
            </section>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button
              variant="outline"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => setStep(1)}
              disabled={saving}
            >
              Quay lại
            </Button>
            <Button
              variant="secondary"
              leftIcon={<Save className="h-4 w-4" />}
              loading={saving}
              onClick={() => void handleSave('Draft')}
            >
              Lưu nháp
            </Button>
            <Button
              leftIcon={<Send className="h-4 w-4" />}
              loading={saving}
              onClick={() => void handleSave('Pending')}
            >
              Gửi duyệt
            </Button>
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={pendingReset !== null}
        onClose={() => setPendingReset(null)}
        onConfirm={confirmReset}
        title="Đổi kỹ năng?"
        description="Bạn đã soạn nội dung cho dạng bài hiện tại. Việc đổi kỹ năng sẽ xóa toàn bộ nội dung đã nhập."
        confirmLabel="Đổi kỹ năng"
      />
    </div>
  );
}
