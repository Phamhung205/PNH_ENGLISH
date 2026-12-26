import { useState } from 'react';
import { ChevronDown, ChevronUp, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { LeaderboardEntryDto } from '@/types/dashboard';
import { cn } from '@/utils/cn';

export interface LeaderboardPreviewProps {
  topStudents: LeaderboardEntryDto[];
  currentUserStanding: LeaderboardEntryDto;
  classCode: string;
}

export function LeaderboardPreview({
  topStudents,
  currentUserStanding,
  classCode,
}: LeaderboardPreviewProps) {
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const isCurrentUserInTop5 = topStudents.some((entry) => entry.isCurrentUser);

  const podium = topStudents.slice(0, 3);
  const remaining = topStudents.slice(3);

  const renderEntryRow = (entry: LeaderboardEntryDto) => {
    const isExpanded = expandedId === entry.studentId;
    return (
      <li key={entry.studentId}>
        <button
          type="button"
          onClick={() =>
            setExpandedId((prev) =>
              prev === entry.studentId ? null : entry.studentId
            )
          }
          aria-expanded={isExpanded}
          className={cn(
            'flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/40',
            entry.isCurrentUser && 'bg-brand-50/50 dark:bg-brand-950/30'
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="eh-figure w-5 shrink-0 text-center text-sm text-slate-400 dark:text-slate-500">
              {entry.rank}
            </span>
            <Avatar name={entry.studentName} src={entry.avatarUrl} size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {entry.studentName}
                </p>
                {entry.isCurrentUser && (
                  <Badge variant="primary" size="sm">
                    Bạn
                  </Badge>
                )}
              </div>
              <p className="truncate text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                Q:{entry.quizScore} · W:{entry.writingScore} · A:{entry.accuracyScore}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="eh-figure text-sm text-slate-900 tabular-nums dark:text-slate-50">
              {entry.totalScore}
            </span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            )}
          </div>
        </button>

        {isExpanded && (
          <div className="grid grid-cols-3 gap-2 border-t border-slate-200/70 bg-slate-50/50 px-4 py-2.5 text-[11px] tabular-nums dark:border-slate-800 dark:bg-slate-900/40">
            <div>
              <span className="text-slate-400 dark:text-slate-500">Quiz (50%)</span>
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                {(entry.quizScore * 0.5).toFixed(1)}đ
              </p>
            </div>
            <div>
              <span className="text-slate-400 dark:text-slate-500">Writing (30%)</span>
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                {(entry.writingScore * 0.3).toFixed(1)}đ
              </p>
            </div>
            <div>
              <span className="text-slate-400 dark:text-slate-500">Accuracy (20%)</span>
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                {(entry.accuracyScore * 0.2).toFixed(1)}đ
              </p>
            </div>
          </div>
        )}
      </li>
    );
  };

  return (
    <section aria-label="Bảng xếp hạng lớp" className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="eh-eyebrow">Class Leaderboard</span>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Bảng xếp hạng lớp
          </h2>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Lớp {classCode} · Quiz 50% · Writing 30% · Accuracy 20%
          </p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/90 text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <Trophy className="h-4 w-4" />
        </span>
      </header>

      {/* Top 3 — editorial podium, restrained styling */}
      <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-slate-200/90 bg-slate-200/90 dark:border-slate-800 dark:bg-slate-800">
        {podium.map((entry) => (
          <div
            key={entry.studentId}
            className={cn(
              'flex flex-col items-center gap-2 bg-white px-3 py-5 text-center dark:bg-surface-darkcard',
              entry.isCurrentUser && 'bg-brand-50/60 dark:bg-brand-950/30'
            )}
          >
            <span className="eh-figure text-lg text-slate-900 dark:text-slate-50">
              {entry.rank}
            </span>
            <Avatar name={entry.studentName} src={entry.avatarUrl} size="md" />
            <div className="min-w-0 w-full space-y-0.5">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                {entry.studentName}
              </p>
              <p className="eh-figure text-sm text-brand-700 dark:text-cyanbrand-300">
                {entry.totalScore}
                <span className="ml-0.5 text-[10px] font-medium text-slate-400">
                  điểm
                </span>
              </p>
            </div>
            {entry.isCurrentUser && (
              <Badge variant="primary" size="sm">
                Bạn
              </Badge>
            )}
          </div>
        ))}
      </div>

      {/* Remaining ranks */}
      <ul className="divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-surface-darkcard">
        {remaining.map(renderEntryRow)}
        {!isCurrentUserInTop5 && (
          <>
            <li
              aria-hidden="true"
              className="flex items-center gap-2 bg-slate-50/60 px-4 py-1.5 text-[11px] font-medium text-slate-400 dark:bg-slate-900/40 dark:text-slate-500"
            >
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              Vị trí của bạn
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </li>
            {renderEntryRow(currentUserStanding)}
          </>
        )}
      </ul>

      <Button
        variant="outline"
        size="sm"
        fullWidth
        onClick={() => navigate('/leaderboard')}
      >
        Xem toàn bộ bảng xếp hạng
      </Button>
    </section>
  );
}
