import type {
  A2Level,
  A2Skill,
  A2Status,
  Abc,
  AudioScriptPolicy,
  DocType,
  NoteDataType,
  QuestionTypeCode,
} from './types';

export interface SkillMeta {
  id: A2Skill;
  label: string;
  description: string;
  /** Tailwind accent classes dùng cho card chọn kỹ năng. */
  accent: string;
  accentSoft: string;
}

export const SKILLS: SkillMeta[] = [
  {
    id: 'Reading',
    label: 'Reading',
    description: 'Đọc hiểu thông báo, biển báo, đoạn văn và điền khuyết.',
    accent: 'text-brand-600 dark:text-brand-400',
    accentSoft: 'bg-brand-50 dark:bg-brand-950/60 border-brand-200 dark:border-brand-800',
  },
  {
    id: 'Writing',
    label: 'Writing',
    description: 'Viết email/tin nhắn ngắn và kể chuyện theo tranh.',
    accent: 'text-cyanbrand-600 dark:text-cyanbrand-400',
    accentSoft: 'bg-cyanbrand-50 dark:bg-cyanbrand-950/60 border-cyanbrand-200 dark:border-cyanbrand-800',
  },
  {
    id: 'Listening',
    label: 'Listening',
    description: 'Nghe hiểu tranh, ghi chú, hội thoại và trích đoạn ngắn.',
    accent: 'text-violet-600 dark:text-violet-400',
    accentSoft: 'bg-violet-50 dark:bg-violet-950/50 border-violet-200 dark:border-violet-800',
  },
];

export interface QuestionTypeMeta {
  code: QuestionTypeCode;
  skill: A2Skill;
  part: number;
  label: string;
  shortLabel: string;
  description: string;
}

export const QUESTION_TYPES: QuestionTypeMeta[] = [
  {
    code: 'reading_p1',
    skill: 'Reading',
    part: 1,
    label: 'Part 1 – Short Messages / Notices',
    shortLabel: 'Messages / Notices',
    description: 'Đọc hiểu thông báo, tin nhắn, biển báo hoặc email ngắn.',
  },
  {
    code: 'reading_p2',
    skill: 'Reading',
    part: 2,
    label: 'Part 2 – Matching',
    shortLabel: 'Matching',
    description: 'Nối thông tin với đúng người hoặc đối tượng.',
  },
  {
    code: 'reading_p3',
    skill: 'Reading',
    part: 3,
    label: 'Part 3 – Long Text Multiple Choice',
    shortLabel: 'Long Text MC',
    description: 'Đọc hiểu một văn bản dài và trả lời nhiều câu hỏi.',
  },
  {
    code: 'reading_p4',
    skill: 'Reading',
    part: 4,
    label: 'Part 4 – Multiple-choice Cloze',
    shortLabel: 'MC Cloze',
    description: 'Điền từ vào chỗ trống với 3 lựa chọn.',
  },
  {
    code: 'reading_p5',
    skill: 'Reading',
    part: 5,
    label: 'Part 5 – Open Cloze',
    shortLabel: 'Open Cloze',
    description: 'Điền từ tự do vào chỗ trống.',
  },
  {
    code: 'writing_p6',
    skill: 'Writing',
    part: 6,
    label: 'Part 6 – Email / Note',
    shortLabel: 'Email / Note',
    description: 'Viết email hoặc tin nhắn ngắn theo yêu cầu.',
  },
  {
    code: 'writing_p7',
    skill: 'Writing',
    part: 7,
    label: 'Part 7 – Story from Pictures',
    shortLabel: 'Story from Pictures',
    description: 'Viết câu chuyện dựa trên tranh.',
  },
  {
    code: 'listening_p1',
    skill: 'Listening',
    part: 1,
    label: 'Part 1 – Multiple Choice with Pictures',
    shortLabel: 'MC with Pictures',
    description: 'Nghe và chọn đáp án đúng trong 3 tranh.',
  },
  {
    code: 'listening_p2',
    skill: 'Listening',
    part: 2,
    label: 'Part 2 – Note Completion',
    shortLabel: 'Note Completion',
    description: 'Nghe và điền thông tin vào bảng ghi chú.',
  },
  {
    code: 'listening_p3',
    skill: 'Listening',
    part: 3,
    label: 'Part 3 – Long Conversation',
    shortLabel: 'Long Conversation',
    description: 'Nghe hội thoại dài và trả lời 5 câu hỏi.',
  },
  {
    code: 'listening_p4',
    skill: 'Listening',
    part: 4,
    label: 'Part 4 – Short Extracts',
    shortLabel: 'Short Extracts',
    description: 'Mỗi câu có một đoạn audio riêng.',
  },
  {
    code: 'listening_p5',
    skill: 'Listening',
    part: 5,
    label: 'Part 5 – Matching',
    shortLabel: 'Matching',
    description: 'Nghe và ghép người với lựa chọn A–H.',
  },
];

