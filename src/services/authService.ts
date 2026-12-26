import {
  apiClient,
  ApiError,
  ApiErrorCode,
  readAuthSession,
  setAuthHandlers,
  writeAuthSession,
  type AuthSession,
} from './apiClient';
import type { UserProfile, UserRole } from '@/types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthSessionUser extends UserProfile {}

interface LoginResponse {
  accessToken?: string;
  access_token?: string;
  refreshToken?: string;
  refresh_token?: string;
  token?: string;
  user?: UserProfile;
  User?: UserProfile;
}

function extractToken(payload: LoginResponse): string | null {
  return payload.accessToken ?? payload.access_token ?? payload.token ?? null;
}

function extractRefreshToken(payload: LoginResponse): string | undefined {
  return payload.refreshToken ?? payload.refresh_token;
}

function extractUser(payload: LoginResponse): UserProfile | null {
  const candidate = payload.user ?? payload.User;
  if (candidate && typeof candidate === 'object' && 'role' in candidate) {
    return candidate as UserProfile;
  }
  return null;
}

function normalizeRole(role: unknown): UserRole | null {
  return role === 'STUDENT' || role === 'TEACHER' || role === 'ADMIN' ? role : null;
}

/**
 * Registers token refresh + unauthorized hooks with the shared API client.
 * Safe to call multiple times.
 */
export function registerAuthHandlers(onSessionExpired: () => void): void {
  setAuthHandlers({
    refresh: () => authService.refreshAccessToken(),
    onUnauthorized: onSessionExpired,
  });
}

export const authService = {
  /** POST /auth/login — real backend authentication only. */
  async login(credentials: LoginCredentials): Promise<{ user: UserProfile }> {
    const payload = await apiClient.post<LoginResponse>('/auth/login', {
      email: credentials.email.trim(),
      password: credentials.password,
    }, { anonymous: true });

    const accessToken = extractToken(payload);
    if (!accessToken) {
      throw new ApiError(ApiErrorCode.Parse, 'Phản hồi đăng nhập thiếu access token.');
    }
    const user = extractUser(payload);
    if (!user || !normalizeRole(user.role)) {
      throw new ApiError(ApiErrorCode.Parse, 'Phản hồi đăng nhập thiếu thông tin người dùng.');
    }

    const session: AuthSession = {
      accessToken,
      refreshToken: extractRefreshToken(payload),
      user,
    };
    writeAuthSession(session);
    return { user };
  },

  /** POST /auth/logout — best effort; local session is always cleared. */
  async logout(): Promise<void> {
    const session = readAuthSession();
    writeAuthSession(null);
    if (session?.refreshToken) {
      try {
        await apiClient.post('/auth/logout', { refreshToken: session.refreshToken }, { anonymous: true });
      } catch {
        // Logout must succeed locally even when the server is unreachable.
      }
    }
  },

  /** GET /auth/me — validate the stored session against the backend. */
  async me(): Promise<UserProfile | null> {
    try {
      const payload = await apiClient.get<UserProfile | { user?: UserProfile }>('/auth/me');
      const user =
        payload && typeof payload === 'object' && 'user' in payload
          ? (payload as { user?: UserProfile }).user ?? null
          : (payload as UserProfile);
      if (user && normalizeRole(user.role)) {
        const session = readAuthSession();
        if (session) {
          writeAuthSession({ ...session, user });
        }
        return user;
      }
      return null;
    } catch {
      return null;
    }
  },

  /** POST /auth/refresh — returns a new access token or null. */
  async refreshAccessToken(): Promise<string | null> {
    const session = readAuthSession();
    if (!session?.refreshToken) return null;
    try {
      const payload = await apiClient.post<{
        accessToken?: string;
        access_token?: string;
        token?: string;
        refreshToken?: string;
        refresh_token?: string;
      }>('/auth/refresh', { refreshToken: session.refreshToken }, { anonymous: true });
      const accessToken = extractToken(payload as LoginResponse);
      if (!accessToken) return null;
      writeAuthSession({
        ...session,
        accessToken,
        refreshToken: extractRefreshToken(payload as LoginResponse) ?? session.refreshToken,
      });
      return accessToken;
    } catch {
      return null;
    }
  },
};
