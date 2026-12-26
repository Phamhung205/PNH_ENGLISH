import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  GraduationCap,
  Minus,
  PenTool,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import { PageHeader, SectionHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Select,
  Table,
  type TableColumn,
} from '@/components/ui';
import { ROLE_META } from '@/config/constants';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import { pushAuditLog, userRepository } from '@/repositories';
import type { UserRole } from '@/types';

const ROLE_ORDER: UserRole[] = ['STUDENT', 'TEACHER', 'ADMIN'];

const ROLE_ICON: Record<UserRole, typeof GraduationCap> = {
  STUDENT: GraduationCap,
  TEACHER: PenTool,
  ADMIN: ShieldCheck,
};

interface PermissionRow {
  key: string;
  label: string;
  module: string;
  allowed: UserRole[];
}

const PERMISSIONS: PermissionRow[] = [
  {
    key: 'dashboard',
    label: 'Xem bảng điều khiển cá nhân',
    module: 'Dashboard',
    allowed: ['STUDENT', 'TEACHER', 'ADMIN'],
  },
  {
    key: 'practice',
    label: 'Làm Quiz, Exam và nộp bài Writing',
    module: 'Không gian học tập',
    allowed: ['STUDENT'],
  },
  {
    key: 'class-progress',
    label: 'Theo dõi tiến độ và bảng xếp hạng lớp',
    module: 'Tiến độ & Cộng đồng',
    allowed: ['STUDENT'],
  },
  {
    key: 'manage-class',
    label: 'Quản lý lớp học phần phụ trách',
    module: 'Giảng dạy',
    allowed: ['TEACHER'],
  },
  {
    key: 'question-bank',
    label: 'Tạo và chỉnh sửa ngân hàng câu hỏi',
    module: 'Ngân hàng câu hỏi',
    allowed: ['TEACHER', 'ADMIN'],
  },
  {
    key: 'question-review',
    label: 'Duyệt / từ chối câu hỏi chờ',
    module: 'Kiểm duyệt',
    allowed: ['TEACHER', 'ADMIN'],
  },
  {
    key: 'writing-review',
    label: 'Chấm điểm Writing và gửi nhận xét',
    module: 'Chấm chữa',
    allowed: ['TEACHER', 'ADMIN'],
  },
  {
    key: 'reports',
    label: 'Xem báo cáo kết quả học tập',
    module: 'Báo cáo',
    allowed: ['TEACHER', 'ADMIN'],
  },
  {
    key: 'user-management',
    label: 'Quản lý người dùng toàn hệ thống',
    module: 'Người dùng & Lớp',
    allowed: ['ADMIN'],
  },
  {
    key: 'role-management',
    label: 'Phân quyền và mô tả vai trò',
    module: 'Người dùng & Lớp',
    allowed: ['ADMIN'],
  },
  {
    key: 'book-management',
    label: 'Quản lý giáo trình, chương và Unit',
    module: 'Học liệu',
    allowed: ['ADMIN'],
  },
  {
    key: 'system-config',
    label: 'Cấu hình hệ thống, AI và thông báo',
    module: 'Hệ thống',
    allowed: ['ADMIN'],
  },
  {
    key: 'audit',
    label: 'Xem nhật ký quản trị',
    module: 'Hệ thống',
    allowed: ['ADMIN'],
  },
];

