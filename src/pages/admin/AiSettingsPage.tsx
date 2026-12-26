import { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Save, Sparkles } from 'lucide-react';
import { PageHeader, SectionHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Input,
  Select,
  TableSkeleton,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { pushAuditLog } from '@/repositories';
import { describeApiError } from '@/services/apiClient';
import { settingsService } from '@/services/systemService';
import { DIFFICULTY_LABELS, type AiSettings, type Difficulty } from '@/types';
import { cn } from '@/utils/cn';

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

export function AiSettingsPage() {
  const { showToast } = useToast();
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';

  const [settings, setSettings] = useState<AiSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<AiSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const fetched = await settingsService.getAi();
      setSettings(fetched);
      setOriginalSettings(fetched);
    } catch (err) {
      setSettings(null);
      setOriginalSettings(null);
      setLoadError(describeApiError(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const updateSettings = (updater: (prev: AiSettings) => AiSettings) =>
    setSettings((prev) => (prev ? updater(prev) : prev));

  const updateRubricScore = (key: string, maxScore: number) => {
    updateSettings((prev) => ({
      ...prev,
      rubric: prev.rubric.map((item) => (item.key === key ? { ...item, maxScore } : item)),
    }));
  };

  const resetRubricItem = (key: string) => {
    const original = originalSettings?.rubric.find((item) => item.key === key);
    if (!original) return;
    updateRubricScore(key, original.maxScore);
  };

  const handleSave = async () => {
    if (!settings) return;
    const current = settings;
    setSaving(true);
    try {
      const saved = await settingsService.updateAi(current);
      setSettings(saved);
      setOriginalSettings(saved);
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'update',
        entity: 'Cấu hình',
        entityId: 'ai-settings',
        summary: `Cập nhật cấu hình AI (model ${current.model}, ngưỡng tin cậy ${current.confidenceThreshold}%).`,
      });
      showToast({ variant: 'success', title: 'Đã lưu cấu hình AI' });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Không thể lưu cấu hình AI',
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
        title="AI Settings"
        description="Cấu hình mô hình, ngưỡng tin cậy, rubric chấm Writing và prompt template cho các tác vụ AI (mô phỏng)."
        badge={<Badge variant="cyan">Mô phỏng</Badge>}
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

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : loadError || !settings ? (
        <ErrorState
          description={loadError ?? 'Không thể tải cấu hình AI.'}
          onRetry={() => void load()}
        />
      ) : (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card padding="lg">
            <SectionHeader eyebrow="Mô hình" title="Cấu hình Engine" as="h3" />
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Nhà cung cấp (Provider)"
                value={settings.provider}
                onChange={(e) => updateSettings((prev) => ({ ...prev, provider: e.target.value }))}
              />
              <Input
                label="Model"
                value={settings.model}
                onChange={(e) => updateSettings((prev) => ({ ...prev, model: e.target.value }))}
              />
              <Input
                label="Số câu hỏi mỗi tài liệu"
                type="number"
                min={1}
                value={settings.questionCountPerDoc}
                onChange={(e) =>
                  updateSettings((prev) => ({ ...prev, questionCountPerDoc: Number.parseInt(e.target.value, 10) || 1 }))
                }
              />
              <Select
                label="Độ khó mặc định"
                value={settings.questionDifficulty}
                onChange={(e) => updateSettings((prev) => ({ ...prev, questionDifficulty: e.target.value }))}
                options={(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((key) => ({
                  value: key,
                  label: DIFFICULTY_LABELS[key],
                }))}
              />
            </div>

            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="confidence"
                  className="text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Ngưỡng tin cậy tự động
                </label>
                <Badge variant="primary">{settings.confidenceThreshold}%</Badge>
              </div>
              <input
                id="confidence"
                type="range"
                min={0}
                max={100}
                value={settings.confidenceThreshold}
                onChange={(e) =>
                  updateSettings((prev) => ({ ...prev, confidenceThreshold: Number.parseInt(e.target.value, 10) }))
                }
                className="w-full accent-brand-600"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Câu hỏi AI có độ tin cậy từ ngưỡng này trở lên có thể tự động duyệt (nếu bật).
              </p>
            </div>

            <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
              <ToggleRow
                label="Tự động phê duyệt"
                description="Tự động đưa câu hỏi AI đạt ngưỡng tin cậy vào ngân hàng chính thức."
                checked={settings.autoApprove}
                onChange={(value) => updateSettings((prev) => ({ ...prev, autoApprove: value }))}
              />
            </div>
          </Card>

          <Card padding="lg">
            <SectionHeader
              eyebrow="Rubric"
              title="Tiêu chí chấm Writing"
              description="Điều chỉnh điểm tối đa cho từng tiêu chí (mặc định 2 điểm/tiêu chí)."
              as="h3"
            />
            <div className="mt-4 space-y-2.5">
              {settings.rubric.map((item) => {
                const original = originalSettings?.rubric.find((r) => r.key === item.key);
                return (
                  <div
                    key={item.key}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 dark:border-slate-800"
                  >
                    <span className="min-w-0 flex-1 text-sm text-slate-700 dark:text-slate-200">{item.label}</span>
                    <Input
                      type="number"
                      min={0}
                      inputSize="sm"
                      containerClassName="w-24"
                      value={item.maxScore}
                      onChange={(e) => updateRubricScore(item.key, Number.parseInt(e.target.value, 10) || 0)}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                      disabled={original ? original.maxScore === item.maxScore : true}
                      onClick={() => resetRubricItem(item.key)}
                    >
                      Mặc định
                    </Button>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card padding="lg">
            <SectionHeader eyebrow="Prompt" title="Prompt template" as="h3" />
            <div className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="prompt" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Prompt sinh câu hỏi
                </label>
                <textarea
                  id="prompt"
                  rows={4}
                  value={settings.promptTemplate}
                  onChange={(e) => updateSettings((prev) => ({ ...prev, promptTemplate: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="writing-prompt" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Prompt chấm Writing
                </label>
                <textarea
                  id="writing-prompt"
                  rows={4}
                  value={settings.writingPromptTemplate}
                  onChange={(e) => updateSettings((prev) => ({ ...prev, writingPromptTemplate: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
                />
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card variant="muted" padding="lg">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyanbrand-50 text-cyanbrand-600 dark:bg-cyanbrand-950/70 dark:text-cyanbrand-400">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">Tóm tắt cấu hình</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Cấu hình được lưu trên máy chủ và áp dụng cho các tác vụ AI của nền tảng.
                </p>
              </div>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Provider</dt>
                <dd className="truncate text-right font-medium text-slate-800 dark:text-slate-100">{settings.provider}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Model</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">{settings.model}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Tự động duyệt</dt>
                <dd>
                  <Badge variant={settings.autoApprove ? 'success' : 'outline'}>
                    {settings.autoApprove ? 'Bật' : 'Tắt'}
                  </Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Tổng điểm rubric</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">
                  {settings.rubric.reduce((sum, item) => sum + item.maxScore, 0)} điểm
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
