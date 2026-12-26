import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Dumbbell,
  GraduationCap,
  Layers,
  Sparkles,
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
  Table,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import {
  pushAuditLog,
  questionRepository,
  quizRepository,
  unitRepository,
} from '@/repositories';
import { unitService } from '@/services/contentService';
import { learningProgressService } from '@/services/progressService';
import { describeApiError } from '@/services/apiClient';
import { DIFFICULTY_LABELS, QUESTION_TYPE_LABELS } from '@/types';
import type {
  BookLearningState,
  Difficulty,
  Question,
  UnitContent,
  UnitVocabItem,
} from '@/types';
import { cn } from '@/utils/cn';

function difficultyVariant(difficulty: Difficulty): 'success' | 'warning' | 'danger' {
  if (difficulty === 'Easy') return 'success';
  if (difficulty === 'Hard') return 'danger';
  return 'warning';
}

const VOCAB_COLUMNS = [
  {
    key: 'word',
    header: 'Từ vựng',
    render: (row: UnitVocabItem) => (
      <div>
        <p className="font-semibold text-slate-900 dark:text-slate-100">{row.word}</p>
        <p className="text-xs text-slate-400">{row.ipa}</p>
      </div>
    ),
  },
  {
    key: 'pos',
    header: 'Từ loại',
    widthClass: 'w-28',
    render: (row: UnitVocabItem) => (
      <span className="text-xs italic text-slate-500 dark:text-slate-400">{row.partOfSpeech}</span>
    ),
  },
  {
    key: 'meaning',
    header: 'Nghĩa',
    render: (row: UnitVocabItem) => (
      <span className="text-sm text-slate-700 dark:text-slate-200">{row.meaning}</span>
    ),
  },
  {
    key: 'example',
    header: 'Ví dụ',
    render: (row: UnitVocabItem) => (
      <div>
        <p className="text-sm text-slate-700 dark:text-slate-200">{row.example}</p>
        <p className="text-xs text-slate-400">{row.exampleVi}</p>
      </div>
    ),
  },
];

function ExerciseCard({ question }: { question: Question }) {
  return (
    <Card padding="md">
      <div className="flex items-center justify-between gap-2">
        <Badge variant="cyan" size="sm">
          {QUESTION_TYPE_LABELS[question.type]}
        </Badge>
        <span className="font-display text-xs text-slate-400">{question.id}</span>
      </div>
      <p className="mt-3 text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
        {question.content}
      </p>
      {question.passage && (
        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-900/50 dark:text-slate-300">
          {question.passage}
        </p>
      )}
      {question.options.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {question.options.map((option) => (
            <li
              key={option.id}
              className={cn(
                'flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm',
                option.isCorrect
                  ? 'border-emerald-200 bg-emerald-50/60 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200'
                  : 'border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300'
              )}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-[10px] font-semibold uppercase">
                {option.id.replace('opt-', '')}
              </span>
              <span className="flex-1">{option.label}</span>
              {option.isCorrect && (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              )}
            </li>
          ))}
        </ul>
      )}
      {question.correctAnswer && (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Đáp án gợi ý:{' '}
          <span className="font-medium text-slate-700 dark:text-slate-200">
            {question.correctAnswer}
          </span>
        </p>
      )}
      <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        {question.explanation}
      </p>
    </Card>
  );
}

