import { useEffect, useMemo, useState } from 'react';
import {
  Lock,
  MoreVertical,
  Pencil,
  Trash2,
  Unlock,
  UserPlus,
} from 'lucide-react';
import { PageHeader } from '@/components/common';
import {
  Avatar,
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
  type BadgeVariant,
  type TableColumn,
} from '@/components/ui';
import { ROLE_META } from '@/config/constants';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import { pushAuditLog, uid, userRepository } from '@/repositories';
import {
  ACCOUNT_STATUS_LABELS,
  type AccountStatus,
  type ManagedUser,
  type UserRole,
} from '@/types';

const PAGE_SIZE = 8;

const STATUS_VARIANT: Record<AccountStatus, BadgeVariant> = {
  active: 'success',
  locked: 'danger',
  pending: 'warning',
};

const ONLINE_LABEL: Record<ManagedUser['onlineStatus'], string> = {
  online: 'Đang trực tuyến',
  busy: 'Đang bận',
  offline: 'Ngoại tuyến',
};

interface UserForm {
  name: string;
  email: string;
  role: UserRole;
  department: string;
  className: string;
  status: AccountStatus;
}

const EMPTY_FORM: UserForm = {
  name: '',
  email: '',
  role: 'STUDENT',
  department: '',
  className: '',
  status: 'pending',
};

