import { ArrowLeft, Layers } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common';
import { Badge, Button, Card, EmptyState, ErrorState } from '@/components/ui';
import { ROLE_META } from '@/config/constants';
import { findNavItemByPath } from '@/config/navigation';
import { useAuth } from '@/contexts/AuthContext';

export function ModulePlaceholderPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, activeClass } = useAuth();

  const navItem = findNavItemByPath(location.pathname);
  const Icon = navItem?.icon ?? Layers;
  const hasAccess = navItem ? (role ? navItem.roles.includes(role) : false) : true;
  const roleMeta = role ? ROLE_META[role] : null;

  if (!hasAccess && navItem) {
    return (
      <div className="space-y-6">
        <PageHeader
          title={navItem.label}
          description="Kiểm tra phân quyền giao diện theo vai trò người dùng."
          badge={
            <Badge variant={roleMeta?.badgeVariant ?? 'default'} dot>
              Vai trò hiện tại: {role ?? '—'}
            </Badge>
          }
        />
        <ErrorState
          title="Khu vực này giới hạn quyền truy cập"
          description={`Trang "${navItem.label}" chỉ hiển thị cho vai trò ${navItem.roles.join(', ')}. Bạn đang dùng tài khoản ${role ?? 'chưa xác định'}.`}
          errorCode="RBAC_ROLE_RESTRICTED"
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/dashboard')}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Quay về Student Dashboard
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={navItem?.label ?? 'Phân hệ ENGLISH HUB'}
        description={
          navItem?.description ??
          'Khung trang đã được kết nối với Global Layout và sẵn sàng phát triển chức năng.'
        }
        badge={
          <Badge variant="primary" dot>
            {activeClass ? `${activeClass.code} · ` : ''}
            {role ?? '—'}
          </Badge>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/dashboard')}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Về Student Dashboard
          </Button>
        }
      />

      <Card padding="lg">
        <EmptyState
          icon={<Icon className="h-6 w-6" />}
          title={`Khung giao diện "${navItem?.label ?? location.pathname}" đã sẵn sàng`}
          description="Ở Giai đoạn 1 (Frontend UI/UX), module này đã kết nối với Global Layout, điều hướng và ngữ cảnh lớp học, sẵn sàng triển khai giao diện chi tiết tiếp theo."
          action={
            <Button variant="primary" onClick={() => navigate('/dashboard')}>
              Quay về Student Dashboard
            </Button>
          }
        />
      </Card>
    </div>
  );
}
