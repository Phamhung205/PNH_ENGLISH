import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Plus, Trash2 } from 'lucide-react';
import { PageHeader, SectionHeader } from '@/components/common';
import {
  Badge,
  Button,
  ConfirmationDialog,
  ErrorState,
  Input,
  Modal,
  Select,
  Table,
  TableSkeleton,
  Tabs,
} from '@/components/ui';
import type { BadgeVariant, TableColumn } from '@/components/ui';
import { useToast } from '@/hooks/useToast';
import { useCollection } from '@/hooks/useCollection';
import { useAuth } from '@/contexts/AuthContext';
import {
  classRepository,
  examRepository,
  pushAuditLog,
  quizRepository,
  writingTaskRepository,
} from '@/repositories';
import { WRITING_TYPE_LABELS } from '@/types';
import type { Quiz } from '@/types';

type AssignmentKind = 'quiz' | 'exam' | 'writing';

const KIND_LABELS: Record<AssignmentKind, string> = {
  quiz: 'Quiz',
  exam: 'Đề thi',
  writing: 'Writing',
};

const KIND_VARIANTS: Record<AssignmentKind, BadgeVariant> = {
  quiz: 'primary',
  exam: 'cyan',
  writing: 'warning',
};

const STATUS_LABELS: Record<'draft' | 'published' | 'archived', string> = {
  draft: 'Bản nháp',
  published: 'Đã giao',
  archived: 'Lưu trữ',
};

const STATUS_VARIANTS: Record<'draft' | 'published' | 'archived', BadgeVariant> = {
  draft: 'default',
  published: 'success',
  archived: 'outline',
};

interface AssignmentRow {
  key: string;
  kind: AssignmentKind;
  title: string;
  description: string;
  classIds: string[];
  statusLabel: string;
  statusVariant: BadgeVariant;
  studentCount: number;
  meta: string;
}

