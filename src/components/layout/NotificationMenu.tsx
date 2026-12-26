import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Dropdown } from '@/components/ui/Dropdown';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/utils/cn';

export function NotificationMenu() {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAuth();

  return (
    <Dropdown
      align="right"
      menuWidthClass="w-80 sm:w-96"
      header={
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Thông báo
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {unreadCount > 0
                ? `${unreadCount} thông báo chưa đọc`
                : 'Bạn đã xem tất cả thông báo'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                markAllNotificationsRead();
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-brand-600 hover:bg-brand-50 dark:text-cyanbrand-400 dark:hover:bg-slate-800"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Đọc hết
            </button>
          )}
        </div>
      }
      footer={
        <button
          type="button"
          onClick={() => navigate('/notifications')}
          className="w-full rounded-lg py-1 text-center text-xs font-medium text-brand-600 hover:bg-brand-50 dark:text-cyanbrand-400 dark:hover:bg-slate-800"
        >
          Xem trung tâm thông báo
        </button>
      }
      trigger={
        <button
          type="button"
          aria-label="Mở thông báo"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700/80 dark:bg-surface-darkcard dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-cyanbrand-400"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:bg-brand-500 dark:ring-surface-darkcard">
              {unreadCount}
            </span>
          )}
        </button>
      }
    >
      <div className="max-h-72 overflow-y-auto py-1 space-y-1 eh-scrollbar">
        {notifications.length === 0 && (
          <p className="px-3 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Chưa có thông báo nào.
          </p>
        )}
        {notifications.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              markNotificationRead(item.id);
              if (item.link) navigate(item.link);
            }}
            className={cn(
              'flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-100/80 dark:hover:bg-slate-800/70',
              !item.read && 'bg-brand-50/50 dark:bg-brand-950/30'
            )}
          >
            <span
              className={cn(
                'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                item.read
                  ? 'bg-slate-300 dark:bg-slate-600'
                  : 'bg-cyanbrand-500'
              )}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </p>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {item.timeAgo}
                </span>
              </div>
              <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                {item.message}
              </p>
            </div>
          </button>
        ))}
      </div>
    </Dropdown>
  );
}
