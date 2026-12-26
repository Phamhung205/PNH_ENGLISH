import { useEffect, useState } from 'react';
import { Bell, Globe, Monitor, Palette, Save } from 'lucide-react';
import { PageHeader, SectionHeader } from '@/components/common';
import { Button, Card, EmptyState, ErrorState, Select } from '@/components/ui';
import { ThemeSelector } from '@/components/common/ThemeSelector';
import { useToast } from '@/hooks/useToast';
import { settingsService } from '@/services/systemService';
import { describeApiError } from '@/services/apiClient';
import { cn } from '@/utils/cn';
import type { SystemSettings } from '@/types';

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

function ToggleRow({ label, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
          checked ? 'bg-brand-600 dark:bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'
        )}
      >
        <span
          className={cn(
            'inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-6' : 'translate-x-1'
          )}
        />
      </button>
    </div>
  );
}

type LoadState = 'loading' | 'ready' | 'error';

export function SettingsPage() {
  const { showToast } = useToast();
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [language, setLanguage] = useState('vi');

  const load = async () => {
    setLoadState('loading');
    setLoadError(null);
    try {
      const data = await settingsService.getSystem();
      setSettings(data);
      setLoadState('ready');
    } catch (err) {
      setSettings(null);
      setLoadError(describeApiError(err));
      setLoadState('error');
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const prefs = settings?.notificationPrefs;

  const updatePref = (key: keyof NonNullable<SystemSettings['notificationPrefs']>, value: boolean) => {
    setSettings((prev) =>
      prev
        ? {
            ...prev,
            notificationPrefs: { ...prev.notificationPrefs, [key]: value },
          }
        : prev
    );
  };

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await settingsService.updateSystem(settings);
      setSettings(updated);
      showToast({ variant: 'success', title: 'Đã lưu tùy chọn thông báo' });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Không thể lưu tùy chọn',
        description: describeApiError(err),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Tùy chọn giao diện, ngôn ngữ và cách bạn nhận thông báo từ ENGLISH HUB."
        actions={
          <Button
            leftIcon={<Save className="h-4 w-4" />}
            loading={saving}
            disabled={loadState !== 'ready' || !settings}
            onClick={() => void handleSave()}
          >
            Lưu tùy chọn
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card padding="lg">
          <SectionHeader eyebrow="Giao diện" title="Chế độ hiển thị" as="h3" />
          <div className="mt-5 flex items-start gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400">
              <Palette className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                Theme: System / Light / Dark
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Mặc định theo hệ điều hành, không nhấp nháy khi tải trang.
              </p>
              <div className="mt-3">
                <ThemeSelector />
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
            <Monitor className="h-3.5 w-3.5" />
            Lựa chọn theme được lưu trong localStorage và áp dụng tức thì.
          </div>
        </Card>

        <Card padding="lg">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyanbrand-50 text-cyanbrand-600 dark:bg-cyanbrand-950/70 dark:text-cyanbrand-400">
              <Globe className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <SectionHeader eyebrow="Khu vực" title="Ngôn ngữ & Múi giờ" as="h3" />
            </div>
          </div>
          <div className="mt-5 space-y-4">
            <Select
              label="Ngôn ngữ hiển thị"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              options={[
                { value: 'vi', label: 'Tiếng Việt' },
                { value: 'en', label: 'English (US)' },
              ]}
            />
            <Select
              label="Múi giờ"
              value="gmt7"
              onChange={() => undefined}
              options={[{ value: 'gmt7', label: 'Asia/Ho_Chi_Minh (GMT+7)' }]}
            />
          </div>
          <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
            Các tùy chọn khu vực hiện áp dụng trên phiên làm việc này.
          </p>
        </Card>

        <Card padding="lg" className="lg:col-span-2">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Bell className="h-4 w-4" />
            </span>
            <SectionHeader eyebrow="Thông báo" title="Tùy chọn nhận thông báo" as="h3" />
          </div>
          {loadState === 'loading' ? (
            <div className="mt-4">
              <EmptyState
                icon={<Bell className="h-6 w-6" />}
                title="Đang tải tùy chọn thông báo"
                description="Cấu hình thông báo đang được tải từ hệ thống."
              />
            </div>
          ) : loadState === 'error' ? (
            <div className="mt-4">
              <ErrorState
                title="Không thể tải tùy chọn thông báo"
                description={loadError ?? 'Đã xảy ra lỗi khi kết nối máy chủ.'}
                onRetry={() => void load()}
              />
            </div>
          ) : prefs ? (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              <ToggleRow
                label="Email thông báo"
                description="Nhận email khi có bài tập mới hoặc phản hồi từ giảng viên."
                checked={prefs.emailEnabled}
                onChange={(value) => updatePref('emailEnabled', value)}
              />
              <ToggleRow
                label="Thông báo đẩy (Push)"
                description="Hiển thị thông báo tức thời trên trình duyệt."
                checked={prefs.pushEnabled}
                onChange={(value) => updatePref('pushEnabled', value)}
              />
              <ToggleRow
                label="Nhắc hạn nộp bài"
                description="Nhắc trước 24 giờ khi bài tập sắp đến hạn."
                checked={prefs.assignmentReminder}
                onChange={(value) => updatePref('assignmentReminder', value)}
              />
              <ToggleRow
                label="Bản tin tuần"
                description="Tổng hợp tiến độ và thành tích học tập mỗi tuần."
                checked={prefs.weeklyDigest}
                onChange={(value) => updatePref('weeklyDigest', value)}
              />
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
