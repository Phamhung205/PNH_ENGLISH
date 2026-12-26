import { useMemo, useState } from 'react';
import { Bell, Check, CheckCheck, Info, TriangleAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common';
import { Badge, Button, Card, EmptyState, ErrorState, Tabs } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/utils/cn';
import type { NotificationItem } from '@/types';

const TYPE_META: Record<
  NotificationItem['type'],
  { label: string; variant: 'primary' | 'success' | 'warning'; icon: typeof Info }
> = {
  info: { label: 'Thông tin', variant: 'primary', icon: Info },
  success: { label: 'Hoàn thành', variant: 'success', icon: Check },
  warning: { label: 'Nhắc nhở', variant: 'warning', icon: TriangleAlert },
};

export function NotificationsPage() {
  const {
    notifications,
    notificationsStatus,
    reloadNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'all' | 'unread'>('all');

  const filtered = useMemo(
    () => (tab === 'unread' ? notifications.filter((item) => !item.read) : notifications),
    [notifications, tab]
  );

  const unread = notifications.filter((item) => !item.read).length;

  const openNotification = (item: NotificationItem) => {
    markNotificationRead(item.id);
    if (item.link) navigate(item.link);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Trung tâm thông báo học tập, hạn nộp bài và cập nhật từ giảng viên."
        badge={<Badge variant="primary" dot>{unread} chưa đọc</Badge>}
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<CheckCheck className="h-4 w-4" />}
            disabled={unread === 0}
            onClick={() => {
              markAllNotificationsRead();
              showToast({ variant: 'success', title: 'Đã đánh dấu tất cả là đã đọc' });
            }}
          >
            Đánh dấu tất cả đã đọc
          </Button>
        }
      />

      <Tabs
        items={[
          { id: 'all', label: 'Tất cả', badge: notifications.length },
          { id: 'unread', label: 'Chưa đọc', badge: unread },
        ]}
        activeTab={tab}
        onChange={(id) => setTab(id as 'all' | 'unread')}
        variant="underline"
      />

      {notificationsStatus === 'error' ? (
        <ErrorState
          title="Không thể tải thông báo"
          description="Kết nối tới máy chủ bị gián đoạn. Vui lòng thử lại sau."
          onRetry={() => void reloadNotifications()}
        />
      ) : notificationsStatus === 'loading' && notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="Đang tải thông báo"
          description="Thông báo của bạn đang được tải từ hệ thống."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="Chưa có thông báo"
          description={
            tab === 'unread'
              ? 'Bạn đã đọc hết thông báo. Hãy quay lại sau khi có cập nhật mới.'
              : 'Hiện chưa có thông báo nào trong hệ thống.'
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const meta = TYPE_META[item.type];
            const Icon = meta.icon;
            return (
              <Card
                key={item.id}
                padding="none"
                className={cn(
                  'flex cursor-pointer items-start gap-4 p-4 transition-colors hover:border-brand-300 dark:hover:border-brand-700',
                  !item.read && 'border-l-2 border-l-brand-500'
                )}
                onClick={() => openNotification(item)}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h4>
                    <Badge variant={meta.variant} size="sm">
                      {meta.label}
                    </Badge>
                    {!item.read && <span className="h-2 w-2 rounded-full bg-brand-500" aria-hidden="true" />}
                  </div>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.message}</p>
                  <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">{item.timeAgo}</p>
                </div>
                {!item.read && (
                  <button
                    type="button"
                    aria-label="Đánh dấu đã đọc"
                    onClick={(event) => {
                      event.stopPropagation();
                      markNotificationRead(item.id);
                    }}
                    className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
