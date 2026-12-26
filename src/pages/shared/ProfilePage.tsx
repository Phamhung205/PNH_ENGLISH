import { useState } from 'react';
import { GraduationCap, Mail, Save } from 'lucide-react';
import { PageHeader, SectionHeader, StatTile } from '@/components/common';
import { Avatar, Badge, Button, Card, EmptyState, Input } from '@/components/ui';
import { ROLE_META } from '@/config/constants';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';

const STATUS_LABELS: Record<'online' | 'offline' | 'busy', string> = {
  online: 'Đang hoạt động',
  busy: 'Đang bận',
  offline: 'Ngoại tuyến',
};

export function ProfilePage() {
  const { user, role, activeClass, classes } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');

  if (!user || !role) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Profile"
          description="Hồ sơ cá nhân, thông tin định danh và lớp học phần đang tham gia."
        />
        <EmptyState
          title="Đang tải hồ sơ"
          description="Thông tin tài khoản đang được tải từ hệ thống. Vui lòng chờ trong giây lát."
        />
      </div>
    );
  }

  const meta = ROLE_META[role];

  const handleSave = () => {
    showToast({
      variant: 'info',
      title: 'Chưa thể lưu hồ sơ',
      description: 'Backend chưa sẵn sàng — thay đổi hiện chỉ tồn tại trên phiên trình duyệt này.',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Hồ sơ cá nhân, thông tin định danh và lớp học phần đang tham gia."
        badge={<Badge variant={meta.badgeVariant}>{meta.label}</Badge>}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
        <Card padding="lg" className="h-fit">
          <div className="flex flex-col items-center text-center">
            <Avatar name={user.name} size="xl" status={user.status} />
            <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
              {user.name}
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{user.department}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Badge variant={meta.badgeVariant} dot>
                {meta.shortLabel}
              </Badge>
              {user.studentCode && <Badge variant="default">{user.studentCode}</Badge>}
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm dark:border-slate-800">
            <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
              <Mail className="h-4 w-4 text-slate-400" />
              <span className="truncate">{user.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
              <GraduationCap className="h-4 w-4 text-slate-400" />
              <span>
                {activeClass ? `${activeClass.code} · ${activeClass.name}` : 'Chưa có lớp học'}
              </span>
            </div>
          </dl>
        </Card>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <StatTile
              label="Lớp đang học"
              value={classes.length}
              description="Học phần đang tham gia"
            />
            <StatTile
              label="Mã định danh"
              value={user.studentCode ?? '—'}
              description="Mã sinh viên / giảng viên"
            />
            <StatTile
              label="Trạng thái"
              value={STATUS_LABELS[user.status]}
              description="Tài khoản hiện tại"
            />
          </div>

          <Card padding="lg">
            <SectionHeader eyebrow="Thông tin" title="Chỉnh sửa hồ sơ" as="h3" />
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Họ và tên" value={name} onChange={(e) => setName(e.target.value)} />
              <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Input label="Số điện thoại" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <Input label="Mã định danh" value={user.studentCode ?? ''} disabled />
            </div>
            <div className="mt-5 flex justify-end">
              <Button leftIcon={<Save className="h-4 w-4" />} onClick={handleSave}>
                Lưu thay đổi
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