export function AssignmentListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, role } = useAuth();
  const teacherName = user?.name ?? 'Người dùng';
  const actorRoleLabel = role === 'ADMIN' ? 'Quản trị viên' : 'Giảng viên';

  const quizzes = useCollection(quizRepository);
  const exams = useCollection(examRepository);
  const tasks = useCollection(writingTaskRepository);
  const classes = useCollection(classRepository);

  const [tab, setTab] = useState<'all' | AssignmentKind>('all');
  const [query, setQuery] = useState('');
  const [editRow, setEditRow] = useState<AssignmentRow | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState<Quiz['status']>('draft');
  const [deleteRow, setDeleteRow] = useState<AssignmentRow | null>(null);
  const [saving, setSaving] = useState(false);

  const classById = useMemo(
    () => new Map(classes.items.map((cls) => [cls.id, cls])),
    [classes.items]
  );

  const rows: AssignmentRow[] = useMemo(() => {
    const countStudents = (classIds: string[]) =>
      classIds.reduce((sum, id) => sum + (classById.get(id)?.memberCount ?? 0), 0);

    const quizRows: AssignmentRow[] = quizzes.items.map((quiz) => ({
      key: quiz.id,
      kind: 'quiz',
      title: quiz.title,
      description: quiz.description,
      classIds: quiz.classIds,
      statusLabel: STATUS_LABELS[quiz.status],
      statusVariant: STATUS_VARIANTS[quiz.status],
      studentCount: countStudents(quiz.classIds),
      meta: `${quiz.questionIds.length} câu · ${quiz.timeLimitMinutes ?? '—'} phút`,
    }));

    const examRows: AssignmentRow[] = exams.items.map((exam) => ({
      key: exam.id,
      kind: 'exam',
      title: exam.title,
      description: exam.description,
      classIds: exam.classIds,
      statusLabel: STATUS_LABELS[exam.status],
      statusVariant: STATUS_VARIANTS[exam.status],
      studentCount: countStudents(exam.classIds),
      meta: `${exam.durationMinutes} phút · ${exam.questionIds.length} câu`,
    }));

    const taskRows: AssignmentRow[] = tasks.items.map((task) => ({
      key: task.id,
      kind: 'writing',
      title: task.title,
      description: task.prompt,
      classIds: task.classId ? [task.classId] : [],
      statusLabel: task.source === 'assignment' ? 'Đã giao' : 'Luyện tập',
      statusVariant: task.source === 'assignment' ? 'success' : 'outline',
      studentCount: countStudents(task.classId ? [task.classId] : []),
      meta: `${WRITING_TYPE_LABELS[task.type]} · ${task.minWords}–${task.maxWords} từ`,
    }));

    return [...quizRows, ...examRows, ...taskRows];
  }, [quizzes.items, exams.items, tasks.items, classById]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (tab !== 'all' && row.kind !== tab) return false;
      if (!normalized) return true;
      return (
        row.title.toLowerCase().includes(normalized) ||
        row.description.toLowerCase().includes(normalized)
      );
    });
  }, [rows, tab, query]);

  const isLoading = quizzes.isLoading || exams.isLoading || tasks.isLoading || classes.isLoading;
  const error = quizzes.error || exams.error || tasks.error || classes.error;

  const reloadAll = () => {
    void quizzes.reload();
    void exams.reload();
    void tasks.reload();
    void classes.reload();
  };

  const openEdit = (row: AssignmentRow) => {
    setEditRow(row);
    setEditTitle(row.title);
    setEditDescription(row.description);
    setEditStatus(row.kind === 'writing' ? 'draft' : 'published');
    if (row.kind === 'quiz') {
      const quiz = quizzes.items.find((item) => item.id === row.key);
      if (quiz) setEditStatus(quiz.status);
    } else if (row.kind === 'exam') {
      const exam = exams.items.find((item) => item.id === row.key);
      if (exam) setEditStatus(exam.status);
    }
  };

  const handleSave = async () => {
    if (!editRow || !editTitle.trim()) return;
    setSaving(true);
    try {
      if (editRow.kind === 'quiz') {
        await quizzes.update(editRow.key, { title: editTitle.trim(), description: editDescription.trim(), status: editStatus });
      } else if (editRow.kind === 'exam') {
        await exams.update(editRow.key, { title: editTitle.trim(), description: editDescription.trim(), status: editStatus });
      } else {
        await tasks.update(editRow.key, { title: editTitle.trim(), prompt: editDescription.trim() });
      }
      pushAuditLog({
        actor: teacherName,
        actorRole: actorRoleLabel,
        action: 'update',
        entity: KIND_LABELS[editRow.kind],
        entityId: editRow.key,
        summary: `Cập nhật bài tập "${editTitle.trim()}"`,
      });
      showToast({ variant: 'success', title: 'Đã lưu bài tập', description: editTitle.trim() });
      setEditRow(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteRow) return;
    setSaving(true);
    try {
      if (deleteRow.kind === 'quiz') await quizzes.remove(deleteRow.key);
      else if (deleteRow.kind === 'exam') await exams.remove(deleteRow.key);
      else await tasks.remove(deleteRow.key);

      pushAuditLog({
        actor: teacherName,
        actorRole: actorRoleLabel,
        action: 'delete',
        entity: KIND_LABELS[deleteRow.kind],
        entityId: deleteRow.key,
        summary: `Xóa bài tập "${deleteRow.title}"`,
      });
      showToast({ variant: 'success', title: 'Đã xóa bài tập', description: deleteRow.title });
      setDeleteRow(null);
    } finally {
      setSaving(false);
    }
  };

  const columns: TableColumn<AssignmentRow>[] = [
    {
      key: 'title',
      header: 'Bài tập',
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
            {row.title}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{row.meta}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Loại',
      render: (row) => (
        <Badge variant={KIND_VARIANTS[row.kind]} size="sm">
          {KIND_LABELS[row.kind]}
        </Badge>
      ),
    },
    {
      key: 'classes',
      header: 'Lớp',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.classIds.length === 0 ? (
            <span className="text-xs text-slate-400 dark:text-slate-500">Chưa gán lớp</span>
          ) : (
            row.classIds.map((id) => (
              <Badge key={id} variant="outline" size="sm">
                {classById.get(id)?.code ?? id}
              </Badge>
            ))
          )}
        </div>
      ),
    },
    {
      key: 'students',
      header: 'Sinh viên',
      align: 'center',
      render: (row) => <span className="text-sm">{row.studentCount}</span>,
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) => (
        <Badge variant={row.statusVariant} size="sm" dot>
          {row.statusLabel}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Thao tác',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Eye className="h-3.5 w-3.5" />}
            onClick={() => openEdit(row)}
          >
            Xem / Sửa
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDeleteRow(row)}
            className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
            aria-label="Xóa bài tập"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Bài tập đã giao"
        description="Tổng hợp Quiz, Đề thi và Writing Task đã giao cho các lớp phụ trách."
        badge={<Badge variant="primary">{rows.length} bài tập</Badge>}
        actions={
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => navigate('/teacher/assignments/create')}
          >
            Tạo bài tập
          </Button>
        }
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          items={[
            { id: 'all', label: 'Tất cả', badge: rows.length },
            { id: 'quiz', label: 'Quiz', badge: quizzes.items.length },
            { id: 'exam', label: 'Đề thi', badge: exams.items.length },
            { id: 'writing', label: 'Writing', badge: tasks.items.length },
          ]}
          activeTab={tab}
          onChange={(id) => setTab(id as 'all' | AssignmentKind)}
          variant="pills"
        />
        <div className="w-full lg:max-w-xs">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm bài tập..."
          />
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <ErrorState
          title="Không thể tải danh sách bài tập"
          description={error}
          errorCode="ASSIGNMENT_LIST_ERROR"
          onRetry={reloadAll}
        />
      ) : (
        <Table
          columns={columns}
          data={filtered}
          rowKey={(row) => `${row.kind}-${row.key}`}
          emptyTitle="Chưa có bài tập"
          emptyDescription="Chưa có bài tập nào khớp với bộ lọc hiện tại."
        />
      )}

      <Modal
        open={Boolean(editRow)}
        onClose={() => setEditRow(null)}
        title={editRow ? `Chi tiết ${KIND_LABELS[editRow.kind]}` : ''}
        description="Chỉnh sửa thông tin bài tập và lưu lại vào hệ thống."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditRow(null)} disabled={saving}>
              Hủy
            </Button>
            <Button variant="primary" onClick={() => void handleSave()} loading={saving} disabled={!editTitle.trim()}>
              Lưu thay đổi
            </Button>
          </>
        }
      >
        {editRow && (
          <div className="space-y-4">
            <Input
              label="Tiêu đề"
              value={editTitle}
              onChange={(event) => setEditTitle(event.target.value)}
            />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                {editRow.kind === 'writing' ? 'Đề bài (prompt)' : 'Mô tả'}
              </label>
              <textarea
                value={editDescription}
                onChange={(event) => setEditDescription(event.target.value)}
                rows={4}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
              />
            </div>
            {editRow.kind !== 'writing' && (
              <Select
                label="Trạng thái"
                value={editStatus}
                onChange={(event) => setEditStatus(event.target.value as Quiz['status'])}
                options={[
                  { value: 'draft', label: 'Bản nháp' },
                  { value: 'published', label: 'Đã giao' },
                  { value: 'archived', label: 'Lưu trữ' },
                ]}
              />
            )}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
              <p className="eh-eyebrow mb-1">Thông tin</p>
              <p>
                Lớp áp dụng:{' '}
                {editRow.classIds.length
                  ? editRow.classIds.map((id) => classById.get(id)?.code ?? id).join(', ')
                  : 'Chưa gán lớp'}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteRow)}
        onClose={() => setDeleteRow(null)}
        onConfirm={() => void handleDelete()}
        title="Xóa bài tập?"
        description={
          deleteRow
            ? `Bài tập "${deleteRow.title}" sẽ bị xóa khỏi hệ thống. Hành động này không thể hoàn tác.`
            : ''
        }
        confirmLabel="Xóa"
        variant="danger"
        loading={saving}
      />

      <div className="pt-2">
        <SectionHeader
          eyebrow="Gợi ý"
          title="Tạo bài tập mới"
          description="Giao Quiz, Đề thi hoặc Writing Task cho nhiều lớp cùng lúc."
          action={
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => navigate('/teacher/assignments/create')}
            >
              Tạo bài tập
            </Button>
          }
        />
      </div>
    </div>
  );
}
