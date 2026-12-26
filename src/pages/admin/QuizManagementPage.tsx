import { useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  HelpCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { PageHeader, StatTile } from '@/components/common';
import {
  Badge,
  Button,
  ConfirmationDialog,
  Dropdown,
  ErrorState,
  Input,
  Modal,
  Pagination,
  SearchInput,
  Select,
  Table,
  TableSkeleton,
  Tabs,
} from '@/components/ui';
import type { BadgeVariant, TableColumn } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import { classRepository, pushAuditLog, questionRepository, quizRepository, uid } from '@/repositories';
import {
  DIFFICULTY_LABELS,
  QUESTION_TYPE_LABELS,
  type Difficulty,
  type QuestionType,
  type Quiz,
  type QuizMode,
} from '@/types';

const PAGE_SIZE = 6;

const MODE_LABELS: Record<QuizMode, string> = {
  unit: 'Theo Unit',
  topic: 'Theo chủ đề',
  vocabulary: 'Từ vựng',
  grammar: 'Ngữ pháp',
  reading: 'Đọc hiểu',
  mixed: 'Tổng hợp',
  assignment: 'Bài tập',
};

const STATUS_META: Record<Quiz['status'], { label: string; variant: BadgeVariant }> = {
  draft: { label: 'Bản nháp', variant: 'default' },
  published: { label: 'Đã phát hành', variant: 'success' },
  archived: { label: 'Lưu trữ', variant: 'outline' },
};

const STATUS_TABS: Array<{ id: 'all' | Quiz['status']; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'draft', label: 'Bản nháp' },
  { id: 'published', label: 'Đã phát hành' },
  { id: 'archived', label: 'Lưu trữ' },
];

const DIFFICULTY_VARIANT: Record<Difficulty, BadgeVariant> = {
  Easy: 'success',
  Medium: 'warning',
  Hard: 'danger',
};

interface QuizFormState {
  title: string;
  description: string;
  mode: QuizMode;
  difficulty: Difficulty;
  questionType: QuestionType | 'mixed';
  questionIds: string[];
  timeLimitMinutes: string;
  maxAttempts: string;
  allowRetry: boolean;
  showAnswers: boolean;
  passingScore: string;
  classIds: string[];
}

function blankForm(): QuizFormState {
  return {
    title: '',
    description: '',
    mode: 'mixed',
    difficulty: 'Medium',
    questionType: 'mixed',
    questionIds: [],
    timeLimitMinutes: '15',
    maxAttempts: '3',
    allowRetry: true,
    showAnswers: true,
    passingScore: '60',
    classIds: [],
  };
}

