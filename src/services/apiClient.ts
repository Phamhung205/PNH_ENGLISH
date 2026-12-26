/**
 * Shared API client for the ENGLISH HUB backend (ASP.NET Core Web API).
 *
 * Configuration:
 * - Base URL: `VITE_API_BASE_URL` (see `.env.example`). When unset, every
 *   request fails fast with `ApiErrorCode.NotConfigured` so the UI can show a
 *   "server not configured" state instead of fake data.
 * - Auth: Bearer token persisted in localStorage under `english_hub_auth_session`.
 *   A refresh handler can be registered via `setRefreshHandler` (wired by
 *   `authService`) so 401 responses trigger a single token refresh + retry.
 */

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ?? '';

export const API_CONFIGURED = API_BASE_URL.length > 0;

const DEFAULT_TIMEOUT_MS = 20_000;

export const AUTH_SESSION_KEY = 'english_hub_auth_session';

export enum ApiErrorCode {
  NotConfigured = 'API_NOT_CONFIGURED',
  Network = 'NETWORK_ERROR',
  Timeout = 'TIMEOUT',
  Unauthorized = 'UNAUTHORIZED',
  Http = 'HTTP_ERROR',
  Parse = 'PARSE_ERROR',
}

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status?: number;
  readonly data?: unknown;

  constructor(code: ApiErrorCode, message: string, status?: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.data = data;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Vietnamese user-facing message for API failures (no fake fallbacks). */
export function describeApiError(error: unknown): string {
  if (isApiError(error)) {
    switch (error.code) {
      case ApiErrorCode.NotConfigured:
        return 'Máy chủ chưa được cấu hình. Vui lòng đặt VITE_API_BASE_URL và khởi động lại ứng dụng.';
      case ApiErrorCode.Network:
        return 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra Backend và thử lại.';
      case ApiErrorCode.Timeout:
        return 'Yêu cầu quá thời gian chờ. Vui lòng thử lại.';
      case ApiErrorCode.Unauthorized:
        return 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ.';
      case ApiErrorCode.Http:
        return error.message || 'Máy chủ trả về lỗi.';
      default:
        return 'Đã xảy ra lỗi không xác định khi gọi API.';
    }
  }
  if (error instanceof Error) return error.message;
  return 'Đã xảy ra lỗi không xác định.';
}

export interface AuthSession {
  accessToken: string;
  refreshToken?: string;
  user?: unknown;
}

export function readAuthSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    return parsed?.accessToken ? parsed : null;
  } catch {
    return null;
  }
}

export function writeAuthSession(session: AuthSession | null): void {
  if (typeof window === 'undefined') return;
  if (!session) {
    window.localStorage.removeItem(AUTH_SESSION_KEY);
    return;
  }
  window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
}

export function getAccessToken(): string | null {
  return readAuthSession()?.accessToken ?? null;
}

/* ------------------------------------------------------------------ */
/* Refresh-token plumbing                                              */
/* ------------------------------------------------------------------ */

type RefreshHandler = () => Promise<string | null>;

let refreshHandler: RefreshHandler | null = null;
let unauthorizedHandler: (() => void) | null = null;
let refreshInFlight: Promise<string | null> | null = null;

/** Called once by authService to wire real token refresh / logout. */
export function setAuthHandlers(handlers: {
  refresh?: RefreshHandler;
  onUnauthorized?: () => void;
}): void {
  if (handlers.refresh) refreshHandler = handlers.refresh;
  if (handlers.onUnauthorized) unauthorizedHandler = handlers.onUnauthorized;
}

/* ------------------------------------------------------------------ */
/* Core request                                                        */
/* ------------------------------------------------------------------ */

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
  timeoutMs?: number;
  /** Skip Authorization header (e.g. login endpoint). */
  anonymous?: boolean;
  /** Internal: prevents infinite 401 -> refresh -> retry loops. */
  _retried?: boolean;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function parseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      throw new ApiError(ApiErrorCode.Parse, 'Phản hồi từ máy chủ không đúng định dạng JSON.');
    }
  }
  const text = await response.text();
  return text || null;
}

async function rawRequest<T>(path: string, options: RequestOptions): Promise<T> {
  if (!API_CONFIGURED) {
    throw new ApiError(
      ApiErrorCode.NotConfigured,
      'VITE_API_BASE_URL chưa được cấu hình.'
    );
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  );

  const headers: Record<string, string> = { Accept: 'application/json', ...options.headers };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (!options.anonymous) {
    const token = getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    window.clearTimeout(timeout);
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError(ApiErrorCode.Timeout, 'Yêu cầu API quá thời gian chờ.');
    }
    throw new ApiError(ApiErrorCode.Network, 'Không thể kết nối đến máy chủ.');
  }
  window.clearTimeout(timeout);

  const data = await parseBody(response);

  if (response.status === 401 && !options.anonymous && !options._retried) {
    const newToken = await tryRefresh();
    if (newToken) {
      return rawRequest<T>(path, { ...options, _retried: true });
    }
    unauthorizedHandler?.();
    throw new ApiError(ApiErrorCode.Unauthorized, 'Phiên đăng nhập đã hết hạn.', 401, data);
  }

  if (!response.ok) {
    const message =
      (data as { message?: string; title?: string } | null)?.message ??
      (data as { title?: string } | null)?.title ??
      `HTTP ${response.status}`;
    throw new ApiError(ApiErrorCode.Http, message, response.status, data);
  }

  return data as T;
}

async function tryRefresh(): Promise<string | null> {
  if (!refreshHandler) return null;
  if (!refreshInFlight) {
    refreshInFlight = refreshHandler()
      .catch(() => null)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

/* ------------------------------------------------------------------ */
/* Public helpers                                                      */
/* ------------------------------------------------------------------ */

export const apiClient = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    rawRequest<T>(path, { ...options, method: 'GET' }),

  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    rawRequest<T>(path, { ...options, method: 'POST', body }),

  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    rawRequest<T>(path, { ...options, method: 'PUT', body }),

  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    rawRequest<T>(path, { ...options, method: 'PATCH', body }),

  delete: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    rawRequest<T>(path, { ...options, method: 'DELETE' }),

  /** Unwraps common list envelopes: T[] | { items: T[] } | { data: T[] }. */
  async list<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<T[]> {
    const data = await rawRequest<unknown>(path, { ...options, method: 'GET' });
    if (Array.isArray(data)) return data as T[];
    if (data && typeof data === 'object') {
      const record = data as Record<string, unknown>;
      if (Array.isArray(record.items)) return record.items as T[];
      if (Array.isArray(record.data)) return record.data as T[];
      if (Array.isArray(record.results)) return record.results as T[];
    }
    return [];
  },
};
