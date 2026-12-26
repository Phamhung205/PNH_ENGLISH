import { useEffect, useState } from 'react';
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
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Tabs,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { progressService } from '@/services/progressService';
import { describeApiError } from '@/services/apiClient';
import type {
  ActivityType,
  LearningActivity,
  ProgressChartPoint,
  ProgressMetrics,
  ProgressPeriod,
} from '@/types';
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

function normalizeRoute(route?: string): string | undefined {
  if (!route) return undefined;
  const prefixes = ['/quiz', '/writing', '/vocabulary', '/learning-books', '/exams', '/progress'];
  if (prefixes.some((prefix) => route === prefix || route.startsWith(`${prefix}/`))) {
    return route.startsWith('/student') ? route : `/student${route}`;
  }
  return route;
}

function toChartPoint(point: ProgressChartPoint): ChartPoint {
  return {
    label: point.label,
    quiz: point.quiz,
    writing: point.writing,
    vocabulary: point.vocabulary,
  };
}

export function ProgressPage() {
  const navigate = useNavigate();
  const {
    activeClass,
    classesStatus,
    classesError,
    reloadClasses,
  } = useAuth();
  const [period, setPeriod] = useState<ProgressPeriod>('weekly');

  const [metrics, setMetrics] = useState<ProgressMetrics | null>(null);
  const [chartPoints, setChartPoints] = useState<ProgressChartPoint[]>([]);
  const [activities, setActivities] = useState<LearningActivity[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!activeClass) {
      setMetrics(null);
      setChartPoints([]);
      setActivities([]);
      setError(null);
      return;
    }
    let alive = true;
    setIsLoading(true);
    setError(null);
    Promise.all([
      progressService.getMetrics({ classId: activeClass.id }),
      progressService.getChart(period, { classId: activeClass.id }),
      progressService.getActivities({ classId: activeClass.id, limit: 10 }),
    ])
      .then(([metricsResult, chartResult, activitiesResult]) => {
        if (!alive) return;
        setMetrics(metricsResult);
        setChartPoints(chartResult);
        setActivities(activitiesResult);
      })
      .catch((err) => {
        if (!alive) return;
        setMetrics(null);
        setChartPoints([]);
        setActivities([]);
        setError(describeApiError(err));
      })
      .finally(() => {
        if (alive) setIsLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [activeClass, period, reloadKey]);

  const chartData = chartPoints.map(toChartPoint);
  const classesLoading = classesStatus === 'idle' || classesStatus === 'loading';

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Progress"
        description="Theo dõi mục tiêu điểm số, thời lượng học tập và tiến bộ theo từng kỹ năng."
        badge={<Badge variant="primary" dot>Đang cập nhật</Badge>}
      />

      {!activeClass ? (
        classesLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : classesStatus === 'error' ? (
          <ErrorState
            title="Không thể tải danh sách lớp học"
            description={classesError ?? 'Không tải được lớp học của bạn.'}
            errorCode="CLASSES_ERROR"
            onRetry={() => void reloadClasses()}
          />
        ) : (
          <EmptyState
            icon={<TrendingUp className="h-6 w-6" />}
            title="Chưa có lớp học"
            description="Bạn chưa được xếp vào lớp học nào nên chưa có dữ liệu tiến độ."
          />
        )
      ) : isLoading ? (
        <div className="space-y-6" aria-busy="true">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <ErrorState
          title="Không thể tải dữ liệu tiến độ"
          description={error}
          errorCode="PROGRESS_ERROR"
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : !metrics ? (
        <EmptyState
          icon={<TrendingUp className="h-6 w-6" />}
          title="Chưa có dữ liệu tiến độ"
          description="Chưa có hoạt động học tập nào được ghi nhận cho lớp này."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatTile
              label="Giờ học"
              value={metrics.totalLearningHours}
              unit="giờ"
              icon={<Clock className="h-4 w-4" />}
              description="tổng thời lượng học"
            />
            <StatTile
              label="Quiz đã hoàn thành"
              value={metrics.completedQuizzes}
              icon={<HelpCircle className="h-4 w-4" />}
              description={`điểm TB ${metrics.averageQuizScore}/100`}
            />
            <StatTile
              label="Writing"
              value={metrics.averageWritingScore}
              unit="/10"
              icon={<PenTool className="h-4 w-4" />}
              description="điểm viết trung bình"
            />
            <StatTile
              label="Từ vựng đã học"
              value={metrics.vocabularyLearned}
              unit="từ"
              icon={<Layers className="h-4 w-4" />}
              description="trên toàn hệ thống"
            />
            <StatTile
              label="Độ chính xác"
              value={metrics.accuracyRate}
              unit="%"
              icon={<Target className="h-4 w-4" />}
              description="tỉ lệ trả lời đúng"
            />
            <StatTile
              label="Điểm Quiz TB"
              value={metrics.averageQuizScore}
              unit="/100"
              icon={<TrendingUp className="h-4 w-4" />}
              description="trung bình các bài quiz"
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
                  {chartData.length === 0 ? (
                    <EmptyState
                      title="Chưa có dữ liệu biểu đồ"
                      description="Chưa có mốc thời gian nào được ghi nhận cho khoảng này."
                    />
                  ) : period === 'weekly' ? (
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
                {activities.length === 0 ? (
                  <EmptyState className="mt-4" title="Chưa có hoạt động" />
                ) : (
                  <ol className="mt-5 space-y-6">
                    {activities.map((activity) => {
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
                <SectionHeader eyebrow="Tổng quan" title="Số liệu nổi bật" as="h3" />
                <dl className="mt-5 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <dt className="text-slate-600 dark:text-slate-300">Quiz đã hoàn thành</dt>
                    <dd className="eh-figure text-slate-900 dark:text-slate-100">
                      {metrics.completedQuizzes}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <dt className="text-slate-600 dark:text-slate-300">Từ vựng đã học</dt>
                    <dd className="eh-figure text-slate-900 dark:text-slate-100">
                      {metrics.vocabularyLearned}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <dt className="text-slate-600 dark:text-slate-300">Tổng giờ học</dt>
                    <dd className="eh-figure text-slate-900 dark:text-slate-100">
                      {metrics.totalLearningHours}
                    </dd>
                  </div>
                </dl>
              </Card>

              <Card variant="muted">
                <span className="eh-eyebrow">Điểm nổi bật</span>
                <p className="mt-3 font-serif text-lg leading-relaxed text-slate-700 dark:text-slate-200">
                  “Hãy duy trì chuỗi học hàng ngày và ôn tập từ vựng đều đặn để tiến bộ bền vững.”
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
        </>
      )}
    </div>
  );
}
