import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, KeyRound, Mail, ServerOff } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { APP_BRAND } from '@/config/constants';
import { getRoleHome } from '@/config/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import { ThemeSelector } from '@/components/common/ThemeSelector';
import { describeApiError, isApiError, ApiErrorCode } from '@/services/apiClient';

interface LocationState {
  from?: string;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, role, status } = useAuth();
  const { resolvedTheme } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);

  // Already signed in -> go to role home.
  if (status === 'authenticated' && isAuthenticated && role) {
    const from = (location.state as LocationState | null)?.from;
    navigate(from && from !== '/login' ? from : getRoleHome(role), { replace: true });
    return null;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Vui lòng nhập email và mật khẩu.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setNotConfigured(false);
    try {
      const user = await login({ email, password });
      const from = (location.state as LocationState | null)?.from;
      navigate(from && from !== '/login' ? from : getRoleHome(user.role), { replace: true });
    } catch (err) {
      if (isApiError(err) && err.code === ApiErrorCode.NotConfigured) {
        setNotConfigured(true);
      }
      setError(describeApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface-light px-4 py-10 dark:bg-surface-dark">
      {/* Ambient editorial backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.05] dark:opacity-[0.07]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgb(30 64 175) 0, transparent 40%), radial-gradient(circle at 80% 80%, rgb(8 145 178) 0, transparent 40%)',
        }}
      />

      <div className="absolute right-4 top-4">
        <ThemeSelector />
      </div>

      <div className="relative w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo to="/login" />
          <h1 className="mt-6 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Đăng nhập ENGLISH HUB
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {APP_BRAND.slogan}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-surface-darkcard sm:p-8">
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
              disabled={submitting}
            />
            <Input
              label="Mật khẩu"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<KeyRound className="h-4 w-4" />}
              disabled={submitting}
            />

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
              >
                {notConfigured ? (
                  <ServerOff className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <div>
                  <p className="font-medium">
                    {notConfigured ? 'Máy chủ chưa được cấu hình' : 'Đăng nhập thất bại'}
                  </p>
                  <p className="mt-0.5 text-xs opacity-90">{error}</p>
                </div>
              </div>
            )}

            <Button type="submit" className="w-full" loading={submitting}>
              Đăng nhập
            </Button>
          </form>

          <p className="mt-6 text-center text-xs leading-relaxed text-slate-400 dark:text-slate-500">
            Xác thực được thực hiện bởi Backend API. Ứng dụng không lưu trữ thông tin
            đăng nhập ngoài phiên làm việc an toàn.
          </p>
        </div>

        <p className="mt-4 text-center text-[11px] text-slate-400 dark:text-slate-600">
          Theme: {resolvedTheme} · {APP_BRAND.version}
        </p>
      </div>
    </div>
  );
}
