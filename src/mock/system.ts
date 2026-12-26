import type {
  AiJob,
  AiSettings,
  AuditAction,
  AuditLogEntry,
  SystemNotification,
  SystemSettings,
} from '@/types';

const NOW = '2026-09-01T08:00:00+07:00';

interface AuditSeed {
  actor: string;
  actorRole: string;
  action: AuditAction;
  entity: string;
  entityId: string;
  summary: string;
  timestampIso: string;
  timestampLabel: string;
}

const AUDIT_SEEDS: AuditSeed[] = [
  {
    actor: 'Lê Thảo Vy',
    actorRole: 'ADMIN',
    action: 'approve',
    entity: 'Câu hỏi',
    entityId: 'Q-0001',
    summary: 'Phê duyệt câu hỏi "implement — multiple choice" vào ngân hàng chính thức.',
    timestampIso: '2026-12-23T14:10:00+07:00',
    timestampLabel: '23/12 · 14:10',
  },
  {
    actor: 'Lê Thảo Vy',
    actorRole: 'ADMIN',
    action: 'create',
    entity: 'Người dùng',
    entityId: 'tea-03',
    summary: 'Tạo tài khoản giảng viên "ThS. Nguyễn Quốc Bảo".',
    timestampIso: '2026-12-22T09:05:00+07:00',
    timestampLabel: '22/12 · 09:05',
  },
  {
    actor: 'Nguyễn Đức Toàn',
    actorRole: 'ADMIN',
    action: 'role_change',
    entity: 'Người dùng',
    entityId: 'stu-14',
    summary: 'Chuyển vai trò tài khoản Dương Hải Yến sang trạng thái chờ kích hoạt.',
    timestampIso: '2026-12-21T16:40:00+07:00',
    timestampLabel: '21/12 · 16:40',
  },
  {
    actor: 'ThS. Trần Hoàng Nam',
    actorRole: 'TEACHER',
    action: 'grade',
    entity: 'Bài viết',
    entityId: 'essay-1',
    summary: 'Chấm điểm Writing "Opinion Essay — Technology in Education" (8.0/10).',
    timestampIso: '2026-12-19T10:00:00+07:00',
    timestampLabel: '19/12 · 10:00',
  },
  {
    actor: 'Cô Phạm Thu Hà',
    actorRole: 'TEACHER',
    action: 'create',
    entity: 'Quiz',
    entityId: 'quiz-4',
    summary: 'Tạo Quiz "Reading Quiz — IELTS Academic Reading".',
    timestampIso: '2026-12-18T11:20:00+07:00',
    timestampLabel: '18/12 · 11:20',
  },
  {
    actor: 'Lê Thảo Vy',
    actorRole: 'ADMIN',
    action: 'import',
    entity: 'Câu hỏi',
    entityId: 'batch-01',
    summary: 'Nhập 48 câu hỏi từ tài liệu "Academic Word List.pdf".',
    timestampIso: '2026-12-17T08:30:00+07:00',
    timestampLabel: '17/12 · 08:30',
  },
  {
    actor: 'Nguyễn Đức Toàn',
    actorRole: 'ADMIN',
    action: 'lock',
    entity: 'Người dùng',
    entityId: 'stu-08',
    summary: 'Khóa tài khoản sinh viên Hoàng Nhật Minh do vi phạm quy chế thi.',
    timestampIso: '2026-12-16T15:12:00+07:00',
    timestampLabel: '16/12 · 15:12',
  },
  {
    actor: 'Cô Phạm Thu Hà',
    actorRole: 'TEACHER',
    action: 'reject',
    entity: 'Câu hỏi',
    entityId: 'Q-0024',
    summary: 'Từ chối câu hỏi do thiếu nguồn trích dẫn.',
    timestampIso: '2026-12-15T14:05:00+07:00',
    timestampLabel: '15/12 · 14:05',
  },
  {
    actor: 'Lê Thảo Vy',
    actorRole: 'ADMIN',
    action: 'update',
    entity: 'Cấu hình',
    entityId: 'sys-settings',
    summary: 'Cập nhật trọng số bảng xếp hạng tuần (Quiz 50% · Writing 30% · Accuracy 20%).',
    timestampIso: '2026-12-14T10:00:00+07:00',
    timestampLabel: '14/12 · 10:00',
  },
  {
    actor: 'ThS. Nguyễn Quốc Bảo',
    actorRole: 'TEACHER',
    action: 'create',
    entity: 'Đề thi',
    entityId: 'exam-3',
    summary: 'Tạo đề thi cuối kỳ "English for Computer Science".',
    timestampIso: '2026-12-12T09:45:00+07:00',
    timestampLabel: '12/12 · 09:45',
  },
  {
    actor: 'Nguyễn Đức Toàn',
    actorRole: 'ADMIN',
    action: 'login',
    entity: 'Phiên đăng nhập',
    entityId: 'sess-8842',
    summary: 'Đăng nhập hệ thống từ thiết bị quản trị.',
    timestampIso: '2026-12-11T07:55:00+07:00',
    timestampLabel: '11/12 · 07:55',
  },
  {
    actor: 'Lê Thảo Vy',
    actorRole: 'ADMIN',
    action: 'delete',
    entity: 'Giáo trình',
    entityId: 'book-old-02',
    summary: 'Lưu trữ giáo trình phiên bản cũ "Academic English 2019".',
    timestampIso: '2026-12-10T13:25:00+07:00',
    timestampLabel: '10/12 · 13:25',
  },
];

