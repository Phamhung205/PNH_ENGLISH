import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Eraser,
  GraduationCap,
  Lock,
  LogIn,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Unlock,
  Upload,
  UserCog,
  XCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PageHeader, StatTile } from '@/components/common';
import {
  Badge,
  Button,
  ConfirmationDialog,
  ErrorState,
  Pagination,
  SearchInput,
  Select,
  Table,
  TableSkeleton,
} from '@/components/ui';
import type { BadgeVariant, TableColumn } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import { auditRepository, pushAuditLog } from '@/repositories';
import { AUDIT_ACTION_LABELS, type AuditAction, type AuditLogEntry } from '@/types';

const PAGE_SIZE = 8;
const KEEP_ON_PRUNE = 50;

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Quản trị',
  TEACHER: 'Giảng viên',
  STUDENT: 'Sinh viên',
};

const ACTION_META: Record<AuditAction, { variant: BadgeVariant; icon: LucideIcon }> = {
  create: { variant: 'primary', icon: Plus },
  update: { variant: 'warning', icon: Pencil },
  delete: { variant: 'danger', icon: Trash2 },
  approve: { variant: 'success', icon: CheckCircle2 },
  reject: { variant: 'danger', icon: XCircle },
  login: { variant: 'default', icon: LogIn },
  role_change: { variant: 'cyan', icon: UserCog },
  lock: { variant: 'danger', icon: Lock },
  unlock: { variant: 'success', icon: Unlock },
  import: { variant: 'cyan', icon: Upload },
  grade: { variant: 'primary', icon: GraduationCap },
};

const ACTION_OPTIONS = (Object.keys(AUDIT_ACTION_LABELS) as AuditAction[]).map((key) => ({
  value: key,
  label: AUDIT_ACTION_LABELS[key],
}));

