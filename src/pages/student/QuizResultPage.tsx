import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  History,
  Info,
  ListChecks,
  Repeat2,
  RotateCcw,
  Target,
  XCircle,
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
import { attemptRepository, questionRepository, quizRepository } from '@/repositories';
import { QUESTION_TYPE_LABELS } from '@/types';
import type { AssessmentAttempt, AttemptAnswer, Question } from '@/types';
import { cn } from '@/utils/cn';

function formatDateTime(iso?: string): string {
  if (!iso) return '—';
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

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds} giây`;
  return `${minutes} phút ${String(seconds).padStart(2, '0')} giây`;
}

function describeSelected(question: Question, answer: AttemptAnswer | undefined): string {
  if (!answer) return 'Chưa trả lời';
  if (answer.selectedOptionId) {
    const option = question.options.find((item) => item.id === answer.selectedOptionId);
    const key = answer.selectedOptionId.replace('opt-', '').toUpperCase();
    return option ? `${key}. ${option.label}` : key;
  }
  if (answer.textAnswer && answer.textAnswer.trim()) return answer.textAnswer;
  return 'Chưa trả lời';
}

function describeCorrect(question: Question): string {
  const correctOption = question.options.find((option) => option.isCorrect);
  if (correctOption) {
    return `${correctOption.id.replace('opt-', '').toUpperCase()}. ${correctOption.label}`;
  }
  return question.correctAnswer ?? '—';
}

const STATUS_LABELS: Record<AssessmentAttempt['status'], string> = {
  in_progress: 'Đang làm',
  submitted: 'Đã nộp',
  auto_submitted: 'Tự động nộp',
};

export function QuizResultPage() {
  const { quizId, attemptId } = useParams<{ quizId: string; attemptId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const studentId = user?.id ?? '';

  const attempts = useCollection(attemptRepository);
  const quizzes = useCollection(quizRepository);
  const questions = useCollection(questionRepository);

  const isLoading = attempts.isLoading || quizzes.isLoading || questions.isLoading;
  const error = attempts.error ?? quizzes.error ?? questions.error;

  const handleRetry = () => {
    void attempts.reload();
    void quizzes.reload();
    void questions.reload();
  };

  const attempt = useMemo(
    () => attempts.items.find((item) => item.id === attemptId && item.kind === 'quiz') ?? null,
    [attempts.items, attemptId]
  );

  const quiz = useMemo(
    () => quizzes.items.find((item) => item.id === (attempt?.refId ?? quizId)) ?? null,
    [quizzes.items, attempt, quizId]
  );

  const questionMap = useMemo(() => {
    const map = new Map<string, Question>();
    questions.items.forEach((question) => map.set(question.id, question));
    return map;
  }, [questions.items]);

  const reviewRows = useMemo(() => {
    if (!attempt) return [];
    return attempt.questionIds.map((id) => ({
      question: questionMap.get(id) ?? null,
      answer: attempt.answers.find((item) => item.questionId === id),
    }));
  }, [attempt, questionMap]);

  const usedAttempts = useMemo(
    () =>
      attempts.items.filter(
        (item) => item.kind === 'quiz' && item.refId === quizId && item.studentId === studentId
      ).length,
    [attempts.items, quizId, studentId]
  );

  const canRetry = Boolean(
    quiz && quiz.allowRetry && usedAttempts < quiz.maxAttempts
  );
  const passed = attempt && quiz ? attempt.score >= quiz.passingScore : false;
  const revealAnswers = quiz?.showAnswers ?? false;
  const hasReviewData = (attempt?.answers.length ?? 0) > 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={attempt ? `Kết quả · ${attempt.title}` : 'Kết quả Quiz'}
        description={
          attempt
            ? `Nộp lúc ${formatDateTime(attempt.submittedAt ?? attempt.startedAt)} · ${STATUS_LABELS[attempt.status]}`
            : 'Đang tải kết quả bài làm.'
        }
        badge={
          attempt ? (
            <Badge variant={passed ? 'success' : 'danger'} dot>
              {passed ? 'Đạt' : 'Chưa đạt'}
            </Badge>
          ) : undefined
        }
        actions={
          <>
            <Link to="/student/quiz/history">
              <Button variant="ghost" size="sm" leftIcon={<History className="h-4 w-4" />}>
                Lịch sử
              </Button>
            </Link>
            <Link to="/student/quiz">
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Danh sách Quiz
              </Button>
            </Link>
          </>
        }
      />

      {attempt && (
        <Breadcrumb
          showHomeIcon={false}
          items={[
            { label: 'Quiz', path: '/student/quiz' },
            { label: quiz?.title ?? attempt.title, path: quiz ? `/student/quiz/${quiz.id}` : undefined },
            { label: 'Kết quả' },
          ]}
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
          title="Không thể tải kết quả bài làm"
          description={error}
          errorCode="QUIZ_RESULT_ERROR"
          onRetry={handleRetry}
        />
      )}

      {!isLoading && !error && !attempt && (
        <EmptyState
          icon={<ListChecks className="h-6 w-6" />}
          title="Không tìm thấy kết quả"
          description="Bài làm này không tồn tại hoặc đã bị xóa khỏi hệ thống."
          action={
            <Link to="/student/quiz/history">
              <Button size="sm">Về lịch sử làm bài</Button>
            </Link>
          }
        />
      )}

      {!isLoading && !error && attempt && (
        <>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-5">
              <Card variant="elevated" padding="lg" className="flex h-full flex-col">
                <span className="eh-eyebrow">Điểm số</span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span
                    className={cn(
                      'eh-figure text-6xl',
                      passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    )}
                  >
                    {attempt.score}
                  </span>
                  <span className="text-xl font-medium text-slate-400 dark:text-slate-500">%</span>
                </div>
                <hr className="eh-rule my-4" aria-hidden="true" />
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {passed
                    ? `Bạn đã vượt mốc đạt ${quiz?.passingScore ?? 0}% của quiz này.`
                    : `Cần đạt tối thiểu ${quiz?.passingScore ?? 0}% để hoàn thành quiz.`}
                </p>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Câu đúng</dt>
                    <dd className="font-display font-semibold text-emerald-700 dark:text-emerald-300">
                      {attempt.correctCount}/{attempt.totalQuestions}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Câu sai / bỏ trống</dt>
                    <dd className="font-display font-semibold text-rose-700 dark:text-rose-300">
                      {attempt.wrongCount}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Độ chính xác</dt>
                    <dd className="font-display font-semibold text-slate-900 dark:text-slate-100">
                      {attempt.accuracy}%
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Thời gian làm bài</dt>
                    <dd className="font-display font-semibold text-slate-900 dark:text-slate-100">
                      {formatDuration(attempt.timeSpentSeconds)}
                    </dd>
                  </div>
                </dl>
              </Card>
            </div>

            <div className="grid grid-cols-2 gap-4 xl:col-span-7 xl:content-start">
              <StatTile label="Câu hỏi" value={attempt.totalQuestions} icon={<ListChecks className="h-4 w-4" />} />
              <StatTile
                label="Điểm đạt yêu cầu"
                value={quiz?.passingScore ?? '—'}
                unit={quiz ? '%' : undefined}
                icon={<Target className="h-4 w-4" />}
              />
              <StatTile
                label="Thời lượng"
                value={attempt.durationLimitMinutes ?? '—'}
                unit={attempt.durationLimitMinutes ? 'phút' : undefined}
                icon={<Clock className="h-4 w-4" />}
              />
              <StatTile
                label="Lượt đã dùng"
                value={quiz ? `${usedAttempts}/${quiz.maxAttempts}` : usedAttempts}
                icon={<Repeat2 className="h-4 w-4" />}
              />
            </div>
          </div>

          <div className="space-y-4">
            <SectionHeader
              as="h3"
              eyebrow="Xem lại"
              title="Chi tiết từng câu hỏi"
              description={
                revealAnswers
                  ? 'Đáp án đúng được hiển thị để bạn đối chiếu với câu trả lời của mình.'
                  : 'Giảng viên chưa cho phép hiển thị đáp án cho quiz này.'
              }
            />

            {!hasReviewData && (
              <Card variant="muted" padding="md" className="flex items-start gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" />
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Bài làm này không lưu chi tiết câu trả lời. Bạn vẫn có thể làm lại để nhận phản hồi đầy đủ từng câu.
                </p>
              </Card>
            )}

            {hasReviewData && reviewRows.length === 0 && (
              <EmptyState
                icon={<ListChecks className="h-6 w-6" />}
                title="Chưa có câu hỏi để xem lại"
                description="Nội dung câu hỏi của bài làm này hiện không khả dụng."
              />
            )}

            {hasReviewData && reviewRows.length > 0 && (
              <div className="space-y-3">
                {reviewRows.map((row, index) => {
                  const { question, answer } = row;
                  const correct = answer?.correct ?? false;
                  return (
                    <Card key={question?.id ?? `row-${index}`} padding="md">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-sm font-semibold text-slate-400">
                            Câu {index + 1}
                          </span>
                          {question && (
                            <Badge variant="default" size="sm">
                              {QUESTION_TYPE_LABELS[question.type]}
                            </Badge>
                          )}
                        </div>
                        <Badge variant={correct ? 'success' : 'danger'} size="sm" icon={
                          correct ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />
                        }>
                          {correct ? 'Đúng' : 'Sai'}
                        </Badge>
                      </div>

                      <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                        {question?.content ?? 'Nội dung câu hỏi không khả dụng.'}
                      </p>

                      <div className="mt-3 space-y-2 text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                            Bạn chọn
                          </span>
                          <span
                            className={cn(
                              'rounded-lg px-2.5 py-1 text-sm',
                              correct
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                            )}
                          >
                            {question ? describeSelected(question, answer) : '—'}
                          </span>
                        </div>

                        {revealAnswers && question && (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                              Đáp án đúng
                            </span>
                            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                              {describeCorrect(question)}
                            </span>
                          </div>
                        )}
                      </div>

                      {revealAnswers && question?.explanation && (
                        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-900/50 dark:text-slate-300">
                          <span className="font-semibold text-slate-700 dark:text-slate-200">Giải thích: </span>
                          {question.explanation}
                        </p>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          <Card
            padding="lg"
            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {canRetry ? 'Bạn muốn cải thiện điểm số?' : 'Xem lại các quiz khác'}
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {canRetry
                  ? `Bạn còn ${Math.max(0, (quiz?.maxAttempts ?? 0) - usedAttempts)} lượt làm bài cho quiz này.`
                  : 'Hiện không thể làm lại quiz này.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                leftIcon={<ArrowLeft className="h-4 w-4" />}
                onClick={() => navigate('/student/quiz')}
              >
                Danh sách Quiz
              </Button>
              {canRetry && quiz && (
                <Button
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                  onClick={() => navigate(`/student/quiz/${quiz.id}/attempt`)}
                >
                  Làm lại
                </Button>
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
