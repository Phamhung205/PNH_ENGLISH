import type { AiFeedback, Essay, WritingTask } from '@/types';

const NOW = '2026-09-01T08:00:00+07:00';

export const MOCK_WRITING_TASKS: WritingTask[] = [
  {
    id: 'wt-1',
    title: 'Opinion Essay — Technology in Education',
    type: 'essay',
    prompt:
      'Some people believe that technology has made learning more effective, while others argue it distracts students. Discuss both views and give your opinion.',
    instructions: [
      'Viết tối thiểu 250 từ.',
      'Mở bài nêu rõ quan điểm.',
      'Sử dụng ít nhất 3 từ nối học thuật.',
    ],
    minWords: 250,
    maxWords: 400,
    timeLimitMinutes: 40,
    suggestedOutline: [
      'Introduction — nêu chủ đề và quan điểm',
      'Body 1 — ủng hộ công nghệ trong học tập',
      'Body 2 — phản biện về mặt hạn chế',
      'Conclusion — khẳng định quan điểm cá nhân',
    ],
    sampleAnswer:
      'In recent years, digital tools have reshaped the way students acquire knowledge...',
    source: 'assignment',
    classId: 'cls-eng101',
    dueDateIso: '2026-12-24T23:59:00+07:00',
    createdBy: 'tea-01',
    createdAt: NOW,
  },
  {
    id: 'wt-2',
    title: 'Paragraph Writing — My Study Routine',
    type: 'paragraph',
    prompt: 'Write a well-structured paragraph (120–180 words) describing your daily study routine.',
    instructions: ['Có câu chủ đề (topic sentence).', 'Các câu hỗ trợ rõ ràng.', 'Câu kết luận.'],
    minWords: 120,
    maxWords: 180,
    suggestedOutline: ['Topic sentence', 'Supporting details', 'Concluding sentence'],
    source: 'practice',
    createdBy: 'tea-02',
    createdAt: NOW,
  },
  {
    id: 'wt-3',
    title: 'Formal Email — Requesting an Extension',
    type: 'email',
    prompt:
      'Write a formal email to your lecturer requesting a short extension for a writing assignment.',
    instructions: ['Lời chào trang trọng.', 'Nêu lý do lịch sự.', 'Lời kết phù hợp.'],
    minWords: 100,
    maxWords: 160,
    source: 'practice',
    createdBy: 'tea-02',
    createdAt: NOW,
  },
  {
    id: 'wt-4',
    title: 'IELTS Task 2 — Environment & Responsibility',
    type: 'essay',
    prompt:
      'Governments should be responsible for protecting the environment rather than individuals. To what extent do you agree or disagree?',
    instructions: ['Trả lời đúng trọng tâm đề bài.', 'Tối thiểu 250 từ.'],
    minWords: 250,
    maxWords: 350,
    timeLimitMinutes: 40,
    source: 'assignment',
    classId: 'cls-eng204',
    dueDateIso: '2026-12-28T23:59:00+07:00',
    createdBy: 'tea-02',
    createdAt: NOW,
  },
  {
    id: 'wt-5',
    title: 'Sentence Transformation — Concession',
    type: 'sentence_transformation',
    prompt: 'Rewrite the following sentences using the given keywords without changing meanings.',
    instructions: ['Không thay đổi nghĩa.', 'Giữ đúng keyword cho sẵn.'],
    minWords: 40,
    maxWords: 120,
    source: 'practice',
    createdBy: 'tea-01',
    createdAt: NOW,
  },
];

function buildAiFeedback(totalScore: number): AiFeedback {
  const c = (score: number, max: number, comment: string) => ({ score, maxScore: max, comment });
  const ta = c(Math.min(2, Math.round((totalScore / 10) * 2 * 10) / 10), 2, 'Bám sát đề bài, luận điểm rõ ràng.');
  const org = c(Math.min(2, Math.round((totalScore / 10) * 2 * 10) / 10), 2, 'Cấu trúc bài viết mạch lạc, có mở–thân–kết.');
  const gram = c(Math.min(2, Math.round((totalScore / 10) * 1.8 * 10) / 10), 2, 'Còn một vài lỗi chia thì và mạo từ.');
  const vocab = c(Math.min(2, Math.round((totalScore / 10) * 1.9 * 10) / 10), 2, 'Từ vựng học thuật phù hợp, có thể đa dạng hơn.');
  const coh = c(Math.min(2, Math.round((totalScore / 10) * 1.9 * 10) / 10), 2, 'Liên kết câu tốt, sử dụng từ nối hợp lý.');
  return {
    totalScore,
    criteria: [
      { key: 'task_achievement', label: 'Task Achievement', ...ta },
      { key: 'organization', label: 'Organization', ...org },
      { key: 'grammar', label: 'Grammar', ...gram },
      { key: 'vocabulary', label: 'Vocabulary', ...vocab },
      { key: 'coherence', label: 'Coherence & Cohesion', ...coh },
    ],
    overallFeedback:
      'Bài viết đạt yêu cầu về nội dung và cấu trúc. Cần chú ý kiểm soát lỗi ngữ pháp và mở rộng vốn từ học thuật để đạt điểm cao hơn.',
    grammarErrors: [
      { excerpt: 'The technology have changed', correction: 'Technology has changed', note: 'Chủ ngữ số ít cần động từ số ít.' },
      { excerpt: 'students can to access', correction: 'students can access', note: 'Sau "can" dùng động từ nguyên thể không "to".' },
    ],
    vocabularySuggestions: [
      { original: 'very good', suggestion: 'highly effective', note: 'Dùng từ học thuật thay cho "very good".' },
      { original: 'a lot of', suggestion: 'a considerable number of', note: 'Trang trọng hơn trong văn viết học thuật.' },
    ],
    correctedSentences: [
      { before: 'I think technology is good for study.', after: 'I believe that technology is beneficial for learning.' },
    ],
    improvementAdvice: [
      'Kiểm tra thì của động từ theo chủ ngữ.',
      'Sử dụng đa dạng từ nối để tăng tính mạch lạc.',
      'Bổ sung ví dụ cụ thể cho luận điểm.',
    ],
    sampleRewrite:
      'In recent years, digital tools have significantly transformed the learning experience...',
    generatedAt: '2026-12-18T21:00:00+07:00',
  };
}

