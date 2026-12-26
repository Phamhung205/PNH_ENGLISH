import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  GraduationCap,
  Send,
  X,
} from 'lucide-react';
import { PageHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  ConfirmationDialog,
  EmptyState,
  ErrorState,
  Input,
} from '@/components/ui';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import { attemptRepository, examRepository, pushAuditLog, questionRepository, uid } from '@/repositories';
import { QUESTION_TYPE_LABELS } from '@/types';
import type { AssessmentAttempt, AttemptAnswer, Question, QuestionType } from '@/types';
import { cn } from '@/utils/cn';

const CURRENT_STUDENT_ID = 'stu-01';
const CURRENT_STUDENT_NAME = 'Nguyễn Minh Anh';
const CURRENT_CLASS_ID = 'cls-eng101';
const CURRENT_CLASS_CODE = 'ENG101-A';

const OPTION_TYPES: QuestionType[] = ['multiple_choice', 'vocabulary', 'grammar', 'reading', 'true_false'];
const TEXT_TYPES: QuestionType[] = ['fill_blank', 'sentence_transformation'];

interface AnswerState {
  selectedOptionId?: string;
  textAnswer?: string;
  markedForReview: boolean;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:"']/g, '')
    .replace(/\s+/g, ' ');
}

function isTextCorrect(question: Question, text: string | undefined): boolean {
  if (!text) return false;
  const normalized = normalizeText(text);
  if (!normalized) return false;
  const candidates = [question.correctAnswer, ...(question.acceptedAnswers ?? [])].filter(
    (item): item is string => Boolean(item)
  );
  return candidates.some((candidate) => normalizeText(candidate) === normalized);
}

