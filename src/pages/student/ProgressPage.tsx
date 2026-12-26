import { useMemo, useState } from 'react';
import {
  BookOpen,
  Clock,
  HelpCircle,
  Layers,
  PenTool,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarChart, LineChart } from '@/components/charts';
import type { ChartPoint, ChartSeries } from '@/components/charts';
import { PageHeader, SectionHeader, StatTile } from '@/components/common';
import { Badge, Button, Card, EmptyState, Tabs } from '@/components/ui';
import {
  MOCK_LEARNING_ACTIVITIES,
  MOCK_PROGRESS_METRICS,
  MOCK_PROGRESS_MONTHLY,
  MOCK_PROGRESS_WEEKLY,
} from '@/mock/learning';
import type { ActivityType, ProgressPeriod } from '@/types';
import { cn } from '@/utils/cn';

const SERIES: ChartSeries[] = [
  { key: 'quiz', label: 'Quiz', color: '#2E48A8' },
  { key: 'writing', label: 'Writing', color: '#266C67' },
  { key: 'vocabulary', label: 'Vocabulary', color: '#B07A2E' },
];

const ACTIVITY_META: Record<ActivityType, { icon: typeof HelpCircle; tone: string }> = {
  quiz_completed: { icon: HelpCircle, tone: 'text-brand-600 dark:text-brand-400' },
  writing_submitted: { icon: PenTool, tone: 'text-cyanbrand-600 dark:text-cyanbrand-400' },
  vocabulary_learned: { icon: Layers, tone: 'text-amber-600 dark:text-amber-400' },
  lesson_completed: { icon: BookOpen, tone: 'text-slate-500 dark:text-slate-400' },
  ai_feedback: { icon: Sparkles, tone: 'text-brand-600 dark:text-brand-400' },
};

const WEEKLY_GOALS = [
  { id: 'sessions', label: 'Buổi học hoàn thành', current: 5, target: 6 },
  { id: 'vocab', label: 'Từ vựng đã học', current: 25, target: 40 },
  { id: 'writing', label: 'Bài viết đã nộp', current: 2, target: 3 },
];

function normalizeRoute(route?: string): string | undefined {
  if (!route) return undefined;
  const prefixes = ['/quiz', '/writing', '/vocabulary', '/learning-books', '/exams', '/progress'];
  if (prefixes.some((prefix) => route === prefix || route.startsWith(`${prefix}/`))) {
    return route.startsWith('/student') ? route : `/student${route}`;
  }
  return route;
}

