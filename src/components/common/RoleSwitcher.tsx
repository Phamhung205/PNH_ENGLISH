import { Shield, GraduationCap, UserCog } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROLE_META } from '@/config/constants';
import { getRoleHome } from '@/config/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import type { UserRole } from '@/types';
import { cn } from '@/utils/cn';

const ROLES: Array<{ role: UserRole; icon: typeof GraduationCap }> = [
  { role: 'STUDENT', icon: GraduationCap },
  { role: 'TEACHER', icon: UserCog },
  { role: 'ADMIN', icon: Shield },
];

export interface RoleSwitcherProps {
  compact?: boolean;
  className?: string;
}

export function RoleSwitcher({ compact = false, className }: RoleSwitcherProps) {
  const { role: activeRole, switchRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSelectRole = (nextRole: UserRole) => {
    if (nextRole === activeRole) return;
    switchRole(nextRole);
    navigate(getRoleHome(nextRole));
    showToast({
      variant: 'info',
      title: `Đã chuyển vai trò: ${ROLE_META[nextRole].shortLabel}`,
      description: `Menu Sidebar và quyền truy cập đã cập nhật theo tài khoản ${ROLE_META[nextRole].label}.`,
    });
  };

  return (
    <div
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-700/80 dark:bg-slate-900/70',
        className
      )}
      role="group"
      aria-label="Chuyển đổi vai trò kiểm thử"
    >
      {ROLES.map(({ role, icon: Icon }) => {
        const isActive = activeRole === role;
        return (
          <button
            key={role}
            type="button"
            onClick={() => handleSelectRole(role)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
              compact ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs',
              isActive
                ? 'bg-white text-brand-700 shadow-soft dark:bg-surface-darkelevated dark:text-cyanbrand-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{ROLE_META[role].shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
