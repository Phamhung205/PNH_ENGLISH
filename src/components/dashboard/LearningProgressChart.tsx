import { useMemo, useState } from 'react';
import { Tabs } from '@/components/ui/Tabs';
import type { ProgressPeriod, ProgressSeriesPointDto } from '@/types/dashboard';
import { cn } from '@/utils/cn';

export interface LearningProgressChartProps {
  progress: Record<ProgressPeriod, ProgressSeriesPointDto[]>;
}

interface SeriesVisibility {
  quiz: boolean;
  writing: boolean;
  vocabulary: boolean;
}

export function LearningProgressChart({ progress }: LearningProgressChartProps) {
  const [period, setPeriod] = useState<ProgressPeriod>('weekly');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [visibleSeries, setVisibleSeries] = useState<SeriesVisibility>({
    quiz: true,
    writing: true,
    vocabulary: true,
  });

  const data = progress[period];

  const summary = useMemo(() => {
    if (data.length === 0) {
      return { avgQuiz: 0, avgWriting: 0, totalVocab: 0 };
    }
    const avgQuiz = Math.round(
      data.reduce((acc, item) => acc + item.quizPerformance, 0) / data.length
    );
    const avgWriting = Math.round(
      data.reduce((acc, item) => acc + item.writingPerformance, 0) / data.length
    );
    const totalVocab = data.reduce((acc, item) => acc + item.vocabularyCount, 0);
    return { avgQuiz, avgWriting, totalVocab };
  }, [data]);

  const maxVocab = useMemo(
    () => Math.max(10, ...data.map((item) => item.vocabularyCount)),
    [data]
  );

  // SVG coordinate constants
  const svgWidth = 680;
  const svgHeight = 250;
  const padLeft = 38;
  const padRight = 38;
  const padTop = 18;
  const padBottom = 32;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const yForPercent = (pct: number) =>
    padTop + plotHeight - (Math.min(100, Math.max(0, pct)) / 100) * plotHeight;

  const yForVocab = (count: number) =>
    padTop + plotHeight - (count / (maxVocab * 1.15)) * plotHeight;

  const stepWidth = data.length > 0 ? plotWidth / data.length : plotWidth;
  const barWidth = Math.min(20, Math.max(11, stepWidth * 0.22));

  const vocabLinePoints = data
    .map((point, idx) => {
      const cx = padLeft + idx * stepWidth + stepWidth / 2;
      const cy = yForVocab(point.vocabularyCount);
      return `${cx},${cy}`;
    })
    .join(' ');

  const activePoint =
    hoveredIndex !== null && data[hoveredIndex]
      ? data[hoveredIndex]
      : data[data.length - 1];

  const toggleSeries = (key: keyof SeriesVisibility) => {
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.quiz && !next.writing && !next.vocabulary) return prev;
      return next;
    });
  };

  return (
    <section aria-label="Tiến độ học tập" className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eh-eyebrow">Learning Progress</span>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Tiến độ học tập
          </h2>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Theo dõi hiệu suất Quiz, Writing và số lượng từ vựng tích lũy theo{' '}
            {period === 'weekly' ? '7 ngày gần nhất' : '4 tuần trong tháng'}.
          </p>
        </div>
        <Tabs
          activeTab={period}
          onChange={(id) => {
            setPeriod(id as ProgressPeriod);
            setHoveredIndex(null);
          }}
          items={[
            { id: 'weekly', label: 'Theo tuần' },
            { id: 'monthly', label: 'Theo tháng' },
          ]}
        />
      </header>

      <div className="space-y-4 rounded-xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-surface-darkcard">
        {/* Interactive Legend + Active Point Readout */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleSeries('quiz')}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-medium transition-opacity',
                visibleSeries.quiz
                  ? 'border-brand-200 bg-white text-slate-700 dark:border-brand-800/80 dark:bg-surface-darkcard dark:text-slate-200'
                  : 'border-transparent bg-transparent text-slate-400 opacity-55'
              )}
            >
              <span className="h-2.5 w-2.5 rounded-sm bg-brand-600 dark:bg-brand-500" />
              <span>Quiz ({summary.avgQuiz}%)</span>
            </button>

            <button
              type="button"
              onClick={() => toggleSeries('writing')}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-medium transition-opacity',
                visibleSeries.writing
                  ? 'border-cyanbrand-200 bg-white text-slate-700 dark:border-cyanbrand-800/80 dark:bg-surface-darkcard dark:text-slate-200'
                  : 'border-transparent bg-transparent text-slate-400 opacity-55'
              )}
            >
              <span className="h-2.5 w-2.5 rounded-sm bg-cyanbrand-500 dark:bg-cyanbrand-400" />
              <span>Writing ({summary.avgWriting}%)</span>
            </button>

            <button
              type="button"
              onClick={() => toggleSeries('vocabulary')}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-medium transition-opacity',
                visibleSeries.vocabulary
                  ? 'border-emerald-200 bg-white text-slate-700 dark:border-emerald-800/80 dark:bg-surface-darkcard dark:text-slate-200'
                  : 'border-transparent bg-transparent text-slate-400 opacity-55'
              )}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span>Vocabulary (+{summary.totalVocab} từ)</span>
            </button>
          </div>

          {activePoint && (
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              <span className="font-semibold text-slate-900 dark:text-white">
                {activePoint.label}:
              </span>
              {visibleSeries.quiz && (
                <span>
                  Quiz <strong className="text-brand-600 dark:text-brand-400">{activePoint.quizPerformance}%</strong>
                </span>
              )}
              {visibleSeries.writing && (
                <span>
                  Writing <strong className="text-cyanbrand-600 dark:text-cyanbrand-400">{activePoint.writingPerformance}%</strong>
                </span>
              )}
              {visibleSeries.vocabulary && (
                <span>
                  Từ mới <strong className="text-emerald-600 dark:text-emerald-400">+{activePoint.vocabularyCount}</strong>
                </span>
              )}
            </div>
          )}
        </div>

        {/* SVG Chart */}
        <div className="w-full overflow-x-auto eh-scrollbar">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="h-auto w-full min-w-[480px] select-none"
            role="img"
            aria-label="Biểu đồ tiến độ Quiz, Writing và Vocabulary"
          >
            {/* Horizontal grid lines */}
            {[0, 25, 50, 75, 100].map((tick) => {
              const y = yForPercent(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={svgWidth - padRight}
                    y2={y}
                    className="stroke-slate-200/80 dark:stroke-slate-800"
                    strokeDasharray={tick === 0 ? undefined : '4 4'}
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-slate-400 text-[10px] dark:fill-slate-500"
                  >
                    {tick}%
                  </text>
                </g>
              );
            })}

            {/* Right axis label for Vocabulary */}
            <text
              x={svgWidth - padRight + 8}
              y={padTop + 6}
              textAnchor="start"
              className="fill-emerald-600 text-[10px] font-medium dark:fill-emerald-400"
            >
              {Math.round(maxVocab * 1.15)}w
            </text>
            <text
              x={svgWidth - padRight + 8}
              y={yForPercent(0) + 3.5}
              textAnchor="start"
              className="fill-slate-400 text-[10px] dark:fill-slate-500"
            >
              0w
            </text>

            {/* Hover highlight columns & bars */}
            {data.map((point, idx) => {
              const groupX = padLeft + idx * stepWidth;
              const centerX = groupX + stepWidth / 2;
              const isHovered = hoveredIndex === idx;
              const baseY = yForPercent(0);

              const showBothBars = visibleSeries.quiz && visibleSeries.writing;
              const quizX = showBothBars ? centerX - barWidth - 2 : centerX - barWidth / 2;
              const writingX = showBothBars ? centerX + 2 : centerX - barWidth / 2;

              const quizY = yForPercent(point.quizPerformance);
              const writingY = yForPercent(point.writingPerformance);

              return (
                <g
                  key={point.label}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => setHoveredIndex(idx)}
                  className="cursor-pointer"
                >
                  <rect
                    x={groupX + 4}
                    y={padTop}
                    width={stepWidth - 8}
                    height={plotHeight}
                    rx={8}
                    className={cn(
                      'transition-colors duration-150',
                      isHovered
                        ? 'fill-brand-50/70 dark:fill-slate-800/50'
                        : 'fill-transparent'
                    )}
                  />

                  {visibleSeries.quiz && (
                    <rect
                      x={quizX}
                      y={quizY}
                      width={barWidth}
                      height={Math.max(2, baseY - quizY)}
                      rx={5}
                      className="fill-brand-600 transition-all duration-300 dark:fill-brand-500"
                      opacity={isHovered || hoveredIndex === null ? 1 : 0.65}
                    />
                  )}

                  {visibleSeries.writing && (
                    <rect
                      x={writingX}
                      y={writingY}
                      width={barWidth}
                      height={Math.max(2, baseY - writingY)}
                      rx={5}
                      className="fill-cyanbrand-500 transition-all duration-300 dark:fill-cyanbrand-400"
                      opacity={isHovered || hoveredIndex === null ? 1 : 0.65}
                    />
                  )}

                  <text
                    x={centerX}
                    y={svgHeight - 10}
                    textAnchor="middle"
                    className={cn(
                      'text-[11px] font-medium transition-colors',
                      isHovered
                        ? 'fill-brand-700 font-semibold dark:fill-cyanbrand-300'
                        : 'fill-slate-500 dark:fill-slate-400'
                    )}
                  >
                    {point.label}
                  </text>
                </g>
              );
            })}

            {/* Vocabulary smooth line overlay */}
            {visibleSeries.vocabulary && data.length > 1 && (
              <polyline
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={vocabLinePoints}
                className="pointer-events-none"
              />
            )}

            {visibleSeries.vocabulary &&
              data.map((point, idx) => {
                const cx = padLeft + idx * stepWidth + stepWidth / 2;
                const cy = yForVocab(point.vocabularyCount);
                const isHovered = hoveredIndex === idx;
                return (
                  <circle
                    key={`vocab-dot-${point.label}`}
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 5.5 : 4}
                    className="pointer-events-none fill-emerald-500 stroke-white stroke-2 transition-all dark:stroke-surface-darkcard"
                  />
                );
              })}
          </svg>
        </div>
      </div>
    </section>
  );
}