export function UnitDetailPage() {
  const { bookId, unitId } = useParams<{ bookId: string; unitId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();

  const units = useCollection(unitRepository);
  const questions = useCollection(questionRepository);
  const quizzes = useCollection(quizRepository);

  const [bookState, setBookState] = useState<BookLearningState | null>(null);
  const [stateLoading, setStateLoading] = useState(true);
  const [stateError, setStateError] = useState<string | null>(null);
  const [stateReloadKey, setStateReloadKey] = useState(0);

  const [content, setContent] = useState<UnitContent | null>(null);
  const [contentLoading, setContentLoading] = useState(true);
  const [contentError, setContentError] = useState<string | null>(null);
  const [contentReloadKey, setContentReloadKey] = useState(0);
  const [savingProgress, setSavingProgress] = useState(false);

  useEffect(() => {
    if (!bookId) {
      setBookState(null);
      setStateLoading(false);
      return;
    }
    let alive = true;
    setStateLoading(true);
    setStateError(null);
    learningProgressService
      .getBookState(bookId)
      .then((result) => {
        if (!alive) return;
        setBookState(result);
      })
      .catch((err) => {
        if (!alive) return;
        setBookState(null);
        setStateError(describeApiError(err));
      })
      .finally(() => {
        if (alive) setStateLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [bookId, stateReloadKey]);

  useEffect(() => {
    if (!unitId) {
      setContent(null);
      setContentLoading(false);
      return;
    }
    let alive = true;
    setContentLoading(true);
    setContentError(null);
    unitService
      .getContent(unitId)
      .then((result) => {
        if (!alive) return;
        setContent(result ?? null);
      })
      .catch((err) => {
        if (!alive) return;
        setContent(null);
        setContentError(describeApiError(err));
      })
      .finally(() => {
        if (alive) setContentLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [unitId, contentReloadKey]);

  const isLoading =
    units.isLoading ||
    questions.isLoading ||
    quizzes.isLoading ||
    stateLoading ||
    contentLoading;
  const error =
    units.error ??
    questions.error ??
    quizzes.error ??
    stateError ??
    contentError;

  const handleRetry = () => {
    void units.reload();
    void questions.reload();
    void quizzes.reload();
    setStateReloadKey((key) => key + 1);
    setContentReloadKey((key) => key + 1);
  };

  const unit = useMemo(
    () => units.items.find((item) => item.id === unitId) ?? null,
    [units.items, unitId]
  );

  const bookUnits = useMemo(
    () => units.items.filter((item) => item.bookId === bookId),
    [units.items, bookId]
  );

  const completedUnitIds = useMemo(
    () => bookState?.completedUnitIds ?? [],
    [bookState]
  );

  const unitQuestions = useMemo(
    () => questions.items.filter((question) => question.unitId === unitId),
    [questions.items, unitId]
  );

  const unitQuiz = useMemo(
    () =>
      quizzes.items.find((quiz) => quiz.unitId === unitId && quiz.status === 'published') ?? null,
    [quizzes.items, unitId]
  );

  const isCompleted = Boolean(unitId && completedUnitIds.includes(unitId));

  const contentIsEmpty = Boolean(
    !content ||
      (content.objectives.length === 0 &&
      content.sections.length === 0 &&
      content.vocabulary.length === 0 &&
      content.grammar.length === 0 &&
      !content.reading)
  );

  const markComplete = async () => {
    if (!unit || !bookId || isCompleted || savingProgress) return;
    const nextIds = [...completedUnitIds, unit.id];
    const doneCount = bookUnits.filter((item) => nextIds.includes(item.id)).length;
    const progressPercent =
      bookUnits.length > 0 ? Math.round((doneCount / bookUnits.length) * 100) : 0;
    const nextState: BookLearningState = {
      bookId,
      completedUnitIds: nextIds,
      currentUnitId: unit.id,
      progressPercent,
      lastAccessedIso: new Date().toISOString(),
    };
    setSavingProgress(true);
    try {
      const saved = await learningProgressService.saveBookState(nextState);
      setBookState(saved);
      pushAuditLog({
        actor: user?.name ?? 'Người dùng',
        actorRole: 'STUDENT',
        action: 'update',
        entity: 'unit',
        entityId: unit.id,
        summary: `Đánh dấu hoàn thành Unit "${unit.title}"`,
      });
      showToast({
        variant: 'success',
        title: 'Đã đánh dấu Unit hoàn thành',
        description: unit.title,
      });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Không thể lưu tiến độ',
        description: describeApiError(err),
      });
    } finally {
      setSavingProgress(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={unit?.title ?? 'Chi tiết Unit'}
        description={unit ? `${unit.topic} · ${unit.durationMinutes} phút` : 'Đang tải nội dung bài học.'}
        badge={
          unit ? (
            <Badge variant={difficultyVariant(unit.difficulty)}>
              {DIFFICULTY_LABELS[unit.difficulty]}
            </Badge>
          ) : undefined
        }
        actions={
          <>
            <Link to={`/student/learning-books/${bookId}`}>
              <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Về giáo trình
              </Button>
            </Link>
            {unitQuiz && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Sparkles className="h-4 w-4" />}
                onClick={() => navigate(`/student/quiz/${unitQuiz.id}`)}
              >
                Luyện Quiz
              </Button>
            )}
            <Button
              variant={isCompleted ? 'outline' : 'primary'}
              size="sm"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              disabled={isCompleted || savingProgress}
              onClick={() => void markComplete()}
            >
              {isCompleted ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
            </Button>
          </>
        }
      />

      {unit && (
        <Breadcrumb
          showHomeIcon={false}
          items={[
            { label: 'Learning Books', path: '/student/learning-books' },
            { label: 'Giáo trình', path: `/student/learning-books/${bookId}` },
            { label: unit.title },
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
          title="Không thể tải nội dung Unit"
          description={error}
          errorCode="UNIT_DETAIL_ERROR"
          onRetry={handleRetry}
        />
      )}

      {!isLoading && !error && !unit && (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="Không tìm thấy Unit"
          description="Unit này có thể đã bị gỡ hoặc không tồn tại."
          action={
            <Link to={`/student/learning-books/${bookId}`}>
              <Button size="sm">Quay lại giáo trình</Button>
            </Link>
          }
        />
      )}

      {!isLoading && !error && unit && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatTile
              label="Thời lượng"
              value={unit.durationMinutes}
              unit="phút"
              icon={<Clock className="h-4 w-4" />}
            />
            <StatTile
              label="Từ vựng"
              value={content?.vocabulary.length ?? 0}
              icon={<Layers className="h-4 w-4" />}
            />
            <StatTile
              label="Bài tập"
              value={unitQuestions.length}
              icon={<Dumbbell className="h-4 w-4" />}
            />
            <StatTile
              label="Trạng thái"
              value={isCompleted ? 'Hoàn thành' : 'Đang học'}
              icon={<GraduationCap className="h-4 w-4" />}
            />
          </div>

          {contentIsEmpty ? (
            <EmptyState
              icon={<BookOpen className="h-6 w-6" />}
              title="Chưa có nội dung bài học"
              description="Unit này chưa có nội dung học tập. Vui lòng quay lại sau."
            />
          ) : (
            <>
          <Card padding="lg">
            <SectionHeader
              as="h3"
              eyebrow="Mục tiêu"
              title="Bạn sẽ đạt được gì"
            />
            <ul className="mt-4 space-y-2.5">
              {(content?.objectives ?? unit.objectives).map((objective, index) => (
                <li key={index} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyanbrand-600 dark:text-cyanbrand-400" />
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </Card>

          {(content?.sections ?? []).map((section, index) => (
            <Card key={section.id} padding="lg">
              <div className="flex items-start gap-4">
                <span className="font-display text-2xl font-bold text-slate-200 dark:text-slate-700">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {section.heading}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {section.body}
                  </p>
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="mt-3 space-y-1.5">
                      {section.bullets.map((bullet, bulletIndex) => (
                        <li
                          key={bulletIndex}
                          className="flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </Card>
          ))}

          {content && content.vocabulary.length > 0 && (
            <div className="space-y-4">
              <SectionHeader
                as="h3"
                eyebrow="Vocabulary"
                title="Từ vựng trọng tâm"
                description="Bảng từ vựng kèm phiên âm, từ loại và ví dụ minh họa."
              />
              <Table
                columns={VOCAB_COLUMNS}
                data={content.vocabulary}
                rowKey={(row) => row.word}
                emptyTitle="Chưa có từ vựng"
              />
            </div>
          )}

          {content && content.grammar.length > 0 && (
            <div className="space-y-4">
              <SectionHeader as="h3" eyebrow="Grammar" title="Ghi chú ngữ pháp" />
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {content.grammar.map((note) => (
                  <Card key={note.title} padding="lg">
                    <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                      {note.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {note.rule}
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {note.examples.map((example, exampleIndex) => (
                        <li
                          key={exampleIndex}
                          className="rounded-lg bg-slate-50 px-3 py-2 font-serif text-sm italic text-slate-700 dark:bg-slate-900/50 dark:text-slate-300"
                        >
                          {example}
                        </li>
                      ))}
                    </ul>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {content?.reading && (
            <Card padding="lg">
              <SectionHeader as="h3" eyebrow="Reading" title={content.reading.title} />
              <p className="mt-4 font-serif text-base leading-relaxed text-slate-700 dark:text-slate-200">
                {content.reading.passage}
              </p>
            </Card>
          )}
            </>
          )}

          <div className="space-y-4">
            <SectionHeader
              as="h3"
              eyebrow="Exercises"
              title="Bài tập củng cố"
              description="Luyện tập câu hỏi liên quan trực tiếp tới Unit này."
              action={
                unitQuiz ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Sparkles className="h-4 w-4" />}
                    onClick={() => navigate(`/student/quiz/${unitQuiz.id}`)}
                  >
                    Luyện Quiz cho Unit này
                  </Button>
                ) : undefined
              }
            />
            {unitQuestions.length === 0 ? (
              <EmptyState
                icon={<Dumbbell className="h-6 w-6" />}
                title="Chưa có bài tập cho Unit này"
                description="Các câu hỏi liên quan sẽ sớm được bổ sung vào ngân hàng câu hỏi."
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {unitQuestions.map((question) => (
                  <ExerciseCard key={question.id} question={question} />
                ))}
              </div>
            )}
          </div>

          <Card
            variant={isCompleted ? 'muted' : 'default'}
            padding="lg"
            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {isCompleted ? 'Bạn đã hoàn thành Unit này' : 'Hoàn thành Unit để theo dõi tiến độ'}
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Tiến độ học tập được lưu trên máy chủ và hiển thị trong thư viện giáo trình.
              </p>
            </div>
            <Button
              variant={isCompleted ? 'outline' : 'primary'}
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              disabled={isCompleted || savingProgress}
              onClick={() => void markComplete()}
            >
              {isCompleted ? 'Đã hoàn thành' : 'Đánh dấu Unit đã hoàn thành'}
            </Button>
          </Card>
        </>
      )}
    </div>
  );
}
