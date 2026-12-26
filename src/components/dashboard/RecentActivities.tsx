import { useMemo, useState } from 'react';
import {
  BookCheck,
  CheckCircle2,
  Layers,
  PenTool,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import type { ActivityType, RecentActivityDto } from '@/types/dashboard';
import { cn } from '@/utils/cn';

export interface RecentActivitiesProps {
  activities: RecentActivityDto[];
}

type ActivityFilter = 'ALL' | 'quiz' | 'writing' | 'vocabulary' | 'ai';

const ACTIVITY_META: Record<
  ActivityType,
  { icon: typeof CheckCircle2; iconColor: string }
> = {
  quiz_completed: { icon: CheckCircle2, iconColor: 'text-brand-600 dark:text-brand-400' },
  writing_submitted: { icon: PenTool, iconColor: 'text-indigo-600 dark:text-indigo-400' },
  vocabulary_learned: { icon: Layers, iconColor: 'text-emerald-600 dark:text-emerald-400' },
  lesson_completed: { icon: BookCheck, iconColor: 'text-cyanbrand-600 dark:text-cyanbrand-400' },
  ai_feedback: { icon: Sparkles, iconColor: 'text-amber-600 dark:text-amber-400' },
};

const FILTER_OPTIONS: Array<{ id: ActivityFilter; label: string }> = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'writing', label: 'Writing' },
  { id: 'vocabulary', label: 'Từ vựng' },
  { id: 'ai', label: 'AI' },
];

export function RecentActivities({ activities }: RecentActivitiesProps) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<ActivityFilter>('ALL');

  const filteredActivities = useMemo(() => {
    if (filter === 'ALL') return activities;
    return activities.filter((item) => {
      if (filter === 'quiz') return item.type === 'quiz_completed';
      if (filter === 'writing') return item.type === 'writing_submitted';
      if (filter === 'vocabulary') {
        return (
          item.type === 'vocabulary_learned' || item.type === 'lesson_completed'
        );
      }
      return item.type === 'ai_feedback';
    });
  }, [activities, filter]);

  return (
    <section aria-label="Hoạt động gần đây" className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eh-eyebrow">Learning Activity</span>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Hoạt động gần đây
          </h2>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/notifications')}
        >
          Xem tất cả
        </Button>
      </header>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-slate-200/80 pb-2 dark:border-slate-800">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setFilter(opt.id)}
            className={cn(
              'relative pb-1 text-xs font-medium transition-colors',
              filter === opt.id
                ? 'text-slate-900 dark:text-slate-100'
                : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
            )}
          >
            {opt.label}
            {filter === opt.id && (
              <span className="absolute -bottom-[9px] left-0 right-0 h-0.5 rounded-full bg-brand-600 dark:bg-cyanbrand-400" />
            )}
          </button>
        ))}
      </div>

      {filteredActivities.length === 0 ? (
        <div className="rounded-xl border border-slate-200/90 bg-white p-2 dark:border-slate-800 dark:bg-surface-darkcard">
          <EmptyState
            title="Chưa có hoạt động trong nhóm này"
            description="Thử chọn bộ lọc Tất cả để xem toàn bộ nhật ký học tập."
            action={
              <Button size="sm" variant="outline" onClick={() => setFilter('ALL')}>
                Xem tất cả
              </Button>
            }
          />
        </div>
      ) : (
        <ol className="relative space-y-5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-slate-200 dark:before:bg-slate-800">
          {filteredActivities.map((activity) => {
            const meta = ACTIVITY_META[activity.type];
            const Icon = meta.icon;

            return (
              <li key={activity.id} className="relative flex items-start gap-3.5">
                <div
                  className={cn(
                    'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200/90 bg-white ring-4 ring-white dark:border-slate-800 dark:bg-surface-darkcard dark:ring-surface-darkcard',
                    meta.iconColor
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <span className="eh-eyebrow">{activity.timestampLabel}</span>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        activity.targetRoute && navigate(activity.targetRoute)
                      }
                      className="text-left text-sm font-semibold text-slate-900 hover:text-brand-700 dark:text-slate-100 dark:hover:text-cyanbrand-400"
                    >
                      {activity.title}
                    </button>
                    {activity.highlightBadge && (
                      <Badge variant="cyan" size="sm">
                        {activity.highlightBadge}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {activity.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
