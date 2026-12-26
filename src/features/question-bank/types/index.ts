/**
 * QUESTION BANK – A2 KEY (CAMBRIDGE KET)
 * --------------------------------------
 * Kiểu dữ liệu cho toàn bộ phân hệ ngân hàng câu hỏi A2 Key.
 *
 * Thiết kế dùng discriminated union theo `questionType` để mỗi dạng bài
 * (12 dạng) có cấu trúc `content` riêng, ánh xạ trực tiếp về mô hình
 * Question / QuestionItems / QuestionOptions / QuestionMedia / WritingRubrics
 * của Backend + SQL Server sau này.
 */

/* ------------------------------------------------------------------ */
/* Kiểu cơ bản                                                         */
/* ------------------------------------------------------------------ */

export type A2Skill = 'Reading' | 'Writing' | 'Listening';

export type A2Level = 'Pre-A1' | 'A1' | 'A2' | 'A2+' | 'B1';

export type A2Status = 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Archived';

/** Đáp án trắc nghiệm A/B/C (và D/E khi cần mở rộng). */
export type Abc = 'A' | 'B' | 'C';

export type DocType = 'Notice' | 'Message' | 'Email' | 'Sign' | 'Advertisement' | 'Other';

export type NoteDataType = 'Word' | 'Number' | 'Date' | 'Time' | 'Other';

export type AudioScriptPolicy = 'after_submit' | 'after_exam';

/** Mã định danh 12 dạng bài. */
export type QuestionTypeCode =
  | 'reading_p1'
  | 'reading_p2'
  | 'reading_p3'
  | 'reading_p4'
  | 'reading_p5'
  | 'writing_p6'
  | 'writing_p7'
  | 'listening_p1'
  | 'listening_p2'
  | 'listening_p3'
  | 'listening_p4'
  | 'listening_p5';

export type ReadingPart = 1 | 2 | 3 | 4 | 5;
export type WritingPart = 6 | 7;
export type ListeningPart = 1 | 2 | 3 | 4 | 5;
export type A2Part = ReadingPart | WritingPart | ListeningPart;

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */

export type MediaKind = 'image' | 'audio';

/**
 * Tham chiếu media (ảnh/audio). Trong giai đoạn Frontend mock, `url` có thể là
 * data URL (ảnh nhỏ), object URL (audio, chỉ sống trong phiên) hoặc URL từ xa
 * (dữ liệu seed). Backend sẽ thay `url` bằng StorageKey thật.
 */
export interface MediaRef {
  id: string;
  kind: MediaKind;
  fileName: string;
  sizeLabel: string;
  url: string;
  order: number;
}

/* ------------------------------------------------------------------ */
/* Khối dùng chung                                                     */
/* ------------------------------------------------------------------ */

export interface AbcOption {
  label: Abc;
  text: string;
}

/** Một câu hỏi trắc nghiệm A/B/C độc lập (dùng cho Reading P3, Listening P3...). */
export interface AbcQuestionBlock {
  id: string;
  prompt: string;
  options: AbcOption[];
  correctAnswer: Abc | '';
  explanation: string;
}

/** Cấu trúc chấm điểm Writing. */
export interface RubricCriterion {
  id: string;
  criterion: string;
  description: string;
  maxScore: number;
  guidance?: string;
}

/** Bản ghi lịch sử duyệt câu hỏi. */
export interface A2ReviewRecord {
  id: string;
  reviewerId: string;
  reviewerName: string;
  decision: 'Approved' | 'Rejected';
  reason?: string;
  reviewedAt: string;
}

/* ------------------------------------------------------------------ */
/* Nội dung theo từng dạng bài                                         */
/* ------------------------------------------------------------------ */

export interface ReadingP1Content {
  documentType: DocType;
  documentText: string;
  media: MediaRef[];
  question: string;
  options: AbcOption[];
  correctAnswer: Abc | '';
  explanation: string;
}

export interface MatchPerson {
  id: string;
  label: Abc;
  name: string;
  description: string;
  extra?: string;
  avatar?: MediaRef | null;
}

export interface MatchRow {
  id: string;
  order: number;
  prompt: string;
  correctLabel: Abc | '';
  explanation: string;
}

export interface ReadingP2Content {
  people: MatchPerson[];
  rows: MatchRow[];
  allowReuse: boolean;
}

export interface ReadingP3Content {
  readingTitle: string;
  passageHtml: string;
  media: MediaRef[];
  subQuestions: AbcQuestionBlock[];
}

export interface ClozeGap {
  id: string;
  index: number;
  options: AbcOption[];
  correctAnswer: Abc | '';
  explanation: string;
}

export interface ReadingP4Content {
  passageTitle: string;
  passageTemplate: string;
  gaps: ClozeGap[];
}

export interface OpenGap {
  id: string;
  index: number;
  correctAnswer: string;
  acceptedAnswers: string[];
  caseSensitive: boolean;
  trimWhitespace: boolean;
  maxWords: number;
  explanation: string;
}

export interface ReadingP5Content {
  passageTitle: string;
  passageTemplate: string;
  gaps: OpenGap[];
}

export interface WritingP6Content {
  taskTitle: string;
  situation: string;
  recipient: string;
  bulletPoints: string[];
  minWords: number;
  maxWords?: number;
  sampleAnswer: string;
  rubrics: RubricCriterion[];
  guidance: string;
}

export interface WritingP7Content {
  taskTitle: string;
  instruction: string;
  images: MediaRef[];
  minWords: number;
  maxWords?: number;
  sampleAnswer: string;
  rubrics: RubricCriterion[];
  guidance: string;
}