function codePrefix(role: UserRole): string {
  if (role === 'ADMIN') return 'ADM';
  if (role === 'TEACHER') return 'GV';
  return 'SV';
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return `${date.toLocaleDateString('vi-VN')} · ${date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export function UserManagementPage() {
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { showToast } = useToast();
  const { items, isLoading, error, reload, create, update, remove } =
    useCollection(userRepository);

  const [tab, setTab] = useState<'all' | UserRole>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AccountStatus>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ManagedUser | null>(null);
  const [form, setForm] = useState<UserForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ManagedUser | null>(null);

  useEffect(() => {
    setPage(1);
  }, [tab, statusFilter, query]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return items.filter((item) => {
      if (tab !== 'all' && item.role !== tab) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!normalized) return true;
      return (
        item.name.toLowerCase().includes(normalized) ||
        item.email.toLowerCase().includes(normalized) ||
        item.code.toLowerCase().includes(normalized)
      );
    });
  }, [items, tab, statusFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const roleCounts = useMemo(
    () => ({
      all: items.length,
      STUDENT: items.filter((item) => item.role === 'STUDENT').length,
      TEACHER: items.filter((item) => item.role === 'TEACHER').length,
      ADMIN: items.filter((item) => item.role === 'ADMIN').length,
    }),
    [items]
  );

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (target: ManagedUser) => {
    setEditing(target);
    setForm({
      name: target.name,
      email: target.email,
      role: target.role,
      department: target.department,
      className: target.className ?? '',
      status: target.status,
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      showToast({ variant: 'warning', title: 'Thiếu thông tin', description: 'Vui lòng nhập họ tên và email.' });
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        const roleChanged = editing.role !== form.role;
        await update(editing.id, {
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
          department: form.department.trim(),
          className: form.className.trim() || undefined,
          status: form.status,
        });
        pushAuditLog({
          actor: actorName,
          actorRole: actorRoleLabel,
          action: roleChanged ? 'role_change' : 'update',
          entity: 'Người dùng',
          entityId: editing.id,
          summary: roleChanged
            ? `Đổi vai trò tài khoản "${form.name.trim()}" sang ${ROLE_META[form.role].shortLabel}.`
            : `Cập nhật thông tin tài khoản "${form.name.trim()}".`,
        });
        showToast({
          variant: 'success',
          title: 'Đã cập nhật tài khoản',
          description: form.name.trim(),
        });
      } else {
        const nowIso = new Date().toISOString();
        const newUser: ManagedUser = {
          id: uid('usr'),
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
          code: `${codePrefix(form.role)}-${Date.now().toString(36).slice(-4).toUpperCase()}`,
          department: form.department.trim() || 'Chưa phân khoa',
          className: form.className.trim() || undefined,
          status: form.status,
          onlineStatus: 'offline',
          lastActiveIso: nowIso,
          createdAt: nowIso,
        };
        await create(newUser);
        pushAuditLog({
          actor: actorName,
          actorRole: actorRoleLabel,
          action: 'create',
          entity: 'Người dùng',
          entityId: newUser.id,
          summary: `Tạo tài khoản ${ROLE_META[form.role].shortLabel} "${newUser.name}".`,
        });
        showToast({
          variant: 'success',
          title: 'Đã tạo tài khoản',
          description: newUser.name,
        });
      }
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const toggleLock = async (target: ManagedUser) => {
    const locked = target.status === 'active';
    await update(target.id, { status: locked ? 'locked' : 'active' });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: locked ? 'lock' : 'unlock',
      entity: 'Người dùng',
      entityId: target.id,
      summary: `${locked ? 'Khóa' : 'Mở khóa'} tài khoản "${target.name}".`,
    });
    showToast({
      variant: locked ? 'warning' : 'success',
      title: locked ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản',
      description: target.name,
    });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    await remove(target.id);
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'delete',
      entity: 'Người dùng',
      entityId: target.id,
      summary: `Xóa tài khoản "${target.name}" khỏi hệ thống.`,
    });
    showToast({ variant: 'success', title: 'Đã xóa tài khoản', description: target.name });
    setDeleteTarget(null);
  };

  const columns: TableColumn<ManagedUser>[] = [
    {
      key: 'name',
      header: 'Người dùng',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} src={row.avatarUrl} status={row.onlineStatus} size="md" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
              {row.name}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{row.code}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (row) => (
        <span className="text-sm text-slate-600 dark:text-slate-300">{row.email}</span>
      ),
    },
    {
      key: 'role',
      header: 'Vai trò',
      render: (row) => (
        <Badge variant={ROLE_META[row.role].badgeVariant}>{ROLE_META[row.role].shortLabel}</Badge>
      ),
    },
    {
      key: 'department',
      header: 'Đơn vị',
      render: (row) => (
        <span className="text-sm text-slate-600 dark:text-slate-300">{row.department}</span>
      ),
    },
    {
      key: 'className',
      header: 'Lớp',
      render: (row) => (
        <span className="text-sm text-slate-600 dark:text-slate-300">
          {row.className ?? '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) => (
        <Badge variant={STATUS_VARIANT[row.status]} dot>
          {ACCOUNT_STATUS_LABELS[row.status]}
        </Badge>
      ),
    },
    {
      key: 'onlineStatus',
      header: 'Hoạt động',
      render: (row) => (
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {ONLINE_LABEL[row.onlineStatus]}
        </span>
      ),
    },
    {
      key: 'lastActive',
      header: 'Truy cập cuối',
      render: (row) => (
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {formatDate(row.lastActiveIso)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (row) => (
        <Dropdown
          trigger={
            <Button variant="ghost" size="sm" aria-label="Thao tác tài khoản">
              <MoreVertical className="h-4 w-4" />
            </Button>
          }
          items={[
            {
              id: 'edit',
              label: 'Sửa thông tin',
              icon: <Pencil className="h-4 w-4" />,
              onClick: () => openEdit(row),
            },
            {
              id: 'lock',
              label: row.status === 'active' ? 'Khóa tài khoản' : 'Mở khóa tài khoản',
              icon:
                row.status === 'active' ? (
                  <Lock className="h-4 w-4" />
                ) : (
                  <Unlock className="h-4 w-4" />
                ),
              onClick: () => void toggleLock(row),
            },
            {
              id: 'delete',
              label: 'Xóa tài khoản',
              icon: <Trash2 className="h-4 w-4" />,
              danger: true,
              dividerBefore: true,
              onClick: () => setDeleteTarget(row),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Quản lý người dùng"
        description="Quản lý toàn bộ tài khoản sinh viên, giảng viên và quản trị viên trên hệ thống."
        badge={<Badge variant="primary">{items.length} tài khoản</Badge>}
        actions={
          <Button leftIcon={<UserPlus className="h-4 w-4" />} onClick={openCreate}>
            Thêm người dùng
          </Button>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          items={[
            { id: 'all', label: 'Tất cả', badge: roleCounts.all },
            { id: 'STUDENT', label: 'Sinh viên', badge: roleCounts.STUDENT },
            { id: 'TEACHER', label: 'Giảng viên', badge: roleCounts.TEACHER },
            { id: 'ADMIN', label: 'Quản trị', badge: roleCounts.ADMIN },
          ]}
          activeTab={tab}
          onChange={(id) => setTab(id as 'all' | UserRole)}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="w-full sm:w-64">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Tìm theo tên, email, mã..."
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              aria-label="Lọc theo trạng thái"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as 'all' | AccountStatus)
              }
              options={[
                { value: 'all', label: 'Mọi trạng thái' },
                { value: 'active', label: ACCOUNT_STATUS_LABELS.active },
                { value: 'locked', label: ACCOUNT_STATUS_LABELS.locked },
                { value: 'pending', label: ACCOUNT_STATUS_LABELS.pending },
              ]}
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <ErrorState description={error} onRetry={() => void reload()} />
      ) : (
        <>
          <Table
            columns={columns}
            data={paged}
            rowKey={(row) => row.id}
            emptyTitle="Không tìm thấy tài khoản"
            emptyDescription="Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm."
          />
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
          />
        </>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Sửa tài khoản' : 'Thêm người dùng'}
        description={
          editing
            ? 'Cập nhật thông tin và vai trò của tài khoản.'
            : 'Tạo tài khoản mới cho sinh viên, giảng viên hoặc quản trị viên.'
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setFormOpen(false)} disabled={saving}>
              Hủy
            </Button>
            <Button onClick={() => void handleSave()} loading={saving}>
              {editing ? 'Lưu thay đổi' : 'Tạo tài khoản'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Họ và tên"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Nguyễn Văn A"
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            placeholder="email@univ.edu.vn"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Vai trò"
              value={form.role}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, role: event.target.value as UserRole }))
              }
              options={[
                { value: 'STUDENT', label: ROLE_META.STUDENT.label },
                { value: 'TEACHER', label: ROLE_META.TEACHER.label },
                { value: 'ADMIN', label: ROLE_META.ADMIN.label },
              ]}
            />
            <Select
              label="Trạng thái"
              value={form.status}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, status: event.target.value as AccountStatus }))
              }
              options={[
                { value: 'active', label: ACCOUNT_STATUS_LABELS.active },
                { value: 'locked', label: ACCOUNT_STATUS_LABELS.locked },
                { value: 'pending', label: ACCOUNT_STATUS_LABELS.pending },
              ]}
            />
          </div>
          <Input
            label="Đơn vị / Khoa"
            value={form.department}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, department: event.target.value }))
            }
            placeholder="Khoa Công nghệ Thông tin · K22"
          />
          <Input
            label="Lớp học phần"
            value={form.className}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, className: event.target.value }))
            }
            placeholder="ENG101-A (để trống nếu không thuộc lớp)"
          />
        </div>
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        title="Xóa tài khoản"
        description={
          deleteTarget
            ? `Tài khoản "${deleteTarget.name}" sẽ bị xóa khỏi hệ thống. Hành động này không thể hoàn tác.`
            : ''
        }
        confirmLabel="Xóa"
        variant="danger"
      />
    </div>
  );
}