export function ProgressPage() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<ProgressPeriod>('weekly');

  const chartData = useMemo<ChartPoint[]>(
    () =>
      (period === 'weekly' ? MOCK_PROGRESS_WEEKLY : MOCK_PROGRESS_MONTHLY).map((point) => ({
        label: point.label,
        quiz: point.quiz,
        writing: point.writing,
        vocabulary: point.vocabulary,
      })),
    [period]
  );

  const metrics = MOCK_PROGRESS_METRICS;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Progress"
        description="Theo dõi mục tiêu điểm số, thời lượng học tập và tiến bộ theo từng kỹ năng."
        badge={<Badge variant="primary" dot>Đang cập nhật</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatTile
          label="Giờ học"
          value={metrics.totalLearningHours}
          unit="giờ"
          icon={<Clock className="h-4 w-4" />}
          trendLabel="+3.5 giờ"
          trendDirection="up"
          description="tổng thời lượng học"
        />
        <StatTile
          label="Quiz đã hoàn thành"
          value={metrics.completedQuizzes}
          icon={<HelpCircle className="h-4 w-4" />}
          trendLabel="+2 tuần này"
          trendDirection="up"
          description={`điểm TB ${metrics.averageQuizScore}/100`}
        />
        <StatTile
          label="Writing"
          value={metrics.averageWritingScore}
          unit="/10"
          icon={<PenTool className="h-4 w-4" />}
          trendLabel="+0.4"
          trendDirection="up"
          description="điểm viết trung bình"
        />
        <StatTile
          label="Từ vựng đã học"
          value={metrics.vocabularyLearned}
          unit="từ"
          icon={<Layers className="h-4 w-4" />}
          trendLabel="+25 tuần này"
          trendDirection="up"
          description="trên toàn hệ thống"
        />
        <StatTile
          label="Độ chính xác"
          value={metrics.accuracyRate}
          unit="%"
          icon={<Target className="h-4 w-4" />}
          trendLabel="+4%"
          trendDirection="up"
          description="tỉ lệ trả lời đúng"
        />
        <StatTile
          label="Điểm Quiz TB"
          value={metrics.averageQuizScore}
          unit="/100"
          icon={<TrendingUp className="h-4 w-4" />}
          trendLabel="ổn định"
          trendDirection="neutral"
          description="so với tuần trước"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <Card>
            <SectionHeader
              eyebrow="Xu hướng"
              title="Tiến bộ theo kỹ năng"
              description="So sánh điểm Quiz, Writing và số từ vựng theo từng mốc thời gian."
              action={
                <Tabs
                  items={[
                    { id: 'weekly', label: 'Theo tuần' },
                    { id: 'monthly', label: 'Theo tháng' },
                  ]}
                  activeTab={period}
                  onChange={(id) => setPeriod(id as ProgressPeriod)}
                  variant="pills"
                />
              }
              as="h3"
            />
            <div className="mt-6">
              {period === 'weekly' ? (
                <BarChart data={chartData} series={SERIES} height={240} />
              ) : (
                <LineChart data={chartData} series={SERIES} height={240} />
              )}
            </div>
          </Card>

          <Card>
            <SectionHeader
              eyebrow="Nhật ký"
              title="Hoạt động học tập gần đây"
              as="h3"
            />
            {MOCK_LEARNING_ACTIVITIES.length === 0 ? (
              <EmptyState className="mt-4" title="Chưa có hoạt động" />
            ) : (
              <ol className="mt-5 space-y-6">
                {MOCK_LEARNING_ACTIVITIES.map((activity) => {
                  const meta = ACTIVITY_META[activity.type];
                  const Icon = meta.icon;
                  const route = normalizeRoute(activity.targetRoute);
                  return (
                    <li key={activity.id} className="relative flex gap-4">
                      <div className="flex flex-col items-center">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-surface-darkcard">
                          <Icon className={cn('h-4 w-4', meta.tone)} />
                        </span>
                        <span className="mt-1 w-px flex-1 bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1 pb-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-slate-900 dark:text-slate-100">
                            {activity.title}
                          </p>
                          {activity.highlightBadge && (
                            <Badge variant="cyan" size="sm">
                              {activity.highlightBadge}
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {activity.detail}
                        </p>
                        <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-400 dark:text-slate-500">
                          <span className="eh-figure">{activity.timestampLabel}</span>
                          {route && (
                            <button
                              type="button"
                              onClick={() => navigate(route)}
                              className="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
                            >
                              Xem chi tiết
                            </button>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <Card>
            <SectionHeader eyebrow="Mục tiêu" title="Mục tiêu tuần này" as="h3" />
            <div className="mt-5 space-y-5">
              {WEEKLY_GOALS.map((goal) => {
                const percent = Math.min(100, Math.round((goal.current / goal.target) * 100));
                return (
                  <div key={goal.id}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-600 dark:text-slate-300">{goal.label}</span>
                      <span className="eh-figure text-slate-900 dark:text-slate-100">
                        {goal.current}
                        <span className="text-slate-400 dark:text-slate-500">/{goal.target}</span>
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-cyanbrand-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card variant="muted">
            <span className="eh-eyebrow">Điểm nổi bật</span>
            <p className="mt-3 font-serif text-lg leading-relaxed text-slate-700 dark:text-slate-200">
              “Tiến bộ đều ở kỹ năng Writing và độ chính xác đang tăng. Hãy duy trì chuỗi học hàng ngày
              để đạt mục tiêu tuần.”
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              leftIcon={<Layers className="h-4 w-4" />}
              onClick={() => navigate('/student/vocabulary/review')}
            >
              Ôn tập từ vựng
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
