import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getRoleHome } from '@/config/navigation';
import type { UserRole } from '@/types';

export interface RequireRoleProps {
  roles: UserRole[];
  children: ReactNode;
}

/**
 * Simulated navigation guard. In this frontend-only build the "logged in" role
 * comes from the demo Role Switcher (AuthContext). Users hitting a route that
 * does not belong to their role are redirected to the Unauthorized page.
 */
export function RequireRole({ roles, children }: RequireRoleProps) {
  const { role } = useAuth();
  const location = useLocation();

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

/** Redirects "/" to the current role's home dashboard. */
export function RootRedirect() {
  const { role } = useAuth();
  return <Navigate to={getRoleHome(role)} replace />;
}