export const MOCK_AUDIT_LOGS: AuditLogEntry[] = AUDIT_SEEDS.map((seed, index) => ({
  id: `audit-${String(index + 1).padStart(3, '0')}`,
  ...seed,
}));

export const MOCK_AI_JOBS: AiJob[] = [
  {
    id: 'job-001',
    type: 'document_processing',
    status: 'completed',
    inputName: 'Academic Word List.pdf',
    progress: 100,
    submittedBy: 'Lê Thảo Vy',
    submittedAt: '2026-12-17T08:30:00+07:00',
    completedAt: '2026-12-17T08:34:00+07:00',
    resultSummary: 'Trích xuất 48 câu hỏi, 12 chủ đề, độ tin cậy trung bình 91%.',
    retryCount: 0,
  },
  {
    id: 'job-002',
    type: 'question_generation',
    status: 'processing',
    inputName: 'IELTS Reading Pack 2026.docx',
    progress: 62,
    submittedBy: 'Cô Phạm Thu Hà',
    submittedAt: '2026-12-24T09:15:00+07:00',
    resultSummary: 'Đang sinh câu hỏi đọc hiểu (28/45).',
    retryCount: 0,
  },
  {
    id: 'job-003',
    type: 'writing_evaluation',
    status: 'completed',
    inputName: 'essay-3 · IELTS Task 2',
    progress: 100,
    submittedBy: 'Hệ thống',
    submittedAt: '2026-12-23T20:00:00+07:00',
    completedAt: '2026-12-23T20:01:00+07:00',
    resultSummary: 'AI Score 7.4/10 · 5 tiêu chí rubric đã chấm.',
    retryCount: 0,
  },
  {
    id: 'job-004',
    type: 'question_generation',
    status: 'failed',
    inputName: 'Business Vocab Scan.pdf',
    progress: 34,
    submittedBy: 'ThS. Trần Hoàng Nam',
    submittedAt: '2026-12-22T14:40:00+07:00',
    error: 'Định dạng tệp không được hỗ trợ ở trang 3.',
    retryCount: 2,
  },
  {
    id: 'job-005',
    type: 'document_processing',
    status: 'queued',
    inputName: 'ESP IT Terminology.docx',
    progress: 0,
    submittedBy: 'ThS. Nguyễn Quốc Bảo',
    submittedAt: '2026-12-24T10:05:00+07:00',
    retryCount: 0,
  },
];

