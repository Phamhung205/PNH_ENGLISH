import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Save, Send } from 'lucide-react';
import { PageHeader, SectionHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  ErrorState,
  Input,
  SearchInput,
  Select,
  TableSkeleton,
} from '@/components/ui';
import { useToast } from '@/hooks/useToast';
import { useCollection } from '@/hooks/useCollection';
import { useAuth } from '@/contexts/AuthContext';
import {
  classRepository,
  examRepository,
  pushAuditLog,
  questionRepository,
  quizRepository,
  uid,
  writingTaskRepository,
} from '@/repositories';
import { QUESTION_TYPE_LABELS, WRITING_TYPE_LABELS } from '@/types';
import type { WritingType } from '@/types';

type AssignmentKind = 'quiz' | 'exam' | 'writing';

interface FormErrors {
  title?: string;
  classes?: string;
  questions?: string;
  writing?: string;
}

export function AssignmentCreatePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, role } = useAuth();
  const teacherId = user?.id ?? '';
  const teacherName = user?.name ?? 'Người dùng';
  const actorRoleLabel = role === 'ADMIN' ? 'Quản trị viên' : 'Giảng viên';

  const questions = useCollection(questionRepository);
  const classes = useCollection(classRepository);
  const quizzes = useCollection(quizRepository);
  const exams = useCollection(examRepository);
  const tasks = useCollection(writingTaskRepository);

  const [kind, setKind] = useState<AssignmentKind>('quiz');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [publish, setPublish] = useState(true);
  const [questionQuery, setQuestionQuery] = useState('');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);

  const [timeLimit, setTimeLimit] = useState('15');
  const [passingScore, setPassingScore] = useState('60');
  const [duration, setDuration] = useState('60');
  const [deadline, setDeadline] = useState('');

  const [writingType, setWritingType] = useState<WritingType>('essay');
  const [prompt, setPrompt] = useState('');
  const [minWords, setMinWords] = useState('150');
  const [maxWords, setMaxWords] = useState('300');

  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  const approvedQuestions = useMemo(
    () => questions.items.filter((item) => item.status === 'Approved' && !item.deleted),
    [questions.items]
  );

  const filteredQuestions = useMemo(() => {
    const normalized = questionQuery.trim().toLowerCase();
    if (!normalized) return approvedQuestions;
    return approvedQuestions.filter(
      (item) =>
        item.content.toLowerCase().includes(normalized) ||
        item.topic.toLowerCase().includes(normalized) ||
        QUESTION_TYPE_LABELS[item.type].toLowerCase().includes(normalized)
    );
  }, [approvedQuestions, questionQuery]);

  const toggleClass = (id: string) => {
    setSelectedClassIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleQuestion = (id: string) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!title.trim()) next.title = 'Vui lòng nhập tiêu đề bài tập.';
    if (selectedClassIds.length === 0) next.classes = 'Chọn ít nhất một lớp để giao bài.';
    if (kind !== 'writing' && selectedQuestionIds.length === 0) {
      next.questions = 'Chọn ít nhất một câu hỏi đã duyệt.';
    }
    if (kind === 'writing') {
      const min = Number(minWords);
      const max = Number(maxWords);
      if (!prompt.trim()) next.writing = 'Vui lòng nhập đề bài (prompt).';
      else if (Number.isNaN(min) || Number.isNaN(max) || min <= 0 || max < min) {
        next.writing = 'Số từ tối thiểu phải nhỏ hơn hoặc bằng số từ tối đa.';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      showToast({ variant: 'warning', title: 'Thiếu thông tin', description: 'Vui lòng kiểm tra lại các trường bắt buộc.' });
      return;
    }
    setSaving(true);
    const nowIso = new Date().toISOString();
    const status = publish ? 'published' : 'draft';

    try {
      if (kind === 'quiz') {
        await quizzes.create({
          id: uid('quiz'),
          title: title.trim(),
          description: description.trim(),
          mode: 'assignment',
          questionType: 'mixed',
          questionIds: selectedQuestionIds,
          timeLimitMinutes: Number(timeLimit) || undefined,
          maxAttempts: 1,
          allowRetry: false,
          showAnswers: true,
          passingScore: Number(passingScore) || 60,
          classIds: selectedClassIds,
          createdBy: teacherId,
          createdByName: teacherName,
          createdAt: nowIso,
          status,
        });
      } else if (kind === 'exam') {
        const startAt = nowIso;
        const endAt = deadline ? new Date(deadline).toISOString() : new Date(Date.now() + 7 * 86400000).toISOString();
        await exams.create({
          id: uid('exam'),
          title: title.trim(),
          description: description.trim(),
          durationMinutes: Number(duration) || 60,
          questionIds: selectedQuestionIds,
          totalPoints: 100,
          maxAttempts: 1,
          startAt,
          endAt,
          autoSubmit: true,
          showAnswers: false,
          shuffle: true,
          rules: ['Không thoát khỏi màn hình thi khi đang làm bài.', 'Hệ thống tự động nộp bài khi hết thời gian.'],
          classIds: selectedClassIds,
          createdBy: teacherId,
          createdByName: teacherName,
          createdAt: nowIso,
          status,
        });
      } else {
        for (const classId of selectedClassIds) {
          await tasks.create({
            id: uid('wt'),
            title: title.trim(),
            type: writingType,
            prompt: prompt.trim(),
            instructions: [],
            minWords: Number(minWords) || 0,
            maxWords: Number(maxWords) || 0,
            source: 'assignment',
            classId,
            dueDateIso: deadline ? new Date(deadline).toISOString() : undefined,
            createdBy: teacherId,
            createdAt: nowIso,
          });
        }
      }

      pushAuditLog({
        actor: teacherName,
        actorRole: actorRoleLabel,
        action: 'create',
        entity: kind === 'writing' ? 'Writing Task' : kind === 'exam' ? 'Đề thi' : 'Quiz',
        entityId: title.trim(),
        summary: `Giao bài tập "${title.trim()}" cho ${selectedClassIds.length} lớp`,
      });
      showToast({
        variant: 'success',
        title: 'Đã tạo bài tập',
        description: `"${title.trim()}" đã được giao cho ${selectedClassIds.length} lớp.`,
      });
      navigate('/teacher/assignments');
    } finally {
      setSaving(false);
    }
  };

  const isLoading = questions.isLoading || classes.isLoading;
  const loadError = questions.error || classes.error;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in" aria-busy="true">
        <PageHeader title="Tạo bài tập" />
        <TableSkeleton rows={4} />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Tạo bài tập" />
        <ErrorState
          title="Không thể tải dữ liệu"
          description={loadError}
          errorCode="ASSIGNMENT_CREATE_ERROR"
          onRetry={() => {
            void questions.reload();
            void classes.reload();
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Tạo bài tập"
        description="Giao Quiz, Đề thi hoặc Writing Task cho một hoặc nhiều lớp phụ trách."
        badge={<Badge variant="primary">Bài tập mới</Badge>}
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/teacher/assignments')}
          >
            Quay lại
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <Card padding="lg">
            <CardHeader>
              <SectionHeader eyebrow="Bước 1" title="Loại bài tập & thông tin" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Select
                label="Loại bài tập"
                value={kind}
                onChange={(event) => setKind(event.target.value as AssignmentKind)}
                options={[
                  { value: 'quiz', label: 'Quiz (trắc nghiệm)' },
                  { value: 'exam', label: 'Đề thi (Exam)' },
                  { value: 'writing', label: 'Writing Task' },
                ]}
              />
              <Input
                label="Tiêu đề"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                error={errors.title}
                placeholder="VD: Grammar Quiz — Passive Voice"
              />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Mô tả
                </label>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={3}
                  placeholder="Mô tả ngắn gọn mục tiêu của bài tập..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
                />
              </div>
              {kind !== 'writing' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label={kind === 'quiz' ? 'Thời gian (phút)' : 'Thời lượng (phút)'}
                    type="number"
                    min={1}
                    value={kind === 'quiz' ? timeLimit : duration}
                    onChange={(event) =>
                      kind === 'quiz' ? setTimeLimit(event.target.value) : setDuration(event.target.value)
                    }
                  />
                  {kind === 'quiz' && (
                    <Input
                      label="Điểm đạt (%)"
                      type="number"
                      min={1}
                      max={100}
                      value={passingScore}
                      onChange={(event) => setPassingScore(event.target.value)}
                    />
                  )}
                </div>
              )}
              {kind === 'writing' && (
                <Select
                  label="Dạng bài viết"
                  value={writingType}
                  onChange={(event) => setWritingType(event.target.value as WritingType)}
                  options={(Object.keys(WRITING_TYPE_LABELS) as WritingType[]).map((key) => ({
                    value: key,
                    label: WRITING_TYPE_LABELS[key],
                  }))}
                />
              )}
            </CardContent>
          </Card>

          {kind !== 'writing' ? (
            <Card padding="lg">
              <CardHeader>
                <SectionHeader
                  eyebrow="Bước 2"
                  title="Chọn câu hỏi đã duyệt"
                  description={`Đã chọn ${selectedQuestionIds.length} câu hỏi.`}
                />
              </CardHeader>
              <CardContent className="space-y-4">
                <SearchInput value={questionQuery} onChange={setQuestionQuery} placeholder="Tìm câu hỏi..." />
                {errors.questions && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{errors.questions}</p>
                )}
                <div className="max-h-80 space-y-2 overflow-y-auto pr-1 eh-scrollbar">
                  {filteredQuestions.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      Không có câu hỏi đã duyệt phù hợp.
                    </p>
                  ) : (
                    filteredQuestions.map((question) => {
                      const checked = selectedQuestionIds.includes(question.id);
                      return (
                        <button
                          key={question.id}
                          type="button"
                          onClick={() => toggleQuestion(question.id)}
                          className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                            checked
                              ? 'border-brand-400 bg-brand-50/60 dark:border-brand-600 dark:bg-brand-950/30'
                              : 'border-slate-200/80 bg-white hover:border-brand-300 dark:border-slate-800 dark:bg-surface-darkcard'
                          }`}
                        >
                          <span
                            className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                              checked
                                ? 'border-brand-500 bg-brand-500 text-white'
                                : 'border-slate-300 dark:border-slate-600'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm text-slate-800 dark:text-slate-200">
                              {question.content}
                            </span>
                            <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <Badge variant="outline" size="sm">
                                {QUESTION_TYPE_LABELS[question.type]}
                              </Badge>
                              <span>{question.topic}</span>
                            </span>
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card padding="lg">
              <CardHeader>
                <SectionHeader eyebrow="Bước 2" title="Cấu hình đề bài Writing" />
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Đề bài (prompt)
                  </label>
                  <textarea
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    rows={5}
                    placeholder="VD: Some people believe that technology has made learning more effective..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Số từ tối thiểu"
                    type="number"
                    min={1}
                    value={minWords}
                    onChange={(event) => setMinWords(event.target.value)}
                  />
                  <Input
                    label="Số từ tối đa"
                    type="number"
                    min={1}
                    value={maxWords}
                    onChange={(event) => setMaxWords(event.target.value)}
                  />
                </div>
                {errors.writing && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{errors.writing}</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6 xl:col-span-4">
          <Card padding="lg">
            <CardHeader>
              <SectionHeader eyebrow="Bước 3" title="Lớp áp dụng" />
            </CardHeader>
            <CardContent className="space-y-3">
              {errors.classes && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{errors.classes}</p>
              )}
              {classes.items.map((cls) => {
                const checked = selectedClassIds.includes(cls.id);
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => toggleClass(cls.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                      checked
                        ? 'border-brand-400 bg-brand-50/60 dark:border-brand-600 dark:bg-brand-950/30'
                        : 'border-slate-200/80 bg-white hover:border-brand-300 dark:border-slate-800 dark:bg-surface-darkcard'
                    }`}
                  >
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        checked ? 'border-brand-500 bg-brand-500 text-white' : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                        {cls.code} · {cls.name}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {cls.memberCount} sinh viên
                      </span>
                    </span>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card padding="lg">
            <CardHeader>
              <SectionHeader eyebrow="Bước 4" title="Xuất bản" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Hạn nộp (tùy chọn)"
                type="date"
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
              />
              <Select
                label="Trạng thái"
                value={publish ? 'published' : 'draft'}
                onChange={(event) => setPublish(event.target.value === 'published')}
                options={[
                  { value: 'published', label: 'Giao ngay (Đã giao)' },
                  { value: 'draft', label: 'Lưu nháp' },
                ]}
              />
              <div className="flex flex-col gap-2 pt-1">
                <Button
                  variant="primary"
                  fullWidth
                  loading={saving}
                  leftIcon={publish ? <Send className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                  onClick={() => void handleSubmit()}
                >
                  {publish ? 'Tạo & Giao bài' : 'Lưu nháp'}
                </Button>
                <Button variant="ghost" fullWidth onClick={() => navigate('/teacher/assignments')}>
                  Hủy
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
