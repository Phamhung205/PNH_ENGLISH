import {
  Gauge,
  HelpCircle,
  Layers,
  PenTool,
  Target,
  TrendingUp,
} from 'lucide-react';
import type {
  LeaderboardEntryDto,
  StatMetricDto,
  TrendDirection,
} from '@/types/dashboard';
import { cn } from '@/utils/cn';

export interface LearningStatsProps {
  stats: StatMetricDto[];
  currentUserStanding?: LeaderboardEntryDto;
}

function toNumber(value: string): number {
  const parsed = Number.parseFloat(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function Trend({ direction, label }: { direction: TrendDirection; label: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-[11px] font-medium',
        direction === 'up' && 'text-cyanbrand-700 dark:text-cyanbrand-400',
        direction === 'down' && 'text-rose-600 dark:text-rose-400',
        direction === 'neutral' && 'text-slate-400 dark:text-slate-500'
      )}
    >
      <TrendingUp
        className={cn('h-3 w-3', direction === 'down' && 'rotate-180')}
      />
      {label}
    </span>
  );
}

function MetricRow({
  icon: Icon,
  label,
  value,
  unit,
  percent,
  caption,
  trend,
  trendDirection,
}: {
  icon: typeof Gauge;
  label: string;
  value: string;
  unit?: string;
  percent: number;
  caption: string;
  trend?: string;
  trendDirection?: TrendDirection;
}) {
  return (
    <div className="flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Icon className="h-4 w-4 text-slate-400 dark:text-slate-500" />
          {label}
        </span>
        {trend && trendDirection && (
          <Trend direction={trendDirection} label={trend} />
        )}
      </div>

      <div className="flex items-baseline gap-1.5">
        <span className="eh-figure text-3xl text-slate-900 dark:text-slate-50">
          {value}
        </span>
        {unit && (
          <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
            {unit}
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        <div
          className="h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label}: ${percent}%`}
        >
          <div
            className="h-full rounded-full bg-brand-600 dark:bg-cyanbrand-400"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="text-[11px] text-slate-400 dark:text-slate-500">{caption}</p>
      </div>
    </div>
  );
}

export function LearningStats({ stats, currentUserStanding }: LearningStatsProps) {
  const quiz = stats.find((s) => s.id === 'average_score');
  const writing = stats.find((s) => s.id === 'writing_score');
  const vocab = stats.find((s) => s.id === 'vocabulary_count');
  const totalQuizzes = stats.find((s) => s.id === 'total_quizzes');

  const learningScore = currentUserStanding?.totalScore ?? 0;
  const accuracy = currentUserStanding?.accuracyScore ?? 0;

  return (
    <section aria-label="Tổng quan kết quả học tập" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="eh-eyebrow">Learning Overview</span>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Tổng quan học tập
          </h2>
        </div>
        <p className="max-w-md text-xs text-slate-400 dark:text-slate-500">
          Chỉ số tổng hợp theo trọng số Quiz 50% · Writing 30% · Accuracy 20%.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-200/90 bg-slate-200/90 lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-800">
        {/* Learning Score — hero figure */}
        <div className="flex flex-col justify-between gap-6 bg-white p-6 sm:p-7 lg:col-span-4 dark:bg-surface-darkcard">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Gauge className="h-4 w-4 text-brand-600 dark:text-cyanbrand-400" />
              Learning Score
            </span>
            <p className="mt-5 eh-figure text-5xl leading-none text-slate-900 sm:text-6xl dark:text-slate-50">
              {learningScore}
              <span className="ml-1 text-base font-medium text-slate-400">/ 100</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Điểm tổng hợp xếp hạng cá nhân trong lớp học phần hiện tại.
            </p>
          </div>

          <div className="space-y-1.5">
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
              role="progressbar"
              aria-valuenow={clampPercent(learningScore)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Learning Score ${learningScore}`}
            >
              <div
                className="h-full rounded-full bg-brand-600 dark:bg-cyanbrand-400"
                style={{ width: `${clampPercent(learningScore)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
              <span>Xếp hạng hiện tại</span>
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                #{currentUserStanding?.rank ?? '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Supporting metrics — 2x2 divided grid */}
        <div className="grid grid-cols-1 gap-px bg-slate-200/90 sm:grid-cols-2 lg:col-span-8 dark:bg-slate-800">
          <div className="bg-white dark:bg-surface-darkcard">
            <MetricRow
              icon={HelpCircle}
              label="Quiz Performance"
              value={quiz?.value ?? '0'}
              unit={quiz?.unit}
              percent={clampPercent(toNumber(quiz?.value ?? '0') * 10)}
              caption={totalQuizzes ? `${totalQuizzes.value} ${totalQuizzes.unit ?? 'bài'} đã hoàn thành` : quiz?.description ?? ''}
              trend={quiz?.trendLabel}
              trendDirection={quiz?.trendDirection}
            />
          </div>
          <div className="bg-white dark:bg-surface-darkcard">
            <MetricRow
              icon={PenTool}
              label="Writing Performance"
              value={writing?.value ?? '0'}
              unit={writing?.unit}
              percent={clampPercent(toNumber(writing?.value ?? '0') * 10)}
              caption={writing?.trendLabel ?? writing?.description ?? ''}
              trend={writing?.trendLabel}
              trendDirection={writing?.trendDirection}
            />
          </div>
          <div className="bg-white dark:bg-surface-darkcard">
            <MetricRow
              icon={Target}
              label="Accuracy Rate"
              value={String(accuracy)}
              unit="%"
              percent={clampPercent(accuracy)}
              caption="Độ chính xác trung bình khi làm bài"
            />
          </div>
          <div className="bg-white dark:bg-surface-darkcard">
            <MetricRow
              icon={Layers}
              label="Vocabulary Progress"
              value={vocab?.value ?? '0'}
              unit={vocab?.unit}
              percent={clampPercent((toNumber(vocab?.value ?? '0') / 600) * 100)}
              caption={vocab?.trendLabel ?? vocab?.description ?? ''}
              trend={vocab?.trendLabel}
              trendDirection={vocab?.trendDirection}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
