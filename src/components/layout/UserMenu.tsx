import { ChevronDown, LogOut, Shield, Sparkles, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Dropdown } from '@/components/ui/Dropdown';
import { ROLE_META } from '@/config/constants';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import type { UserRole } from '@/types';
import { cn } from '@/utils/cn';

const ROLES: UserRole[] = ['STUDENT', 'TEACHER', 'ADMIN'];

export function UserMenu() {
  const navigate = useNavigate();
  const { user, role, switchRole } = useAuth();
  const { showToast } = useToast();
  const roleMeta = ROLE_META[role];

  return (
    <Dropdown
      align="right"
      menuWidthClass="w-72"
      header={
        <div className="flex items-center gap-3">
          <Avatar name={user.name} size="md" status={user.status} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {user.name}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {user.email}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <Badge variant={roleMeta.badgeVariant} size="sm">
                {roleMeta.shortLabel}
              </Badge>
              {user.studentCode && (
                <span className="text-[11px] text-slate-400">
                  {user.studentCode}
                </span>
              )}
            </div>
          </div>
        </div>
      }
      trigger={
        <button
          type="button"
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white pl-1.5 pr-2.5 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700/80 dark:bg-surface-darkcard dark:hover:bg-slate-800"
          aria-label="Mở menu tài khoản"
        >
          <Avatar name={user.name} size="xs" status={user.status} />
          <div className="hidden md:block text-left leading-none">
            <p className="max-w-[115px] truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
              {user.name}
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
              {roleMeta.shortLabel}
            </p>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
        </button>
      }
    >
      <div className="py-1">
        {/* Quick role switch section for testing RBAC UI */}
        <div className="px-3 py-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            <Shield className="h-3 w-3" />
            <span>Chuyển vai trò (Mock Demo)</span>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1">
            {ROLES.map((itemRole) => {
              const active = itemRole === role;
              return (
                <button
                  key={itemRole}
                  type="button"
                  onClick={() => {
                    if (itemRole === role) return;
                    switchRole(itemRole);
                    showToast({
                      variant: 'info',
                      title: `Vai trò: ${ROLE_META[itemRole].shortLabel}`,
                      description: 'Menu điều hướng đã được cập nhật.',
                    });
                  }}
                  className={cn(
                    'rounded-lg py-1.5 text-[11px] font-semibold transition-colors',
                    active
                      ? 'bg-brand-600 text-white dark:bg-cyanbrand-500 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  )}
                >
                  {itemRole}
                </button>
              );
            })}
          </div>
        </div>

        <div className="my-1 border-t border-slate-100 dark:border-slate-700/70" />

        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-slate-800/70"
        >
          <User className="h-4 w-4 text-slate-400" />
          <span>Hồ sơ cá nhân</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/design-system')}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-slate-800/70"
        >
          <Sparkles className="h-4 w-4 text-cyanbrand-500" />
          <span>Kiểm tra Design System</span>
        </button>

        <div className="my-1 border-t border-slate-100 dark:border-slate-700/70" />

        <button
          type="button"
          onClick={() =>
            showToast({
              variant: 'warning',
              title: 'Chế độ Mock User',
              description:
                'Đăng nhập Google và Backend sẽ được tích hợp ở giai đoạn tiếp theo.',
            })
          }
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
        >
          <LogOut className="h-4 w-4" />
          <span>Đăng xuất (Mock)</span>
        </button>
      </div>
    </Dropdown>
  );
}