export const MOCK_ESSAYS: Essay[] = [
  {
    id: 'essay-1',
    taskId: 'wt-1',
    taskTitle: 'Opinion Essay — Technology in Education',
    studentId: 'stu-01',
    studentName: 'Nguyễn Minh Anh',
    classId: 'cls-eng101',
    classCode: 'ENG101-A',
    content:
      'In recent years, technology have changed the way students learn. Some people think it is beneficial while others believe it distracts learners. In my opinion, technology offers more advantages when used responsibly.\n\nOn the one hand, digital tools give students can to access a huge amount of information quickly. Online platforms allow flexible learning and immediate feedback.\n\nOn the other hand, excessive screen time and social media may reduce concentration. Therefore, a balanced approach is essential.\n\nIn conclusion, although technology has drawbacks, it substantially improves learning when guided properly.',
    wordCount: 96,
    status: 'teacher_graded',
    source: 'assignment',
    submittedAt: '2026-12-18T20:40:00+07:00',
    lastSavedAt: '2026-12-18T20:40:00+07:00',
    aiFeedback: buildAiFeedback(7.5),
    aiScore: 7.5,
    teacherReview: {
      score: 8,
      feedback: 'Lập luận rõ ràng. Cần mở rộng thêm ví dụ và giảm lỗi chia thì.',
      reviewerId: 'tea-01',
      reviewerName: 'ThS. Trần Hoàng Nam',
      reviewedAt: '2026-12-19T10:00:00+07:00',
    },
    teacherScore: 8,
    finalScore: 8,
  },
  {
    id: 'essay-2',
    taskId: 'wt-2',
    taskTitle: 'Paragraph Writing — My Study Routine',
    studentId: 'stu-01',
    studentName: 'Nguyễn Minh Anh',
    classId: 'cls-eng101',
    classCode: 'ENG101-A',
    content:
      'My study routine is organized around three fixed blocks. In the morning, I review vocabulary and read an academic article. In the afternoon, I practise writing and complete online quizzes. In the evening, I revise notes and plan the next day.',
    wordCount: 48,
    status: 'ai_graded',
    source: 'practice',
    submittedAt: '2026-12-16T19:00:00+07:00',
    lastSavedAt: '2026-12-16T19:00:00+07:00',
    aiFeedback: buildAiFeedback(8.2),
    aiScore: 8.2,
    finalScore: 8.2,
  },
  {
    id: 'essay-3',
    taskId: 'wt-4',
    taskTitle: 'IELTS Task 2 — Environment & Responsibility',
    studentId: 'stu-09',
    studentName: 'Ngô Bảo Châu',
    classId: 'cls-eng204',
    classCode: 'ENG204-B',
    content:
      'Environmental protection is a shared responsibility. While governments can enforce regulations, individuals also shape demand through daily choices. I largely agree that governments should lead, yet citizens must cooperate.',
    wordCount: 34,
    status: 'submitted',
    source: 'assignment',
    submittedAt: '2026-12-22T15:30:00+07:00',
    lastSavedAt: '2026-12-22T15:30:00+07:00',
    finalScore: null,
  },
  {
    id: 'essay-4',
    taskId: 'wt-1',
    taskTitle: 'Opinion Essay — Technology in Education',
    studentId: 'stu-02',
    studentName: 'Trần Gia Huy',
    classId: 'cls-eng101',
    classCode: 'ENG101-A',
    content:
      'Technology undeniably reshapes education. I believe its benefits outweigh the drawbacks when students maintain self-discipline.',
    wordCount: 18,
    status: 'ai_graded',
    source: 'assignment',
    submittedAt: '2026-12-20T11:00:00+07:00',
    lastSavedAt: '2026-12-20T11:00:00+07:00',
    aiFeedback: buildAiFeedback(6.5),
    aiScore: 6.5,
    finalScore: 6.5,
  },
  {
    id: 'essay-5',
    taskId: 'wt-3',
    taskTitle: 'Formal Email — Requesting an Extension',
    studentId: 'stu-03',
    studentName: 'Phạm Khánh Linh',
    classId: 'cls-eng101',
    classCode: 'ENG101-A',
    content:
      'Dear Dr. Nam,\nI am writing to request a short extension for the opinion essay. I have been unwell this week and would appreciate two additional days. Thank you for your understanding.\nYours sincerely,\nKhanh Linh',
    wordCount: 42,
    status: 'draft',
    source: 'practice',
    lastSavedAt: '2026-12-23T08:20:00+07:00',
    finalScore: null,
  },
];
