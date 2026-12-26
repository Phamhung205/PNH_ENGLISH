import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getRoleHome } from '@/config/navigation';
import type { UserRole } from '@/types';

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-light dark:bg-surface-dark">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600 dark:border-slate-700 dark:border-t-cyanbrand-400" />
        <p className="text-sm text-slate-500 dark:text-slate-400">Đang kiểm tra phiên đăng nhập…</p>
      </div>
    </div>
  );
}

/**
 * Authentication guard: every app route requires a real backend session.
 * Unauthenticated users are sent to /login; the session is validated against
 * the API on bootstrap (see AuthContext).
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <AuthLoadingScreen />;
  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}

export interface RequireRoleProps {
  roles: UserRole[];
  children: ReactNode;
}

/** Role guard — the role always comes from the authenticated backend user. */
export function RequireRole({ roles, children }: RequireRoleProps) {
  const { role, status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <AuthLoadingScreen />;
  if (status !== 'authenticated' || !role) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (!roles.includes(role)) {
    return (
      <Navigate
        to="/unauthorized"
        replace
        state={{ from: location.pathname, requiredRoles: roles }}
      />
    );
  }

  return <>{children}</>;
}

/** Redirects "/" to the authenticated user's role home. */
export function RootRedirect() {
  const { status, role } = useAuth();

  if (status === 'loading') return <AuthLoadingScreen />;
  if (status !== 'authenticated' || !role) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={getRoleHome(role)} replace />;
}