export function AuditLogPage() {
  const { showToast } = useToast();
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { items, isLoading, error, reload } = useCollection(auditRepository, {
    sort: (a, b) => b.timestampIso.localeCompare(a.timestampIso),
  });

  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState<'all' | AuditAction>('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pendingPrune, setPendingPrune] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [search, actionFilter, roleFilter]);

  const roleOptions = useMemo(() => {
    const roles = Array.from(new Set(items.map((log) => log.actorRole)));
    return [
      { value: 'all', label: 'Tất cả vai trò' },
      ...roles.map((role) => ({ value: role, label: ROLE_LABELS[role] ?? role })),
    ];
  }, [items]);

  const actionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    items.forEach((log) => {
      counts[log.action] = (counts[log.action] ?? 0) + 1;
    });
    return counts;
  }, [items]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return items.filter((log) => {
      if (actionFilter !== 'all' && log.action !== actionFilter) return false;
      if (roleFilter !== 'all' && log.actorRole !== roleFilter) return false;
      if (keyword) {
        const haystack = `${log.summary} ${log.entity} ${log.entityId} ${log.actor}`.toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      return true;
    });
  }, [items, actionFilter, roleFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleRefresh = () => {
    void reload();
    showToast({ variant: 'info', title: 'Đã làm mới nhật ký' });
  };

  const handlePrune = async () => {
    const sorted = [...items].sort((a, b) => b.timestampIso.localeCompare(a.timestampIso));
    const kept = sorted.slice(0, KEEP_ON_PRUNE);
    const keptIds = new Set(kept.map((entry) => entry.id));
    const toRemove = items.filter((entry) => !keptIds.has(entry.id));
    const removed = toRemove.length;
    await Promise.all(toRemove.map((entry) => auditRepository.remove(entry.id)));
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'delete',
      entity: 'Nhật ký',
      entityId: 'audit-prune',
      summary: `Dọn nhật ký hệ thống: giữ lại ${kept.length} bản ghi mới nhất, đã xóa ${removed} bản ghi cũ.`,
    });
    await reload();
    setPendingPrune(false);
    showToast({
      variant: 'success',
      title: 'Đã dọn nhật ký',
      description: `Giữ lại ${kept.length} bản ghi mới nhất.`,
    });
  };

  const columns: TableColumn<AuditLogEntry>[] = [
    {
      key: 'timestamp',
      header: 'Thời gian',
      widthClass: 'w-28',
      render: (log) => (
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{log.timestampLabel}</span>
      ),
    },
    {
      key: 'actor',
      header: 'Người thực hiện',
      render: (log) => (
        <div className="space-y-1">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{log.actor}</p>
          <Badge variant="outline" size="sm">
            {ROLE_LABELS[log.actorRole] ?? log.actorRole}
          </Badge>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Hành động',
      render: (log) => {
        const meta = ACTION_META[log.action];
        const Icon = meta.icon;
        return (
          <Badge variant={meta.variant} icon={<Icon className="h-3.5 w-3.5" />}>
            {AUDIT_ACTION_LABELS[log.action]}
          </Badge>
        );
      },
    },
    {
      key: 'entity',
      header: 'Đối tượng',
      render: (log) => (
        <div className="space-y-0.5">
          <p className="text-sm text-slate-700 dark:text-slate-200">{log.entity}</p>
          <p className="font-mono text-xs text-slate-400 dark:text-slate-500">{log.entityId}</p>
        </div>
      ),
    },
    {
      key: 'summary',
      header: 'Mô tả',
      render: (log) => (
        <p className="max-w-[360px] text-sm text-slate-600 dark:text-slate-300">{log.summary}</p>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Audit Log"
        description="Nhật ký toàn bộ thao tác quản trị: phê duyệt, cập nhật, xóa, đăng nhập và thay đổi cấu hình."
        badge={<Badge variant="primary">{items.length} bản ghi</Badge>}
        actions={
          <>
            <Button variant="outline" leftIcon={<RefreshCw className="h-4 w-4" />} onClick={handleRefresh}>
              Làm mới
            </Button>
            <Button
              variant="outline"
              leftIcon={<Eraser className="h-4 w-4" />}
              disabled={items.length <= KEEP_ON_PRUNE}
              onClick={() => setPendingPrune(true)}
            >
              Xóa nhật ký cũ
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          label="Tổng bản ghi"
          value={items.length}
          icon={<Activity className="h-4 w-4" />}
          description="Toàn bộ nhật ký"
        />
        <StatTile
          label="Phê duyệt"
          value={actionCounts.approve ?? 0}
          icon={<CheckCircle2 className="h-4 w-4" />}
          description="Approve"
        />
        <StatTile
          label="Cập nhật"
          value={actionCounts.update ?? 0}
          icon={<Pencil className="h-4 w-4" />}
          description="Update"
        />
        <StatTile
          label="Xóa"
          value={actionCounts.delete ?? 0}
          icon={<Trash2 className="h-4 w-4" />}
          description="Delete"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="sm:flex-1">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Tìm theo mô tả, đối tượng, người thực hiện..."
          />
        </div>
        <div className="flex gap-2.5">
          <Select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value as 'all' | AuditAction)}
            containerClassName="w-44"
            options={[{ value: 'all', label: 'Tất cả hành động' }, ...ACTION_OPTIONS]}
          />
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            containerClassName="w-40"
            options={roleOptions}
          />
        </div>
      </div>

      {error ? (
        <ErrorState description={error} onRetry={() => void reload()} />
      ) : isLoading ? (
        <TableSkeleton rows={6} />
      ) : (
        <>
          <Table
            columns={columns}
            data={paged}
            rowKey={(row) => row.id}
            emptyTitle="Không có bản ghi nào"
            emptyDescription="Chưa có nhật ký phù hợp với bộ lọc hiện tại."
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

      <ConfirmationDialog
        open={pendingPrune}
        onClose={() => setPendingPrune(false)}
        onConfirm={() => void handlePrune()}
        title="Xóa nhật ký cũ?"
        description={`Hệ thống sẽ giữ lại ${KEEP_ON_PRUNE} bản ghi mới nhất và xóa các bản ghi cũ hơn. Thao tác này không thể hoàn tác.`}
        confirmLabel="Dọn nhật ký"
        variant="danger"
      />
    </div>
  );
}
