import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  HelpCircle,
  ListChecks,
  Play,
  Repeat2,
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
import { attemptRepository, questionRepository, quizRepository } from '@/repositories';
import { DIFFICULTY_LABELS, QUESTION_TYPE_LABELS } from '@/types';
import type { Question } from '@/types';
import { cn } from '@/utils/cn';

const QUIZ_MODE_LABELS: Record<string, string> = {
  unit: 'Theo Unit',
  topic: 'Theo chủ đề',
  vocabulary: 'Từ vựng',
  grammar: 'Ngữ pháp',
  reading: 'Đọc hiểu',
  mixed: 'Tổng hợp',
  assignment: 'Bài tập được giao',
};

export function QuizDetailPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const studentId = user?.id ?? '';

  const quizzes = useCollection(quizRepository);
  const questions = useCollection(questionRepository);
  const attempts = useCollection(attemptRepository);

  const isLoading = quizzes.isLoading || questions.isLoading || attempts.isLoading;
  const error = quizzes.error ?? questions.error ?? attempts.error;

  const handleRetry = () => {
    void quizzes.reload();
    void questions.reload();
    void attempts.reload();
  };

  const quiz = useMemo(
    () => quizzes.items.find((item) => item.id === quizId) ?? null,
    [quizzes.items, quizId]
  );

  const quizQuestions = useMemo(() => {
    if (!quiz) return [];
    return quiz.questionIds
      .map((id) => questions.items.find((question) => question.id === id))
      .filter((question): question is Question => Boolean(question));
  }, [quiz, questions.items]);

  const usedAttempts = useMemo(
    () =>
      attempts.items.filter(
        (attempt) =>
          attempt.kind === 'quiz' &&
          attempt.refId === quizId &&
          attempt.studentId === studentId
      ).length,
    [attempts.items, quizId, studentId]
  );

  const remainingAttempts = quiz ? Math.max(0, quiz.maxAttempts - usedAttempts) : 0;
  const canStart = remainingAttempts > 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={quiz?.title ?? 'Chi tiết Quiz'}
        description={quiz?.description ?? 'Đang tải thông tin quiz.'}
        badge={
          quiz ? (
            <Badge variant="cyan">{QUIZ_MODE_LABELS[quiz.mode] ?? quiz.mode}</Badge>
          ) : undefined
        }
        actions={
          <Link to="/student/quiz">
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Danh sách Quiz
            </Button>
          </Link>
        }
      />

      {quiz && (
        <Breadcrumb
          showHomeIcon={false}
          items={[
            { label: 'Quiz', path: '/student/quiz' },
            { label: quiz.title },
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
          title="Không thể tải thông tin Quiz"
          description={error}
          errorCode="QUIZ_DETAIL_ERROR"
          onRetry={handleRetry}
        />
      )}

      {!isLoading && !error && !quiz && (
        <EmptyState
          icon={<HelpCircle className="h-6 w-6" />}
          title="Không tìm thấy Quiz"
          description="Quiz này có thể đã bị gỡ hoặc chưa được xuất bản."
          action={
            <Link to="/student/quiz">
              <Button size="sm">Quay lại danh sách</Button>
            </Link>
          }
        />
      )}

      {!isLoading && !error && quiz && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatTile label="Số câu hỏi" value={quiz.questionIds.length} icon={<ListChecks className="h-4 w-4" />} />
            <StatTile
              label="Thời gian"
              value={quiz.timeLimitMinutes ?? '—'}
              unit={quiz.timeLimitMinutes ? 'phút' : undefined}
              icon={<Clock className="h-4 w-4" />}
            />
            <StatTile
              label="Lượt đã làm"
              value={`${usedAttempts}/${quiz.maxAttempts}`}
              icon={<Repeat2 className="h-4 w-4" />}
            />
            <StatTile label="Điểm đạt" value={quiz.passingScore} unit="%" icon={<Target className="h-4 w-4" />} />
          </div>

          <Card padding="lg">
            <SectionHeader
              as="h3"
              eyebrow="Cấu hình"
              title="Thông tin bài làm"
            />
            <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm dark:border-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">Hình thức</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">
                  {QUIZ_MODE_LABELS[quiz.mode] ?? quiz.mode}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm dark:border-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">Độ khó</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">
                  {quiz.difficulty ? DIFFICULTY_LABELS[quiz.difficulty] : 'Tổng hợp'}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm dark:border-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">Hiển thị đáp án</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">
                  {quiz.showAnswers ? 'Có' : 'Không'}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm dark:border-slate-800">
                <dt className="text-slate-500 dark:text-slate-400">Làm lại</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">
                  {quiz.allowRetry ? 'Được phép' : 'Không cho phép'}
                </dd>
              </div>
            </dl>
            {quiz.classIds.length > 0 && (
              <div className="mt-5">
                <span className="eh-eyebrow">Lớp được giao</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {quiz.classIds.map((classId) => (
                    <Badge key={classId} variant="outline" size="sm">
                      {classId}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {!canStart && (
            <Card variant="muted" padding="md" className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Bạn đã dùng hết số lượt làm bài
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Quiz này cho phép tối đa {quiz.maxAttempts} lượt. Hãy xem lại lịch sử làm bài để kiểm tra kết quả.
                </p>
              </div>
            </Card>
          )}

          <div className="space-y-4">
            <SectionHeader
              as="h3"
              eyebrow="Nội dung"
              title="Danh sách câu hỏi"
              description={
                quiz.showAnswers
                  ? 'Đáp án đúng được đánh dấu để bạn tham khảo trước khi làm bài.'
                  : 'Đáp án đúng được ẩn cho tới khi bạn hoàn thành bài làm.'
              }
            />
            {quizQuestions.length === 0 ? (
              <EmptyState
                icon={<HelpCircle className="h-6 w-6" />}
                title="Quiz chưa có câu hỏi"
                description="Nội dung câu hỏi đang được cập nhật."
              />
            ) : (
              <div className="space-y-3">
                {quizQuestions.map((question, index) => (
                  <Card key={question.id} padding="md">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-semibold text-slate-400">
                          Câu {index + 1}
                        </span>
                        <Badge variant="default" size="sm">
                          {QUESTION_TYPE_LABELS[question.type]}
                        </Badge>
                      </div>
                      <span className="font-display text-xs text-slate-400">{question.id}</span>
                    </div>
                    <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                      {question.content}
                    </p>
                    {question.passage && (
                      <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-900/50 dark:text-slate-300">
                        {question.passage}
                      </p>
                    )}
                    {question.options.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {question.options.map((option) => {
                          const reveal = quiz.showAnswers && option.isCorrect;
                          return (
                            <li
                              key={option.id}
                              className={cn(
                                'flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm',
                                reveal
                                  ? 'border-emerald-200 bg-emerald-50/60 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200'
                                  : 'border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300'
                              )}
                            >
                              <span className="font-medium uppercase">
                                {option.id.replace('opt-', '')}.
                              </span>
                              <span className="flex-1">{option.label}</span>
                              {reveal && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    {quiz.showAnswers && question.correctAnswer && (
                      <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                        Đáp án:{' '}
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {question.correctAnswer}
                        </span>
                      </p>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>

          <Card
            padding="lg"
            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Sẵn sàng làm bài?
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {canStart
                  ? `Bạn còn ${remainingAttempts} lượt làm bài cho quiz này.`
                  : 'Bạn đã hết lượt làm bài cho quiz này.'}
              </p>
            </div>
            <Button
              size="lg"
              leftIcon={<Play className="h-4 w-4" />}
              disabled={!canStart}
              onClick={() => navigate(`/student/quiz/${quiz.id}/attempt`)}
            >
              Bắt đầu làm bài
            </Button>
          </Card>
        </>
      )}
    </div>
  );
}
