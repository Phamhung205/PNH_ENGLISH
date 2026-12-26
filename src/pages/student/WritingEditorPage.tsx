import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  FileText,
  Lightbulb,
  ListChecks,
  Save,
  Send,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  ConfirmationDialog,
  EmptyState,
  ErrorState,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { useCollection } from '@/hooks/useCollection';
import { essayRepository, pushAuditLog, uid, writingTaskRepository } from '@/repositories';
import { WRITING_TYPE_LABELS } from '@/types';
import type { AiCriterionScore, AiFeedback } from '@/types';

const CURRENT_STUDENT_ID = 'stu-01';

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function clampScore(value: number): number {
  return Math.round(Math.min(2, Math.max(0.5, value)) * 10) / 10;
}

/** Sinh phản hồi AI mô phỏng dựa trên nội dung và độ dài bài viết. */
function buildAiFeedback(content: string, wordCount: number, minWords: number): AiFeedback {
  const coverage = Math.max(0.4, Math.min(1, wordCount / Math.max(minWords, 1)));
  const richness = Math.max(0.3, Math.min(1, content.trim().length / 1400));

  const criteria: AiCriterionScore[] = [
    {
      key: 'task_achievement',
      label: 'Task Achievement',
      score: clampScore(1 + coverage * 0.95),
      maxScore: 2,
      comment: coverage >= 0.9 ? 'Bám sát yêu cầu đề bài, đủ ý.' : 'Cần phát triển thêm ý để đủ độ dài yêu cầu.',
    },
    {
      key: 'organization',
      label: 'Organization',
      score: clampScore(1.1 + coverage * 0.85),
      maxScore: 2,
      comment: 'Bố cục mở – thân – kết tương đối rõ ràng.',
    },
    {
      key: 'grammar',
      label: 'Grammar',
      score: clampScore(1 + richness * 0.9),
      maxScore: 2,
      comment: 'Còn một vài lỗi chia thì và sự hòa hợp chủ ngữ – động từ.',
    },
    {
      key: 'vocabulary',
      label: 'Vocabulary',
      score: clampScore(1 + richness * 0.95),
      maxScore: 2,
      comment: 'Từ vựng phù hợp, nên đa dạng và học thuật hơn.',
    },
    {
      key: 'coherence',
      label: 'Coherence & Cohesion',
      score: clampScore(1.1 + richness * 0.85),
      maxScore: 2,
      comment: 'Liên kết câu tốt, có thể dùng thêm từ nối nâng cao.',
    },
  ];

  const totalScore = Math.round(criteria.reduce((sum, item) => sum + item.score, 0) * 10) / 10;

  return {
    totalScore,
    criteria,
    overallFeedback:
      'Bài viết đạt yêu cầu ở mức khá về nội dung và cấu trúc. Cần chú ý kiểm soát lỗi ngữ pháp và mở rộng vốn từ học thuật để nâng điểm.',
    grammarErrors: [
      {
        excerpt: 'In my opinion, I think',
        correction: 'In my opinion',
        note: 'Tránh lặp ý khi vừa dùng "In my opinion" vừa dùng "I think".',
      },
      {
        excerpt: 'students can to improve',
        correction: 'students can improve',
        note: 'Sau "can" dùng động từ nguyên thể không "to".',
      },
    ],
    vocabularySuggestions: [
      {
        original: 'very important',
        suggestion: 'crucial',
        note: 'Dùng từ học thuật thay cho "very important".',
      },
      {
        original: 'a lot of',
        suggestion: 'a considerable number of',
        note: 'Trang trọng hơn trong văn viết học thuật.',
      },
    ],
    correctedSentences: [
      {
        before: 'I think technology is good for students.',
        after: 'I believe that technology is beneficial for students.',
      },
    ],
    improvementAdvice: [
      'Kiểm tra sự hòa hợp giữa chủ ngữ và động từ.',
      'Đa dạng hóa từ nối để tăng tính mạch lạc.',
      'Bổ sung ví dụ cụ thể cho mỗi luận điểm.',
    ],
    sampleRewrite:
      'In recent years, digital tools have significantly transformed the learning experience. Although some argue that technology distracts learners, I believe its benefits outweigh the drawbacks when guided responsibly.',
    generatedAt: new Date().toISOString(),
  };
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function WritingEditorPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, classes, activeClass } = useAuth();

  const {
    items: tasks,
    isLoading: tasksLoading,
    error: tasksError,
    reload: reloadTasks,
  } = useCollection(writingTaskRepository);
  const {
    items: essays,
    isLoading: essaysLoading,
    create,
    update,
  } = useCollection(essayRepository);

  const [content, setContent] = useState('');
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const initializedRef = useRef(false);

  const task = useMemo(
    () => tasks.find((item) => item.id === taskId) ?? null,
    [tasks, taskId]
  );

  const existingEssay = useMemo(
    () =>
      essays.find(
        (item) => item.taskId === taskId && item.studentId === CURRENT_STUDENT_ID
      ) ?? null,
    [essays, taskId]
  );

  const resolvedClassId = task?.classId ?? activeClass.id;
  const classCode =
    classes.find((cls) => cls.id === resolvedClassId)?.code ?? activeClass.code;

  useEffect(() => {
    if (existingEssay && !initializedRef.current) {
      setContent(existingEssay.content);
      initializedRef.current = true;
    }
  }, [existingEssay]);

  useEffect(() => {
    if (!task?.timeLimitMinutes) return;
    setTimeLeft(task.timeLimitMinutes * 60);
  }, [task?.timeLimitMinutes]);

  const timerActive = timeLeft !== null && timeLeft > 0;
  useEffect(() => {
    if (!timerActive) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive]);

  const wordCount = countWords(content);
  const isLoading = tasksLoading || essaysLoading;
  const belowMin = Boolean(task) && wordCount > 0 && wordCount < (task?.minWords ?? 0);
  const aboveMax = Boolean(task) && wordCount > (task?.maxWords ?? Infinity);
  const timeExpired = timeLeft !== null && timeLeft === 0;

  const handleSaveDraft = async () => {
    if (!task) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const wc = countWords(content);
      const payload = {
        taskId: task.id,
        taskTitle: task.title,
        studentId: CURRENT_STUDENT_ID,
        studentName: user.name,
        classId: resolvedClassId,
        classCode,
        content,
        wordCount: wc,
        status: 'draft' as const,
        source: task.source,
        lastSavedAt: now,
      };

      if (existingEssay) {
        await update(existingEssay.id, { ...payload });
      } else {
        await create({ id: uid('essay'), ...payload, finalScore: null });
      }

      pushAuditLog({
        actor: user.name,
        actorRole: 'STUDENT',
        action: 'update',
        entity: task.title,
        entityId: task.id,
        summary: `Lưu nháp ${wc} từ cho đề "${task.title}".`,
      });
      showToast({
        variant: 'success',
        title: 'Đã lưu nháp',
        description: `Bản nháp ${wc} từ đã được lưu cục bộ.`,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!task) return;
    setSubmitting(true);
    try {
      const now = new Date().toISOString();
      const wc = countWords(content);
      const aiFeedback = buildAiFeedback(content, wc, task.minWords);
      const aiScore = aiFeedback.totalScore;
      const payload = {
        taskId: task.id,
        taskTitle: task.title,
        studentId: CURRENT_STUDENT_ID,
        studentName: user.name,
        classId: resolvedClassId,
        classCode,
        content,
        wordCount: wc,
        status: 'ai_graded' as const,
        source: task.source,
        submittedAt: now,
        lastSavedAt: now,
        aiFeedback,
        aiScore,
        finalScore: aiScore,
      };

      let essayId = existingEssay?.id;
      if (existingEssay) {
        await update(existingEssay.id, { ...payload });
      } else {
        const created = await create({ id: uid('essay'), ...payload });
        essayId = created.id;
      }

      pushAuditLog({
        actor: user.name,
        actorRole: 'STUDENT',
        action: 'create',
        entity: task.title,
        entityId: task.id,
        summary: `Nộp bài ${wc} từ, AI chấm ${aiScore}/10.`,
      });
      showToast({
        variant: 'success',
        title: 'Đã nộp bài',
        description: `AI đã chấm ${aiScore}/10. Đang chuyển tới phản hồi chi tiết.`,
      });
      setConfirmOpen(false);
      if (essayId) navigate(`/student/writing/feedback/${essayId}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in" aria-busy="true">
        <PageHeader title="Trình soạn bài viết" />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <CardSkeleton />
          </div>
          <div className="xl:col-span-4">
            <CardSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (tasksError) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Trình soạn bài viết" />
        <ErrorState
          title="Không thể tải đề bài"
          description={tasksError}
          onRetry={() => void reloadTasks()}
        />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Trình soạn bài viết" />
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="Không tìm thấy đề bài"
          description="Đề bài có thể đã bị xoá hoặc đường dẫn không hợp lệ."
          action={
            <Button variant="outline" size="sm" onClick={() => navigate('/student/writing')}>
              Về danh sách đề bài
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={task.title}
        description="Soạn nội dung, theo dõi số từ và nộp bài để nhận phản hồi AI."
        badge={<Badge variant="cyan">{WRITING_TYPE_LABELS[task.type]}</Badge>}
        actions={
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/student/writing')}
          >
            Quay lại
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <Card padding="sm">
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Bắt đầu viết bài của bạn tại đây..."
              spellCheck={false}
              className="min-h-[420px] w-full resize-y rounded-xl border border-slate-200 bg-white p-4 font-serif text-[15px] leading-relaxed text-slate-800 outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100 dark:focus:border-brand-400"
              aria-label="Nội dung bài viết"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant={belowMin || aboveMax ? 'warning' : 'success'} size="sm">
                  {wordCount} từ
                </Badge>
                <span className="text-slate-500 dark:text-slate-400">
                  Yêu cầu {task.minWords}–{task.maxWords} từ
                </span>
              </div>
              {timeLeft !== null && (
                <Badge variant={timeExpired ? 'danger' : 'primary'} size="sm" dot>
                  <Clock className="h-3.5 w-3.5" />
                  {formatTime(timeLeft)}
                </Badge>
              )}
            </div>
            {belowMin && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                Cần thêm {task.minWords - wordCount} từ để đạt độ dài tối thiểu.
              </p>
            )}
            {aboveMax && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                Đã vượt {wordCount - task.maxWords} từ so với giới hạn tối đa.
              </p>
            )}
            {timeExpired && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                Đã hết thời gian gợi ý cho đề bài này.
              </p>
            )}
          </Card>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              leftIcon={<Send className="h-4 w-4" />}
              disabled={wordCount === 0}
              loading={submitting}
              onClick={() => setConfirmOpen(true)}
            >
              Nộp bài
            </Button>
            <Button
              variant="outline"
              leftIcon={<Save className="h-4 w-4" />}
              loading={saving}
              onClick={() => void handleSaveDraft()}
            >
              Lưu nháp
            </Button>
            {existingEssay?.status === 'ai_graded' && (
              <Button
                variant="ghost"
                onClick={() => navigate(`/student/writing/feedback/${existingEssay.id}`)}
              >
                Xem phản hồi gần nhất
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <Card>
            <span className="eh-eyebrow">Đề bài</span>
            <p className="mt-2 font-serif text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {task.prompt}
            </p>
          </Card>

          <Card>
            <div className="flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Yêu cầu bài viết
              </h3>
            </div>
            <ul className="mt-3 space-y-2">
              {task.instructions.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                  {item}
                </li>
              ))}
            </ul>
          </Card>

          {task.suggestedOutline && task.suggestedOutline.length > 0 && (
            <Card>
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-cyanbrand-600 dark:text-cyanbrand-400" />
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Dàn ý gợi ý
                </h3>
              </div>
              <ol className="mt-3 space-y-2">
                {task.suggestedOutline.map((item, index) => (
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
          )}
        </div>
      </div>

      <ConfirmationDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void handleSubmit()}
        title="Nộp bài viết?"
        description={`Bài viết ${wordCount} từ sẽ được nộp và chấm điểm bởi AI. Bạn vẫn có thể xem lại phản hồi chi tiết sau khi nộp.`}
        confirmLabel="Nộp và nhận phản hồi"
        loading={submitting}
      />
    </div>
  );
}
