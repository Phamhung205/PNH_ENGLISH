export * from './dashboard';
export * from './common';
export * from './content';
export * from './assessment';
export * from './writing';
export * from './vocabulary';
export * from './learning';
export * from './people';
export * from './system';
import type { LucideIcon } from 'lucide-react';

export type UserRole = 'STUDENT' | 'TEACHER' | 'ADMIN';

export type ThemeMode = 'system' | 'light' | 'dark';

export type ResolvedTheme = 'light' | 'dark';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  studentCode?: string;
  department: string;
  avatarUrl?: string;
  status: 'online' | 'offline' | 'busy';
}

export interface Classroom {
  id: string;
  code: string;
  name: string;
  semester: string;
  instructor: string;
  level: string;
  memberCount: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
  type: 'info' | 'success' | 'warning';
  link?: string;
}

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  roles: UserRole[];
  badge?: string;
  description: string;
}

export interface NavGroup {
  id: string;
  label: string;
  roles: UserRole[];
  items: NavItem[];
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  duration?: number;
}
