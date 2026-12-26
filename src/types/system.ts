export type AuditAction =
  | 'create'
  | 'update'
  | 'delete'
  | 'approve'
  | 'reject'
  | 'login'
  | 'role_change'
  | 'lock'
  | 'unlock'
  | 'import'
  | 'grade';

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  create: 'Tạo mới',
  update: 'Cập nhật',
  delete: 'Xóa',
  approve: 'Phê duyệt',
  reject: 'Từ chối',
  login: 'Đăng nhập',
  role_change: 'Đổi vai trò',
  lock: 'Khóa tài khoản',
  unlock: 'Mở khóa',
  import: 'Nhập dữ liệu',
  grade: 'Chấm điểm',
};

export interface AuditLogEntry {
  id: string;
  actor: string;
  actorRole: string;
  action: AuditAction;
  entity: string;
  entityId: string;
  summary: string;
  timestampIso: string;
  timestampLabel: string;
}

export type AiJobType = 'document_processing' | 'question_generation' | 'writing_evaluation';

export const AI_JOB_TYPE_LABELS: Record<AiJobType, string> = {
  document_processing: 'Xử lý tài liệu',
  question_generation: 'Sinh câu hỏi',
  writing_evaluation: 'Chấm Writing',
};

export type AiJobStatus = 'queued' | 'processing' | 'completed' | 'failed';

export const AI_JOB_STATUS_LABELS: Record<AiJobStatus, string> = {
  queued: 'Đang chờ',
  processing: 'Đang xử lý',
  completed: 'Hoàn thành',
  failed: 'Thất bại',
};

export interface AiJob {
  id: string;
  type: AiJobType;
  status: AiJobStatus;
  inputName: string;
  progress: number;
  submittedBy: string;
  submittedAt: string;
  completedAt?: string;
  resultSummary?: string;
  error?: string;
  retryCount: number;
}

export interface AiSettings {
  provider: string;
  model: string;
  confidenceThreshold: number;
  autoApprove: boolean;
  questionCountPerDoc: number;
  questionDifficulty: string;
  rubric: Array<{ key: string; label: string; maxScore: number }>;
  promptTemplate: string;
  writingPromptTemplate: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  audience: 'all' | 'students' | 'teachers' | 'class';
  classId?: string;
  channels: string[];
  sentAt: string;
  status: 'draft' | 'sent' | 'scheduled';
  recipientsCount: number;
}

export interface SystemSettings {
  general: {
    siteName: string;
    slogan: string;
    supportEmail: string;
    timezone: string;
    defaultRole: string;
  };
  branding: {
    primaryColor: string;
    accentColor: string;
    logoText: string;
  };
  learning: {
    passingScore: number;
    weeklyGoalMinutes: number;
    streakTarget: number;
  };
  leaderboard: {
    enabled: boolean;
    quizWeight: number;
    writingWeight: number;
    accuracyWeight: number;
    cycleStartDay: string;
  };
  notificationPrefs: {
    emailEnabled: boolean;
    pushEnabled: boolean;
    assignmentReminder: boolean;
    weeklyDigest: boolean;
  };
}
