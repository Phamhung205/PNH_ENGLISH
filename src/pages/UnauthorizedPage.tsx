import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common';
import { Badge, Button, Card, ErrorState } from '@/components/ui';
import { getRoleHome } from '@/config/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ROLE_META } from '@/config/constants';
import type { UserRole } from '@/types';

interface UnauthorizedState {
  from?: string;
  requiredRoles?: UserRole[];
}

export function UnauthorizedPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { role } = useAuth();
  const state = (location.state as UnauthorizedState | null) ?? {};
  const required = state.requiredRoles?.map((r) => ROLE_META[r].shortLabel).join(' · ');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Truy cập bị từ chối"
        description="Bạn không có quyền truy cập khu vực này với vai trò hiện tại."
        badge={
          <Badge variant={ROLE_META[role].badgeVariant} dot>
            Vai trò hiện tại: {ROLE_META[role].shortLabel}
          </Badge>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(getRoleHome(role))}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Về Dashboard của tôi
          </Button>
        }
      />

      <Card padding="lg">
        <ErrorState
          title="Khu vực này giới hạn quyền truy cập"
          description={
            required
              ? `Trang "${state.from ?? location.pathname}" chỉ dành cho vai trò ${required}. Hãy dùng Demo Role Switcher để chuyển vai trò nếu bạn muốn xem giao diện tương ứng.`
              : 'Hãy dùng Demo Role Switcher để chuyển sang vai trò phù hợp nếu bạn muốn xem giao diện tương ứng.'
          }
          errorCode="RBAC_FORBIDDEN"
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(getRoleHome(role))}
              leftIcon={<ShieldAlert className="h-4 w-4" />}
            >
              Quay về an toàn
            </Button>
          }
        />
      </Card>
    </div>
  );
}
