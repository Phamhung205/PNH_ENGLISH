import { useCallback, useEffect, useMemo, useState } from 'react';
import { Info, Medal, Trophy } from 'lucide-react';
import { PageHeader, SectionHeader } from '@/components/common';
import {
  Avatar,
  Badge,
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
import { describeApiError } from '@/services/apiClient';
import { leaderboardService } from '@/services/leaderboardService';
import { classRepository } from '@/repositories';
import { calculateWeeklyScore } from '@/types';
import type { LeaderboardEntry, LeaderboardSnapshot } from '@/types';
import { cn } from '@/utils/cn';

const RANK_STYLES: Record<number, string> = {
  1: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  2: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  3: 'bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300',
};

function RankBadge({ rank }: { rank: number }) {
  return (
    <span
      className={cn(
        'inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold',
        RANK_STYLES[rank] ?? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
      )}
    >
      {rank}
    </span>
  );
}

export function TeacherLeaderboardPage() {
  const classes = useCollection(classRepository);
  const [classId, setClassId] = useState('');
  const [tab, setTab] = useState('current');

  useEffect(() => {
    if (!classId && classes.items.length > 0) setClassId(classes.items[0].id);
  }, [classes.items, classId]);

  const activeClass = useMemo(
    () => classes.items.find((item) => item.id === classId) ?? null,
    [classes.items, classId]
  );

  const [snapshots, setSnapshots] = useState<LeaderboardSnapshot[]>([]);
  const [snapshotsLoading, setSnapshotsLoading] = useState(false);
  const [snapshotsError, setSnapshotsError] = useState<string | null>(null);

  const loadSnapshots = useCallback(async () => {
    if (!classId) {
      setSnapshots([]);
      setSnapshotsLoading(false);
      setSnapshotsError(null);
      return;
    }
    setSnapshotsLoading(true);
    setSnapshotsError(null);
    try {
      setSnapshots(await leaderboardService.listSnapshots(classId));
    } catch (err) {
      setSnapshotsError(describeApiError(err));
      setSnapshots([]);
    } finally {
      setSnapshotsLoading(false);
    }
  }, [classId]);

  useEffect(() => {
    void loadSnapshots();
  }, [loadSnapshots]);

  const currentSnapshot = useMemo(
    () => snapshots.find((item) => item.id.endsWith('-w0')) ?? snapshots[0] ?? null,
    [snapshots]
  );
  const previousSnapshot = useMemo(
    () => snapshots.find((item) => item.id.endsWith('-w1')) ?? null,
    [snapshots]
  );

  const activeSnapshot =
    tab === 'previous' && previousSnapshot ? previousSnapshot : currentSnapshot;

  const topEntries = useMemo(
    () => activeSnapshot?.entries.slice(0, 3) ?? [],
    [activeSnapshot]
  );

  const topEntry = activeSnapshot?.entries[0] ?? null;

  const columns: TableColumn<LeaderboardEntry>[] = [
    {
      key: 'rank',
      header: 'Hạng',
      align: 'center',
      render: (row) => <RankBadge rank={row.rank} />,
    },
    {
      key: 'student',
      header: 'Sinh viên',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.studentName} src={row.avatarUrl} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
              {row.studentName}
            </p>
            <p className="truncate text-xs text-slate-400 dark:text-slate-500">{row.studentCode}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'quizScore',
      header: 'Quiz',
      align: 'center',
      render: (row) => (
        <span className="eh-figure text-sm text-slate-600 dark:text-slate-300">{row.quizScore}</span>
      ),
    },
    {
      key: 'writingScore',
      header: 'Writing',
      align: 'center',
      render: (row) => (
        <span className="eh-figure text-sm text-slate-600 dark:text-slate-300">
          {row.writingScore}
        </span>
      ),
    },
    {
      key: 'accuracyScore',
      header: 'Accuracy',
      align: 'center',
      render: (row) => (
        <span className="eh-figure text-sm text-slate-600 dark:text-slate-300">
          {row.accuracyScore}
        </span>
      ),
    },
    {
      key: 'totalScore',
      header: 'Tổng điểm',
      align: 'right',
      render: (row) => (
        <span className="eh-figure text-base font-semibold text-brand-700 dark:text-brand-300">
          {row.totalScore}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Bảng xếp hạng lớp"
        description="Theo dõi thi đua học tập của sinh viên theo từng lớp và từng tuần."
        badge={
          activeSnapshot ? <Badge variant="primary">{activeSnapshot.weekLabel}</Badge> : undefined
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

      {classes.isLoading ? (
        <TableSkeleton rows={5} />
      ) : classes.error ? (
        <ErrorState
          title="Không thể tải danh sách lớp"
          description={classes.error}
          errorCode="LEADERBOARD_CLASSES_ERROR"
          onRetry={() => void classes.reload()}
        />
      ) : !activeClass ? (
        <EmptyState
          icon={<Trophy className="h-6 w-6" />}
          title="Chưa có lớp để xem xếp hạng"
          description="Hãy chọn một lớp phụ trách để xem bảng xếp hạng."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-4 xl:col-span-9">
            {snapshots.length > 1 && (
              <Tabs
                items={[
                  { id: 'current', label: 'Tuần hiện tại' },
                  { id: 'previous', label: 'Tuần trước' },
                ]}
                activeTab={tab}
                onChange={setTab}
                variant="pills"
              />
            )}

            {snapshotsLoading ? (
              <TableSkeleton rows={5} />
            ) : snapshotsError ? (
              <ErrorState
                title="Không thể tải bảng xếp hạng"
                description={snapshotsError}
                errorCode="LEADERBOARD_SNAPSHOTS_ERROR"
                onRetry={() => void loadSnapshots()}
              />
            ) : activeSnapshot && activeSnapshot.entries.length > 0 ? (
              <Table
                columns={columns}
                data={activeSnapshot.entries}
                rowKey={(row) => row.studentId}
              />
            ) : (
              <EmptyState
                icon={<Trophy className="h-6 w-6" />}
                title="Chưa có dữ liệu xếp hạng"
                description="Lớp này chưa có bảng xếp hạng cho tuần được chọn."
              />
            )}
          </div>

          <div className="space-y-6 xl:col-span-3">
            {topEntries.length > 0 && (
              <Card variant="elevated" padding="lg">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Medal className="h-4 w-4 text-amber-500" />
                    <SectionHeader as="h3" eyebrow="Top 3" title="Dẫn đầu tuần" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {topEntries.map((entry) => (
                    <div key={entry.studentId} className="flex items-center gap-3">
                      <RankBadge rank={entry.rank} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {entry.studentName}
                        </p>
                        <p className="truncate text-xs text-slate-400 dark:text-slate-500">
                          {entry.studentCode}
                        </p>
                      </div>
                      <span className="eh-figure text-sm font-semibold text-brand-700 dark:text-brand-300">
                        {entry.totalScore}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <Card variant="muted" padding="lg">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Công thức tính điểm
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Điểm tổng tuần = <strong>Quiz 50%</strong> · <strong>Writing 30%</strong> ·{' '}
                <strong>Accuracy 20%</strong>. Các nhóm thiếu sẽ được chuẩn hoá lại theo trọng số còn
                lại.
              </p>
              {topEntry && (
                <div className="mt-3 rounded-xl bg-white/70 p-3 text-xs text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
                  <p className="eh-figure">
                    {topEntry.quizScore}×0.5 + {topEntry.writingScore}×0.3 + {topEntry.accuracyScore}
                    ×0.2
                  </p>
                  <p className="mt-1">
                    ={' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {calculateWeeklyScore(
                        topEntry.quizScore,
                        topEntry.writingScore,
                        topEntry.accuracyScore
                      )}
                    </span>{' '}
                    điểm
                  </p>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
