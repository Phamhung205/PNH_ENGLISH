import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Trophy } from 'lucide-react';
import { PageHeader, SectionHeader, StatTile } from '@/components/common';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Select,
  Table,
  TableSkeleton,
  Tabs,
  type TableColumn,
} from '@/components/ui';
import { useToast } from '@/hooks/useToast';
import { describeApiError } from '@/services/apiClient';
import { leaderboardService } from '@/services/leaderboardService';
import { calculateWeeklyScore, type LeaderboardEntry, type LeaderboardSnapshot } from '@/types';

type WeekTab = 'current' | 'previous';

function rankClassName(rank: number): string {
  if (rank === 1) return 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300';
  if (rank === 2) return 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200';
  if (rank === 3) return 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300';
  return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
}

export function AdminLeaderboardPage() {
  const { showToast } = useToast();
  const [selectedClassId, setSelectedClassId] = useState('all');
  const [weekTab, setWeekTab] = useState<WeekTab>('current');
  const [snapshots, setSnapshots] = useState<LeaderboardSnapshot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      setSnapshots(await leaderboardService.listSnapshots());
    } catch (err) {
      setSnapshots([]);
      setLoadError(describeApiError(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const classOptions = useMemo(() => {
    const map = new Map<string, string>();
    snapshots.forEach((snapshot) => map.set(snapshot.classId, snapshot.classCode));
    return [
      { value: 'all', label: 'Tổng hợp toàn hệ thống' },
      ...Array.from(map.entries()).map(([id, code]) => ({ value: id, label: code })),
    ];
  }, [snapshots]);

  const weekSnapshots = useMemo(
    () =>
      snapshots.filter(
        (snapshot) => snapshot.weekLabel.includes('hiện tại') === (weekTab === 'current')
      ),
    [snapshots, weekTab]
  );

  const weekLabel =
    weekSnapshots[0]?.weekLabel ?? (weekTab === 'current' ? 'Tuần hiện tại' : 'Tuần trước');

  const entries: LeaderboardEntry[] = useMemo(() => {
    const source =
      selectedClassId === 'all'
        ? weekSnapshots.flatMap((snapshot) => snapshot.entries)
        : weekSnapshots.find((snapshot) => snapshot.classId === selectedClassId)?.entries ?? [];

    return source
      .map((entry) => ({
        ...entry,
        totalScore: calculateWeeklyScore(
          entry.quizScore,
          entry.writingScore,
          entry.accuracyScore
        ),
      }))
      .sort((a, b) => b.totalScore - a.totalScore)
      .map((entry, index) => ({ ...entry, rank: index + 1 }));
  }, [weekSnapshots, selectedClassId]);

  const topPerformer = entries[0];

  const averageTotal = useMemo(() => {
    if (entries.length === 0) return 0;
    const sum = entries.reduce((acc, entry) => acc + entry.totalScore, 0);
    return Math.round((sum / entries.length) * 10) / 10;
  }, [entries]);

  const columns: TableColumn<LeaderboardEntry>[] = [
    {
      key: 'rank',
      header: 'Hạng',
      align: 'center',
      render: (row) => (
        <span
          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold ${rankClassName(
            row.rank
          )}`}
        >
          {row.rank}
        </span>
      ),
    },
    {
      key: 'student',
      header: 'Sinh viên',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.studentName} src={row.avatarUrl} size="md" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
              {row.studentName}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{row.studentCode}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'quizScore',
      header: 'Quiz (50%)',
      align: 'center',
      render: (row) => <span className="text-sm text-slate-700 dark:text-slate-200">{row.quizScore}</span>,
    },
    {
      key: 'writingScore',
      header: 'Writing (30%)',
      align: 'center',
      render: (row) => (
        <span className="text-sm text-slate-700 dark:text-slate-200">{row.writingScore}</span>
      ),
    },
    {
      key: 'accuracyScore',
      header: 'Accuracy (20%)',
      align: 'center',
      render: (row) => (
        <span className="text-sm text-slate-700 dark:text-slate-200">{row.accuracyScore}</span>
      ),
    },
    {
      key: 'totalScore',
      header: 'Tổng điểm',
      align: 'right',
      render: (row) => (
        <span className="eh-figure text-base text-brand-600 dark:text-brand-400">
          {row.totalScore.toFixed(1)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Xếp hạng thi đua toàn hệ thống"
        description="Bảng xếp hạng tuần theo điểm Quiz, Writing và độ chính xác của sinh viên."
        badge={<Badge variant="warning" dot>{weekLabel}</Badge>}
        actions={
          <Button
            variant="outline"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={() =>
              showToast({
                variant: 'info',
                title: 'Đang xuất bảng xếp hạng',
                description: 'Tệp CSV mô phỏng sẽ được tải xuống trong phiên bản thực tế.',
              })
            }
          >
            Xuất
          </Button>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full lg:max-w-sm">
          <Select
            aria-label="Chọn lớp"
            value={selectedClassId}
            onChange={(event) => setSelectedClassId(event.target.value)}
            options={classOptions}
          />
        </div>
        <Tabs
          items={[
            { id: 'current', label: 'Tuần hiện tại' },
            { id: 'previous', label: 'Tuần trước' },
          ]}
          activeTab={weekTab}
          onChange={(id) => setWeekTab(id as WeekTab)}
          variant="underline"
        />
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : loadError ? (
        <ErrorState description={loadError} onRetry={() => void load()} />
      ) : (
        <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatTile
          label="Dẫn đầu tuần"
          value={topPerformer ? topPerformer.studentName : '—'}
          description={topPerformer ? `${topPerformer.studentCode} · ${topPerformer.totalScore.toFixed(1)} điểm` : 'Chưa có dữ liệu'}
          trendDirection="up"
          icon={<Trophy className="h-4 w-4" />}
        />
        <StatTile
          label="Điểm trung bình"
          value={averageTotal.toFixed(1)}
          description="Trung bình điểm thi đua của bảng"
          icon={<Trophy className="h-4 w-4" />}
        />
        <StatTile
          label="Số sinh viên"
          value={entries.length}
          description="Thành viên được xếp hạng"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          {entries.length === 0 ? (
            <EmptyState
              icon={<Trophy className="h-6 w-6" />}
              title="Chưa có dữ liệu xếp hạng"
              description="Lớp được chọn chưa có bản ghi xếp hạng cho tuần này."
            />
          ) : (
            <Table
              columns={columns}
              data={entries}
              rowKey={(row) => row.studentId}
            />
          )}
        </div>

        <div className="space-y-6 xl:col-span-4">
          <Card>
            <SectionHeader
              as="h3"
              eyebrow="Công thức tính điểm"
              title="Trọng số thi đua tuần"
            />
            <div className="mt-5 space-y-3">
              {[
                { label: 'Quiz', weight: '50%', tone: 'bg-brand-500' },
                { label: 'Writing', weight: '30%', tone: 'bg-cyanbrand-500' },
                { label: 'Accuracy', weight: '20%', tone: 'bg-amber-500' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <span className={`h-2.5 w-2.5 rounded-full ${item.tone}`} aria-hidden="true" />
                  <span className="flex-1 text-sm text-slate-700 dark:text-slate-200">
                    {item.label}
                  </span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.weight}
                  </span>
                </div>
              ))}
              <p className="border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
                Tổng điểm = Quiz × 50% + Writing × 30% + Accuracy × 20%. Các thành phần thiếu sẽ
                được chuẩn hóa lại theo trọng số còn lại.
              </p>
            </div>
          </Card>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