export const MOCK_AI_SETTINGS: AiSettings = {
  provider: 'English Hub AI Engine (Mock)',
  model: 'eh-eval-v2',
  confidenceThreshold: 85,
  autoApprove: false,
  questionCountPerDoc: 20,
  questionDifficulty: 'Medium',
  rubric: [
    { key: 'task_achievement', label: 'Task Achievement', maxScore: 2 },
    { key: 'organization', label: 'Organization', maxScore: 2 },
    { key: 'grammar', label: 'Grammar', maxScore: 2 },
    { key: 'vocabulary', label: 'Vocabulary', maxScore: 2 },
    { key: 'coherence', label: 'Coherence & Cohesion', maxScore: 2 },
  ],
  promptTemplate:
    'Bạn là trợ lý tạo câu hỏi tiếng Anh học thuật. Từ tài liệu đầu vào, sinh {count} câu hỏi độ khó {difficulty}, kèm đáp án và giải thích, luôn ghi rõ nguồn trích dẫn.',
  writingPromptTemplate:
    'Bạn là giám khảo Writing. Chấm bài theo 5 tiêu chí (mỗi tiêu chí 0–2 điểm), nêu lỗi ngữ pháp, gợi ý từ vựng và câu viết lại mẫu.',
};

export const MOCK_SYSTEM_NOTIFICATIONS: SystemNotification[] = [
  {
    id: 'sysn-1',
    title: 'Khảo sát giữa kỳ học kỳ 1',
    message:
      'Toàn bộ sinh viên vui lòng hoàn thành khảo sát chất lượng giảng dạy trước 28/12/2026.',
    audience: 'students',
    channels: ['In-app', 'Email'],
    sentAt: '2026-12-20T08:00:00+07:00',
    status: 'sent',
    recipientsCount: 25,
  },
  {
    id: 'sysn-2',
    title: 'Cập nhật trọng số bảng xếp hạng tuần',
    message: 'Từ tuần này, điểm thi đua được tính theo Quiz 50% · Writing 30% · Accuracy 20%.',
    audience: 'all',
    channels: ['In-app'],
    sentAt: '2026-12-18T10:00:00+07:00',
    status: 'sent',
    recipientsCount: 33,
  },
  {
    id: 'sysn-3',
    title: 'Lịch thi cuối kỳ sắp diễn ra',
    message: 'Đề thi cuối kỳ sẽ mở từ 10/01/2027. Vui lòng kiểm tra mục Exams.',
    audience: 'class',
    classId: 'cls-eng302',
    channels: ['In-app', 'Email', 'Push'],
    sentAt: '2027-01-05T09:00:00+07:00',
    status: 'scheduled',
    recipientsCount: 6,
  },
  {
    id: 'sysn-4',
    title: 'Hướng dẫn sử dụng Ngân hàng câu hỏi',
    message: 'Bản nháp: quy trình Draft → Pending → Approved dành cho giảng viên.',
    audience: 'teachers',
    channels: ['In-app'],
    sentAt: NOW,
    status: 'draft',
    recipientsCount: 0,
  },
];

export const MOCK_SYSTEM_SETTINGS: SystemSettings = {
  general: {
    siteName: 'ENGLISH HUB',
    slogan: 'Learn English – Practice – Improve.',
    supportEmail: 'support@englishhub.edu.vn',
    timezone: 'Asia/Ho_Chi_Minh (GMT+7)',
    defaultRole: 'STUDENT',
  },
  branding: {
    primaryColor: '#2547c9',
    accentColor: '#0f9d8f',
    logoText: 'EH',
  },
  learning: {
    passingScore: 65,
    weeklyGoalMinutes: 300,
    streakTarget: 14,
  },
  leaderboard: {
    enabled: true,
    quizWeight: 50,
    writingWeight: 30,
    accuracyWeight: 20,
    cycleStartDay: 'Monday',
  },
  notificationPrefs: {
    emailEnabled: true,
    pushEnabled: false,
    assignmentReminder: true,
    weeklyDigest: true,
  },
};
