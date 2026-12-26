import { useCallback, useEffect, useState } from 'react';
import { Bell, Globe, GraduationCap, Palette, RotateCcw, Save, SlidersHorizontal, Trophy } from 'lucide-react';
import { PageHeader, SectionHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Input,
  Select,
  TableSkeleton,
  Tabs,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { pushAuditLog } from '@/repositories';
import { describeApiError } from '@/services/apiClient';
import { settingsService } from '@/services/systemService';
import type { SystemSettings } from '@/types';
import { cn } from '@/utils/cn';

type SettingsTab = 'general' | 'branding' | 'learning' | 'leaderboard' | 'notification';

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Ho_Chi_Minh (GMT+7)', label: 'Asia/Ho_Chi_Minh (GMT+7)' },
  { value: 'Asia/Singapore (GMT+8)', label: 'Asia/Singapore (GMT+8)' },
  { value: 'UTC (GMT+0)', label: 'UTC (GMT+0)' },
];

const ROLE_OPTIONS = [
  { value: 'STUDENT', label: 'Sinh viên (STUDENT)' },
  { value: 'TEACHER', label: 'Giảng viên (TEACHER)' },
  { value: 'ADMIN', label: 'Quản trị (ADMIN)' },
];

const CYCLE_DAY_OPTIONS = [
  { value: 'Monday', label: 'Thứ Hai' },
  { value: 'Tuesday', label: 'Thứ Ba' },
  { value: 'Wednesday', label: 'Thứ Tư' },
  { value: 'Thursday', label: 'Thứ Năm' },
  { value: 'Friday', label: 'Thứ Sáu' },
  { value: 'Saturday', label: 'Thứ Bảy' },
  { value: 'Sunday', label: 'Chủ Nhật' },
];

function toInt(value: string): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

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

