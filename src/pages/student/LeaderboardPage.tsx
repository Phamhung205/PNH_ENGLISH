import { useEffect, useMemo, useState } from 'react';
import { Info, Trophy } from 'lucide-react';
import { PageHeader } from '@/components/common';
import {
  Avatar,
  Badge,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Table,
  Tabs,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { leaderboardService } from '@/services/leaderboardService';
import { describeApiError } from '@/services/apiClient';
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

export function LeaderboardPage() {
  const {
    activeClass,
    classesStatus,
    classesError,
    reloadClasses,
  } = useAuth();
  const [tab, setTab] = useState<string>('current');

  const [snapshots, setSnapshots] = useState<LeaderboardSnapshot[]>([]);
  const [snapshotsLoading, setSnapshotsLoading] = useState(false);
  const [snapshotsError, setSnapshotsError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!activeClass) {
      setSnapshots([]);
      setSnapshotsError(null);
      return;
    }
    let alive = true;
    setSnapshotsLoading(true);
    setSnapshotsError(null);
    leaderboardService
      .listSnapshots(activeClass.id)
      .then((result) => {
        if (!alive) return;
        // Defensive client-side filter in case the backend ignores classId.
        setSnapshots(result.filter((item) => item.classId === activeClass.id));
      })
      .catch((err) => {
        if (!alive) return;
        setSnapshots([]);
        setSnapshotsError(describeApiError(err));
      })
      .finally(() => {
        if (alive) setSnapshotsLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [activeClass, reloadKey]);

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

  const currentUserEntry = useMemo(
    () => activeSnapshot?.entries.find((entry) => entry.isCurrentUser) ?? null,
    [activeSnapshot]
  );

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
            <p className="flex items-center gap-2 truncate text-sm font-medium text-slate-900 dark:text-slate-100">
              {row.studentName}
              {row.isCurrentUser && (
                <Badge variant="primary" size="sm">
                  Bạn
                </Badge>
              )}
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
      render: (row) => <span className="eh-figure text-sm text-slate-600 dark:text-slate-300">{row.quizScore}</span>,
    },
    {
      key: 'writingScore',
      header: 'Writing',
      align: 'center',
      render: (row) => (
        <span className="eh-figure text-sm text-slate-600 dark:text-slate-300">{row.writingScore}</span>
      ),
    },
    {
      key: 'accuracyScore',
      header: 'Accuracy',
      align: 'center',
      render: (row) => (
        <span className="eh-figure text-sm text-slate-600 dark:text-slate-300">{row.accuracyScore}</span>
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

  const illustration = currentUserEntry
    ? calculateWeeklyScore(
        currentUserEntry.quizScore,
        currentUserEntry.writingScore,
        currentUserEntry.accuracyScore
      )
    : 0;

  const classesLoading = classesStatus === 'idle' || classesStatus === 'loading';

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Class Leaderboard"
        description={
          activeClass
            ? `Bảng xếp hạng thi đua của lớp ${activeClass.code} · ${activeClass.name}.`
            : 'Bảng xếp hạng thi đua theo lớp học.'
        }
        badge={
          <Badge variant="primary">
            {activeSnapshot?.weekLabel ?? 'Tuần hiện tại'}
          </Badge>
        }
      />

      {!activeClass ? (
        classesLoading ? (
          <div className="space-y-4" aria-busy="true">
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
            icon={<Trophy className="h-6 w-6" />}
            title="Chưa có lớp học"
            description="Bạn chưa được xếp vào lớp học nào nên chưa có bảng xếp hạng."
          />
        )
      ) : snapshotsLoading ? (
        <div className="space-y-4" aria-busy="true">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : snapshotsError ? (
        <ErrorState
          title="Không thể tải bảng xếp hạng"
          description={snapshotsError}
          errorCode="LEADERBOARD_ERROR"
          onRetry={() => setReloadKey((key) => key + 1)}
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

          {activeSnapshot && activeSnapshot.entries.length > 0 ? (
            <Table columns={columns} data={activeSnapshot.entries} rowKey={(row) => row.studentId} />
          ) : (
            <EmptyState
              icon={<Trophy className="h-6 w-6" />}
              title="Chưa có dữ liệu xếp hạng"
              description="Lớp hiện tại chưa có bảng xếp hạng cho tuần này."
            />
          )}
        </div>

        <div className="space-y-6 xl:col-span-3">
          {currentUserEntry && (
            <Card variant="elevated">
              <span className="eh-eyebrow">Vị trí của bạn</span>
              <div className="mt-3 flex items-center gap-3">
                <RankBadge rank={currentUserEntry.rank} />
                <div>
                  <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Hạng {currentUserEntry.rank}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {currentSnapshot?.entries.length ?? 0} sinh viên
                  </p>
                </div>
              </div>
              <hr className="eh-rule my-4" aria-hidden="true" />
              <div className="flex items-baseline gap-1.5">
                <span className="eh-figure text-4xl text-brand-700 dark:text-brand-300">
                  {currentUserEntry.totalScore}
                </span>
                <span className="text-sm text-slate-400 dark:text-slate-500">điểm tổng</span>
              </div>
            </Card>
          )}

          <Card variant="muted">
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
            {currentUserEntry && (
              <div className="mt-3 rounded-xl bg-white/70 p-3 text-xs text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
                <p className="eh-figure">
                  {currentUserEntry.quizScore}×0.5 + {currentUserEntry.writingScore}×0.3 +{' '}
                  {currentUserEntry.accuracyScore}×0.2
                </p>
                <p className="mt-1">
                  = <span className="font-semibold text-slate-700 dark:text-slate-200">{illustration}</span> điểm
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
