import { useMemo, useState } from 'react';
import {
  Archive,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  MoreHorizontal,
  Pencil,
  Plus,
  Send,
  Trash2,
  X,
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
import { classRepository, examRepository, pushAuditLog, questionRepository, uid } from '@/repositories';
import { getExamPhase, type Exam } from '@/types';

const PAGE_SIZE = 6;

const STATUS_META: Record<Exam['status'], { label: string; variant: BadgeVariant }> = {
  draft: { label: 'Bản nháp', variant: 'default' },
  published: { label: 'Đã phát hành', variant: 'success' },
  archived: { label: 'Lưu trữ', variant: 'outline' },
};

const PHASE_META: Record<ReturnType<typeof getExamPhase>, { label: string; variant: BadgeVariant }> = {
  upcoming: { label: 'Sắp mở', variant: 'warning' },
  open: { label: 'Đang mở', variant: 'success' },
  closed: { label: 'Đã đóng', variant: 'outline' },
};

interface ExamFormState {
  title: string;
  description: string;
  durationMinutes: string;
  questionIds: string[];
  totalPoints: string;
  maxAttempts: string;
  startAt: string;
  endAt: string;
  autoSubmit: boolean;
  shuffle: boolean;
  showAnswers: boolean;
  rules: string[];
  classIds: string[];
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function isoToLocalInput(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function localInputToIso(value: string): string {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function blankForm(): ExamFormState {
  const start = new Date();
  const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
  return {
    title: '',
    description: '',
    durationMinutes: '60',
    questionIds: [],
    totalPoints: '100',
    maxAttempts: '1',
    startAt: isoToLocalInput(start.toISOString()),
    endAt: isoToLocalInput(end.toISOString()),
    autoSubmit: true,
    shuffle: true,
    showAnswers: false,
    rules: ['Hệ thống tự động nộp bài khi hết thời gian.'],
    classIds: [],
  };
}

function toForm(exam: Exam): ExamFormState {
  return {
    title: exam.title,
    description: exam.description,
    durationMinutes: String(exam.durationMinutes),
    questionIds: exam.questionIds,
    totalPoints: String(exam.totalPoints),
    maxAttempts: String(exam.maxAttempts),
    startAt: isoToLocalInput(exam.startAt),
    endAt: isoToLocalInput(exam.endAt),
    autoSubmit: exam.autoSubmit,
    shuffle: exam.shuffle,
    showAnswers: exam.showAnswers,
    rules: exam.rules,
    classIds: exam.classIds,
  };
}

export function ExamManagementPage() {
  const { showToast } = useToast();
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorId = currentAdmin?.id ?? '';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { items, isLoading, error, reload, create, update, remove } = useCollection(examRepository, {
    sort: (a, b) => b.createdAt.localeCompare(a.createdAt),
  });
  const { items: questions } = useCollection(questionRepository);
  const { items: classes } = useCollection(classRepository);

  const [statusTab, setStatusTab] = useState<'all' | Exam['status']>('all');
  const [phaseFilter, setPhaseFilter] = useState<'all' | ReturnType<typeof getExamPhase>>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Exam | null>(null);
  const [form, setForm] = useState<ExamFormState>(blankForm);
  const [formError, setFormError] = useState('');
  const [questionSearch, setQuestionSearch] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Exam | null>(null);

  const approvedQuestions = useMemo(
    () => questions.filter((q) => q.status === 'Approved' && !q.deleted),
    [questions]
  );

  const statusCounts = useMemo(() => {
    const counts = { draft: 0, published: 0, archived: 0 };
    items.forEach((exam) => {
      counts[exam.status] += 1;
    });
    return counts;
  }, [items]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return items.filter((exam) => {
      if (statusTab !== 'all' && exam.status !== statusTab) return false;
      if (phaseFilter !== 'all' && getExamPhase(exam) !== phaseFilter) return false;
      if (keyword) {
        const haystack = `${exam.title} ${exam.description} ${exam.createdByName}`.toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      return true;
    });
  }, [items, statusTab, phaseFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage]
  );

  const filteredQuestionOptions = useMemo(() => {
    const keyword = questionSearch.trim().toLowerCase();
    if (!keyword) return approvedQuestions;
    return approvedQuestions.filter((q) => `${q.id} ${q.content} ${q.topic}`.toLowerCase().includes(keyword));
  }, [approvedQuestions, questionSearch]);

  const openCreate = () => {
    setEditTarget(null);
    setForm(blankForm());
    setFormError('');
    setQuestionSearch('');
    setFormOpen(true);
  };

  const openEdit = (exam: Exam) => {
    setEditTarget(exam);
    setForm(toForm(exam));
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

  const updateRule = (index: number, value: string) => {
    setForm((prev) => ({ ...prev, rules: prev.rules.map((rule, i) => (i === index ? value : rule)) }));
  };

  const submitForm = async () => {
    if (!form.title.trim()) {
      setFormError('Vui lòng nhập tiêu đề đề thi.');
      return;
    }
    if (form.questionIds.length === 0) {
      setFormError('Chọn ít nhất một câu hỏi đã duyệt.');
      return;
    }
    const startIso = localInputToIso(form.startAt);
    const endIso = localInputToIso(form.endAt);
    if (!startIso || !endIso) {
      setFormError('Vui lòng chọn thời gian bắt đầu và kết thúc hợp lệ.');
      return;
    }
    if (new Date(startIso) >= new Date(endIso)) {
      setFormError('Thời gian kết thúc phải sau thời gian bắt đầu.');
      return;
    }
    setFormError('');
    const now = new Date().toISOString();
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      durationMinutes: Math.max(1, Number.parseInt(form.durationMinutes, 10) || 1),
      questionIds: form.questionIds,
      totalPoints: Math.max(1, Number.parseInt(form.totalPoints, 10) || 1),
      maxAttempts: Math.max(1, Number.parseInt(form.maxAttempts, 10) || 1),
      startAt: startIso,
      endAt: endIso,
      autoSubmit: form.autoSubmit,
      shuffle: form.shuffle,
      showAnswers: form.showAnswers,
      rules: form.rules.map((rule) => rule.trim()).filter(Boolean),
      classIds: form.classIds,
    };

    if (editTarget) {
      await update(editTarget.id, payload);
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'update',
        entity: 'Đề thi',
        entityId: editTarget.id,
        summary: `Cập nhật đề thi "${payload.title}".`,
      });
      showToast({ variant: 'success', title: 'Đã cập nhật đề thi', description: editTarget.id });
    } else {
      const id = uid('exam');
      const exam: Exam = {
        id,
        ...payload,
        createdBy: actorId,
        createdByName: actorName,
        createdAt: now,
        status: 'draft',
      };
      await create(exam);
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'create',
        entity: 'Đề thi',
        entityId: id,
        summary: `Tạo đề thi "${payload.title}" với ${payload.questionIds.length} câu hỏi.`,
      });
      showToast({ variant: 'success', title: 'Đã tạo đề thi', description: id });
    }
    setFormOpen(false);
  };

  const changeStatus = async (exam: Exam, status: Exam['status']) => {
    await update(exam.id, { status });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'update',
      entity: 'Đề thi',
      entityId: exam.id,
      summary: status === 'published' ? `Phát hành đề thi "${exam.title}".` : `Lưu trữ đề thi "${exam.title}".`,
    });
    showToast({
      variant: status === 'published' ? 'success' : 'info',
      title: status === 'published' ? 'Đã phát hành đề thi' : 'Đã lưu trữ đề thi',
      description: exam.title,
    });
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    const exam = pendingDelete;
    await remove(exam.id);
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'delete',
      entity: 'Đề thi',
      entityId: exam.id,
      summary: `Xóa đề thi "${exam.title}".`,
    });
    showToast({ variant: 'error', title: 'Đã xóa đề thi', description: exam.title });
    setPendingDelete(null);
  };

  const columns: TableColumn<Exam>[] = [
    {
      key: 'title',
      header: 'Tiêu đề',
      render: (exam) => (
        <div className="max-w-[240px]">
          <p className="font-medium text-slate-800 dark:text-slate-100">{exam.title}</p>
          <p className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">{exam.description}</p>
        </div>
      ),
    },
    {
      key: 'duration',
      header: 'Thời lượng',
      align: 'center',
      render: (exam) => <span className="text-xs text-slate-500 dark:text-slate-400">{exam.durationMinutes}′</span>,
    },
    {
      key: 'questions',
      header: 'Số câu',
      align: 'center',
      render: (exam) => <span className="text-xs text-slate-500 dark:text-slate-400">{exam.questionIds.length}</span>,
    },
    {
      key: 'points',
      header: 'Điểm',
      align: 'center',
      render: (exam) => <span className="text-xs text-slate-500 dark:text-slate-400">{exam.totalPoints}</span>,
    },
    {
      key: 'attempts',
      header: 'Lượt làm',
      align: 'center',
      render: (exam) => <span className="text-xs text-slate-500 dark:text-slate-400">{exam.maxAttempts}</span>,
    },
    {
      key: 'phase',
      header: 'Thời gian',
      render: (exam) => {
        const phase = getExamPhase(exam);
        return (
          <div className="space-y-1">
            <Badge variant={PHASE_META[phase].variant}>{PHASE_META[phase].label}</Badge>
            <p className="text-xs text-slate-400">
              {new Date(exam.startAt).toLocaleDateString('vi-VN')} – {new Date(exam.endAt).toLocaleDateString('vi-VN')}
            </p>
          </div>
        );
      },
    },
    {
      key: 'flags',
      header: 'Quy chế',
      render: (exam) => (
        <div className="flex flex-wrap gap-1">
          {exam.autoSubmit && <Badge variant="outline" size="sm">Tự nộp</Badge>}
          {exam.shuffle && <Badge variant="outline" size="sm">Đảo câu</Badge>}
          {exam.showAnswers && <Badge variant="cyan" size="sm">Xem đáp án</Badge>}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (exam) => <Badge variant={STATUS_META[exam.status].variant}>{STATUS_META[exam.status].label}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (exam) => (
        <Dropdown
          trigger={
            <Button variant="ghost" size="sm" aria-label="Hành động">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          }
          items={[
            { id: 'edit', label: 'Sửa đề thi', icon: <Pencil className="h-4 w-4" />, onClick: () => openEdit(exam) },
            {
              id: 'publish',
              label: 'Phát hành',
              icon: <Send className="h-4 w-4" />,
              disabled: exam.status === 'published',
              onClick: () => void changeStatus(exam, 'published'),
            },
            {
              id: 'archive',
              label: 'Lưu trữ',
              icon: <Archive className="h-4 w-4" />,
              disabled: exam.status === 'archived',
              onClick: () => void changeStatus(exam, 'archived'),
            },
            {
              id: 'delete',
              label: 'Xóa đề thi',
              icon: <Trash2 className="h-4 w-4" />,
              danger: true,
              dividerBefore: true,
              onClick: () => setPendingDelete(exam),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Quản lý đề thi"
        description="Quản lý đề thi toàn hệ thống: khung thời gian, quy chế thi, đảo câu hỏi và tự động nộp bài."
        badge={<Badge variant="primary">{items.length} đề thi</Badge>}
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            Tạo đề thi
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Tổng đề thi" value={items.length} icon={<ClipboardCheck className="h-4 w-4" />} description="Toàn hệ thống" />
        <StatTile label="Đã phát hành" value={statusCounts.published} icon={<Send className="h-4 w-4" />} description="Đang mở cho lớp" />
        <StatTile label="Bản nháp" value={statusCounts.draft} icon={<Pencil className="h-4 w-4" />} description="Chưa phát hành" />
        <StatTile label="Lưu trữ" value={statusCounts.archived} icon={<Archive className="h-4 w-4" />} description="Đã đóng" />
      </div>

      <div className="space-y-4">
        <Tabs
          items={[
            { id: 'all', label: 'Tất cả', badge: items.length },
            { id: 'draft', label: 'Bản nháp', badge: statusCounts.draft },
            { id: 'published', label: 'Đã phát hành', badge: statusCounts.published },
            { id: 'archived', label: 'Lưu trữ', badge: statusCounts.archived },
          ]}
          activeTab={statusTab}
          onChange={(id) => {
            setStatusTab(id as 'all' | Exam['status']);
            setPage(1);
          }}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="sm:flex-1">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Tìm theo tiêu đề, mô tả, người tạo..."
            />
          </div>
          <Select
            value={phaseFilter}
            onChange={(e) => {
              setPhaseFilter(e.target.value as 'all' | ReturnType<typeof getExamPhase>);
              setPage(1);
            }}
            containerClassName="w-44"
            options={[
              { value: 'all', label: 'Tất cả giai đoạn' },
              { value: 'upcoming', label: 'Sắp mở' },
              { value: 'open', label: 'Đang mở' },
              { value: 'closed', label: 'Đã đóng' },
            ]}
          />
        </div>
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
            emptyTitle="Chưa có đề thi nào"
            emptyDescription="Tạo đề thi đầu tiên và cấu hình quy chế làm bài."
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
        title={editTarget ? 'Sửa đề thi' : 'Tạo đề thi mới'}
        description="Cấu hình nội dung, câu hỏi và quy chế thi."
        size="xl"
        footer={
          <>
            <Button variant="ghost" onClick={() => setFormOpen(false)}>
              Hủy
            </Button>
            <Button leftIcon={<CheckCircle2 className="h-4 w-4" />} onClick={() => void submitForm()}>
              {editTarget ? 'Lưu thay đổi' : 'Tạo đề thi'}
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
            placeholder="Ví dụ: Midterm Assessment — Academic English"
          />
          <div className="space-y-1.5">
            <label htmlFor="exam-desc" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Mô tả
            </label>
            <textarea
              id="exam-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
              placeholder="Mô tả mục tiêu và phạm vi kiến thức..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Thời lượng (phút)"
              type="number"
              min={1}
              value={form.durationMinutes}
              onChange={(e) => setForm((prev) => ({ ...prev, durationMinutes: e.target.value }))}
            />
            <Input
              label="Tổng điểm"
              type="number"
              min={1}
              value={form.totalPoints}
              onChange={(e) => setForm((prev) => ({ ...prev, totalPoints: e.target.value }))}
            />
            <Input
              label="Số lượt làm tối đa"
              type="number"
              min={1}
              value={form.maxAttempts}
              onChange={(e) => setForm((prev) => ({ ...prev, maxAttempts: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Bắt đầu"
              type="datetime-local"
              value={form.startAt}
              onChange={(e) => setForm((prev) => ({ ...prev, startAt: e.target.value }))}
              leftIcon={<CalendarClock className="h-4 w-4" />}
            />
            <Input
              label="Kết thúc"
              type="datetime-local"
              value={form.endAt}
              onChange={(e) => setForm((prev) => ({ ...prev, endAt: e.target.value }))}
              leftIcon={<CalendarClock className="h-4 w-4" />}
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { key: 'autoSubmit', label: 'Tự động nộp' },
              { key: 'shuffle', label: 'Đảo thứ tự câu' },
              { key: 'showAnswers', label: 'Hiển thị đáp án' },
            ].map((option) => {
              const value =
                option.key === 'autoSubmit'
                  ? form.autoSubmit
                  : option.key === 'shuffle'
                    ? form.shuffle
                    : form.showAnswers;
              return (
                <label
                  key={option.key}
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-200"
                >
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) =>
                      setForm((prev) =>
                        option.key === 'autoSubmit'
                          ? { ...prev, autoSubmit: e.target.checked }
                          : option.key === 'shuffle'
                            ? { ...prev, shuffle: e.target.checked }
                            : { ...prev, showAnswers: e.target.checked }
                      )
                    }
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  {option.label}
                </label>
              );
            })}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Quy chế thi</p>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={() => setForm((prev) => ({ ...prev, rules: [...prev.rules, ''] }))}
              >
                Thêm quy chế
              </Button>
            </div>
            <div className="space-y-2.5">
              {form.rules.map((rule, index) => (
                <div key={index} className="flex items-center gap-2.5">
                  <Input
                    value={rule}
                    onChange={(e) => updateRule(index, e.target.value)}
                    placeholder="Nhập nội dung quy chế..."
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Xóa quy chế"
                    onClick={() => setForm((prev) => ({ ...prev, rules: prev.rules.filter((_, i) => i !== index) }))}
                  >
                    <X className="h-4 w-4 text-rose-500" />
                  </Button>
                </div>
              ))}
              {form.rules.length === 0 && (
                <p className="text-xs text-slate-400">Chưa có quy chế nào. Thêm quy chế để thông báo cho sinh viên.</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                Câu hỏi đã duyệt ({form.questionIds.length} đã chọn)
              </p>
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
        title="Xóa đề thi?"
        description={
          pendingDelete
            ? `Đề thi "${pendingDelete.title}" sẽ bị xóa khỏi hệ thống. Thao tác được ghi nhận vào nhật ký.`
            : undefined
        }
        confirmLabel="Xóa đề thi"
        variant="danger"
      />
    </div>
  );
}
