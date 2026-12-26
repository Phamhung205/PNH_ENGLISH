import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bot, CheckCircle2, FileText, Save, Send, Sparkles } from 'lucide-react';
import { PageHeader, SectionHeader } from '@/components/common';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  ErrorState,
  Input,
  TableSkeleton,
} from '@/components/ui';
import type { BadgeVariant } from '@/components/ui';
import { useCollection } from '@/hooks/useCollection';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { essayRepository, pushAuditLog, writingTaskRepository } from '@/repositories';
import { WRITING_STATUS_LABELS } from '@/types';
import type { WritingStatus } from '@/types';

const STATUS_VARIANTS: Record<WritingStatus, BadgeVariant> = {
  draft: 'default',
  submitted: 'warning',
  ai_graded: 'cyan',
  teacher_graded: 'success',
  returned: 'outline',
};

interface FormErrors {
  score?: string;
  feedback?: string;
}

export function WritingReviewDetailPage() {
  const { essayId } = useParams<{ essayId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, role } = useAuth();
  const teacherId = user?.id ?? '';
  const teacherName = user?.name ?? 'Người dùng';
  const actorRoleLabel = role === 'ADMIN' ? 'Quản trị viên' : 'Giảng viên';

  const essays = useCollection(essayRepository);
  const tasks = useCollection(writingTaskRepository);

  const essay = useMemo(
    () => essays.items.find((item) => item.id === essayId) ?? null,
    [essays.items, essayId]
  );
  const task = useMemo(
    () => (essay ? tasks.items.find((item) => item.id === essay.taskId) ?? null : null),
    [tasks.items, essay]
  );

  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!essay) return;
    setScore(essay.teacherScore !== undefined ? String(essay.teacherScore) : '');
    setFeedback(essay.teacherReview?.feedback ?? '');
  }, [essay]);

  const validate = (): number | null => {
    const next: FormErrors = {};
    const parsed = Number(score);
    if (score.trim() === '' || Number.isNaN(parsed)) next.score = 'Vui lòng nhập điểm (0 – 10).';
    else if (parsed < 0 || parsed > 10) next.score = 'Điểm phải nằm trong khoảng 0 – 10.';
    if (!feedback.trim()) next.feedback = 'Vui lòng nhập nhận xét cho sinh viên.';
    setErrors(next);
    if (Object.keys(next).length > 0) return null;
    return parsed;
  };

  const handleSave = async (targetStatus: 'teacher_graded' | 'returned') => {
    if (!essay) return;
    const parsed = validate();
    if (parsed === null) {
      showToast({
        variant: 'warning',
        title: 'Thiếu thông tin',
        description: 'Vui lòng kiểm tra lại điểm số và nhận xét.',
      });
      return;
    }
    setSaving(true);
    try {
      await essays.update(essay.id, {
        status: targetStatus,
        teacherScore: parsed,
        finalScore: parsed,
        teacherReview: {
          score: parsed,
          feedback: feedback.trim(),
          reviewerId: teacherId,
          reviewerName: teacherName,
          reviewedAt: new Date().toISOString(),
        },
      });
      pushAuditLog({
        actor: teacherName,
        actorRole: actorRoleLabel,
        action: 'grade',
        entity: 'Bài viết Writing',
        entityId: essay.id,
        summary:
          targetStatus === 'returned'
            ? `Chấm ${parsed}/10 và trả bài "${essay.taskTitle}" cho ${essay.studentName}`
            : `Chấm ${parsed}/10 bài "${essay.taskTitle}" của ${essay.studentName}`,
      });
      showToast({
        variant: 'success',
        title: targetStatus === 'returned' ? 'Đã trả bài' : 'Đã lưu điểm',
        description: `Bài viết của ${essay.studentName} đã được chấm ${parsed}/10.`,
      });
      if (targetStatus === 'returned') navigate('/teacher/writing-review');
    } finally {
      setSaving(false);
    }
  };

  if (essays.isLoading || tasks.isLoading) {
    return (
      <div className="space-y-6 animate-fade-in" aria-busy="true">
        <PageHeader title="Chấm bài Writing" />
        <TableSkeleton rows={4} />
      </div>
    );
  }

  if (essays.error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Chấm bài Writing" />
        <ErrorState
          title="Không thể tải bài viết"
          description={essays.error}
          errorCode="WRITING_REVIEW_DETAIL_ERROR"
          onRetry={() => {
            void essays.reload();
            void tasks.reload();
          }}
        />
      </div>
    );
  }

  if (!essay) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Chấm bài Writing" />
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="Không tìm thấy bài viết"
          description="Bài viết có thể đã bị xóa hoặc không tồn tại."
          action={
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              onClick={() => navigate('/teacher/writing-review')}
            >
              Quay lại danh sách
            </Button>
          }
        />
      </div>
    );
  }

  const aiFeedback = essay.aiFeedback;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Chấm bài Writing"
        description={essay.taskTitle}
        badge={
          <Badge variant={STATUS_VARIANTS[essay.status]} dot>
            {WRITING_STATUS_LABELS[essay.status]}
          </Badge>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/teacher/writing-review')}
          >
            Quay lại
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <Card padding="lg">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Avatar name={essay.studentName} size="lg" />
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {essay.studentName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {essay.classCode} · {essay.wordCount} từ
                    {essay.submittedAt
                      ? ` · Nộp ${new Date(essay.submittedAt).toLocaleDateString('vi-VN')}`
                      : ''}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {task && (
                <div className="mb-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/40">
                  <span className="eh-eyebrow">Đề bài</span>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {task.prompt}
                  </p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Yêu cầu: {task.minWords} – {task.maxWords} từ
                  </p>
                </div>
              )}
              <article className="whitespace-pre-line rounded-xl border border-slate-200/80 bg-white p-5 text-sm leading-relaxed text-slate-800 shadow-soft dark:border-slate-800 dark:bg-surface-darkcard dark:text-slate-200">
                {essay.content}
              </article>
            </CardContent>
          </Card>

          {aiFeedback ? (
            <Card padding="lg">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-cyanbrand-600 dark:text-cyanbrand-400" />
                  <SectionHeader
                    as="h3"
                    title="Đánh giá của AI"
                    description={`Điểm tổng: ${aiFeedback.totalScore}/10`}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {aiFeedback.criteria.map((criterion) => (
                    <div
                      key={criterion.key}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                          {criterion.label}
                        </span>
                        <span className="eh-figure text-sm text-cyanbrand-600 dark:text-cyanbrand-400">
                          {criterion.score}/{criterion.maxScore}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {criterion.comment}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200/80 p-4 dark:border-slate-800">
                  <span className="eh-eyebrow">Nhận xét tổng quan</span>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {aiFeedback.overallFeedback}
                  </p>
                </div>

                {aiFeedback.improvementAdvice.length > 0 && (
                  <div>
                    <span className="eh-eyebrow">Gợi ý cải thiện</span>
                    <ul className="mt-2 space-y-1.5">
                      {aiFeedback.improvementAdvice.map((advice, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300"
                        >
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
                          <span>{advice}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <EmptyState
              icon={<Bot className="h-6 w-6" />}
              title="Chưa có đánh giá từ AI"
              description="Bài viết này chưa được AI chấm. Bạn có thể chấm thủ công ở khung bên cạnh."
            />
          )}
        </div>

        <div className="space-y-6 xl:col-span-4">
          <div className="grid grid-cols-2 gap-3">
            <Card padding="sm">
              <span className="eh-eyebrow">Điểm AI</span>
              <p className="eh-figure mt-2 text-2xl text-cyanbrand-600 dark:text-cyanbrand-400">
                {essay.aiScore !== undefined ? essay.aiScore : '—'}
              </p>
            </Card>
            <Card padding="sm">
              <span className="eh-eyebrow">Điểm GV</span>
              <p className="eh-figure mt-2 text-2xl text-slate-900 dark:text-white">
                {essay.teacherScore !== undefined ? essay.teacherScore : '—'}
              </p>
            </Card>
          </div>

          <Card padding="lg">
            <CardHeader>
              <SectionHeader as="h3" eyebrow="Chấm điểm" title="Đánh giá của giảng viên" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Điểm (0 – 10)"
                type="number"
                min={0}
                max={10}
                step={0.5}
                value={score}
                error={errors.score}
                onChange={(event) => setScore(event.target.value)}
                placeholder="VD: 8"
              />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Nhận xét
                </label>
                <textarea
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                  rows={5}
                  placeholder="Nhận xét chi tiết về nội dung, cấu trúc, ngữ pháp và từ vựng..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
                />
                {errors.feedback && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{errors.feedback}</p>
                )}
              </div>

              {essay.teacherReview && (
                <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Đã chấm bởi {essay.teacherReview.reviewerName} ·{' '}
                  {new Date(essay.teacherReview.reviewedAt).toLocaleDateString('vi-VN')}
                </p>
              )}

              <div className="flex flex-col gap-2 pt-1">
                <Button
                  variant="primary"
                  fullWidth
                  loading={saving}
                  leftIcon={<Save className="h-4 w-4" />}
                  onClick={() => void handleSave('teacher_graded')}
                >
                  Lưu điểm
                </Button>
                <Button
                  variant="secondary"
                  fullWidth
                  disabled={saving}
                  leftIcon={<Send className="h-4 w-4" />}
                  onClick={() => void handleSave('returned')}
                >
                  Trả bài
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
