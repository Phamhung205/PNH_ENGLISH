import { BookOpen, CheckCircle2, Circle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { BookProgressDto } from '@/types/dashboard';
import { cn } from '@/utils/cn';

export interface LessonDetailModalProps {
  book: BookProgressDto | null;
  open: boolean;
  isMutating?: boolean;
  onClose: () => void;
  onToggleLesson: (bookId: string, lessonId: string) => Promise<void>;
}

export function LessonDetailModal({
  book,
  open,
  isMutating = false,
  onClose,
  onToggleLesson,
}: LessonDetailModalProps) {
  const navigate = useNavigate();

  if (!book) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={book.bookTitle}
      description={book.currentUnit}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Đóng
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              navigate(book.targetRoute);
            }}
          >
            Mở trong Learning Books
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Unit summary & progress */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-brand-700 dark:text-cyanbrand-300">
              <BookOpen className="h-4 w-4" />
              <span>Tổng quan học phần</span>
            </div>
            <Badge variant="primary" size="sm">
              {book.completedLessons}/{book.totalLessons} bài ({book.progressPercent}%)
            </Badge>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {book.unitSummary}
          </p>

          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Tiến độ hoàn thành</span>
              <span className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                Còn khoảng {book.estimatedMinutesLeft} phút
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-300 dark:bg-cyanbrand-400"
                style={{ width: `${book.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Interactive lesson list */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Danh sách bài học trong Unit
            </h4>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Nhấn vào từng bài để đánh dấu hoàn thành
            </span>
          </div>

          <div className="space-y-2">
            {book.lessons.map((lesson) => (
              <button
                key={lesson.id}
                type="button"
                disabled={isMutating}
                onClick={() => void onToggleLesson(book.id, lesson.id)}
                className={cn(
                  'flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors disabled:opacity-60',
                  lesson.completed
                    ? 'border-emerald-200/80 bg-emerald-50/50 hover:bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/35'
                    : 'border-slate-200/80 bg-white hover:border-brand-300 hover:bg-brand-50/30 dark:border-slate-800 dark:bg-surface-darkcard dark:hover:border-brand-700 dark:hover:bg-slate-800/60'
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  {lesson.completed ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-slate-300 dark:text-slate-600" />
                  )}
                  <span
                    className={cn(
                      'truncate text-sm font-medium',
                      lesson.completed
                        ? 'text-slate-700 dark:text-slate-200'
                        : 'text-slate-900 dark:text-slate-100'
                    )}
                  >
                    {lesson.title}
                  </span>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  {lesson.durationMinutes}p
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
