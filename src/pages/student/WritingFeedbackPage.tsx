import { useMemo } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  GraduationCap,
  ListChecks,
  PenLine,
  Quote,
  Sparkles,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader, SectionHeader } from '@/components/common';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Table,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import { useCollection } from '@/hooks/useCollection';
import { essayRepository } from '@/repositories';
import { WRITING_STATUS_LABELS } from '@/types';
import type { GrammarErrorItem } from '@/types';

function formatDateTime(iso?: string): string {
  if (!iso) return '—';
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

export function WritingFeedbackPage() {
  const { essayId } = useParams<{ essayId: string }>();
  const navigate = useNavigate();
  const {
    items: essays,
    isLoading,
    error,
    reload,
  } = useCollection(essayRepository);

  const essay = useMemo(
    () => essays.find((item) => item.id === essayId) ?? null,
    [essays, essayId]
  );

  const grammarColumns: TableColumn<GrammarErrorItem>[] = [
    {
      key: 'excerpt',
      header: 'Câu gốc',
      render: (row) => (
        <span className="font-serif text-sm text-rose-700 dark:text-rose-300">{row.excerpt}</span>
      ),
    },
    {
      key: 'correction',
      header: 'Sửa lại',
      render: (row) => (
        <span className="font-serif text-sm text-emerald-700 dark:text-emerald-300">
          {row.correction}
        </span>
      ),
    },
    {
      key: 'note',
      header: 'Ghi chú',
      render: (row) => <span className="text-sm text-slate-500 dark:text-slate-400">{row.note}</span>,
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in" aria-busy="true">
        <PageHeader title="Phản hồi bài viết" />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-4">
            <CardSkeleton />
          </div>
          <div className="xl:col-span-8">
            <CardSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Phản hồi bài viết" />
        <ErrorState
          title="Không thể tải bài viết"
          description={error}
          onRetry={() => void reload()}
        />
      </div>
    );
  }

  if (!essay) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Phản hồi bài viết" />
        <EmptyState
          icon={<PenLine className="h-6 w-6" />}
          title="Không tìm thấy bài viết"
          description="Bài viết có thể đã bị xoá hoặc đường dẫn không hợp lệ."
          action={
            <Button variant="outline" size="sm" onClick={() => navigate('/student/writing/history')}>
              Về lịch sử bài viết
            </Button>
          }
        />
      </div>
    );
  }

  const ai = essay.aiFeedback;
  const finalScore = essay.finalScore ?? essay.teacherScore ?? essay.aiScore ?? null;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={essay.taskTitle}
        description={`Nộp ngày ${formatDateTime(essay.submittedAt ?? essay.lastSavedAt)} · ${essay.wordCount} từ`}
        badge={
          <Badge variant={essay.status === 'teacher_graded' ? 'success' : 'primary'}>
            {WRITING_STATUS_LABELS[essay.status]}
          </Badge>
        }
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => navigate('/student/writing/history')}
            >
              Lịch sử
            </Button>
            <Button
              size="sm"
              leftIcon={<PenLine className="h-4 w-4" />}
              onClick={() => navigate(`/student/writing/${essay.taskId}`)}
            >
              Viết lại
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Score column */}
        <div className="space-y-6 xl:col-span-4">
          <Card variant="elevated">
            <span className="eh-eyebrow">Điểm AI</span>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="eh-figure text-5xl text-brand-700 dark:text-brand-300">
                {essay.aiScore ?? ai?.totalScore ?? '—'}
              </span>
              <span className="text-lg font-medium text-slate-400 dark:text-slate-500">/10</span>
            </div>
            <hr className="eh-rule my-4" aria-hidden="true" />
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Điểm giảng viên</dt>
                <dd className="font-display font-semibold text-slate-900 dark:text-slate-100">
                  {essay.teacherScore ?? '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Điểm cuối cùng</dt>
                <dd className="font-display font-semibold text-slate-900 dark:text-slate-100">
                  {finalScore ?? '—'}
                </dd>
              </div>
            </dl>
          </Card>

          <Card>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyanbrand-600 dark:text-cyanbrand-400" />
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Nhận xét tổng quan
              </h3>
            </div>
            <p className="mt-3 font-serif text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {ai?.overallFeedback ?? 'Chưa có nhận xét từ AI cho bài viết này.'}
            </p>
          </Card>
        </div>

        {/* Detail column */}
        <div className="space-y-6 xl:col-span-8">
          {ai && (
            <Card>
              <SectionHeader eyebrow="Rubric" title="Thang điểm 5 tiêu chí" as="h3" />
              <div className="mt-5 space-y-4">
                {ai.criteria.map((criterion) => {
                  const percent = Math.round((criterion.score / criterion.maxScore) * 100);
                  return (
                    <div key={criterion.key}>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                          {criterion.label}
                        </span>
                        <span className="eh-figure text-sm text-slate-900 dark:text-slate-100">
                          {criterion.score}
                          <span className="text-slate-400 dark:text-slate-500">
                            /{criterion.maxScore}
                          </span>
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-brand-600 dark:bg-brand-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                        {criterion.comment}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {ai && ai.grammarErrors.length > 0 && (
            <Card>
              <SectionHeader eyebrow="Ngữ pháp" title="Lỗi ngữ pháp cần sửa" as="h3" />
              <div className="mt-5">
                <Table
                  columns={grammarColumns}
                  data={ai.grammarErrors}
                  rowKey={(_row, index) => `grammar-${index}`}
                />
              </div>
            </Card>
          )}

          {ai && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <div className="flex items-center gap-2">
                  <BookOpenCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Gợi ý từ vựng
                  </h3>
                </div>
                <ul className="mt-4 space-y-3">
                  {ai.vocabularySuggestions.map((item) => (
                    <li key={item.original} className="rounded-xl bg-slate-50/80 p-3 dark:bg-slate-900/50">
                      <p className="text-sm">
                        <span className="text-slate-400 line-through dark:text-slate-500">
                          {item.original}
                        </span>
                        <span className="mx-2 text-slate-300 dark:text-slate-600">→</span>
                        <span className="font-medium text-cyanbrand-700 dark:text-cyanbrand-300">
                          {item.suggestion}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.note}</p>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card>
                <div className="flex items-center gap-2">
                  <ListChecks className="h-4 w-4 text-cyanbrand-600 dark:text-cyanbrand-400" />
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Lời khuyên cải thiện
                  </h3>
                </div>
                <ol className="mt-4 space-y-2.5">
                  {ai.improvementAdvice.map((item, index) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                    >
                      <span className="eh-figure mt-px text-xs text-slate-400 dark:text-slate-500">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {item}
                    </li>
                  ))}
                </ol>
              </Card>
            </div>
          )}

          {ai && ai.correctedSentences.length > 0 && (
            <Card>
              <div className="flex items-center gap-2">
                <PenLine className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Câu viết lại mẫu
                </h3>
              </div>
              <ul className="mt-4 space-y-3">
                {ai.correctedSentences.map((item, index) => (
                  <li key={`${item.before}-${index}`} className="space-y-1.5">
                    <p className="font-serif text-sm text-rose-700 dark:text-rose-300">{item.before}</p>
                    <p className="font-serif text-sm text-emerald-700 dark:text-emerald-300">
                      {item.after}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {ai && (
            <Card variant="muted">
              <div className="flex items-center gap-2">
                <Quote className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Bản viết lại mẫu (Sample Rewrite)
                </h3>
              </div>
              <p className="mt-3 font-serif text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {ai.sampleRewrite}
              </p>
            </Card>
          )}

          {essay.teacherReview && (
            <Card className="border-cyanbrand-200 dark:border-cyanbrand-800/70">
              <div className="flex items-start gap-4">
                <Avatar name={essay.teacherReview.reviewerName} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-cyanbrand-600 dark:text-cyanbrand-400" />
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Nhận xét của giảng viên
                    </h3>
                    <Badge variant="cyan" size="sm">
                      {essay.teacherReview.score}/10
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {essay.teacherReview.reviewerName} · {formatDateTime(essay.teacherReview.reviewedAt)}
                  </p>
                  <p className="mt-3 font-serif text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {essay.teacherReview.feedback}
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
