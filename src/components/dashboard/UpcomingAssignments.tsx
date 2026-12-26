import { useMemo, useState } from 'react';
import {
  CalendarClock,
  ClipboardCheck,
  Eye,
  HelpCircle,
  PenTool,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import type {
  AssignmentStatus,
  AssignmentType,
  UpcomingAssignmentDto,
} from '@/types/dashboard';

export interface UpcomingAssignmentsProps {
  assignments: UpcomingAssignmentDto[];
  onInspectAssignment?: (assignment: UpcomingAssignmentDto) => void;
}

const TYPE_META: Record<
  AssignmentType,
  { route: string; variant: BadgeVariant; icon: typeof HelpCircle }
> = {
  Quiz: { route: '/quiz', variant: 'primary', icon: HelpCircle },
  Writing: { route: '/writing', variant: 'cyan', icon: PenTool },
  Exam: { route: '/exams', variant: 'warning', icon: ClipboardCheck },
};

const STATUS_META: Record<
  AssignmentStatus,
  { label: string; variant: BadgeVariant }
> = {
  due_soon: { label: 'Sắp đến hạn', variant: 'danger' },
  in_progress: { label: 'Đang làm dở', variant: 'warning' },
  not_started: { label: 'Chưa bắt đầu', variant: 'default' },
  completed: { label: 'Đã hoàn thành', variant: 'success' },
};

function formatDateBlock(iso: string): { day: string; month: string } {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: '--', month: '' };
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: new Intl.DateTimeFormat('en-US', { month: 'short' })
      .format(date)
      .toUpperCase(),
  };
}

export function UpcomingAssignments({
  assignments,
  onInspectAssignment,
}: UpcomingAssignmentsProps) {
  const navigate = useNavigate();
  const [typeFilter, setTypeFilter] = useState<'ALL' | AssignmentType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AssignmentStatus>('ALL');

  const filteredAssignments = useMemo(() => {
    return assignments.filter((item) => {
      const matchType = typeFilter === 'ALL' || item.type === typeFilter;
      const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchType && matchStatus;
    });
  }, [assignments, typeFilter, statusFilter]);

  const pendingCount = useMemo(
    () => assignments.filter((item) => item.status !== 'completed').length,
    [assignments]
  );

  const hasFilters = typeFilter !== 'ALL' || statusFilter !== 'ALL';

  return (
    <section aria-label="Bài tập sắp tới" className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eh-eyebrow">Upcoming Assignments</span>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Bài tập sắp tới
          </h2>
        </div>
        <Badge variant={pendingCount > 0 ? 'primary' : 'success'} size="sm">
          {pendingCount > 0 ? `${pendingCount} bài cần làm` : 'Đã xong hết'}
        </Badge>
      </header>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          activeTab={typeFilter}
          onChange={(id) => setTypeFilter(id as 'ALL' | AssignmentType)}
          items={[
            { id: 'ALL', label: 'Tất cả', badge: assignments.length },
            { id: 'Quiz', label: 'Quiz' },
            { id: 'Writing', label: 'Writing' },
            { id: 'Exam', label: 'Exam' },
          ]}
        />

        <Select
          selectSize="sm"
          aria-label="Lọc theo trạng thái bài tập"
          containerClassName="sm:w-44"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'ALL' | AssignmentStatus)
          }
          options={[
            { value: 'ALL', label: 'Tất cả trạng thái' },
            { value: 'due_soon', label: 'Sắp đến hạn' },
            { value: 'in_progress', label: 'Đang làm dở' },
            { value: 'not_started', label: 'Chưa bắt đầu' },
            { value: 'completed', label: 'Đã hoàn thành' },
          ]}
        />
      </div>

      {filteredAssignments.length === 0 ? (
        <div className="rounded-xl border border-slate-200/90 bg-white p-2 dark:border-slate-800 dark:bg-surface-darkcard">
          <EmptyState
            title="Không có bài tập phù hợp bộ lọc"
            description="Thử thay đổi loại bài hoặc trạng thái để xem các bài tập khác trong lớp."
            action={
              hasFilters ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setTypeFilter('ALL');
                    setStatusFilter('ALL');
                  }}
                >
                  Xóa bộ lọc
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <ul className="divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-surface-darkcard">
          {filteredAssignments.map((item) => {
            const typeMeta = TYPE_META[item.type];
            const statusMeta = STATUS_META[item.status];
            const TypeIcon = typeMeta.icon;
            const dateBlock = formatDateBlock(item.dueDateIso);
            const isUrgent = item.status === 'due_soon';

            return (
              <li
                key={item.id}
                className="group flex gap-4 p-4 transition-colors hover:bg-slate-50/70 sm:gap-5 sm:p-5 dark:hover:bg-slate-900/40"
              >
                {/* Due-date block */}
                <div className="flex w-14 shrink-0 flex-col items-center justify-start border-r border-slate-200/80 pr-4 text-center dark:border-slate-800">
                  <span className="eh-figure text-2xl leading-none text-slate-900 dark:text-slate-50">
                    {dateBlock.day}
                  </span>
                  <span className="eh-eyebrow mt-1">{dateBlock.month}</span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={typeMeta.variant}
                        size="sm"
                        icon={<TypeIcon className="h-3 w-3" />}
                      >
                        {item.type}
                      </Badge>
                      <Badge variant={statusMeta.variant} size="sm" dot>
                        {statusMeta.label}
                      </Badge>
                      <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                        {item.classCode}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectAssignment?.(item)}
                      className="block truncate text-left font-serif text-base font-semibold text-slate-900 hover:text-brand-700 dark:text-slate-100 dark:hover:text-cyanbrand-400"
                    >
                      {item.title}
                    </button>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span
                        className={
                          isUrgent
                            ? 'inline-flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400'
                            : 'inline-flex items-center gap-1'
                        }
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                        {item.dueLabel}
                      </span>
                      <span>· {item.durationOrLimit}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 sm:self-center">
                    {onInspectAssignment && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onInspectAssignment(item)}
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                      >
                        Chi tiết
                      </Button>
                    )}
                    <Button
                      variant={isUrgent ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => navigate(typeMeta.route)}
                    >
                      {item.status === 'completed' ? 'Xem lại' : 'Start'}
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