export function RoleManagementPage() {
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { showToast } = useToast();
  const { items, isLoading, error, reload, update } = useCollection(userRepository);

  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('STUDENT');

  const selectedUser = items.find((item) => item.id === selectedUserId) ?? null;

  useEffect(() => {
    if (!selectedUserId && items.length > 0) {
      setSelectedUserId(items[0].id);
      setSelectedRole(items[0].role);
    }
  }, [items, selectedUserId]);

  const roleCounts = useMemo(
    () =>
      ROLE_ORDER.reduce<Record<UserRole, number>>(
        (acc, roleKey) => {
          acc[roleKey] = items.filter((item) => item.role === roleKey).length;
          return acc;
        },
        { STUDENT: 0, TEACHER: 0, ADMIN: 0 }
      ),
    [items]
  );

  const handleAssign = async () => {
    if (!selectedUser) {
      showToast({ variant: 'warning', title: 'Chưa chọn người dùng' });
      return;
    }
    if (selectedUser.role === selectedRole) {
      showToast({
        variant: 'info',
        title: 'Vai trò không thay đổi',
        description: `${selectedUser.name} đã thuộc vai trò ${ROLE_META[selectedRole].shortLabel}.`,
      });
      return;
    }
    const previousRole = selectedUser.role;
    await update(selectedUser.id, { role: selectedRole });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'role_change',
      entity: 'Người dùng',
      entityId: selectedUser.id,
      summary: `Đổi vai trò "${selectedUser.name}" từ ${ROLE_META[previousRole].shortLabel} sang ${ROLE_META[selectedRole].shortLabel}.`,
    });
    showToast({
      variant: 'success',
      title: 'Đã cập nhật vai trò',
      description: `${selectedUser.name} → ${ROLE_META[selectedRole].shortLabel}`,
    });
  };

  const columns: TableColumn<PermissionRow>[] = [
    {
      key: 'label',
      header: 'Quyền hạn',
      render: (row) => (
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{row.label}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{row.module}</p>
        </div>
      ),
    },
    ...ROLE_ORDER.map<TableColumn<PermissionRow>>((roleKey) => ({
      key: roleKey,
      header: ROLE_META[roleKey].shortLabel,
      align: 'center',
      render: (row) =>
        row.allowed.includes(roleKey) ? (
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <Check className="h-3.5 w-3.5" />
          </span>
        ) : (
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <Minus className="h-3.5 w-3.5" />
          </span>
        ),
    })),
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Quản lý vai trò & phân quyền"
        description="Mô tả vai trò, ma trận quyền theo module và gán vai trò cho tài khoản trong hệ thống."
        badge={<Badge variant="warning">{items.length} tài khoản</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {ROLE_ORDER.map((roleKey) => {
          const meta = ROLE_META[roleKey];
          const Icon = ROLE_ICON[roleKey];
          const grantCount = PERMISSIONS.filter((perm) => perm.allowed.includes(roleKey)).length;
          return (
            <Card key={roleKey} className="flex flex-col">
              <CardHeader
                action={
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400">
                    <Icon className="h-4 w-4" />
                  </span>
                }
              >
                <CardTitle>{meta.label}</CardTitle>
                <CardDescription>{meta.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-6">
                  <div>
                    <p className="eh-eyebrow">Tài khoản</p>
                    <p className="eh-figure mt-1 text-2xl text-slate-900 dark:text-white">
                      {roleCounts[roleKey]}
                    </p>
                  </div>
                  <div>
                    <p className="eh-eyebrow">Quyền</p>
                    <p className="eh-figure mt-1 text-2xl text-slate-900 dark:text-white">
                      {grantCount}
                      <span className="text-sm font-medium text-slate-400">
                        /{PERMISSIONS.length}
                      </span>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <Card>
            <SectionHeader
              eyebrow="Ma trận phân quyền"
              title="Quyền hạn theo vai trò"
              description="Đối chiếu quyền truy cập của từng vai trò với các module trong hệ thống."
            />
            {isLoading ? (
              <div className="mt-5 space-y-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-10 animate-pulse rounded-lg bg-slate-200/85 dark:bg-slate-800"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-rose-200/80 bg-rose-50/60 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/20 dark:text-rose-300">
                <span>{error}</span>
                <Button variant="outline" size="sm" onClick={() => void reload()}>
                  Thử lại
                </Button>
              </div>
            ) : (
              <div className="mt-5">
                <Table
                  columns={columns}
                  data={PERMISSIONS}
                  rowKey={(row) => row.key}
                />
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <Card>
            <SectionHeader
              as="h3"
              eyebrow="Gán vai trò"
              title="Thay đổi quyền tài khoản"
              description="Chọn một tài khoản và gán vai trò mới — thao tác được ghi vào nhật ký hệ thống."
            />
            <div className="mt-5 space-y-4">
              <Select
                label="Tài khoản"
                value={selectedUserId}
                onChange={(event) => {
                  const nextId = event.target.value;
                  setSelectedUserId(nextId);
                  const found = items.find((item) => item.id === nextId);
                  if (found) setSelectedRole(found.role);
                }}
                options={items.map((item) => ({
                  value: item.id,
                  label: `${item.name} · ${item.code}`,
                }))}
                placeholder="Chọn tài khoản"
              />
              <Select
                label="Vai trò mới"
                value={selectedRole}
                onChange={(event) => setSelectedRole(event.target.value as UserRole)}
                options={ROLE_ORDER.map((roleKey) => ({
                  value: roleKey,
                  label: ROLE_META[roleKey].label,
                }))}
              />

              {selectedUser && (
                <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900/40">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Vai trò hiện tại
                  </span>
                  <Badge variant={ROLE_META[selectedUser.role].badgeVariant}>
                    {ROLE_META[selectedUser.role].shortLabel}
                  </Badge>
                </div>
              )}

              <Button
                fullWidth
                leftIcon={<UserCog className="h-4 w-4" />}
                onClick={() => void handleAssign()}
                disabled={!selectedUser}
              >
                Áp dụng vai trò
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