export function SystemSettingsPage() {
  const { showToast } = useToast();
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';

  const [tab, setTab] = useState<SettingsTab>('general');
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      setSettings(await settingsService.getSystem());
    } catch (err) {
      setSettings(null);
      setLoadError(describeApiError(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const weightTotal = settings
    ? settings.leaderboard.quizWeight +
      settings.leaderboard.writingWeight +
      settings.leaderboard.accuracyWeight
    : 0;

  const updateGeneral = (patch: Partial<SystemSettings['general']>) =>
    setSettings((prev) =>
      prev ? { ...prev, general: { ...prev.general, ...patch } } : prev
    );

  const updateBranding = (patch: Partial<SystemSettings['branding']>) =>
    setSettings((prev) =>
      prev ? { ...prev, branding: { ...prev.branding, ...patch } } : prev
    );

  const updateLearning = (patch: Partial<SystemSettings['learning']>) =>
    setSettings((prev) =>
      prev ? { ...prev, learning: { ...prev.learning, ...patch } } : prev
    );

  const updateLeaderboard = (patch: Partial<SystemSettings['leaderboard']>) =>
    setSettings((prev) =>
      prev ? { ...prev, leaderboard: { ...prev.leaderboard, ...patch } } : prev
    );

  const updateNotification = (patch: Partial<SystemSettings['notificationPrefs']>) =>
    setSettings((prev) =>
      prev ? { ...prev, notificationPrefs: { ...prev.notificationPrefs, ...patch } } : prev
    );

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      await settingsService.updateSystem(settings);
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'update',
        entity: 'Cấu hình',
        entityId: 'sys-settings',
        summary: `Cập nhật cấu hình hệ thống (${settings.general.siteName} · trọng số BXH ${weightTotal}%).`,
      });
      showToast({ variant: 'success', title: 'Đã lưu cấu hình hệ thống' });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Không thể lưu cấu hình',
        description: describeApiError(err),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReload = () => {
    void load();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="System Settings"
        description="Cấu hình chung, thương hiệu, thiết lập học tập, bảng xếp hạng và tùy chọn thông báo của nền tảng."
        badge={<Badge variant="primary">Quản trị</Badge>}
        actions={
          <>
            <Button
              variant="outline"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={handleReload}
              disabled={isLoading}
            >
              Tải lại từ máy chủ
            </Button>
            <Button
              leftIcon={<Save className="h-4 w-4" />}
              onClick={() => void handleSave()}
              loading={saving}
              disabled={!settings}
            >
              Lưu cấu hình
            </Button>
          </>
        }
      />

      <Tabs
        variant="underline"
        activeTab={tab}
        onChange={(id) => setTab(id as SettingsTab)}
        items={[
          { id: 'general', label: 'Chung', icon: <SlidersHorizontal className="h-4 w-4" /> },
          { id: 'branding', label: 'Thương hiệu', icon: <Palette className="h-4 w-4" /> },
          { id: 'learning', label: 'Học tập', icon: <GraduationCap className="h-4 w-4" /> },
          { id: 'leaderboard', label: 'Bảng xếp hạng', icon: <Trophy className="h-4 w-4" /> },
          { id: 'notification', label: 'Thông báo', icon: <Bell className="h-4 w-4" /> },
        ]}
      />

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : loadError || !settings ? (
        <ErrorState
          description={loadError ?? 'Không thể tải cấu hình hệ thống.'}
          onRetry={() => void load()}
        />
      ) : (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {tab === 'general' && (
            <Card padding="lg">
              <SectionHeader
                eyebrow="Chung"
                title="Thông tin hệ thống"
                description="Tên nền tảng, khẩu hiệu và cấu hình liên hệ."
                as="h3"
              />
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Tên nền tảng"
                  value={settings.general.siteName}
                  onChange={(e) => updateGeneral({ siteName: e.target.value })}
                />
                <Input
                  label="Khẩu hiệu (Slogan)"
                  value={settings.general.slogan}
                  onChange={(e) => updateGeneral({ slogan: e.target.value })}
                />
                <Input
                  label="Email hỗ trợ"
                  type="email"
                  value={settings.general.supportEmail}
                  onChange={(e) => updateGeneral({ supportEmail: e.target.value })}
                />
                <Select
                  label="Múi giờ"
                  value={settings.general.timezone}
                  onChange={(e) => updateGeneral({ timezone: e.target.value })}
                  options={TIMEZONE_OPTIONS}
                />
                <Select
                  label="Vai trò mặc định"
                  value={settings.general.defaultRole}
                  onChange={(e) => updateGeneral({ defaultRole: e.target.value })}
                  helperText="Áp dụng cho tài khoản mới đăng ký."
                  options={ROLE_OPTIONS}
                />
              </div>
            </Card>
          )}

          {tab === 'branding' && (
            <Card padding="lg">
              <SectionHeader
                eyebrow="Thương hiệu"
                title="Màu sắc & Logo"
                description="Bảng màu thương hiệu và chữ hiển thị trên logo."
                as="h3"
              />
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Màu chính (Primary)
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      aria-label="Chọn màu chính"
                      value={settings.branding.primaryColor}
                      onChange={(e) => updateBranding({ primaryColor: e.target.value })}
                      className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-surface-darkcard"
                    />
                    <Input
                      value={settings.branding.primaryColor}
                      onChange={(e) => updateBranding({ primaryColor: e.target.value })}
                      containerClassName="flex-1"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Màu nhấn (Accent)
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      aria-label="Chọn màu nhấn"
                      value={settings.branding.accentColor}
                      onChange={(e) => updateBranding({ accentColor: e.target.value })}
                      className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-surface-darkcard"
                    />
                    <Input
                      value={settings.branding.accentColor}
                      onChange={(e) => updateBranding({ accentColor: e.target.value })}
                      containerClassName="flex-1"
                    />
                  </div>
                </div>
                <Input
                  label="Chữ trên logo"
                  value={settings.branding.logoText}
                  onChange={(e) => updateBranding({ logoText: e.target.value })}
                />
              </div>
              <div className="mt-5 flex items-center gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-xl font-display text-lg font-semibold text-white"
                  style={{ backgroundColor: settings.branding.primaryColor }}
                >
                  {settings.branding.logoText || 'EH'}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                    {settings.general.siteName || 'ENGLISH HUB'}
                  </p>
                  <span
                    className="mt-1 inline-block h-1.5 w-16 rounded-full"
                    style={{ backgroundColor: settings.branding.accentColor }}
                  />
                </div>
              </div>
            </Card>
          )}

          {tab === 'learning' && (
            <Card padding="lg">
              <SectionHeader
                eyebrow="Học tập"
                title="Thiết lập học tập"
                description="Ngưỡng đạt và mục tiêu học tập mặc định cho sinh viên."
                as="h3"
              />
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Input
                  label="Điểm đạt (%)"
                  type="number"
                  min={0}
                  max={100}
                  value={settings.learning.passingScore}
                  onChange={(e) => updateLearning({ passingScore: toInt(e.target.value) })}
                />
                <Input
                  label="Mục tiêu tuần (phút)"
                  type="number"
                  min={0}
                  value={settings.learning.weeklyGoalMinutes}
                  onChange={(e) => updateLearning({ weeklyGoalMinutes: toInt(e.target.value) })}
                />
                <Input
                  label="Mục tiêu streak (ngày)"
                  type="number"
                  min={0}
                  value={settings.learning.streakTarget}
                  onChange={(e) => updateLearning({ streakTarget: toInt(e.target.value) })}
                />
              </div>
            </Card>
          )}

          {tab === 'leaderboard' && (
            <Card padding="lg">
              <SectionHeader
                eyebrow="Xếp hạng"
                title="Cấu hình bảng xếp hạng"
                description="Trọng số tính điểm thi đua theo công thức Quiz · Writing · Accuracy."
                as="h3"
              />
              <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
                <ToggleRow
                  label="Bật bảng xếp hạng"
                  description="Hiển thị bảng xếp hạng tuần cho sinh viên trên dashboard."
                  checked={settings.leaderboard.enabled}
                  onChange={(value) => updateLeaderboard({ enabled: value })}
                />
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Input
                  label="Trọng số Quiz (%)"
                  type="number"
                  min={0}
                  max={100}
                  value={settings.leaderboard.quizWeight}
                  onChange={(e) => updateLeaderboard({ quizWeight: toInt(e.target.value) })}
                />
                <Input
                  label="Trọng số Writing (%)"
                  type="number"
                  min={0}
                  max={100}
                  value={settings.leaderboard.writingWeight}
                  onChange={(e) => updateLeaderboard({ writingWeight: toInt(e.target.value) })}
                />
                <Input
                  label="Trọng số Accuracy (%)"
                  type="number"
                  min={0}
                  max={100}
                  value={settings.leaderboard.accuracyWeight}
                  onChange={(e) => updateLeaderboard({ accuracyWeight: toInt(e.target.value) })}
                />
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-900/50">
                <span className="text-sm text-slate-600 dark:text-slate-300">Tổng trọng số</span>
                <Badge variant={weightTotal === 100 ? 'success' : 'warning'}>{weightTotal}%</Badge>
              </div>
              {weightTotal !== 100 && (
                <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                  Tổng trọng số nên bằng 100%. Hiện tại: {weightTotal}%.
                </p>
              )}
              <div className="mt-4">
                <Select
                  label="Ngày bắt đầu chu kỳ"
                  value={settings.leaderboard.cycleStartDay}
                  onChange={(e) => updateLeaderboard({ cycleStartDay: e.target.value })}
                  options={CYCLE_DAY_OPTIONS}
                />
              </div>
            </Card>
          )}

          {tab === 'notification' && (
            <Card padding="lg">
              <SectionHeader
                eyebrow="Thông báo"
                title="Tùy chọn thông báo mặc định"
                description="Kênh và loại thông báo bật sẵn cho người dùng mới."
                as="h3"
              />
              <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
                <ToggleRow
                  label="Email thông báo"
                  description="Gửi email khi có bài tập mới hoặc phản hồi từ giảng viên."
                  checked={settings.notificationPrefs.emailEnabled}
                  onChange={(value) => updateNotification({ emailEnabled: value })}
                />
                <ToggleRow
                  label="Thông báo đẩy (Push)"
                  description="Hiển thị thông báo tức thời trên trình duyệt."
                  checked={settings.notificationPrefs.pushEnabled}
                  onChange={(value) => updateNotification({ pushEnabled: value })}
                />
                <ToggleRow
                  label="Nhắc hạn nộp bài"
                  description="Nhắc trước 24 giờ khi bài tập sắp đến hạn."
                  checked={settings.notificationPrefs.assignmentReminder}
                  onChange={(value) => updateNotification({ assignmentReminder: value })}
                />
                <ToggleRow
                  label="Bản tin tuần"
                  description="Tổng hợp tiến độ và thành tích học tập mỗi tuần."
                  checked={settings.notificationPrefs.weeklyDigest}
                  onChange={(value) => updateNotification({ weeklyDigest: value })}
                />
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card variant="muted" padding="lg">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400">
                <Globe className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">Tóm tắt cấu hình</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Cấu hình được lưu trên máy chủ và áp dụng cho toàn nền tảng.
                </p>
              </div>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Nền tảng</dt>
                <dd className="truncate text-right font-medium text-slate-800 dark:text-slate-100">
                  {settings.general.siteName}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Vai trò mặc định</dt>
                <dd>
                  <Badge variant="outline">{settings.general.defaultRole}</Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Điểm đạt</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">
                  {settings.learning.passingScore}%
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Trọng số BXH</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">
                  {settings.leaderboard.quizWeight}/{settings.leaderboard.writingWeight}/
                  {settings.leaderboard.accuracyWeight}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Bảng xếp hạng</dt>
                <dd>
                  <Badge variant={settings.leaderboard.enabled ? 'success' : 'outline'}>
                    {settings.leaderboard.enabled ? 'Bật' : 'Tắt'}
                  </Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Múi giờ</dt>
                <dd className="truncate text-right font-medium text-slate-800 dark:text-slate-100">
                  {settings.general.timezone}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
      )}
    </div>
  );
}
