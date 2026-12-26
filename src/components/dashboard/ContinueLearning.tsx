import { ArrowRight, BookOpen, Clock, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import type { BookProgressDto } from '@/types/dashboard';

export interface ContinueLearningProps {
  books: BookProgressDto[];
  onInspectBook?: (book: BookProgressDto) => void;
  onClearSearch?: () => void;
  searchActive?: boolean;
}

/** Editorial book cover artwork generated from the coursebook title. */
function bookCoverUrl(title: string): string {
  return (
    'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=' +
    encodeURIComponent(
      `minimalist editorial cover artwork for an English academic coursebook, warm ivory and refined cobalt palette, subtle typographic lines, premium publishing aesthetic, flat studio lighting, no text`
    ) +
    `&seed=${encodeURIComponent(title.slice(0, 24))}` +
    '&image_size=portrait_4_3'
  );
}

function ProgressBar({
  percent,
  label,
  className,
}: {
  percent: number;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={`h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${className ?? ''}`}
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className="h-full rounded-full bg-brand-600 transition-all duration-500 dark:bg-cyanbrand-400"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export function ContinueLearning({
  books,
  onInspectBook,
  onClearSearch,
  searchActive = false,
}: ContinueLearningProps) {
  const navigate = useNavigate();

  const [featured, ...rest] = books;

  return (
    <section aria-label="Hành trình học tập" className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eh-eyebrow">Learning Journey</span>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Hành trình học tập
          </h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/learning-books')}
          rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
        >
          Tất cả giáo trình
        </Button>
      </header>

      {books.length === 0 ? (
        <div className="rounded-xl border border-slate-200/90 bg-white p-2 dark:border-slate-800 dark:bg-surface-darkcard">
          <EmptyState
            title={
              searchActive
                ? 'Không tìm thấy giáo trình khớp từ khóa'
                : 'Chưa có giáo trình đang học'
            }
            description={
              searchActive
                ? 'Thử xóa từ khóa tìm kiếm hoặc mở toàn bộ giáo trình.'
                : 'Hãy chọn một giáo trình trong Learning Books để bắt đầu.'
            }
            action={
              searchActive && onClearSearch ? (
                <Button size="sm" variant="outline" onClick={onClearSearch}>
                  Xóa từ khóa
                </Button>
              ) : (
                <Button size="sm" onClick={() => navigate('/learning-books')}>
                  Mở Learning Books
                </Button>
              )
            }
          />
        </div>
      ) : (
        <>
          {/* Featured coursebook — magazine-style hero */}
          <article className="overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-surface-darkcard">
            <div className="grid grid-cols-1 sm:grid-cols-12">
              <div className="relative min-h-[200px] sm:col-span-4 lg:col-span-3">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-slate-100 dark:bg-slate-900"
                />
                <img
                  src={bookCoverUrl(featured.bookTitle)}
                  alt={`Bìa giáo trình ${featured.bookTitle}`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                  <BookOpen className="h-3 w-3" />
                  Đang học
                </span>
              </div>

              <div className="flex flex-col justify-between gap-5 p-6 sm:col-span-8 lg:col-span-9">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <span className="eh-eyebrow">Unit hiện tại</span>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {featured.currentUnit}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectBook?.(featured)}
                    className="block text-left font-serif text-xl font-semibold leading-snug text-slate-900 transition-colors hover:text-brand-700 sm:text-2xl dark:text-slate-50 dark:hover:text-cyanbrand-400"
                  >
                    {featured.bookTitle}
                  </button>

                  <p className="max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {featured.unitSummary}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {featured.lastAccessedLabel} · còn ~{featured.estimatedMinutesLeft} phút
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                      {featured.completedLessons}/{featured.totalLessons} bài học
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 dark:text-slate-500">Tiến độ giáo trình</span>
                    <span className="eh-figure text-sm text-slate-700 dark:text-slate-200">
                      {featured.progressPercent}%
                    </span>
                  </div>
                  <ProgressBar
                    percent={featured.progressPercent}
                    label={`Tiến độ ${featured.bookTitle}`}
                  />

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      size="md"
                      onClick={() => navigate(featured.targetRoute)}
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Continue Learning
                    </Button>
                    {onInspectBook && (
                      <Button
                        variant="outline"
                        size="md"
                        onClick={() => onInspectBook(featured)}
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                      >
                        Chi tiết bài học
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Remaining coursebooks — editorial list */}
          {rest.length > 0 && (
            <ul className="divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-surface-darkcard">
              {rest.map((book) => (
                <li
                  key={book.id}
                  className="group flex flex-col gap-4 p-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center dark:hover:bg-slate-900/40"
                >
                  <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-16 sm:w-20 dark:bg-slate-900">
                    <img
                      src={bookCoverUrl(book.bookTitle)}
                      alt={`Bìa giáo trình ${book.bookTitle}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectBook?.(book)}
                        className="truncate text-left font-display text-sm font-semibold text-slate-900 hover:text-brand-700 dark:text-slate-100 dark:hover:text-cyanbrand-400"
                      >
                        {book.bookTitle}
                      </button>
                      <Badge
                        variant={book.progressPercent === 100 ? 'success' : 'outline'}
                        size="sm"
                      >
                        {book.completedLessons}/{book.totalLessons} bài
                      </Badge>
                    </div>

                    <p className="truncate text-xs font-medium text-brand-700 dark:text-cyanbrand-300">
                      {book.currentUnit}
                    </p>

                    <div className="space-y-1.5">
                      <ProgressBar
                        percent={book.progressPercent}
                        label={`Tiến độ ${book.bookTitle}`}
                      />
                      <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {book.lastAccessedLabel} · còn ~{book.estimatedMinutesLeft} phút
                        </span>
                        <span className="eh-figure text-slate-600 tabular-nums dark:text-slate-300">
                          {book.progressPercent}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 sm:self-center">
                    {onInspectBook && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onInspectBook(book)}
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                      >
                        Chi tiết
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(book.targetRoute)}
                      rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                    >
                      Continue
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
