import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { STORAGE_KEYS } from '@/config/constants';
import { MOCK_CLASSES } from '@/mock/classes';
import { MOCK_NOTIFICATIONS } from '@/mock/notifications';
import { MOCK_USERS } from '@/mock/users';
import type { Classroom, NotificationItem, UserProfile, UserRole } from '@/types';

interface AuthContextValue {
  user: UserProfile;
  role: UserRole;
  switchRole: (role: UserRole) => void;
  classes: Classroom[];
  activeClass: Classroom;
  setActiveClassId: (classId: string) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getInitialRole(): UserRole {
  if (typeof window === 'undefined') return 'STUDENT';
  const stored = window.localStorage.getItem(STORAGE_KEYS.activeRole);
  if (stored === 'STUDENT' || stored === 'TEACHER' || stored === 'ADMIN') {
    return stored;
  }
  return 'STUDENT';
}

function getInitialClassId(): string {
  if (typeof window === 'undefined') return MOCK_CLASSES[0].id;
  const stored = window.localStorage.getItem(STORAGE_KEYS.activeClassId);
  if (stored && MOCK_CLASSES.some((item) => item.id === stored)) {
    return stored;
  }
  return MOCK_CLASSES[0].id;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>(getInitialRole);
  const [activeClassId, setActiveClassIdState] = useState<string>(getInitialClassId);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(MOCK_NOTIFICATIONS);

  const switchRole = useCallback((nextRole: UserRole) => {
    setRole(nextRole);
    window.localStorage.setItem(STORAGE_KEYS.activeRole, nextRole);
  }, []);

  const setActiveClassId = useCallback((classId: string) => {
    setActiveClassIdState(classId);
    window.localStorage.setItem(STORAGE_KEYS.activeClassId, classId);
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  const activeClass = useMemo(
    () => MOCK_CLASSES.find((cls) => cls.id === activeClassId) ?? MOCK_CLASSES[0],
    [activeClassId]
  );

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const value = useMemo(
    () => ({
      user: MOCK_USERS[role],
      role,
      switchRole,
      classes: MOCK_CLASSES,
      activeClass,
      setActiveClassId,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      role,
      switchRole,
      activeClass,
      setActiveClassId,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
