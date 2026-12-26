import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, HelpCircle, History, ListChecks, Repeat2, Target } from 'lucide-react';
import { PageHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  SearchInput,
  Select,
} from '@/components/ui';
import { useCollection } from '@/hooks/useCollection';
import { quizRepository } from '@/repositories';
import { DIFFICULTY_LABELS } from '@/types';
import type { Difficulty, QuizMode } from '@/types';

const FILTER_ALL = 'all';

const QUIZ_MODE_LABELS: Record<QuizMode, string> = {
  unit: 'Theo Unit',
  topic: 'Theo chủ đề',
  vocabulary: 'Từ vựng',
  grammar: 'Ngữ pháp',
  reading: 'Đọc hiểu',
  mixed: 'Tổng hợp',
  assignment: 'Bài tập được giao',
};

export function QuizListPage() {
  const navigate = useNavigate();
  const { items: quizzes, isLoading, error, reload } = useCollection(quizRepository);
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<string>(FILTER_ALL);
  const [difficulty, setDifficulty] = useState<string>(FILTER_ALL);

  const publishedQuizzes = useMemo(
    () => quizzes.filter((quiz) => quiz.status === 'published'),
    [quizzes]
  );

  const modeOptions = useMemo(
    () => [
      { value: FILTER_ALL, label: 'Tất cả hình thức' },
      ...(Object.keys(QUIZ_MODE_LABELS) as QuizMode[]).map((key) => ({
        value: key,
        label: QUIZ_MODE_LABELS[key],
      })),
    ],
    []
  );

  const difficultyOptions = useMemo(
    () => [
      { value: FILTER_ALL, label: 'Tất cả độ khó' },
      ...(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((key) => ({
        value: key,
        label: DIFFICULTY_LABELS[key],
      })),
    ],
    []
  );

  const filteredQuizzes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return publishedQuizzes.filter((quiz) => {
      const matchesMode = mode === FILTER_ALL || quiz.mode === mode;
      const matchesDifficulty = difficulty === FILTER_ALL || quiz.difficulty === difficulty;
      const matchesQuery =
        !query ||
        quiz.title.toLowerCase().includes(query) ||
        quiz.description.toLowerCase().includes(query);
      return matchesMode && matchesDifficulty && matchesQuery;
    });
  }, [publishedQuizzes, mode, difficulty, search]);

  const hasFilters = mode !== FILTER_ALL || difficulty !== FILTER_ALL || search.trim() !== '';

  const clearFilters = () => {
    setMode(FILTER_ALL);
    setDifficulty(FILTER_ALL);
    setSearch('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Quiz"
        description="Luyện tập trắc nghiệm theo Unit, chủ đề và từ vựng — làm bài, xem kết quả và theo dõi tiến bộ."
        badge={
          <Badge variant="primary" dot>
            {publishedQuizzes.length} quiz đang mở
          </Badge>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<History className="h-4 w-4" />}
            onClick={() => navigate('/student/quiz/history')}
          >
            Lịch sử làm bài
          </Button>
        }
      />

      <Card padding="sm" className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Tìm theo tên hoặc mô tả quiz..."
          containerClassName="lg:flex-1"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto">
          <Select
            value={mode}
            onChange={(event) => setMode(event.target.value)}
            options={modeOptions}
            containerClassName="sm:w-44"
          />
          <Select
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
            options={difficultyOptions}
            containerClassName="sm:w-44"
          />
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Xóa bộ lọc
          </Button>
        )}
      </Card>

      {isLoading && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <ErrorState
          title="Không thể tải danh sách Quiz"
          description={error}
          errorCode="QUIZ_LIST_ERROR"
          onRetry={() => void reload()}
        />
      )}

      {!isLoading && !error && filteredQuizzes.length === 0 && (
        <EmptyState
          icon={<HelpCircle className="h-6 w-6" />}
          title="Không có quiz phù hợp"
          description="Thử đổi hình thức, độ khó hoặc từ khóa tìm kiếm để xem các quiz khác."
          action={
            hasFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Xóa bộ lọc
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !error && filteredQuizzes.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredQuizzes.map((quiz) => (
            <Link
              key={quiz.id}
              to={`/student/quiz/${quiz.id}`}
              className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-surface-dark"
            >
              <Card
                variant="elevated"
                padding="none"
                className="flex h-full flex-col p-5 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-elevated"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400">
                    <HelpCircle className="h-5 w-5" />
                  </span>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <Badge variant="cyan" size="sm">
                      {QUIZ_MODE_LABELS[quiz.mode]}
                    </Badge>
                    {quiz.difficulty && (
                      <Badge variant="outline" size="sm">
                        {DIFFICULTY_LABELS[quiz.difficulty]}
                      </Badge>
                    )}
                  </div>
                </div>

                <h3 className="mt-4 font-display text-base font-semibold leading-snug text-slate-900 dark:text-slate-100">
                  {quiz.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {quiz.description}
                </p>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <ListChecks className="h-3.5 w-3.5" />
                    <span>{quiz.questionIds.length} câu hỏi</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{quiz.timeLimitMinutes ?? '—'} phút</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Repeat2 className="h-3.5 w-3.5" />
                    <span>Tối đa {quiz.maxAttempts} lượt</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Target className="h-3.5 w-3.5" />
                    <span>Đạt {quiz.passingScore}%</span>
                  </div>
                </dl>

                <div className="mt-auto pt-4">
                  <span className="text-xs font-medium text-brand-600 dark:text-brand-400">
                    Vào làm bài →
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
