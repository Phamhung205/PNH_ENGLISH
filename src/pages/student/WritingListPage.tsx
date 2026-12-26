import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Hash,
  History,
  PenLine,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  SearchInput,
  Tabs,
} from '@/components/ui';
import { useCollection } from '@/hooks/useCollection';
import { writingTaskRepository } from '@/repositories';
import { WRITING_TYPE_LABELS } from '@/types';
import type { WritingSource, WritingTask } from '@/types';

const SOURCE_LABELS: Record<WritingSource, string> = {
  practice: 'Luyện tập',
  assignment: 'Bài tập',
};

function formatDate(iso?: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

interface TaskCardProps {
  task: WritingTask;
  onOpen: () => void;
}

function WritingTaskCard({ task, onOpen }: TaskCardProps) {
  const due = formatDate(task.dueDateIso);

  return (
    <Card className="flex flex-col">
      <div className="flex items-center justify-between gap-3">
        <span className="eh-eyebrow">{SOURCE_LABELS[task.source]}</span>
        <Badge variant="cyan" size="sm">
          {WRITING_TYPE_LABELS[task.type]}
        </Badge>
      </div>

      <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
        {task.title}
      </h3>
      <p className="mt-2 line-clamp-3 font-serif text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {task.prompt}
      </p>

      <hr className="eh-rule my-4" aria-hidden="true" />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Hash className="h-3.5 w-3.5" />
          {task.minWords}–{task.maxWords} từ
        </span>
        {task.timeLimitMinutes ? (
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {task.timeLimitMinutes} phút
          </span>
        ) : null}
        {due && (
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            Hạn {due}
          </span>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <span className="text-xs text-slate-400 dark:text-slate-500">
          {task.instructions.length} yêu cầu
        </span>
        <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />} onClick={onOpen}>
          Vào viết
        </Button>
      </div>
    </Card>
  );
}

export function WritingListPage() {
  const navigate = useNavigate();
  const { items, isLoading, error, reload } = useCollection(writingTaskRepository);
  const [tab, setTab] = useState<WritingSource>('practice');
  const [query, setQuery] = useState('');

  const counts = useMemo(
    () => ({
      practice: items.filter((task) => task.source === 'practice').length,
      assignment: items.filter((task) => task.source === 'assignment').length,
    }),
    [items]
  );

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return items
      .filter((task) => task.source === tab)
      .filter(
        (task) =>
          !keyword ||
          task.title.toLowerCase().includes(keyword) ||
          task.prompt.toLowerCase().includes(keyword)
      );
  }, [items, tab, query]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Writing"
        description="Thực hành viết học thuật theo dạng bài và nhận phản hồi AI chi tiết cho từng bài nộp."
        badge={<Badge variant="primary">{items.length} đề bài</Badge>}
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<History className="h-4 w-4" />}
            onClick={() => navigate('/student/writing/history')}
          >
            Lịch sử bài viết
          </Button>
        }
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          items={[
            { id: 'practice', label: 'Luyện tập', badge: counts.practice },
            { id: 'assignment', label: 'Bài tập', badge: counts.assignment },
          ]}
          activeTab={tab}
          onChange={(id) => setTab(id as WritingSource)}
          variant="underline"
        />
        <div className="w-full lg:max-w-sm">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Tìm đề bài viết..."
            inputSize="sm"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2" aria-busy="true">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <ErrorState
          title="Không thể tải danh sách đề bài"
          description={error}
          errorCode="WRITING_LIST_ERROR"
          onRetry={() => void reload()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<PenLine className="h-6 w-6" />}
          title="Chưa có đề bài phù hợp"
          description={
            query
              ? 'Không tìm thấy đề bài khớp với từ khóa. Hãy thử từ khóa khác.'
              : 'Hiện chưa có đề bài nào trong mục này.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((task) => (
            <WritingTaskCard
              key={task.id}
              task={task}
              onOpen={() => navigate(`/student/writing/${task.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
