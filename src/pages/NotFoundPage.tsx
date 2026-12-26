import { Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, ErrorState } from '@/components/ui';
import { getRoleHome } from '@/config/navigation';
import { useAuth } from '@/contexts/AuthContext';

export function NotFoundPage() {
  const navigate = useNavigate();
  const { role } = useAuth();
  const home = role ? getRoleHome(role) : '/login';

  return (
    <div className="py-10">
      <Card padding="lg">
        <ErrorState
          title="Không tìm thấy trang (404)"
          description="Đường dẫn bạn truy cập không tồn tại hoặc chưa được cấu hình trong bộ định tuyến của ENGLISH HUB."
          errorCode="HTTP_404_NOT_FOUND"
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(home)}
              leftIcon={<Home className="h-4 w-4" />}
            >
              Về trang Dashboard
            </Button>
          }
        />
      </Card>
    </div>
  );
}
