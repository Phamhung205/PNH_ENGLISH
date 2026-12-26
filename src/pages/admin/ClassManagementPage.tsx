import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  GraduationCap,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
  UserCog,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/common';
import {
  Avatar,
  Badge,
  Button,
  ConfirmationDialog,
  Dropdown,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  SearchInput,
  Select,
  Table,
  TableSkeleton,
  type TableColumn,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import { classRepository, pushAuditLog, uid, userRepository } from '@/repositories';
import { describeApiError } from '@/services/apiClient';
import { classService } from '@/services/userService';
import type { ManagedClass, ManagedUser } from '@/types';

interface ClassForm {
  code: string;
  name: string;
  semester: string;
  instructorId: string;
  level: string;
  description: string;
}

const EMPTY_FORM: ClassForm = {
  code: '',
  name: '',
  semester: '',
  instructorId: '',
  level: '',
  description: '',
};

export function ClassManagementPage() {
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { showToast } = useToast();
  const classes = useCollection(classRepository);
  const teachers = useCollection(userRepository);

  const [query, setQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [archivedFilter, setArchivedFilter] = useState<'all' | 'open' | 'archived'>('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ManagedClass | null>(null);
  const [form, setForm] = useState<ClassForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [studentsClass, setStudentsClass] = useState<ManagedClass | null>(null);
  const [students, setStudents] = useState<ManagedUser[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState<string | null>(null);
  const [assignClass, setAssignClass] = useState<ManagedClass | null>(null);
  const [assignTeacherId, setAssignTeacherId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ManagedClass | null>(null);

  const teacherList = useMemo(
    () => teachers.items.filter((item) => item.role === 'TEACHER'),
    [teachers.items]
  );

  const teacherOptions = teacherList.map((teacher) => ({
    value: teacher.id,
    label: teacher.name,
  }));

  const semesterOptions = useMemo(() => {
    const unique = Array.from(new Set(classes.items.map((item) => item.semester)));
    return [
      { value: 'all', label: 'Mọi học kỳ' },
      ...unique.map((semester) => ({ value: semester, label: semester })),
    ];
  }, [classes.items]);

  useEffect(() => {
    if (!form.semester && classes.items.length > 0) {
      setForm((prev) => ({ ...prev, semester: classes.items[0].semester }));
    }
  }, [classes.items, form.semester]);

  useEffect(() => {
    if (!studentsClass) {
      setStudents([]);
      setStudentsError(null);
      setStudentsLoading(false);
      return;
    }
    let cancelled = false;
    setStudentsLoading(true);
    setStudentsError(null);
    classService
      .listStudents(studentsClass.id)
      .then((result) => {
        if (!cancelled) setStudents(result);
      })
      .catch((err) => {
        if (!cancelled) {
          setStudents([]);
          setStudentsError(describeApiError(err));
        }
      })
      .finally(() => {
        if (!cancelled) setStudentsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [studentsClass]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return classes.items.filter((item) => {
      if (semesterFilter !== 'all' && item.semester !== semesterFilter) return false;
      if (archivedFilter === 'open' && item.archived) return false;
      if (archivedFilter === 'archived' && !item.archived) return false;
      if (!normalized) return true;
      return (
        item.code.toLowerCase().includes(normalized) ||
        item.name.toLowerCase().includes(normalized) ||
        item.instructor.toLowerCase().includes(normalized)
      );
    });
  }, [classes.items, query, semesterFilter, archivedFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      semester: classes.items[0]?.semester ?? '',
    });
    setFormOpen(true);
  };

  const openEdit = (target: ManagedClass) => {
    setEditing(target);
    setForm({
      code: target.code,
      name: target.name,
      semester: target.semester,
      instructorId: target.instructorId,
      level: target.level,
      description: target.description,
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.code.trim() || !form.name.trim()) {
      showToast({
        variant: 'warning',
        title: 'Thiếu thông tin',
        description: 'Vui lòng nhập mã lớp và tên lớp.',
      });
      return;
    }
    const instructor = teacherList.find((item) => item.id === form.instructorId);
    setSaving(true);
    try {
      if (editing) {
        await classes.update(editing.id, {
          code: form.code.trim(),
          name: form.name.trim(),
          semester: form.semester.trim(),
          level: form.level.trim(),
          description: form.description.trim(),
          instructorId: instructor?.id ?? editing.instructorId,
          instructor: instructor?.name ?? editing.instructor,
        });
        pushAuditLog({
          actor: actorName,
          actorRole: actorRoleLabel,
          action: 'update',
          entity: 'Lớp học',
          entityId: editing.id,
          summary: `Cập nhật lớp "${form.code.trim()}" (${form.name.trim()}).`,
        });
        showToast({ variant: 'success', title: 'Đã cập nhật lớp học', description: form.code.trim() });
      } else {
        const newClass: ManagedClass = {
          id: uid('cls'),
          code: form.code.trim(),
          name: form.name.trim(),
          semester: form.semester.trim() || 'HK1 · 2026–2027',
          instructor: instructor?.name ?? 'Chưa phân công',
          instructorId: instructor?.id ?? '',
          level: form.level.trim() || 'Chưa xếp trình độ',
          memberCount: 0,
          description: form.description.trim(),
          archived: false,
          createdAt: new Date().toISOString(),
        };
        await classes.create(newClass);
        pushAuditLog({
          actor: actorName,
          actorRole: actorRoleLabel,
          action: 'create',
          entity: 'Lớp học',
          entityId: newClass.id,
          summary: `Tạo lớp học phần "${newClass.code}" (${newClass.name}).`,
        });
        showToast({ variant: 'success', title: 'Đã tạo lớp học', description: newClass.code });
      }
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (target: ManagedClass) => {
    const nextArchived = !target.archived;
    await classes.update(target.id, { archived: nextArchived });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'update',
      entity: 'Lớp học',
      entityId: target.id,
      summary: `${nextArchived ? 'Lưu trữ' : 'Khôi phục'} lớp "${target.code}".`,
    });
    showToast({
      variant: nextArchived ? 'warning' : 'success',
      title: nextArchived ? 'Đã lưu trữ lớp' : 'Đã khôi phục lớp',
      description: target.code,
    });
  };

  const handleAssignTeacher = async () => {
    if (!assignClass) return;
    const teacher = teacherList.find((item) => item.id === assignTeacherId);
    if (!teacher) {
      showToast({ variant: 'warning', title: 'Chưa chọn giảng viên' });
      return;
    }
    await classes.update(assignClass.id, {
      instructor: teacher.name,
      instructorId: teacher.id,
    });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'update',
      entity: 'Lớp học',
      entityId: assignClass.id,
      summary: `Gán giảng viên "${teacher.name}" phụ trách lớp "${assignClass.code}".`,
    });
    showToast({
      variant: 'success',
      title: 'Đã gán giảng viên',
      description: `${teacher.name} · ${assignClass.code}`,
    });
    setAssignClass(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    await classes.remove(target.id);
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'delete',
      entity: 'Lớp học',
      entityId: target.id,
      summary: `Xóa lớp "${target.code}" khỏi hệ thống.`,
    });
    showToast({ variant: 'success', title: 'Đã xóa lớp học', description: target.code });
    setDeleteTarget(null);
  };

  const columns: TableColumn<ManagedClass>[] = [
    {
      key: 'code',
      header: 'Mã lớp',
      render: (row) => (
        <span className="font-medium text-slate-900 dark:text-slate-100">{row.code}</span>
      ),
    },
    {
      key: 'name',
      header: 'Tên lớp học phần',
      render: (row) => (
        <div className="min-w-0">
          <p className="text-sm text-slate-700 dark:text-slate-200">{row.name}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{row.description}</p>
        </div>
      ),
    },
    {
      key: 'semester',
      header: 'Học kỳ',
      render: (row) => (
        <span className="text-sm text-slate-600 dark:text-slate-300">{row.semester}</span>
      ),
    },
    {
      key: 'instructor',
      header: 'Giảng viên',
      render: (row) => (
        <span className="text-sm text-slate-600 dark:text-slate-300">{row.instructor}</span>
      ),
    },
    {
      key: 'level',
      header: 'Trình độ',
      render: (row) => <Badge variant="cyan">{row.level}</Badge>,
    },
    {
      key: 'memberCount',
      header: 'Sĩ số',
      align: 'center',
      render: (row) => (
        <span className="text-sm text-slate-700 dark:text-slate-200">{row.memberCount}</span>
      ),
    },
    {
      key: 'archived',
      header: 'Trạng thái',
      render: (row) =>
        row.archived ? (
          <Badge variant="default">Đã lưu trữ</Badge>
        ) : (
          <Badge variant="success" dot>
            Đang mở
          </Badge>
        ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (row) => (
        <Dropdown
          trigger={
            <Button variant="ghost" size="sm" aria-label="Thao tác lớp học">
              <MoreVertical className="h-4 w-4" />
            </Button>
          }
          items={[
            {
              id: 'students',
              label: 'Xem sinh viên',
              icon: <Users className="h-4 w-4" />,
              onClick: () => setStudentsClass(row),
            },
            {
              id: 'assign',
              label: 'Gán giảng viên',
              icon: <UserCog className="h-4 w-4" />,
              onClick: () => {
                setAssignClass(row);
                setAssignTeacherId(row.instructorId);
              },
            },
            {
              id: 'edit',
              label: 'Sửa lớp học',
              icon: <Pencil className="h-4 w-4" />,
              onClick: () => openEdit(row),
            },
            {
              id: 'archive',
              label: row.archived ? 'Khôi phục lớp' : 'Lưu trữ lớp',
              icon: row.archived ? (
                <ArchiveRestore className="h-4 w-4" />
              ) : (
                <Archive className="h-4 w-4" />
              ),
              dividerBefore: true,
              onClick: () => void toggleArchive(row),
            },
            {
              id: 'delete',
              label: 'Xóa lớp học',
              icon: <Trash2 className="h-4 w-4" />,
              danger: true,
              onClick: () => setDeleteTarget(row),
            },
          ]}
        />
      ),
    },
  ];

  const studentsOfSelected: ManagedUser[] = studentsClass ? students : [];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Quản lý lớp học phần"
        description="Quản lý lớp học phần, phân công giảng viên phụ trách và theo dõi danh sách sinh viên."
        badge={<Badge variant="cyan">{classes.items.length} lớp</Badge>}
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            Tạo lớp mới
          </Button>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full lg:max-w-sm">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Tìm theo mã, tên lớp, giảng viên..."
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="w-full sm:w-52">
            <Select
              aria-label="Lọc theo học kỳ"
              value={semesterFilter}
              onChange={(event) => setSemesterFilter(event.target.value)}
              options={semesterOptions}
            />
          </div>
          <div className="w-full sm:w-44">
            <Select
              aria-label="Lọc theo trạng thái lưu trữ"
              value={archivedFilter}
              onChange={(event) =>
                setArchivedFilter(event.target.value as 'all' | 'open' | 'archived')
              }
              options={[
                { value: 'all', label: 'Mọi trạng thái' },
                { value: 'open', label: 'Đang mở' },
                { value: 'archived', label: 'Đã lưu trữ' },
              ]}
            />
          </div>
        </div>
      </div>

      {classes.isLoading ? (
        <TableSkeleton rows={5} />
      ) : classes.error ? (
        <ErrorState description={classes.error} onRetry={() => void classes.reload()} />
      ) : (
        <Table
          columns={columns}
          data={filtered}
          rowKey={(row) => row.id}
          emptyTitle="Không tìm thấy lớp học"
          emptyDescription="Thử thay đổi bộ lọc học kỳ, trạng thái hoặc từ khóa tìm kiếm."
        />
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Sửa lớp học phần' : 'Tạo lớp học phần'}
        description="Thông tin lớp học phần và giảng viên phụ trách."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setFormOpen(false)} disabled={saving}>
              Hủy
            </Button>
            <Button onClick={() => void handleSave()} loading={saving}>
              {editing ? 'Lưu thay đổi' : 'Tạo lớp'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Mã lớp"
              value={form.code}
              onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value }))}
              placeholder="ENG101-A"
            />
            <Input
              label="Học kỳ"
              value={form.semester}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, semester: event.target.value }))
              }
              placeholder="HK1 · 2026–2027"
            />
          </div>
          <Input
            label="Tên lớp học phần"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Academic English Foundation"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Giảng viên phụ trách"
              value={form.instructorId}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, instructorId: event.target.value }))
              }
              options={teacherOptions}
              placeholder="Chọn giảng viên"
            />
            <Input
              label="Trình độ"
              value={form.level}
              onChange={(event) => setForm((prev) => ({ ...prev, level: event.target.value }))}
              placeholder="B1 Intermediate"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Mô tả
            </label>
            <textarea
              value={form.description}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, description: event.target.value }))
              }
              rows={3}
              placeholder="Mô tả ngắn về lớp học phần..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(assignClass)}
        onClose={() => setAssignClass(null)}
        title="Gán giảng viên phụ trách"
        description={assignClass ? `Lớp ${assignClass.code} · ${assignClass.name}` : ''}
        footer={
          <>
            <Button variant="ghost" onClick={() => setAssignClass(null)}>
              Hủy
            </Button>
            <Button leftIcon={<UserCog className="h-4 w-4" />} onClick={() => void handleAssignTeacher()}>
              Gán giảng viên
            </Button>
          </>
        }
      >
        <Select
          label="Giảng viên"
          value={assignTeacherId}
          onChange={(event) => setAssignTeacherId(event.target.value)}
          options={teacherOptions}
          placeholder="Chọn giảng viên"
        />
      </Modal>

      <Modal
        open={Boolean(studentsClass)}
        onClose={() => setStudentsClass(null)}
        title="Danh sách sinh viên"
        description={studentsClass ? `${studentsClass.code} · ${studentsClass.name}` : ''}
        size="lg"
      >
        {studentsLoading ? (
          <TableSkeleton rows={4} />
        ) : studentsError ? (
          <ErrorState
            description={studentsError}
            onRetry={() => {
              if (!studentsClass) return;
              setStudentsLoading(true);
              setStudentsError(null);
              classService
                .listStudents(studentsClass.id)
                .then(setStudents)
                .catch((err) => setStudentsError(describeApiError(err)))
                .finally(() => setStudentsLoading(false));
            }}
          />
        ) : studentsOfSelected.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="h-6 w-6" />}
            title="Lớp chưa có sinh viên"
            description="Lớp học phần này hiện chưa có sinh viên nào được ghi danh."
          />
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {studentsOfSelected.map((student) => (
              <li key={student.id} className="flex items-center gap-3 py-3 first:pt-0">
                <Avatar name={student.name} src={student.avatarUrl} status={student.onlineStatus} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                    {student.name}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {student.code} · {student.email}
                  </p>
                </div>
                <Badge variant="outline" size="sm">
                  {student.department}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        title="Xóa lớp học phần"
        description={
          deleteTarget
            ? `Lớp "${deleteTarget.code} — ${deleteTarget.name}" sẽ bị xóa khỏi hệ thống. Hành động này không thể hoàn tác.`
            : ''
        }
        confirmLabel="Xóa lớp"
        variant="danger"
      />
    </div>
  );
}
