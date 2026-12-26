import { useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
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
  SearchInput,
  Select,
  Table,
  TableSkeleton,
} from '@/components/ui';
import type { BadgeVariant, TableColumn } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import {
  classRepository,
  pushAuditLog,
  systemNotificationRepository,
  uid,
  userRepository,
} from '@/repositories';
import type { SystemNotification } from '@/types';

type Audience = SystemNotification['audience'];
type NotificationStatus = SystemNotification['status'];

const AUDIENCE_LABELS: Record<Audience, string> = {
  all: 'Toàn hệ thống',
  students: 'Sinh viên',
  teachers: 'Giảng viên',
  class: 'Theo lớp',
};

const STATUS_META: Record<NotificationStatus, { label: string; variant: BadgeVariant }> = {
  draft: { label: 'Bản nháp', variant: 'default' },
  sent: { label: 'Đã gửi', variant: 'success' },
  scheduled: { label: 'Đã lên lịch', variant: 'warning' },
};

const CHANNEL_OPTIONS = ['In-app', 'Email', 'Push'];

interface NotificationFormState {
  title: string;
  message: string;
  audience: Audience;
  classId: string;
  channels: string[];
  status: NotificationStatus;
}

function blankForm(): NotificationFormState {
  return {
    title: '',
    message: '',
    audience: 'all',
    classId: '',
    channels: ['In-app'],
    status: 'draft',
  };
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

export function SystemNotificationPage() {
  const { showToast } = useToast();
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { items, isLoading, error, reload, create, update, remove } = useCollection(systemNotificationRepository, {
    sort: (a, b) => b.sentAt.localeCompare(a.sentAt),
  });
  const { items: users } = useCollection(userRepository);
  const { items: classes } = useCollection(classRepository);

  const [statusFilter, setStatusFilter] = useState<'all' | NotificationStatus>('all');
  const [audienceFilter, setAudienceFilter] = useState<'all' | Audience>('all');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<SystemNotification | null>(null);
  const [form, setForm] = useState<NotificationFormState>(blankForm);
  const [formError, setFormError] = useState('');
  const [pendingDelete, setPendingDelete] = useState<SystemNotification | null>(null);

  const audienceCounts = useMemo(() => {
    const students = users.filter((u) => u.role === 'STUDENT').length;
    const teachers = users.filter((u) => u.role === 'TEACHER').length;
    return { all: users.length, students, teachers };
  }, [users]);

  const computeRecipients = (audience: Audience, classId: string): number => {
    if (audience === 'students') return audienceCounts.students;
    if (audience === 'teachers') return audienceCounts.teachers;
    if (audience === 'class') return classes.find((cls) => cls.id === classId)?.memberCount ?? 0;
    return audienceCounts.all;
  };

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return items.filter((notification) => {
      if (statusFilter !== 'all' && notification.status !== statusFilter) return false;
      if (audienceFilter !== 'all' && notification.audience !== audienceFilter) return false;
      if (keyword) {
        const haystack = `${notification.title} ${notification.message}`.toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      return true;
    });
  }, [items, statusFilter, audienceFilter, search]);

  const openCreate = () => {
    setEditTarget(null);
    setForm(blankForm());
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (notification: SystemNotification) => {
    setEditTarget(notification);
    setForm({
      title: notification.title,
      message: notification.message,
      audience: notification.audience,
      classId: notification.classId ?? '',
      channels: notification.channels,
      status: notification.status,
    });
    setFormError('');
    setFormOpen(true);
  };

  const toggleChannel = (channel: string) => {
    setForm((prev) => ({
      ...prev,
      channels: prev.channels.includes(channel)
        ? prev.channels.filter((item) => item !== channel)
        : [...prev.channels, channel],
    }));
  };

  const submitForm = async () => {
    if (!form.title.trim() || !form.message.trim()) {
      setFormError('Vui lòng nhập tiêu đề và nội dung thông báo.');
      return;
    }
    if (form.audience === 'class' && !form.classId) {
      setFormError('Vui lòng chọn lớp nhận thông báo.');
      return;
    }
    if (form.channels.length === 0) {
      setFormError('Chọn ít nhất một kênh gửi.');
      return;
    }
    setFormError('');
    const now = new Date().toISOString();
    const recipientsCount = computeRecipients(form.audience, form.classId);
    const payload = {
      title: form.title.trim(),
      message: form.message.trim(),
      audience: form.audience,
      classId: form.audience === 'class' ? form.classId : undefined,
      channels: form.channels,
      status: form.status,
      sentAt: form.status === 'scheduled' ? editTarget?.sentAt ?? now : now,
      recipientsCount: form.status === 'draft' ? 0 : Math.max(recipientsCount, 0),
    };

    if (editTarget) {
      await update(editTarget.id, payload);
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'update',
        entity: 'Thông báo',
        entityId: editTarget.id,
        summary: `Cập nhật thông báo hệ thống "${payload.title}".`,
      });
      showToast({ variant: 'success', title: 'Đã cập nhật thông báo' });
    } else {
      const id = uid('sysn');
      await create({ id, ...payload });
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'create',
        entity: 'Thông báo',
        entityId: id,
        summary: `Tạo thông báo hệ thống "${payload.title}" (${AUDIENCE_LABELS[payload.audience]}).`,
      });
      showToast({ variant: 'success', title: 'Đã tạo thông báo', description: id });
    }
    setFormOpen(false);
  };

  const handleSend = async (notification: SystemNotification) => {
    const now = new Date().toISOString();
    const recipientsCount = computeRecipients(notification.audience, notification.classId ?? '');
    await update(notification.id, { status: 'sent', sentAt: now, recipientsCount: Math.max(recipientsCount, 0) });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'update',
      entity: 'Thông báo',
      entityId: notification.id,
      summary: `Gửi thông báo "${notification.title}" tới ${AUDIENCE_LABELS[notification.audience]}.`,
    });
    showToast({ variant: 'success', title: 'Đã gửi thông báo', description: notification.title });
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    const notification = pendingDelete;
    await remove(notification.id);
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'delete',
      entity: 'Thông báo',
      entityId: notification.id,
      summary: `Xóa thông báo hệ thống "${notification.title}".`,
    });
    showToast({ variant: 'error', title: 'Đã xóa thông báo' });
    setPendingDelete(null);
  };

  const columns: TableColumn<SystemNotification>[] = [
    {
      key: 'title',
      header: 'Tiêu đề',
      render: (notification) => (
        <div className="max-w-[280px]">
          <p className="font-medium text-slate-800 dark:text-slate-100">{notification.title}</p>
          <p className="mt-0.5 line-clamp-1 text-xs text-slate-400 dark:text-slate-500">{notification.message}</p>
        </div>
      ),
    },
    {
      key: 'audience',
      header: 'Đối tượng',
      render: (notification) => (
        <div className="space-y-1">
          <Badge variant="outline">{AUDIENCE_LABELS[notification.audience]}</Badge>
          {notification.audience === 'class' && (
            <p className="text-xs text-slate-400">
              {classes.find((cls) => cls.id === notification.classId)?.code ?? notification.classId}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'channels',
      header: 'Kênh gửi',
      render: (notification) => (
        <div className="flex flex-wrap gap-1">
          {notification.channels.map((channel) => (
            <Badge key={channel} variant="cyan" size="sm">
              {channel}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'recipients',
      header: 'Người nhận',
      align: 'center',
      render: (notification) => (
        <span className="text-xs text-slate-500 dark:text-slate-400">{notification.recipientsCount}</span>
      ),
    },
    {
      key: 'sentAt',
      header: 'Ngày gửi',
      render: (notification) => (
        <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(notification.sentAt)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (notification) => (
        <Badge variant={STATUS_META[notification.status].variant}>{STATUS_META[notification.status].label}</Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (notification) => (
        <Dropdown
          trigger={
            <Button variant="ghost" size="sm" aria-label="Hành động">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          }
          items={[
            {
              id: 'edit',
              label: 'Sửa thông báo',
              icon: <Pencil className="h-4 w-4" />,
              onClick: () => openEdit(notification),
            },
            {
              id: 'send',
              label: 'Gửi ngay',
              icon: <Send className="h-4 w-4" />,
              disabled: notification.status === 'sent',
              onClick: () => void handleSend(notification),
            },
            {
              id: 'delete',
              label: 'Xóa thông báo',
              icon: <Trash2 className="h-4 w-4" />,
              danger: true,
              dividerBefore: true,
              onClick: () => setPendingDelete(notification),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Thông báo hệ thống"
        description="Gửi thông báo tới toàn hệ thống, theo vai trò hoặc theo lớp học phần qua nhiều kênh."
        badge={<Badge variant="primary">{items.length} thông báo</Badge>}
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            Tạo thông báo
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Tổng thông báo" value={items.length} icon={<Bell className="h-4 w-4" />} description="Toàn hệ thống" />
        <StatTile label="Đã gửi" value={items.filter((n) => n.status === 'sent').length} icon={<Send className="h-4 w-4" />} description="Hoàn tất" />
        <StatTile label="Đã lên lịch" value={items.filter((n) => n.status === 'scheduled').length} icon={<CheckCircle2 className="h-4 w-4" />} description="Chờ tới giờ" />
        <StatTile label="Bản nháp" value={items.filter((n) => n.status === 'draft').length} icon={<Pencil className="h-4 w-4" />} description="Chưa gửi" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="sm:flex-1">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Tìm theo tiêu đề, nội dung..."
          />
        </div>
        <div className="flex gap-2.5">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | NotificationStatus)}
            containerClassName="w-40"
            options={[
              { value: 'all', label: 'Tất cả trạng thái' },
              { value: 'draft', label: 'Bản nháp' },
              { value: 'scheduled', label: 'Đã lên lịch' },
              { value: 'sent', label: 'Đã gửi' },
            ]}
          />
          <Select
            value={audienceFilter}
            onChange={(e) => setAudienceFilter(e.target.value as 'all' | Audience)}
            containerClassName="w-44"
            options={[
              { value: 'all', label: 'Tất cả đối tượng' },
              ...(Object.keys(AUDIENCE_LABELS) as Audience[]).map((key) => ({
                value: key,
                label: AUDIENCE_LABELS[key],
              })),
            ]}
          />
        </div>
      </div>

      {error ? (
        <ErrorState description={error} onRetry={() => void reload()} />
      ) : isLoading ? (
        <TableSkeleton rows={5} />
      ) : (
        <Table
          columns={columns}
          data={filtered}
          rowKey={(row) => row.id}
          emptyTitle="Chưa có thông báo nào"
          emptyDescription="Tạo thông báo đầu tiên để gửi tới người dùng hệ thống."
        />
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editTarget ? 'Sửa thông báo' : 'Tạo thông báo'}
        description="Soạn nội dung, chọn đối tượng và kênh gửi."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setFormOpen(false)}>
              Hủy
            </Button>
            <Button leftIcon={<CheckCircle2 className="h-4 w-4" />} onClick={() => void submitForm()}>
              {editTarget ? 'Lưu thay đổi' : 'Tạo thông báo'}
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
            placeholder="Ví dụ: Khảo sát giữa kỳ học kỳ 1"
          />
          <div className="space-y-1.5">
            <label htmlFor="notif-message" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Nội dung
            </label>
            <textarea
              id="notif-message"
              rows={4}
              value={form.message}
              onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
              placeholder="Nhập nội dung thông báo..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Đối tượng nhận"
              value={form.audience}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, audience: e.target.value as Audience, classId: '' }))
              }
              options={(Object.keys(AUDIENCE_LABELS) as Audience[]).map((key) => ({
                value: key,
                label: AUDIENCE_LABELS[key],
              }))}
            />
            {form.audience === 'class' && (
              <Select
                label="Lớp nhận"
                value={form.classId}
                onChange={(e) => setForm((prev) => ({ ...prev, classId: e.target.value }))}
                placeholder="Chọn lớp"
                options={classes.map((cls) => ({ value: cls.id, label: `${cls.code} — ${cls.name}` }))}
              />
            )}
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Kênh gửi</p>
            <div className="flex flex-wrap gap-2.5">
              {CHANNEL_OPTIONS.map((channel) => (
                <label
                  key={channel}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm transition-colors ${
                    form.channels.includes(channel)
                      ? 'border-brand-300 bg-brand-50/70 text-brand-700 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-300'
                      : 'border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.channels.includes(channel)}
                    onChange={() => toggleChannel(channel)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  {channel}
                </label>
              ))}
            </div>
          </div>

          <Select
            label="Trạng thái"
            value={form.status}
            onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as NotificationStatus }))}
            helperText="Chọn 'Đã gửi' để gửi ngay, hoặc để 'Bản nháp' để hoàn thiện sau."
            options={[
              { value: 'draft', label: 'Bản nháp' },
              { value: 'scheduled', label: 'Đã lên lịch' },
              { value: 'sent', label: 'Gửi ngay' },
            ]}
          />
        </div>
      </Modal>

      <ConfirmationDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void handleDelete()}
        title="Xóa thông báo?"
        description={
          pendingDelete
            ? `Thông báo "${pendingDelete.title}" sẽ bị xóa khỏi hệ thống. Thao tác được ghi nhận vào nhật ký.`
            : undefined
        }
        confirmLabel="Xóa thông báo"
        variant="danger"
      />
    </div>
  );
}
