import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Download, FileText, ListChecks, Target } from 'lucide-react';
import { PageHeader, SectionHeader, StatTile } from '@/components/common';
import { BarChart, LineChart } from '@/components/charts';
import type { ChartPoint, ChartSeries } from '@/components/charts';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  ErrorState,
  Select,
  Table,
  TableSkeleton,
  Tabs,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import { describeApiError } from '@/services/apiClient';
import { progressService } from '@/services/progressService';
import { classService } from '@/services/userService';
import { attemptRepository, classRepository, essayRepository } from '@/repositories';
import type { ManagedUser, ProgressChartPoint } from '@/types';

type Period = 'weekly' | 'monthly';

const TREND_SERIES: ChartSeries[] = [
  { key: 'quiz', label: 'Quiz', color: '#2E48A8' },
  { key: 'writing', label: 'Writing', color: '#31867F' },
  { key: 'vocabulary', label: 'Từ vựng', color: '#B45309' },
];

const SCORE_SERIES: ChartSeries[] = [{ key: 'score', label: 'Điểm TB', color: '#4761C4' }];

interface StudentReportRow {
  studentId: string;
  name: string;
  code: string;
  attempts: number;
  avgScore: number | null;
  essays: number;
  avgWriting: number | null;
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

export function ReportPage() {
  const { showToast } = useToast();

  const classes = useCollection(classRepository);
  const attempts = useCollection(attemptRepository);
  const essays = useCollection(essayRepository);

  const [classId, setClassId] = useState('');
  const [period, setPeriod] = useState<Period>('weekly');

  useEffect(() => {
    if (!classId && classes.items.length > 0) setClassId(classes.items[0].id);
  }, [classes.items, classId]);

  const activeClass = useMemo(
    () => classes.items.find((item) => item.id === classId) ?? null,
    [classes.items, classId]
  );

  const [students, setStudents] = useState<ManagedUser[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState<string | null>(null);

  const [chartPoints, setChartPoints] = useState<ProgressChartPoint[]>([]);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);

  const loadStudents = useCallback(async () => {
    if (!classId) {
      setStudents([]);
      setStudentsLoading(false);
      setStudentsError(null);
      return;
    }
    setStudentsLoading(true);
    setStudentsError(null);
    try {
      setStudents(await classService.listStudents(classId));
    } catch (err) {
      setStudentsError(describeApiError(err));
      setStudents([]);
    } finally {
      setStudentsLoading(false);
    }
  }, [classId]);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const loadChart = useCallback(async () => {
    if (!classId) {
      setChartPoints([]);
      setChartLoading(false);
      setChartError(null);
      return;
    }
    setChartLoading(true);
    setChartError(null);
    try {
      setChartPoints(await progressService.getChart(period, { classId }));
    } catch (err) {
      setChartError(describeApiError(err));
      setChartPoints([]);
    } finally {
      setChartLoading(false);
    }
  }, [classId, period]);

  useEffect(() => {
    void loadChart();
  }, [loadChart]);

  const classAttempts = useMemo(
    () => attempts.items.filter((item) => item.classId === classId),
    [attempts.items, classId]
  );
  const classEssays = useMemo(
    () => essays.items.filter((item) => item.classId === classId),
    [essays.items, classId]
  );
  const gradedEssays = useMemo(
    () => classEssays.filter((item) => item.finalScore !== null),
    [classEssays]
  );

  const avgQuiz = useMemo(
    () => average(classAttempts.map((item) => item.score)),
    [classAttempts]
  );
  const avgWriting = useMemo(
    () => average(gradedEssays.map((item) => item.finalScore as number)),
    [gradedEssays]
  );

  const reportRows = useMemo<StudentReportRow[]>(
    () =>
      students.map((student) => {
        const studentAttempts = classAttempts.filter((item) => item.studentId === student.id);
        const studentEssays = classEssays.filter((item) => item.studentId === student.id);
        const studentGraded = studentEssays.filter((item) => item.finalScore !== null);
        return {
          studentId: student.id,
          name: student.name,
          code: student.code,
          attempts: studentAttempts.length,
          avgScore: average(studentAttempts.map((item) => item.score)),
          essays: studentEssays.length,
          avgWriting: average(studentGraded.map((item) => item.finalScore as number)),
        };
      }),
    [students, classAttempts, classEssays]
  );

  const activeStudents = reportRows.filter((row) => row.attempts > 0 || row.essays > 0).length;
  const completionRate =
    reportRows.length > 0 ? Math.round((activeStudents / reportRows.length) * 100) : 0;

  const scoreBars = useMemo<ChartPoint[]>(
    () =>
      reportRows.map((row) => ({
        label: row.code.replace('SV', ''),
        score: row.avgScore ?? 0,
      })),
    [reportRows]
  );

  const trendData = useMemo<ChartPoint[]>(
    () =>
      chartPoints.map((point) => ({
        label: point.label,
        quiz: point.quiz,
        writing: point.writing,
        vocabulary: point.vocabulary,
      })),
    [chartPoints]
  );

  const handleExport = () => {
    showToast({
      variant: 'info',
      title: 'Tính năng sắp ra mắt',
      description: `Xuất báo cáo cho lớp ${activeClass?.code ?? ''} sẽ khả dụng khi backend hoàn tất.`,
    });
  };

  const columns: TableColumn<StudentReportRow>[] = [
    {
      key: 'student',
      header: 'Sinh viên',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
              {row.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{row.code}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'attempts',
      header: 'Lượt làm bài',
      align: 'center',
      render: (row) => (
        <span className="eh-figure text-sm text-slate-600 dark:text-slate-300">{row.attempts}</span>
      ),
    },
    {
      key: 'avgScore',
      header: 'Điểm TB Quiz',
      align: 'center',
      render: (row) => (
        <span className="eh-figure text-sm text-slate-600 dark:text-slate-300">
          {row.avgScore !== null ? `${row.avgScore}/100` : '—'}
        </span>
      ),
    },
    {
      key: 'essays',
      header: 'Bài Writing',
      align: 'center',
      render: (row) => (
        <span className="eh-figure text-sm text-slate-600 dark:text-slate-300">{row.essays}</span>
      ),
    },
    {
      key: 'avgWriting',
      header: 'Điểm TB Writing',
      align: 'right',
      render: (row) => (
        <span className="eh-figure text-sm font-semibold text-brand-700 dark:text-brand-300">
          {row.avgWriting !== null ? `${row.avgWriting}/10` : '—'}
        </span>
      ),
    },
  ];

  const isLoading =
    classes.isLoading || attempts.isLoading || essays.isLoading || studentsLoading;
  const error = classes.error || attempts.error || essays.error || studentsError;

  const reloadAll = () => {
    void classes.reload();
    void attempts.reload();
    void essays.reload();
    void loadStudents();
    void loadChart();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Báo cáo & Phân tích"
        description="Tổng hợp kết quả học tập theo lớp: điểm số, mức độ hoàn thành và xu hướng tiến bộ."
        badge={activeClass ? <Badge variant="primary">{activeClass.code}</Badge> : undefined}
        actions={
          <Button
            variant="outline"
            size="sm"
            disabled={!activeClass}
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExport}
          >
            Xuất báo cáo
          </Button>
        }
      />

      <div className="max-w-md">
        <Select
          label="Chọn lớp"
          value={classId}
          onChange={(event) => setClassId(event.target.value)}
          options={classes.items.map((cls) => ({
            value: cls.id,
            label: `${cls.code} · ${cls.name}`,
          }))}
          placeholder="Chọn lớp"
        />
      </div>

      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : error ? (
        <ErrorState
          title="Không thể tải dữ liệu báo cáo"
          description={error}
          errorCode="REPORT_PAGE_ERROR"
          onRetry={reloadAll}
        />
      ) : !activeClass ? (
        <EmptyState
          icon={<BarChart3 className="h-6 w-6" />}
          title="Chưa có lớp để báo cáo"
          description="Hãy chọn một lớp phụ trách để xem thống kê."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile
              label="Điểm TB Quiz"
              value={avgQuiz !== null ? avgQuiz : '—'}
              unit="/100"
              icon={<Target className="h-4 w-4" />}
              description={`${classAttempts.length} lượt làm bài`}
            />
            <StatTile
              label="Điểm TB Writing"
              value={avgWriting !== null ? avgWriting : '—'}
              unit="/10"
              icon={<FileText className="h-4 w-4" />}
              description={`${gradedEssays.length} bài đã chấm`}
            />
            <StatTile
              label="Tỉ lệ hoàn thành"
              value={completionRate}
              unit="%"
              icon={<CheckCircle2 className="h-4 w-4" />}
              description={`${activeStudents}/${reportRows.length} sinh viên`}
            />
            <StatTile
              label="Tổng lượt làm bài"
              value={classAttempts.length}
              icon={<ListChecks className="h-4 w-4" />}
              description="Quiz & Đề thi của lớp"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Card padding="lg">
              <CardHeader>
                <SectionHeader
                  as="h3"
                  eyebrow="Điểm số"
                  title="Điểm trung bình theo sinh viên"
                />
              </CardHeader>
              <CardContent>
                {scoreBars.length > 0 ? (
                  <BarChart data={scoreBars} series={SCORE_SERIES} height={240} />
                ) : (
                  <EmptyState
                    title="Chưa có dữ liệu điểm"
                    description="Lớp này chưa có lượt làm bài nào."
                  />
                )}
              </CardContent>
            </Card>

            <Card padding="lg">
              <CardHeader
                action={
                  <Tabs
                    items={[
                      { id: 'weekly', label: 'Tuần' },
                      { id: 'monthly', label: 'Tháng' },
                    ]}
                    activeTab={period}
                    onChange={(tab) => setPeriod(tab as Period)}
                  />
                }
              >
                <SectionHeader as="h3" eyebrow="Xu hướng" title="Tiến bộ theo thời gian" />
              </CardHeader>
              <CardContent>
                {chartLoading ? (
                  <TableSkeleton rows={3} />
                ) : chartError ? (
                  <ErrorState
                    title="Không thể tải dữ liệu xu hướng"
                    description={chartError}
                    errorCode="REPORT_CHART_ERROR"
                    onRetry={() => void loadChart()}
                  />
                ) : trendData.length > 0 ? (
                  <LineChart data={trendData} series={TREND_SERIES} height={240} />
                ) : (
                  <EmptyState
                    title="Chưa có dữ liệu xu hướng"
                    description="Lớp này chưa có dữ liệu tiến bộ theo thời gian."
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <SectionHeader
              as="h2"
              eyebrow="Chi tiết"
              title="Tổng hợp theo sinh viên"
              description={`${reportRows.length} sinh viên trong lớp ${activeClass.code}.`}
            />
            {reportRows.length === 0 ? (
              <EmptyState
                icon={<ListChecks className="h-6 w-6" />}
                title="Lớp chưa có sinh viên"
                description="Chưa có dữ liệu sinh viên cho lớp này."
              />
            ) : (
              <Table columns={columns} data={reportRows} rowKey={(row) => row.studentId} />
            )}
          </div>
        </>
      )}
    </div>
  );
}
