import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { STORAGE_KEYS } from '@/config/constants';
import { classService } from '@/services/userService';
import { notificationService } from '@/services/notificationService';
import { authService, registerAuthHandlers, type LoginCredentials } from '@/services/authService';
import { describeApiError } from '@/services/apiClient';
import type {
  Classroom,
  NotificationItem,
  UserProfile,
  UserRole,
} from '@/types';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export type ClassesStatus = 'idle' | 'loading' | 'ready' | 'error';

interface AuthContextValue {
  status: AuthStatus;
  isAuthenticated: boolean;
  user: UserProfile | null;
  role: UserRole | null;
  login: (credentials: LoginCredentials) => Promise<UserProfile>;
  logout: () => Promise<void>;

  classes: Classroom[];
  classesStatus: ClassesStatus;
  classesError: string | null;
  reloadClasses: () => Promise<void>;
  activeClass: Classroom | null;
  setActiveClassId: (classId: string) => void;

  notifications: NotificationItem[];
  notificationsStatus: ClassesStatus;
  unreadCount: number;
  reloadNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getInitialClassId(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(STORAGE_KEYS.activeClassId);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [classesStatus, setClassesStatus] = useState<ClassesStatus>('idle');
  const [classesError, setClassesError] = useState<string | null>(null);
  const [activeClassId, setActiveClassIdState] = useState<string | null>(getInitialClassId);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationsStatus, setNotificationsStatus] = useState<ClassesStatus>('idle');

  const applySessionUser = useCallback((nextUser: UserProfile | null) => {
    setUser(nextUser);
    setStatus(nextUser ? 'authenticated' : 'unauthenticated');
  }, []);

  const loadClasses = useCallback(async () => {
    setClassesStatus('loading');
    setClassesError(null);
    try {
      const result = await classService.listMine();
      setClasses(result);
      setClassesStatus('ready');
      setActiveClassIdState((prev) => {
        if (prev && result.some((cls) => cls.id === prev)) return prev;
        const first = result[0]?.id ?? null;
        if (first) window.localStorage.setItem(STORAGE_KEYS.activeClassId, first);
        else window.localStorage.removeItem(STORAGE_KEYS.activeClassId);
        return first;
      });
    } catch (err) {
      setClasses([]);
      setClassesStatus('error');
      setClassesError(describeApiError(err));
    }
  }, []);

  const loadNotifications = useCallback(async () => {
    setNotificationsStatus('loading');
    try {
      const result = await notificationService.list();
      setNotifications(result);
      setNotificationsStatus('ready');
    } catch {
      setNotifications([]);
      setNotificationsStatus('error');
    }
  }, []);

  const bootstrap = useCallback(async () => {
    setStatus('loading');
    const sessionUser = await authService.me();
    if (!sessionUser) {
      // No valid session (or backend unreachable during validation).
      applySessionUser(null);
      return;
    }
    applySessionUser(sessionUser);
    void loadClasses();
    void loadNotifications();
  }, [applySessionUser, loadClasses, loadNotifications]);

  useEffect(() => {
    registerAuthHandlers(() => {
      // Access token rejected even after refresh attempt -> drop session.
      setUser(null);
      setStatus('unauthenticated');
      setClasses([]);
      setNotifications([]);
    });
    void bootstrap();
  }, [bootstrap]);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      const { user: nextUser } = await authService.login(credentials);
      applySessionUser(nextUser);
      void loadClasses();
      void loadNotifications();
      return nextUser;
    },
    [applySessionUser, loadClasses, loadNotifications]
  );

  const logout = useCallback(async () => {
    await authService.logout();
    applySessionUser(null);
    setClasses([]);
    setClassesStatus('idle');
    setNotifications([]);
    setNotificationsStatus('idle');
    setActiveClassIdState(null);
    window.localStorage.removeItem(STORAGE_KEYS.activeClassId);
  }, [applySessionUser]);

  const setActiveClassId = useCallback((classId: string) => {
    setActiveClassIdState(classId);
    window.localStorage.setItem(STORAGE_KEYS.activeClassId, classId);
  }, []);

  const activeClass = useMemo(
    () => classes.find((cls) => cls.id === activeClassId) ?? classes[0] ?? null,
    [classes, activeClassId]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
    void notificationService.markRead(id).catch(() => undefined);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    void notificationService.markAllRead().catch(() => undefined);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      isAuthenticated: status === 'authenticated',
      user,
      role: user?.role ?? null,
      login,
      logout,
      classes,
      classesStatus,
      classesError,
      reloadClasses: loadClasses,
      activeClass,
      setActiveClassId,
      notifications,
      notificationsStatus,
      unreadCount,
      reloadNotifications: loadNotifications,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      status,
      user,
      login,
      logout,
      classes,
      classesStatus,
      classesError,
      loadClasses,
      activeClass,
      setActiveClassId,
      notifications,
      notificationsStatus,
      unreadCount,
      loadNotifications,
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