function evaluateAnswer(question: Question, answer: AnswerState | undefined): AttemptAnswer {
  const selectedOptionId = answer?.selectedOptionId;
  const textAnswer = answer?.textAnswer;
  let correct = false;

  if (OPTION_TYPES.includes(question.type)) {
    const correctOption = question.options.find((option) => option.isCorrect);
    correct = Boolean(selectedOptionId && correctOption && selectedOptionId === correctOption.id);
  } else if (TEXT_TYPES.includes(question.type)) {
    correct = isTextCorrect(question, textAnswer);
  }

  return {
    questionId: question.id,
    selectedOptionId,
    textAnswer,
    markedForReview: answer?.markedForReview ?? false,
    correct,
    earnedPoints: correct ? 1 : 0,
  };
}

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function shuffleQuestions(list: Question[]): Question[] {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function ExamAttemptPage() {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const {
    items: exams,
    isLoading: examsLoading,
    error: examsError,
    reload: reloadExams,
  } = useCollection(examRepository);
  const {
    items: questionBank,
    isLoading: questionsLoading,
    error: questionsError,
    reload: reloadQuestions,
  } = useCollection(questionRepository);
  const { create: createAttempt } = useCollection(attemptRepository);

  const exam = useMemo(() => exams.find((item) => item.id === examId) ?? null, [exams, examId]);

  const examQuestions = useMemo(() => {
    if (!exam) return [];
    const resolved = exam.questionIds
      .map((id) => questionBank.find((question) => question.id === id))
      .filter((question): question is Question => Boolean(question));
    return exam.shuffle ? shuffleQuestions(resolved) : resolved;
  }, [exam, questionBank]);

  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [startedAt] = useState(() => new Date().toISOString());
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const submittedRef = useRef(false);

  const isLoading = examsLoading || questionsLoading;
  const error = examsError ?? questionsError;

  const handleRetry = () => {
    void reloadExams();
    void reloadQuestions();
  };

  useEffect(() => {
    if (!exam?.durationMinutes) return;
    setRemainingSeconds(exam.durationMinutes * 60);
  }, [exam]);

  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [remainingSeconds]);

  const setOption = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        selectedOptionId: optionId,
        markedForReview: prev[questionId]?.markedForReview ?? false,
      },
    }));
  };

  const setText = (questionId: string, value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        textAnswer: value,
        markedForReview: prev[questionId]?.markedForReview ?? false,
      },
    }));
  };

  const toggleMark = (questionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        markedForReview: !(prev[questionId]?.markedForReview ?? false),
      },
    }));
  };

  const answeredCount = useMemo(
    () =>
      examQuestions.filter((question) => {
        const answer = answers[question.id];
        return Boolean(answer?.selectedOptionId || (answer?.textAnswer && answer.textAnswer.trim()));
      }).length,
    [examQuestions, answers]
  );

  async function handleSubmit(auto: boolean) {
    if (!exam) return;
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setConfirmOpen(false);

    const evaluated = examQuestions.map((question) => evaluateAnswer(question, answers[question.id]));
    const total = examQuestions.length;
    const correctCount = evaluated.filter((answer) => answer.correct).length;
    const wrongCount = total - correctCount;
    const score = total ? Math.round((correctCount / total) * 100) : 0;
    const timeSpentSeconds = Math.max(
      0,
      Math.round((Date.now() - new Date(startedAt).getTime()) / 1000)
    );

    const attempt: AssessmentAttempt = {
      id: uid('att'),
      kind: 'exam',
      refId: exam.id,
      title: exam.title,
      studentId: CURRENT_STUDENT_ID,
      studentName: CURRENT_STUDENT_NAME,
      classId: CURRENT_CLASS_ID,
      classCode: CURRENT_CLASS_CODE,
      questionIds: examQuestions.map((question) => question.id),
      answers: evaluated,
      startedAt,
      submittedAt: new Date().toISOString(),
      timeSpentSeconds,
      durationLimitMinutes: exam.durationMinutes,
      score,
      correctCount,
      wrongCount,
      totalQuestions: total,
      accuracy: total ? Math.round((correctCount / total) * 1000) / 10 : 0,
      status: auto ? 'auto_submitted' : 'submitted',
    };

    await createAttempt(attempt);
    pushAuditLog({
      actor: CURRENT_STUDENT_NAME,
      actorRole: 'STUDENT',
      action: 'create',
      entity: 'assessment_attempt',
      entityId: attempt.id,
      summary: `${auto ? 'Tự động nộp' : 'Nộp'} bài thi "${exam.title}" · ${correctCount}/${total} câu đúng`,
    });
    showToast({
      variant: auto ? 'warning' : 'success',
      title: auto ? 'Hết thời gian — đã tự động nộp bài thi' : 'Đã nộp bài thi thành công',
      description: `Kết quả: ${score}% · ${correctCount}/${total} câu đúng`,
    });
    navigate(`/student/exams/${exam.id}/result/${attempt.id}`);
  }

  useEffect(() => {
    if (remainingSeconds !== 0) return;
    if (!exam?.autoSubmit) return;
    if (submittedRef.current) return;
    void handleSubmit(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSeconds]);

  const currentQuestion = examQuestions[currentIndex] ?? null;
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={exam?.title ?? 'Làm bài kiểm tra'}
        description={
          exam ? `Đang làm bài · ${answeredCount}/${examQuestions.length} câu đã trả lời` : 'Đang tải đề thi.'
        }
        badge={<Badge variant="cyan">Bài kiểm tra</Badge>}
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<X className="h-4 w-4" />}
              onClick={() => navigate(`/student/exams/${examId}`)}
            >
              Thoát
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Send className="h-4 w-4" />}
              disabled={!exam || examQuestions.length === 0}
              onClick={() => setConfirmOpen(true)}
            >
              Nộp bài
            </Button>
          </>
        }
      />

      {isLoading && (
        <div className="space-y-6" aria-busy="true">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      )}

      {!isLoading && error && (
        <ErrorState
          title="Không thể tải đề thi"
          description={error}
          errorCode="EXAM_ATTEMPT_ERROR"
          onRetry={handleRetry}
        />
      )}

      {!isLoading && !error && (!exam || examQuestions.length === 0) && (
        <EmptyState
          icon={<GraduationCap className="h-6 w-6" />}
          title="Không thể bắt đầu làm bài"
          description="Đề thi không tồn tại hoặc chưa có câu hỏi nào."
          action={
            <Button size="sm" onClick={() => navigate('/student/exams')}>
              Quay lại danh sách đề thi
            </Button>
          }
        />
      )}

      {!isLoading && !error && exam && currentQuestion && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-5 xl:col-span-8">
            <Card padding="lg">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-sm font-semibold text-slate-400">
                    Câu {currentIndex + 1}/{examQuestions.length}
                  </span>
                  <Badge variant="cyan" size="sm">
                    {QUESTION_TYPE_LABELS[currentQuestion.type]}
                  </Badge>
                </div>
                <button
                  type="button"
                  onClick={() => toggleMark(currentQuestion.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                    currentAnswer?.markedForReview
                      ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                      : 'border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400'
                  )}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {currentAnswer?.markedForReview ? 'Đã đánh dấu' : 'Đánh dấu xem lại'}
                </button>
              </div>

              <p className="mt-5 text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                {currentQuestion.content}
              </p>
              {currentQuestion.passage && (
                <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600 dark:bg-slate-900/50 dark:text-slate-300">
                  {currentQuestion.passage}
                </p>
              )}

              <div className="mt-5">
                {OPTION_TYPES.includes(currentQuestion.type) && currentQuestion.options.length > 0 && (
                  <div className="space-y-2.5">
                    {currentQuestion.options.map((option) => {
                      const selected = currentAnswer?.selectedOptionId === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setOption(currentQuestion.id, option.id)}
                          className={cn(
                            'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors',
                            selected
                              ? 'border-brand-500 bg-brand-50 text-brand-900 dark:border-brand-500 dark:bg-brand-950/50 dark:text-brand-100'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-surface-darkcard dark:text-slate-200 dark:hover:border-slate-700'
                          )}
                        >
                          <span
                            className={cn(
                              'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold uppercase',
                              selected
                                ? 'border-brand-500 bg-brand-600 text-white'
                                : 'border-slate-300 text-slate-500 dark:border-slate-600 dark:text-slate-400'
                            )}
                          >
                            {option.id.replace('opt-', '')}
                          </span>
                          <span className="flex-1">{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {TEXT_TYPES.includes(currentQuestion.type) && (
                  <div className="space-y-2">
                    {currentQuestion.type === 'sentence_transformation' ? (
                      <textarea
                        value={currentAnswer?.textAnswer ?? ''}
                        onChange={(event) => setText(currentQuestion.id, event.target.value)}
                        rows={3}
                        placeholder="Viết lại câu của bạn..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                    ) : (
                      <Input
                        value={currentAnswer?.textAnswer ?? ''}
                        onChange={(event) => setText(currentQuestion.id, event.target.value)}
                        placeholder="Nhập câu trả lời của bạn..."
                      />
                    )}
                  </div>
                )}
              </div>
            </Card>

            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                leftIcon={<ChevronLeft className="h-4 w-4" />}
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
              >
                Câu trước
              </Button>
              {currentIndex < examQuestions.length - 1 ? (
                <Button
                  variant="outline"
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                  onClick={() => setCurrentIndex((index) => Math.min(examQuestions.length - 1, index + 1))}
                >
                  Câu tiếp theo
                </Button>
              ) : (
                <Button leftIcon={<Send className="h-4 w-4" />} onClick={() => setConfirmOpen(true)}>
                  Nộp bài
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-5 xl:col-span-4">
            <Card padding="lg" className="xl:sticky xl:top-6">
              <div className="flex items-center justify-between">
                <span className="eh-eyebrow">Thời gian còn lại</span>
                <Clock className="h-4 w-4 text-slate-400" />
              </div>
              <p
                className={cn(
                  'mt-2 eh-figure text-4xl',
                  remainingSeconds !== null && remainingSeconds <= 60
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-900 dark:text-white'
                )}
              >
                {remainingSeconds === null ? '—:—' : formatClock(remainingSeconds)}
              </p>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Tiến độ trả lời</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {answeredCount}/{examQuestions.length}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-brand-600 dark:bg-brand-500"
                    style={{
                      width: `${examQuestions.length ? (answeredCount / examQuestions.length) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <span className="eh-eyebrow">Bảng điều hướng câu hỏi</span>
                <div className="mt-3 grid grid-cols-6 gap-2">
                  {examQuestions.map((question, index) => {
                    const answer = answers[question.id];
                    const answered = Boolean(
                      answer?.selectedOptionId || (answer?.textAnswer && answer.textAnswer.trim())
                    );
                    const marked = answer?.markedForReview ?? false;
                    return (
                      <button
                        key={question.id}
                        type="button"
                        onClick={() => setCurrentIndex(index)}
                        className={cn(
                          'relative flex h-9 items-center justify-center rounded-lg border text-xs font-semibold transition-colors',
                          index === currentIndex
                            ? 'border-brand-500 bg-brand-600 text-white'
                            : answered
                              ? 'border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300'
                              : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-400',
                          marked && 'ring-2 ring-amber-400'
                        )}
                      >
                        {index + 1}
                        {marked && (
                          <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-500" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button
                fullWidth
                className="mt-5"
                leftIcon={<Send className="h-4 w-4" />}
                onClick={() => setConfirmOpen(true)}
              >
                Nộp bài
              </Button>

              {answeredCount < examQuestions.length && (
                <p className="mt-3 flex items-start gap-2 text-xs text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Còn {examQuestions.length - answeredCount} câu chưa trả lời.
                </p>
              )}

              {exam.autoSubmit && (
                <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                  Hệ thống sẽ tự động nộp bài khi hết thời gian.
                </p>
              )}
            </Card>
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void handleSubmit(false)}
        title="Nộp bài kiểm tra?"
        description={`Bạn đã trả lời ${answeredCount}/${examQuestions.length} câu. Sau khi nộp, bạn không thể chỉnh sửa câu trả lời.`}
        confirmLabel="Nộp bài"
        loading={submitting}
      />
    </div>
  );
}