/** Các trường audio dùng chung cho hầu hết dạng Listening (audio cấp đề). */
export interface ListeningAudioFields {
  audio: MediaRef | null;
  audioScript: string;
  scriptPolicy: AudioScriptPolicy;
}

export interface ListeningPictureQuestion {
  id: string;
  prompt: string;
  images: MediaRef[];
  correctAnswer: Abc | '';
  explanation: string;
}

export interface ListeningP1Content extends ListeningAudioFields {
  questions: ListeningPictureQuestion[];
}

export interface NoteGap {
  id: string;
  index: number;
  correctAnswer: string;
  acceptedAnswers: string[];
  dataType: NoteDataType;
  maxWords: number;
  explanation: string;
}

export interface ListeningP2Content extends ListeningAudioFields {
  noteTitle: string;
  noteTemplate: string;
  gaps: NoteGap[];
}

export interface ListeningP3Content extends ListeningAudioFields {
  conversationTitle: string;
  questions: AbcQuestionBlock[];
}

export interface ListeningExtractQuestion {
  id: string;
  audio: MediaRef | null;
  prompt: string;
  options: AbcOption[];
  correctAnswer: Abc | '';
  explanation: string;
}

export interface ListeningP4Content {
  questions: ListeningExtractQuestion[];
}

export interface MatchPersonRow {
  id: string;
  order: number;
  name: string;
}

export interface LetterOption {
  label: string;
  text: string;
}

export interface P5AnswerRow {
  id: string;
  order: number;
  person: string;
  correctLabel: string;
  explanation: string;
}

export interface ListeningP5Content extends ListeningAudioFields {
  people: MatchPersonRow[];
  options: LetterOption[];
  answers: P5AnswerRow[];
  allowReuse: boolean;
}

/* ------------------------------------------------------------------ */
/* Trường thông tin quản lý chung (Phần 3)                             */
/* ------------------------------------------------------------------ */

export interface A2QuestionMeta {
  title: string;
  skill: A2Skill;
  part: A2Part;
  questionType: QuestionTypeCode;
  testId?: string;
  level: A2Level;
  tags: string[];
  description?: string;
  source?: string;
  status: A2Status;
}

export interface A2AuditFields {
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  version: number;
  reviewHistory: A2ReviewRecord[];
}

/* ------------------------------------------------------------------ */
/* Discriminated union – 12 dạng bài                                   */
/* ------------------------------------------------------------------ */

interface Base extends A2QuestionMeta, A2AuditFields {
  id: string;
}

export interface A2ReadingP1 extends Base {
  questionType: 'reading_p1';
  skill: 'Reading';
  part: 1;
  content: ReadingP1Content;
}
export interface A2ReadingP2 extends Base {
  questionType: 'reading_p2';
  skill: 'Reading';
  part: 2;
  content: ReadingP2Content;
}
export interface A2ReadingP3 extends Base {
  questionType: 'reading_p3';
  skill: 'Reading';
  part: 3;
  content: ReadingP3Content;
}
export interface A2ReadingP4 extends Base {
  questionType: 'reading_p4';
  skill: 'Reading';
  part: 4;
  content: ReadingP4Content;
}
export interface A2ReadingP5 extends Base {
  questionType: 'reading_p5';
  skill: 'Reading';
  part: 5;
  content: ReadingP5Content;
}
export interface A2WritingP6 extends Base {
  questionType: 'writing_p6';
  skill: 'Writing';
  part: 6;
  content: WritingP6Content;
}
export interface A2WritingP7 extends Base {
  questionType: 'writing_p7';
  skill: 'Writing';
  part: 7;
  content: WritingP7Content;
}
export interface A2ListeningP1 extends Base {
  questionType: 'listening_p1';
  skill: 'Listening';
  part: 1;
  content: ListeningP1Content;
}
export interface A2ListeningP2 extends Base {
  questionType: 'listening_p2';
  skill: 'Listening';
  part: 2;
  content: ListeningP2Content;
}
export interface A2ListeningP3 extends Base {
  questionType: 'listening_p3';
  skill: 'Listening';
  part: 3;
  content: ListeningP3Content;
}
export interface A2ListeningP4 extends Base {
  questionType: 'listening_p4';
  skill: 'Listening';
  part: 4;
  content: ListeningP4Content;
}
export interface A2ListeningP5 extends Base {
  questionType: 'listening_p5';
  skill: 'Listening';
  part: 5;
  content: ListeningP5Content;
}

export type A2Question =
  | A2ReadingP1
  | A2ReadingP2
  | A2ReadingP3
  | A2ReadingP4
  | A2ReadingP5
  | A2WritingP6
  | A2WritingP7
  | A2ListeningP1
  | A2ListeningP2
  | A2ListeningP3
  | A2ListeningP4
  | A2ListeningP5;

export type A2QuestionContent = A2Question['content'];

/* ------------------------------------------------------------------ */
/* Bộ đề (Test)                                                        */
/* ------------------------------------------------------------------ */

export interface A2Test {
  id: string;
  name: string;
  description: string;
  level: A2Level;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/* Tiện ích kiểu                                                       */
/* ------------------------------------------------------------------ */

export type FieldErrors = Record<string, string>;

export function isReading(q: A2Question): boolean {
  return q.skill === 'Reading';
}

export function isWriting(q: A2Question): boolean {
  return q.skill === 'Writing';
}

export function isListening(q: A2Question): boolean {
  return q.skill === 'Listening';
}
