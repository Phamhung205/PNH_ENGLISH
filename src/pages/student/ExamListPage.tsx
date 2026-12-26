import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, ClipboardList, Clock, GraduationCap, ListChecks, Repeat2 } from 'lucide-react';
import { PageHeader } from '@/components/common';
import { Badge, Button, Card, CardSkeleton, EmptyState, ErrorState, SearchInput, Tabs } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { attemptRepository, examRepository } from '@/repositories';
import { getExamPhase } from '@/types';
import type { Exam } from '@/types';

type Phase = ReturnType<typeof getExamPhase>;

const PHASE_LABELS: Record<Phase, string> = {
  upcoming: 'Sắp mở',
  open: 'Đang mở',
  closed: 'Đã kết thúc',
};

const PHASE_VARIANT: Record<Phase, 'warning' | 'success' | 'default'> = {
  upcoming: 'warning',
  open: 'success',
  closed: 'default',
};

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

type PhaseTab = 'all' | Phase;

export function ExamListPage() {
  const { user } = useAuth();
  const studentId = user?.id ?? '';
  const exams = useCollection(examRepository);
  const attempts = useCollection(attemptRepository);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<PhaseTab>('all');

  const isLoading = exams.isLoading || attempts.isLoading;
  const error = exams.error ?? attempts.error;

  const handleRetry = () => {
    void exams.reload();
    void attempts.reload();
  };

  const publishedExams = useMemo(
    () => exams.items.filter((exam) => exam.status === 'published'),
    [exams.items]
  );

  const phaseOf = useMemo(() => {
    const now = new Date();
    return (exam: Exam): Phase => getExamPhase(exam, now);
  }, []);

  const usedAttemptsFor = useMemo(() => {
    const map = new Map<string, number>();
    attempts.items
      .filter((attempt) => attempt.kind === 'exam' && attempt.studentId === studentId)
      .forEach((attempt) => {
        map.set(attempt.refId, (map.get(attempt.refId) ?? 0) + 1);
      });
    return map;
  }, [attempts.items, studentId]);

  const phaseCounts = useMemo(() => {
    const counts: Record<Phase, number> = { upcoming: 0, open: 0, closed: 0 };
    publishedExams.forEach((exam) => {
      const phase = getExamPhase(exam, new Date());
      counts[phase] += 1;
    });
    return counts;
  }, [publishedExams]);

  const filteredExams = useMemo(() => {
    const query = search.trim().toLowerCase();
    return publishedExams.filter((exam) => {
      const matchesTab = tab === 'all' || phaseOf(exam) === tab;
      const matchesQuery = !query || exam.title.toLowerCase().includes(query);
      return matchesTab && matchesQuery;
    });
  }, [publishedExams, tab, search, phaseOf]);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Bài kiểm tra"
        description="Theo dõi các kỳ thi được giao, thời gian mở đề và tham gia làm bài đúng hạn."
        badge={<Badge variant="primary" dot>{phaseCounts.open} đề đang mở</Badge>}
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          items={[
            { id: 'all', label: 'Tất cả', badge: publishedExams.length },
            { id: 'open', label: 'Đang mở', badge: phaseCounts.open },
            { id: 'upcoming', label: 'Sắp mở', badge: phaseCounts.upcoming },
            { id: 'closed', label: 'Đã kết thúc', badge: phaseCounts.closed },
          ]}
          activeTab={tab}
          onChange={(id) => setTab(id as PhaseTab)}
          variant="pills"
        />
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Tìm theo tên bài kiểm tra..."
          containerClassName="lg:w-72"
        />
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <ErrorState
          title="Không thể tải danh sách bài kiểm tra"
          description={error}
          errorCode="EXAM_LIST_ERROR"
          onRetry={handleRetry}
        />
      )}

      {!isLoading && !error && filteredExams.length === 0 && (
        <EmptyState
          icon={<GraduationCap className="h-6 w-6" />}
          title="Không có bài kiểm tra phù hợp"
          description="Chưa có đề thi nào ở trạng thái này. Hãy kiểm tra lại sau."
          action={
            tab !== 'all' ? (
              <Button variant="outline" size="sm" onClick={() => setTab('all')}>
                Xem tất cả
              </Button>
            ) : undefined
          }
        />
      )}

      {!isLoading && !error && filteredExams.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredExams.map((exam) => {
            const phase = phaseOf(exam);
            const used = usedAttemptsFor.get(exam.id) ?? 0;
            const remaining = Math.max(0, exam.maxAttempts - used);
            return (
              <Link
                key={exam.id}
                to={`/student/exams/${exam.id}`}
                className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-surface-dark"
              >
                <Card
                  variant="elevated"
                  padding="none"
                  className="flex h-full flex-col p-5 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-elevated"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyanbrand-50 text-cyanbrand-600 dark:bg-cyanbrand-950/60 dark:text-cyanbrand-400">
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <Badge variant={PHASE_VARIANT[phase]} size="sm" dot>
                      {PHASE_LABELS[phase]}
                    </Badge>
                  </div>

                  <h3 className="mt-4 font-display text-base font-semibold leading-snug text-slate-900 dark:text-slate-100">
                    {exam.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {exam.description}
                  </p>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{exam.durationMinutes} phút</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <ListChecks className="h-3.5 w-3.5" />
                      <span>{exam.questionIds.length} câu hỏi</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <Repeat2 className="h-3.5 w-3.5" />
                      <span>Còn {remaining}/{exam.maxAttempts} lượt</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <ClipboardList className="h-3.5 w-3.5" />
                      <span>{exam.totalPoints} điểm</span>
                    </div>
                  </dl>

                  <p className="mt-4 flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {formatDateTime(exam.startAt)} → {formatDateTime(exam.endAt)}
                  </p>

                  <div className="mt-auto pt-4">
                    <span className="text-xs font-medium text-brand-600 dark:text-brand-400">
                      Xem chi tiết đề thi →
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
