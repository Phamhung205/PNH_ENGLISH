import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Library } from 'lucide-react';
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
  Tabs,
} from '@/components/ui';
import { useCollection } from '@/hooks/useCollection';
import { bookRepository } from '@/repositories';
import { learningProgressService } from '@/services/progressService';
import { describeApiError } from '@/services/apiClient';
import { ENGLISH_LEVELS } from '@/types';
import type { Book } from '@/types';

const LEVEL_ALL = 'all';

function BookCover({ book }: { book: Book }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
      {book.coverUrl && !failed ? (
        <img
          src={book.coverUrl}
          alt={`Bìa giáo trình ${book.title}`}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <BookOpen className="h-9 w-9 text-slate-400 dark:text-slate-600" />
        </div>
      )}
      <span className="absolute left-3 top-3">
        <Badge variant="primary" size="sm">
          {book.level}
        </Badge>
      </span>
    </div>
  );
}

export function LearningBooksPage() {
  const { items: books, isLoading, error, reload } = useCollection(bookRepository);
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState<string>(LEVEL_ALL);
  const [category, setCategory] = useState<string>(LEVEL_ALL);

  const [progressByBook, setProgressByBook] = useState<Record<string, number>>({});
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressError, setProgressError] = useState<string | null>(null);
  const [progressReloadKey, setProgressReloadKey] = useState(0);

  useEffect(() => {
    if (books.length === 0) {
      setProgressByBook({});
      setProgressError(null);
      setProgressLoading(false);
      return;
    }
    let alive = true;
    setProgressLoading(true);
    setProgressError(null);
    Promise.all(
      books.map((book) =>
        learningProgressService
          .getBookState(book.id)
          .then((state) => ({ bookId: book.id, percent: state?.progressPercent ?? 0 }))
          .catch(() => ({ bookId: book.id, percent: null as number | null }))
      )
    )
      .then((results) => {
        if (!alive) return;
        const map: Record<string, number> = {};
        let failed = false;
        results.forEach((result) => {
          if (result.percent === null) {
            failed = true;
          } else {
            map[result.bookId] = result.percent;
          }
        });
        setProgressByBook(map);
        if (failed) {
          setProgressError('Không thể tải tiến độ học tập của một số giáo trình.');
        }
      })
      .catch((err) => {
        if (!alive) return;
        setProgressByBook({});
        setProgressError(describeApiError(err));
      })
      .finally(() => {
        if (alive) setProgressLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [books, progressReloadKey]);

  const categories = useMemo(() => {
    const set = new Set(books.map((book) => book.category));
    return Array.from(set);
  }, [books]);

  const levelOptions = useMemo(
    () => [
      { value: LEVEL_ALL, label: 'Tất cả trình độ' },
      ...ENGLISH_LEVELS.map((item) => ({ value: item, label: `Trình độ ${item}` })),
    ],
    []
  );

  const categoryTabs = useMemo(
    () => [
      { id: LEVEL_ALL, label: 'Tất cả', badge: books.length },
      ...categories.map((item) => ({
        id: item,
        label: item,
        badge: books.filter((book) => book.category === item).length,
      })),
    ],
    [categories, books]
  );

  const filteredBooks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return books.filter((book) => {
      const matchesLevel = level === LEVEL_ALL || book.level === level;
      const matchesCategory = category === LEVEL_ALL || book.category === category;
      const matchesQuery =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.publisher.toLowerCase().includes(query) ||
        book.description.toLowerCase().includes(query);
      return matchesLevel && matchesCategory && matchesQuery;
    });
  }, [books, level, category, search]);

  const hasFilters = level !== LEVEL_ALL || category !== LEVEL_ALL || search.trim() !== '';
  const pageLoading = isLoading || progressLoading;
  const pageError = error ?? progressError;

  const clearFilters = () => {
    setLevel(LEVEL_ALL);
    setCategory(LEVEL_ALL);
    setSearch('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Learning Books"
        description="Thư viện giáo trình số theo học phần — đọc bài giảng, theo dõi tiến độ và luyện tập theo từng Unit."
        badge={
          <Badge variant="primary" dot>
            {books.length} giáo trình
          </Badge>
        }
        actions={
          hasFilters ? (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Xóa bộ lọc
            </Button>
          ) : undefined
        }
      />

      <Card padding="sm" className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Tìm theo tên giáo trình, tác giả, nhà xuất bản..."
          containerClassName="lg:max-w-md"
        />
        <div className="sm:w-56">
          <Select
            value={level}
            onChange={(event) => setLevel(event.target.value)}
            options={levelOptions}
            selectSize="md"
          />
        </div>
      </Card>

      <Tabs
        items={categoryTabs}
        activeTab={category}
        onChange={setCategory}
        variant="underline"
      />

      {pageLoading && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      )}

      {!pageLoading && pageError && (
        <ErrorState
          title="Không thể tải thư viện giáo trình"
          description={pageError}
          errorCode="BOOK_LIBRARY_ERROR"
          onRetry={() => {
            void reload();
            setProgressReloadKey((key) => key + 1);
          }}
        />
      )}

      {!pageLoading && !pageError && filteredBooks.length === 0 && (
        <EmptyState
          icon={<Library className="h-6 w-6" />}
          title="Không tìm thấy giáo trình phù hợp"
          description="Thử điều chỉnh trình độ, danh mục hoặc từ khóa tìm kiếm để xem thêm giáo trình."
          action={
            hasFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Xóa bộ lọc
              </Button>
            ) : undefined
          }
        />
      )}

      {!pageLoading && !pageError && filteredBooks.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredBooks.map((book) => {
            const progress = progressByBook[book.id] ?? 0;
            return (
              <Link
                key={book.id}
                to={`/student/learning-books/${book.id}`}
                className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-surface-dark"
              >
                <Card
                  variant="elevated"
                  padding="none"
                  className="flex h-full flex-col overflow-hidden transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-elevated"
                >
                  <BookCover book={book} />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="eh-eyebrow">{book.category}</span>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 transition-colors group-hover:text-brand-600" />
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
                      {book.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {book.author} · {book.publisher}
                    </p>
                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                      {book.description}
                    </p>
                    <div className="mt-auto pt-4">
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>Tiến độ học tập</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {progress}%
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-brand-600 dark:bg-brand-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <Badge variant="primary" size="sm">
                          {book.level}
                        </Badge>
                        <Badge variant="outline" size="sm">
                          {book.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