export function getQuestionTypesForSkill(skill: A2Skill): QuestionTypeMeta[] {
  return QUESTION_TYPES.filter((item) => item.skill === skill);
}

export function getQuestionTypeMeta(code: QuestionTypeCode): QuestionTypeMeta {
  return QUESTION_TYPES.find((item) => item.code === code) ?? QUESTION_TYPES[0];
}

export function getSkillMeta(skill: A2Skill): SkillMeta {
  return SKILLS.find((item) => item.id === skill) ?? SKILLS[0];
}

export const LEVELS: A2Level[] = ['Pre-A1', 'A1', 'A2', 'A2+', 'B1'];

export const DEFAULT_LEVEL: A2Level = 'A2';

export const STATUS_META: Record<
  A2Status,
  { label: string; variant: 'default' | 'warning' | 'success' | 'danger' | 'primary' }
> = {
  Draft: { label: 'Bản nháp', variant: 'default' },
  Pending: { label: 'Chờ duyệt', variant: 'warning' },
  Approved: { label: 'Đã duyệt', variant: 'success' },
  Rejected: { label: 'Bị từ chối', variant: 'danger' },
  Archived: { label: 'Lưu trữ', variant: 'primary' },
};

export const STATUS_ORDER: A2Status[] = ['Draft', 'Pending', 'Approved', 'Rejected', 'Archived'];

export const TOPIC_TAGS: string[] = [
  'Family',
  'School',
  'Friends',
  'Travel',
  'Food',
  'Shopping',
  'Sports',
  'Hobbies',
  'Daily Life',
  'Health',
  'Environment',
  'Technology',
  'Work',
  'Other',
];

export const DOCUMENT_TYPES: DocType[] = [
  'Notice',
  'Message',
  'Email',
  'Sign',
  'Advertisement',
  'Other',
];

export const NOTE_DATA_TYPES: NoteDataType[] = ['Word', 'Number', 'Date', 'Time', 'Other'];

export const SCRIPT_POLICIES: { value: AudioScriptPolicy; label: string }[] = [
  { value: 'after_submit', label: 'Sau khi nộp bài' },
  { value: 'after_exam', label: 'Sau khi kết thúc bài thi' },
];

export const ABC_LABELS: Abc[] = ['A', 'B', 'C'];

/** Nhãn hiển thị cho 12 dạng, dùng trong bảng danh sách. */
export const QUESTION_TYPE_SHORT: Record<QuestionTypeCode, string> = QUESTION_TYPES.reduce(
  (acc, item) => {
    acc[item.code] = item.shortLabel;
    return acc;
  },
  {} as Record<QuestionTypeCode, string>
);

export const DEFAULT_WRITING_RUBRIC = (): { criterion: string; description: string; maxScore: number; guidance: string }[] => [
  { criterion: 'Task Achievement', description: 'Hoàn thành đầy đủ các yêu cầu của đề bài.', maxScore: 2, guidance: '' },
  { criterion: 'Organization', description: 'Bố cục rõ ràng, có mở đoạn và kết đoạn phù hợp.', maxScore: 2, guidance: '' },
  { criterion: 'Grammar', description: 'Sử dụng ngữ pháp chính xác ở trình độ A2.', maxScore: 2, guidance: '' },
  { criterion: 'Vocabulary', description: 'Dùng từ vựng phù hợp và đa dạng.', maxScore: 2, guidance: '' },
  { criterion: 'Coherence & Cohesion', description: 'Liên kết câu và đoạn mạch lạc.', maxScore: 2, guidance: '' },
];
