import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Clock,
  GraduationCap,
  ListChecks,
  Play,
  Repeat2,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { PageHeader, SectionHeader, StatTile } from '@/components/common';
import {
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { attemptRepository, examRepository, questionRepository } from '@/repositories';
import { getExamPhase, QUESTION_TYPE_LABELS } from '@/types';
import type { Question } from '@/types';

const PHASE_LABELS: Record<'upcoming' | 'open' | 'closed', string> = {
  upcoming: 'Sắp mở',
  open: 'Đang mở',
  closed: 'Đã kết thúc',
};

const PHASE_VARIANT: Record<'upcoming' | 'open' | 'closed', 'warning' | 'success' | 'default'> = {
  upcoming: 'warning',
  open: 'success',
  closed: 'default',
};

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function ExamDetailPage() {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const studentId = user?.id ?? '';

  const exams = useCollection(examRepository);
  const questions = useCollection(questionRepository);
  const attempts = useCollection(attemptRepository);

  const isLoading = exams.isLoading || questions.isLoading || attempts.isLoading;
  const error = exams.error ?? questions.error ?? attempts.error;

  const handleRetry = () => {
    void exams.reload();
    void questions.reload();
    void attempts.reload();
  };

  const exam = useMemo(() => exams.items.find((item) => item.id === examId) ?? null, [exams.items, examId]);

  const examQuestions = useMemo(() => {
    if (!exam) return [];
    return exam.questionIds
      .map((id) => questions.items.find((question) => question.id === id))
      .filter((question): question is Question => Boolean(question));
  }, [exam, questions.items]);

  const myAttempts = useMemo(
    () =>
      attempts.items
        .filter(
          (attempt) =>
            attempt.kind === 'exam' && attempt.refId === examId && attempt.studentId === studentId
        )
        .sort((a, b) => new Date(b.submittedAt ?? b.startedAt).getTime() - new Date(a.submittedAt ?? a.startedAt).getTime()),
    [attempts.items, examId, studentId]
  );

  const phase = exam ? getExamPhase(exam) : 'closed';
  const usedAttempts = myAttempts.length;
  const remainingAttempts = exam ? Math.max(0, exam.maxAttempts - usedAttempts) : 0;
  const latestAttempt = myAttempts[0] ?? null;
  const canStart = phase === 'open' && remainingAttempts > 0;

  const startHint = !exam
    ? ''
    : remainingAttempts <= 0
      ? 'Bạn đã dùng hết số lượt làm bài cho đề thi này.'
      : phase === 'upcoming'
        ? `Đề thi sẽ mở lúc ${formatDateTime(exam.startAt)}.`
        : phase === 'closed'
          ? 'Đề thi đã kết thúc, không thể làm bài.'
          : `Bạn còn ${remainingAttempts} lượt làm bài.`;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={exam?.title ?? 'Chi tiết bài kiểm tra'}
        description={exam?.description ?? 'Đang tải thông tin đề thi.'}
        badge={exam ? <Badge variant={PHASE_VARIANT[phase]} dot>{PHASE_LABELS[phase]}</Badge> : undefined}
        actions={
          <Link to="/student/exams">
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Danh sách đề thi
            </Button>
          </Link>
        }
      />

      {exam && (
        <Breadcrumb
          showHomeIcon={false}
          items={[{ label: 'Bài kiểm tra', path: '/student/exams' }, { label: exam.title }]}
        />
      )}

      {isLoading && (
        <div className="space-y-6" aria-busy="true">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      )}

      {!isLoading && error && (
        <ErrorState
          title="Không thể tải thông tin đề thi"
          description={error}
          errorCode="EXAM_DETAIL_ERROR"
          onRetry={handleRetry}
        />
      )}

      {!isLoading && !error && !exam && (
        <EmptyState
          icon={<GraduationCap className="h-6 w-6" />}
          title="Không tìm thấy đề thi"
          description="Đề thi này có thể đã bị gỡ hoặc chưa được xuất bản."
          action={
            <Link to="/student/exams">
              <Button size="sm">Quay lại danh sách</Button>
            </Link>
          }
        />
      )}

      {!isLoading && !error && exam && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatTile label="Thời gian" value={exam.durationMinutes} unit="phút" icon={<Clock className="h-4 w-4" />} />
            <StatTile label="Số câu hỏi" value={exam.questionIds.length} icon={<ListChecks className="h-4 w-4" />} />
            <StatTile
              label="Lượt đã làm"
              value={`${usedAttempts}/${exam.maxAttempts}`}
              icon={<Repeat2 className="h-4 w-4" />}
            />
            <StatTile label="Tổng điểm" value={exam.totalPoints} icon={<Target className="h-4 w-4" />} />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="space-y-6 xl:col-span-8">
              <Card padding="lg">
                <SectionHeader as="h3" eyebrow="Lịch thi" title="Thời gian & cấu hình" />
                <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Bắt đầu</dt>
                    <dd className="font-medium text-slate-800 dark:text-slate-100">{formatDateTime(exam.startAt)}</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Kết thúc</dt>
                    <dd className="font-medium text-slate-800 dark:text-slate-100">{formatDateTime(exam.endAt)}</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Tự động nộp</dt>
                    <dd className="font-medium text-slate-800 dark:text-slate-100">
                      {exam.autoSubmit ? 'Bật' : 'Tắt'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Đảo câu hỏi</dt>
                    <dd className="font-medium text-slate-800 dark:text-slate-100">
                      {exam.shuffle ? 'Có' : 'Không'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Hiển thị đáp án</dt>
                    <dd className="font-medium text-slate-800 dark:text-slate-100">
                      {exam.showAnswers ? 'Sau khi nộp' : 'Không'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Người tạo đề</dt>
                    <dd className="font-medium text-slate-800 dark:text-slate-100">{exam.createdByName}</dd>
                  </div>
                </dl>
              </Card>

              {exam.rules.length > 0 && (
                <Card padding="lg">
                  <SectionHeader as="h3" eyebrow="Quy định" title="Nội quy phòng thi" />
                  <ul className="mt-5 space-y-3">
                    {exam.rules.map((rule, index) => (
                      <li key={rule} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                        <span className="eh-figure mt-px text-xs text-slate-400 dark:text-slate-500">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {rule}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>

            <div className="space-y-6 xl:col-span-4">
              <Card
                padding="lg"
                variant="elevated"
                className="flex flex-col"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Trạng thái tham gia
                  </h3>
                </div>
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{startHint}</p>
                <Button
                  fullWidth
                  size="lg"
                  className="mt-5"
                  leftIcon={<Play className="h-4 w-4" />}
                  disabled={!canStart}
                  onClick={() => navigate(`/student/exams/${exam.id}/attempt`)}
                >
                  Bắt đầu làm bài
                </Button>
                {latestAttempt && (
                  <Button
                    fullWidth
                    variant="outline"
                    className="mt-3"
                    onClick={() => navigate(`/student/exams/${exam.id}/result/${latestAttempt.id}`)}
                  >
                    Xem kết quả gần nhất
                  </Button>
                )}
              </Card>

              {!canStart && (
                <Card variant="muted" padding="md" className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      Chưa thể bắt đầu
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{startHint}</p>
                  </div>
                </Card>
              )}

              <Card padding="lg">
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-slate-400" />
                  <span className="eh-eyebrow">Lịch sử làm bài</span>
                </div>
                {myAttempts.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                    Bạn chưa có lượt làm bài nào cho đề thi này.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {myAttempts.map((attempt) => (
                      <li
                        key={attempt.id}
                        className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900/50"
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {formatDateTime(attempt.submittedAt ?? attempt.startedAt)}
                          </p>
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                            {attempt.correctCount}/{attempt.totalQuestions} câu đúng
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="eh-figure text-sm text-slate-900 dark:text-slate-100">
                            {attempt.score}%
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/student/exams/${exam.id}/result/${attempt.id}`)}
                          >
                            Xem
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </div>

          <div className="space-y-4">
            <SectionHeader
              as="h3"
              eyebrow="Nội dung"
              title="Cấu trúc đề thi"
              description="Danh sách dạng câu hỏi trong đề. Nội dung chi tiết chỉ hiển thị khi bạn bắt đầu làm bài."
            />
            {examQuestions.length === 0 ? (
              <EmptyState
                icon={<ListChecks className="h-6 w-6" />}
                title="Đề thi chưa có câu hỏi"
                description="Nội dung câu hỏi đang được cập nhật."
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                {examQuestions.map((question, index) => (
                  <span
                    key={question.id}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300"
                  >
                    <span className="eh-figure text-slate-400 dark:text-slate-500">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {QUESTION_TYPE_LABELS[question.type]}
                  </span>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
