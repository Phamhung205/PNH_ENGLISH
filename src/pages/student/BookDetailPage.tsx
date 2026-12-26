import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, ChevronRight } from 'lucide-react';
import { PageHeader, SectionHeader, StatTile } from '@/components/common';
import { Badge, Button, Breadcrumb, Card, CardSkeleton, EmptyState, ErrorState } from '@/components/ui';
import { useCollection } from '@/hooks/useCollection';
import { bookRepository, chapterRepository, unitRepository } from '@/repositories';
import { learningProgressService } from '@/services/progressService';
import { describeApiError } from '@/services/apiClient';
import { DIFFICULTY_LABELS } from '@/types';
import type { BookLearningState, Difficulty } from '@/types';
import { cn } from '@/utils/cn';

function difficultyVariant(difficulty: Difficulty): 'success' | 'warning' | 'danger' {
  if (difficulty === 'Easy') return 'success';
  if (difficulty === 'Hard') return 'danger';
  return 'warning';
}

export function BookDetailPage() {
  const { bookId } = useParams<{ bookId: string }>();
  const books = useCollection(bookRepository);
  const chapters = useCollection(chapterRepository);
  const units = useCollection(unitRepository);

  const [bookState, setBookState] = useState<BookLearningState | null>(null);
  const [stateLoading, setStateLoading] = useState(true);
  const [stateError, setStateError] = useState<string | null>(null);
  const [stateReloadKey, setStateReloadKey] = useState(0);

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

  const isLoading =
    books.isLoading || chapters.isLoading || units.isLoading || stateLoading;
  const error = books.error ?? chapters.error ?? units.error ?? stateError;

  const handleRetry = () => {
    void books.reload();
    void chapters.reload();
    void units.reload();
    setStateReloadKey((key) => key + 1);
  };

  const book = useMemo(
    () => books.items.find((item) => item.id === bookId) ?? null,
    [books.items, bookId]
  );

  const bookChapters = useMemo(
    () =>
      chapters.items
        .filter((chapter) => chapter.bookId === bookId)
        .sort((a, b) => a.order - b.order),
    [chapters.items, bookId]
  );

  const bookUnits = useMemo(
    () =>
      units.items
        .filter((unit) => unit.bookId === bookId)
        .sort((a, b) => a.order - b.order),
    [units.items, bookId]
  );

  const completedUnitIds = useMemo(
    () => bookState?.completedUnitIds ?? [],
    [bookState]
  );

  const progress = useMemo(() => {
    if (bookUnits.length === 0) return 0;
    const done = bookUnits.filter((unit) => completedUnitIds.includes(unit.id)).length;
    return Math.round((done / bookUnits.length) * 100);
  }, [bookUnits, completedUnitIds]);

  const totalDuration = useMemo(
    () => bookUnits.reduce((sum, unit) => sum + unit.durationMinutes, 0),
    [bookUnits]
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={book?.title ?? 'Chi tiết giáo trình'}
        description={
          book
            ? `${book.author} · ${book.publisher}`
            : 'Đang tải thông tin chi tiết giáo trình.'
        }
        badge={book ? <Badge variant="primary">{book.level}</Badge> : undefined}
        actions={
          <Link to="/student/learning-books">
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Thư viện giáo trình
            </Button>
          </Link>
        }
      />

      {book && (
        <Breadcrumb
          showHomeIcon={false}
          items={[
            { label: 'Learning Books', path: '/student/learning-books' },
            { label: book.title },
          ]}
        />
      )}

      {isLoading && (
        <div className="space-y-6" aria-busy="true">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <CardSkeleton />
            </div>
            <div className="space-y-4 lg:col-span-8">
              <CardSkeleton />
            </div>
          </div>
          <CardSkeleton />
          <CardSkeleton />
        </div>
      )}

      {!isLoading && error && (
        <ErrorState
          title="Không thể tải giáo trình"
          description={error}
          errorCode="BOOK_DETAIL_ERROR"
          onRetry={handleRetry}
        />
      )}

      {!isLoading && !error && !book && (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="Không tìm thấy giáo trình"
          description="Giáo trình bạn đang truy cập có thể đã bị gỡ hoặc không tồn tại trong hệ thống."
          action={
            <Link to="/student/learning-books">
              <Button size="sm">Quay lại thư viện</Button>
            </Link>
          }
        />
      )}

      {!isLoading && !error && book && (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Card padding="none" className="overflow-hidden">
                <div className="aspect-[4/3] w-full bg-slate-100 dark:bg-slate-800">
                  {book.coverUrl ? (
                    <img
                      src={book.coverUrl}
                      alt={`Bìa giáo trình ${book.title}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <BookOpen className="h-10 w-10 text-slate-400 dark:text-slate-600" />
                    </div>
                  )}
                </div>
              </Card>
            </div>

            <div className="space-y-5 lg:col-span-8">
              <div>
                <span className="eh-eyebrow">{book.category}</span>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {book.title}
                </h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  {book.author} · {book.publisher}
                </p>
                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {book.description}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Badge variant="primary">Trình độ {book.level}</Badge>
                  <Badge variant="outline">{book.category}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <StatTile label="Chương" value={bookChapters.length} />
                <StatTile label="Unit" value={bookUnits.length} />
                <StatTile label="Tiến độ" value={`${progress}%`} description="Unit đã hoàn thành" />
                <StatTile label="Thời lượng" value={totalDuration} unit="phút" />
              </div>

              <Card variant="muted" padding="md">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Tiến độ toàn giáo trình</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {progress}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-brand-600 dark:bg-brand-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </Card>
            </div>
          </div>

          {bookChapters.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-6 w-6" />}
              title="Giáo trình chưa có chương nào"
              description="Nội dung đang được cập nhật. Vui lòng quay lại sau."
            />
          ) : (
            bookChapters.map((chapter, chapterIndex) => {
              const chapterUnits = bookUnits.filter((unit) => unit.chapterId === chapter.id);
              return (
                <Card key={chapter.id} padding="lg">
                  <SectionHeader
                    as="h3"
                    eyebrow={`Chương ${String(chapterIndex + 1).padStart(2, '0')}`}
                    title={chapter.title}
                    description={chapter.description}
                  />
                  <div className="mt-5 space-y-2.5">
                    {chapterUnits.length === 0 && (
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Chương này chưa có Unit nào.
                      </p>
                    )}
                    {chapterUnits.map((unit) => {
                      const isDone = completedUnitIds.includes(unit.id);
                      return (
                        <Link
                          key={unit.id}
                          to={`/student/learning-books/${bookId}/units/${unit.id}`}
                          className="group flex items-center gap-4 rounded-xl border border-slate-200/80 bg-white p-4 transition-colors hover:border-brand-300 dark:border-slate-800 dark:bg-surface-darkcard dark:hover:border-brand-700"
                        >
                          <span
                            className={cn(
                              'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-sm font-semibold',
                              isDone
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                            )}
                          >
                            {unit.order}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {unit.title}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                              {unit.topic} · {unit.durationMinutes} phút
                            </p>
                          </div>
                          <Badge variant={difficultyVariant(unit.difficulty)} size="sm">
                            {DIFFICULTY_LABELS[unit.difficulty]}
                          </Badge>
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-brand-600 dark:text-slate-600" />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </Card>
              );
            })
          )}
        </>
      )}
    </div>
  );
}