function toForm(quiz: Quiz): QuizFormState {
  return {
    title: quiz.title,
    description: quiz.description,
    mode: quiz.mode,
    difficulty: quiz.difficulty ?? 'Medium',
    questionType: quiz.questionType,
    questionIds: quiz.questionIds,
    timeLimitMinutes: quiz.timeLimitMinutes !== undefined ? String(quiz.timeLimitMinutes) : '',
    maxAttempts: String(quiz.maxAttempts),
    allowRetry: quiz.allowRetry,
    showAnswers: quiz.showAnswers,
    passingScore: String(quiz.passingScore),
    classIds: quiz.classIds,
  };
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

export function QuizManagementPage() {
  const { showToast } = useToast();
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorId = currentAdmin?.id ?? '';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { items, isLoading, error, reload, create, update, remove } = useCollection(quizRepository, {
    sort: (a, b) => b.createdAt.localeCompare(a.createdAt),
  });
  const { items: questions } = useCollection(questionRepository);
  const { items: classes } = useCollection(classRepository);

  const [statusTab, setStatusTab] = useState<'all' | Quiz['status']>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Quiz | null>(null);
  const [form, setForm] = useState<QuizFormState>(blankForm);
  const [formError, setFormError] = useState('');
  const [questionSearch, setQuestionSearch] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Quiz | null>(null);

  const approvedQuestions = useMemo(
    () => questions.filter((q) => q.status === 'Approved' && !q.deleted),
    [questions]
  );

  const statusCounts = useMemo(() => {
    const counts = { draft: 0, published: 0, archived: 0 };
    items.forEach((quiz) => {
      counts[quiz.status] += 1;
    });
    return counts;
  }, [items]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return items.filter((quiz) => {
      if (statusTab !== 'all' && quiz.status !== statusTab) return false;
      if (keyword) {
        const haystack = `${quiz.title} ${quiz.description} ${quiz.createdByName}`.toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      return true;
    });
  }, [items, statusTab, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage]
  );

  const filteredQuestionOptions = useMemo(() => {
    const keyword = questionSearch.trim().toLowerCase();
    if (!keyword) return approvedQuestions;
    return approvedQuestions.filter((q) =>
      `${q.id} ${q.content} ${q.topic}`.toLowerCase().includes(keyword)
    );
  }, [approvedQuestions, questionSearch]);

  const openCreate = () => {
    setEditTarget(null);
    setForm(blankForm());
    setFormError('');
    setQuestionSearch('');
    setFormOpen(true);
  };

  const openEdit = (quiz: Quiz) => {
    setEditTarget(quiz);
    setForm(toForm(quiz));
    setFormError('');
    setQuestionSearch('');
    setFormOpen(true);
  };

  const toggleQuestion = (id: string) => {
    setForm((prev) => ({
      ...prev,
      questionIds: prev.questionIds.includes(id)
        ? prev.questionIds.filter((item) => item !== id)
        : [...prev.questionIds, id],
    }));
  };

  const toggleClass = (id: string) => {
    setForm((prev) => ({
      ...prev,
      classIds: prev.classIds.includes(id)
        ? prev.classIds.filter((item) => item !== id)
        : [...prev.classIds, id],
    }));
  };

  const submitForm = async () => {
    if (!form.title.trim()) {
      setFormError('Vui lòng nhập tiêu đề Quiz.');
      return;
    }
    if (form.questionIds.length === 0) {
      setFormError('Chọn ít nhất một câu hỏi đã duyệt.');
      return;
    }
    setFormError('');
    const now = new Date().toISOString();
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      mode: form.mode,
      difficulty: form.difficulty,
      questionType: form.questionType,
      questionIds: form.questionIds,
      timeLimitMinutes: form.timeLimitMinutes ? Number.parseInt(form.timeLimitMinutes, 10) : undefined,
      maxAttempts: Math.max(1, Number.parseInt(form.maxAttempts, 10) || 1),
      allowRetry: form.allowRetry,
      showAnswers: form.showAnswers,
      passingScore: Math.min(100, Math.max(0, Number.parseInt(form.passingScore, 10) || 0)),
      classIds: form.classIds,
    };

    if (editTarget) {
      await update(editTarget.id, payload);
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'update',
        entity: 'Quiz',
        entityId: editTarget.id,
        summary: `Cập nhật Quiz "${payload.title}".`,
      });
      showToast({ variant: 'success', title: 'Đã cập nhật Quiz', description: editTarget.id });
    } else {
      const id = uid('quiz');
      const quiz: Quiz = {
        id,
        ...payload,
        createdBy: actorId,
        createdByName: actorName,
        createdAt: now,
        status: 'draft',
      };
      await create(quiz);
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'create',
        entity: 'Quiz',
        entityId: id,
        summary: `Tạo Quiz "${payload.title}" với ${payload.questionIds.length} câu hỏi.`,
      });
      showToast({ variant: 'success', title: 'Đã tạo Quiz', description: id });
    }
    setFormOpen(false);
  };

  const changeStatus = async (quiz: Quiz, status: Quiz['status']) => {
    await update(quiz.id, { status });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'update',
      entity: 'Quiz',
      entityId: quiz.id,
      summary:
        status === 'published'
          ? `Phát hành Quiz "${quiz.title}".`
          : `Lưu trữ Quiz "${quiz.title}".`,
    });
    showToast({
      variant: status === 'published' ? 'success' : 'info',
      title: status === 'published' ? 'Đã phát hành Quiz' : 'Đã lưu trữ Quiz',
      description: quiz.title,
    });
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    const quiz = pendingDelete;
    await remove(quiz.id);
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'delete',
      entity: 'Quiz',
      entityId: quiz.id,
      summary: `Xóa Quiz "${quiz.title}".`,
    });
    showToast({ variant: 'error', title: 'Đã xóa Quiz', description: quiz.title });
    setPendingDelete(null);
  };

  const columns: TableColumn<Quiz>[] = [
    {
      key: 'title',
      header: 'Tiêu đề',
      render: (quiz) => (
        <div className="max-w-[260px]">
          <p className="font-medium text-slate-800 dark:text-slate-100">{quiz.title}</p>
          <p className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">{quiz.description}</p>
        </div>
      ),
    },
    {
      key: 'mode',
      header: 'Chế độ',
      render: (quiz) => <span className="text-xs text-slate-600 dark:text-slate-300">{MODE_LABELS[quiz.mode]}</span>,
    },
    {
      key: 'questionType',
      header: 'Loại câu',
      render: (quiz) => (
        <span className="text-xs text-slate-600 dark:text-slate-300">
          {quiz.questionType === 'mixed' ? 'Tổng hợp' : QUESTION_TYPE_LABELS[quiz.questionType]}
        </span>
      ),
    },
    {
      key: 'difficulty',
      header: 'Độ khó',
      render: (quiz) =>
        quiz.difficulty ? (
          <Badge variant={DIFFICULTY_VARIANT[quiz.difficulty]}>{DIFFICULTY_LABELS[quiz.difficulty]}</Badge>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: 'questions',
      header: 'Số câu',
      align: 'center',
      render: (quiz) => <span className="text-xs text-slate-500 dark:text-slate-400">{quiz.questionIds.length}</span>,
    },
    {
      key: 'time',
      header: 'Thời gian',
      align: 'center',
      render: (quiz) => (
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {quiz.timeLimitMinutes ? `${quiz.timeLimitMinutes}′` : '—'}
        </span>
      ),
    },
    {
      key: 'attempts',
      header: 'Lượt làm',
      align: 'center',
      render: (quiz) => <span className="text-xs text-slate-500 dark:text-slate-400">{quiz.maxAttempts}</span>,
    },
    {
      key: 'passing',
      header: 'Điểm đạt',
      align: 'center',
      render: (quiz) => <span className="text-xs text-slate-500 dark:text-slate-400">{quiz.passingScore}%</span>,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (quiz) => <Badge variant={STATUS_META[quiz.status].variant}>{STATUS_META[quiz.status].label}</Badge>,
    },
    {
      key: 'created',
      header: 'Người tạo · Ngày',
      render: (quiz) => (
        <div className="text-xs text-slate-500 dark:text-slate-400">
          <p>{quiz.createdByName}</p>
          <p>{formatDate(quiz.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (quiz) => (
        <Dropdown
          trigger={
            <Button variant="ghost" size="sm" aria-label="Hành động">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          }
          items={[
            { id: 'edit', label: 'Sửa Quiz', icon: <Pencil className="h-4 w-4" />, onClick: () => openEdit(quiz) },
            {
              id: 'publish',
              label: 'Phát hành',
              icon: <Send className="h-4 w-4" />,
              disabled: quiz.status === 'published',
              onClick: () => void changeStatus(quiz, 'published'),
            },
            {
              id: 'archive',
              label: 'Lưu trữ',
              icon: <Archive className="h-4 w-4" />,
              disabled: quiz.status === 'archived',
              onClick: () => void changeStatus(quiz, 'archived'),
            },
            {
              id: 'delete',
              label: 'Xóa Quiz',
              icon: <Trash2 className="h-4 w-4" />,
              danger: true,
              dividerBefore: true,
              onClick: () => setPendingDelete(quiz),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Quản lý Quiz"
        description="Tạo và điều phối toàn bộ Quiz toàn hệ thống, cấu hình thời gian, lượt làm và điểm đạt."
        badge={<Badge variant="primary">{items.length} Quiz</Badge>}
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            Tạo Quiz
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Tổng Quiz" value={items.length} icon={<HelpCircle className="h-4 w-4" />} description="Toàn hệ thống" />
        <StatTile label="Đã phát hành" value={statusCounts.published} icon={<Send className="h-4 w-4" />} description="Đang mở cho lớp" />
        <StatTile label="Bản nháp" value={statusCounts.draft} icon={<Pencil className="h-4 w-4" />} description="Chưa phát hành" />
        <StatTile label="Lưu trữ" value={statusCounts.archived} icon={<Archive className="h-4 w-4" />} description="Đã đóng" />
      </div>

      <div className="space-y-4">
        <Tabs
          items={STATUS_TABS.map((tab) => ({
            id: tab.id,
            label: tab.label,
            badge: tab.id === 'all' ? items.length : statusCounts[tab.id],
          }))}
          activeTab={statusTab}
          onChange={(id) => {
            setStatusTab(id as 'all' | Quiz['status']);
            setPage(1);
          }}
        />
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Tìm theo tiêu đề, mô tả, người tạo..."
        />
      </div>

      {error ? (
        <ErrorState description={error} onRetry={() => void reload()} />
      ) : isLoading ? (
        <TableSkeleton rows={5} />
      ) : (
        <div className="space-y-4">
          <Table
            columns={columns}
            data={paged}
            rowKey={(row) => row.id}
            emptyTitle="Chưa có Quiz nào"
            emptyDescription="Tạo Quiz đầu tiên để giao cho các lớp học phần."
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
          />
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editTarget ? 'Sửa Quiz' : 'Tạo Quiz mới'}
        description="Cấu hình nội dung, câu hỏi và quy tắc làm bài."
        size="xl"
        footer={
          <>
            <Button variant="ghost" onClick={() => setFormOpen(false)}>
              Hủy
            </Button>
            <Button leftIcon={<CheckCircle2 className="h-4 w-4" />} onClick={() => void submitForm()}>
              {editTarget ? 'Lưu thay đổi' : 'Tạo Quiz'}
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 px-3.5 py-2.5 text-sm text-rose-600 dark:border-rose-900/60 dark:bg-rose-950/20 dark:text-rose-400">
              {formError}
            </div>
          )}

          <Input
            label="Tiêu đề"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="Ví dụ: Unit Quiz — Skimming & Scanning"
          />
          <div className="space-y-1.5">
            <label htmlFor="quiz-desc" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Mô tả
            </label>
            <textarea
              id="quiz-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
              placeholder="Mô tả ngắn về mục tiêu của Quiz..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Chế độ"
              value={form.mode}
              onChange={(e) => setForm((prev) => ({ ...prev, mode: e.target.value as QuizMode }))}
              options={(Object.keys(MODE_LABELS) as QuizMode[]).map((key) => ({ value: key, label: MODE_LABELS[key] }))}
            />
            <Select
              label="Loại câu hỏi"
              value={form.questionType}
              onChange={(e) => setForm((prev) => ({ ...prev, questionType: e.target.value as QuestionType | 'mixed' }))}
              options={[
                { value: 'mixed', label: 'Tổng hợp' },
                ...(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((key) => ({
                  value: key,
                  label: QUESTION_TYPE_LABELS[key],
                })),
              ]}
            />
            <Select
              label="Độ khó"
              value={form.difficulty}
              onChange={(e) => setForm((prev) => ({ ...prev, difficulty: e.target.value as Difficulty }))}
              options={(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((key) => ({
                value: key,
                label: DIFFICULTY_LABELS[key],
              }))}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Thời gian (phút)"
              type="number"
              min={0}
              value={form.timeLimitMinutes}
              onChange={(e) => setForm((prev) => ({ ...prev, timeLimitMinutes: e.target.value }))}
            />
            <Input
              label="Số lượt làm tối đa"
              type="number"
              min={1}
              value={form.maxAttempts}
              onChange={(e) => setForm((prev) => ({ ...prev, maxAttempts: e.target.value }))}
            />
            <Input
              label="Điểm đạt (%)"
              type="number"
              min={0}
              max={100}
              value={form.passingScore}
              onChange={(e) => setForm((prev) => ({ ...prev, passingScore: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { key: 'allowRetry', label: 'Cho phép làm lại' },
              { key: 'showAnswers', label: 'Hiển thị đáp án' },
            ].map((option) => (
              <label
                key={option.key}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-200"
              >
                <input
                  type="checkbox"
                  checked={option.key === 'allowRetry' ? form.allowRetry : form.showAnswers}
                  onChange={(e) =>
                    setForm((prev) =>
                      option.key === 'allowRetry'
                        ? { ...prev, allowRetry: e.target.checked }
                        : { ...prev, showAnswers: e.target.checked }
                    )
                  }
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                {option.label}
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Câu hỏi đã duyệt ({form.questionIds.length} đã chọn)
                </p>
              </div>
              <SearchInput
                value={questionSearch}
                onChange={setQuestionSearch}
                inputSize="sm"
                placeholder="Tìm câu hỏi..."
                containerClassName="mb-2"
              />
              <div className="eh-scrollbar max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-slate-800">
                {filteredQuestionOptions.length === 0 ? (
                  <p className="px-2 py-4 text-center text-xs text-slate-400">Không có câu hỏi phù hợp.</p>
                ) : (
                  filteredQuestionOptions.map((q) => (
                    <label
                      key={q.id}
                      className="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <input
                        type="checkbox"
                        checked={form.questionIds.includes(q.id)}
                        onChange={() => toggleQuestion(q.id)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                          {q.id} · {q.topic}
                        </span>
                        <span className="block truncate text-xs text-slate-400">{q.content.replace(/<[^>]*>/g, '')}</span>
                      </span>
                    </label>
                  ))
                )}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                Giao cho lớp ({form.classIds.length} đã chọn)
              </p>
              <div className="eh-scrollbar max-h-[288px] space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-slate-800">
                {classes.map((cls) => (
                  <label
                    key={cls.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <input
                      type="checkbox"
                      checked={form.classIds.includes(cls.id)}
                      onChange={() => toggleClass(cls.id)}
                      className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">{cls.code}</span>
                      <span className="block truncate text-xs text-slate-400">{cls.name}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmationDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void handleDelete()}
        title="Xóa Quiz?"
        description={
          pendingDelete
            ? `Quiz "${pendingDelete.title}" sẽ bị xóa khỏi hệ thống. Thao tác được ghi nhận vào nhật ký.`
            : undefined
        }
        confirmLabel="Xóa Quiz"
        variant="danger"
      />
    </div>
  );
}
