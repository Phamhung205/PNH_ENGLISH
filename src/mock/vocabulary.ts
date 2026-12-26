import type { VocabProgress, VocabSet, VocabWord } from '@/types';

interface WordSeed {
  word: string;
  ipa: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  exampleVi: string;
}

const WORD_SEEDS: WordSeed[] = [
  { word: 'analyze', ipa: '/ˈæn.əl.aɪz/', partOfSpeech: 'verb', meaning: 'phân tích', example: 'Researchers analyze the data carefully.', exampleVi: 'Các nhà nghiên cứu phân tích dữ liệu một cách kỹ lưỡng.' },
  { word: 'significant', ipa: '/sɪɡˈnɪf.ə.kənt/', partOfSpeech: 'adjective', meaning: 'đáng kể, quan trọng', example: 'There was a significant rise in scores.', exampleVi: 'Điểm số đã tăng đáng kể.' },
  { word: 'approach', ipa: '/əˈprəʊtʃ/', partOfSpeech: 'noun', meaning: 'cách tiếp cận', example: 'This approach is widely adopted.', exampleVi: 'Cách tiếp cận này được áp dụng rộng rãi.' },
  { word: 'consequently', ipa: '/ˈkɒn.sɪ.kwənt.li/', partOfSpeech: 'adverb', meaning: 'do đó', example: 'He studied hard; consequently, he passed.', exampleVi: 'Anh ấy học chăm; do đó anh đã đỗ.' },
  { word: 'framework', ipa: '/ˈfreɪm.wɜːk/', partOfSpeech: 'noun', meaning: 'khuôn khổ', example: 'The essay follows a clear framework.', exampleVi: 'Bài luận tuân theo khuôn khổ rõ ràng.' },
  { word: 'implement', ipa: '/ˈɪm.plɪ.ment/', partOfSpeech: 'verb', meaning: 'triển khai', example: 'They will implement the policy soon.', exampleVi: 'Họ sẽ triển khai chính sách sớm.' },
  { word: 'coherent', ipa: '/kəʊˈhɪə.rənt/', partOfSpeech: 'adjective', meaning: 'mạch lạc', example: 'Her argument was coherent and clear.', exampleVi: 'Lập luận của cô ấy mạch lạc và rõ ràng.' },
  { word: 'subsequent', ipa: '/ˈsʌb.sɪ.kwənt/', partOfSpeech: 'adjective', meaning: 'tiếp theo sau', example: 'Subsequent studies confirmed the result.', exampleVi: 'Các nghiên cứu sau đó xác nhận kết quả.' },
  { word: 'hypothesis', ipa: '/haɪˈpɒθ.ə.sɪs/', partOfSpeech: 'noun', meaning: 'giả thuyết', example: 'The hypothesis was tested rigorously.', exampleVi: 'Giả thuyết đã được kiểm chứng nghiêm ngặt.' },
  { word: 'derive', ipa: '/dɪˈraɪv/', partOfSpeech: 'verb', meaning: 'bắt nguồn, rút ra', example: 'Many words derive from Latin.', exampleVi: 'Nhiều từ bắt nguồn từ tiếng Latinh.' },
  { word: 'crucial', ipa: '/ˈkruː.ʃəl/', partOfSpeech: 'adjective', meaning: 'cốt yếu, thiết yếu', example: 'Practice is crucial for fluency.', exampleVi: 'Luyện tập là thiết yếu để thành thạo.' },
  { word: 'constraint', ipa: '/kənˈstreɪnt/', partOfSpeech: 'noun', meaning: 'hạn chế, ràng buộc', example: 'Time constraints affected the study.', exampleVi: 'Hạn chế về thời gian ảnh hưởng đến nghiên cứu.' },
  { word: 'allocate', ipa: '/ˈæl.ə.keɪt/', partOfSpeech: 'verb', meaning: 'phân bổ', example: 'Allocate enough time for revision.', exampleVi: 'Hãy phân bổ đủ thời gian để ôn tập.' },
  { word: 'predominant', ipa: '/prɪˈdɒm.ɪ.nənt/', partOfSpeech: 'adjective', meaning: 'chiếm ưu thế', example: 'English is the predominant language.', exampleVi: 'Tiếng Anh là ngôn ngữ chiếm ưu thế.' },
  { word: 'innovative', ipa: '/ˈɪn.ə.veɪ.tɪv/', partOfSpeech: 'adjective', meaning: 'đổi mới, sáng tạo', example: 'They proposed an innovative method.', exampleVi: 'Họ đề xuất một phương pháp đổi mới.' },
  { word: 'emphasis', ipa: '/ˈem.fə.sɪs/', partOfSpeech: 'noun', meaning: 'sự nhấn mạnh', example: 'The course places emphasis on writing.', exampleVi: 'Khóa học nhấn mạnh vào kỹ năng viết.' },
  { word: 'comprehensive', ipa: '/ˌkɒm.prɪˈhen.sɪv/', partOfSpeech: 'adjective', meaning: 'toàn diện', example: 'She gave a comprehensive overview.', exampleVi: 'Cô ấy đưa ra tổng quan toàn diện.' },
  { word: 'fluctuate', ipa: '/ˈflʌk.tʃu.eɪt/', partOfSpeech: 'verb', meaning: 'dao động', example: 'Prices fluctuate during the year.', exampleVi: 'Giá cả dao động trong năm.' },
  { word: 'sustainable', ipa: '/səˈsteɪ.nə.bəl/', partOfSpeech: 'adjective', meaning: 'bền vững', example: 'We need sustainable solutions.', exampleVi: 'Chúng ta cần các giải pháp bền vững.' },
  { word: 'incentive', ipa: '/ɪnˈsen.tɪv/', partOfSpeech: 'noun', meaning: 'động lực, khuyến khích', example: 'Bonuses act as an incentive.', exampleVi: 'Tiền thưởng đóng vai trò khuyến khích.' },
  { word: 'redundant', ipa: '/rɪˈdʌn.dənt/', partOfSpeech: 'adjective', meaning: 'dư thừa', example: 'Avoid redundant phrases.', exampleVi: 'Tránh những cụm từ dư thừa.' },
  { word: 'criteria', ipa: '/kraɪˈtɪə.ri.ə/', partOfSpeech: 'noun', meaning: 'tiêu chí', example: 'The criteria are clearly defined.', exampleVi: 'Các tiêu chí được định nghĩa rõ ràng.' },
  { word: 'implication', ipa: '/ˌɪm.plɪˈkeɪ.ʃən/', partOfSpeech: 'noun', meaning: 'hàm ý, hệ quả', example: 'The implications are far-reaching.', exampleVi: 'Các hệ quả rất sâu rộng.' },
  { word: 'preliminary', ipa: '/prɪˈlɪm.ɪ.nər.i/', partOfSpeech: 'adjective', meaning: 'sơ bộ', example: 'These are preliminary findings.', exampleVi: 'Đây là những phát hiện sơ bộ.' },
  { word: 'integrate', ipa: '/ˈɪn.tɪ.ɡreɪt/', partOfSpeech: 'verb', meaning: 'tích hợp', example: 'Integrate theory with practice.', exampleVi: 'Tích hợp lý thuyết với thực hành.' },
  { word: 'prominent', ipa: '/ˈprɒm.ɪ.nənt/', partOfSpeech: 'adjective', meaning: 'nổi bật', example: 'He is a prominent scholar.', exampleVi: 'Ông ấy là một học giả nổi bật.' },
  { word: 'facilitate', ipa: '/fəˈsɪl.ɪ.teɪt/', partOfSpeech: 'verb', meaning: 'tạo điều kiện, thúc đẩy', example: 'Tools facilitate collaborative learning.', exampleVi: 'Công cụ thúc đẩy học tập cộng tác.' },
  { word: 'correlation', ipa: '/ˌkɒr.əˈleɪ.ʃən/', partOfSpeech: 'noun', meaning: 'mối tương quan', example: 'There is a strong correlation.', exampleVi: 'Có một mối tương quan mạnh.' },
  { word: 'ambiguous', ipa: '/æmˈbɪɡ.ju.əs/', partOfSpeech: 'adjective', meaning: 'mơ hồ', example: 'The instruction was ambiguous.', exampleVi: 'Hướng dẫn đó mơ hồ.' },
  { word: 'predominantly', ipa: '/prɪˈdɒm.ɪ.nənt.li/', partOfSpeech: 'adverb', meaning: 'chủ yếu', example: 'The class is predominantly female.', exampleVi: 'Lớp học chủ yếu là nữ.' },
];

export const MOCK_VOCAB_WORDS: VocabWord[] = WORD_SEEDS.map((seed, index) => ({
  id: `w-${String(index + 1).padStart(3, '0')}`,
  ...seed,
}));

function wordIds(start: number, end: number): string[] {
  const ids: string[] = [];
  for (let i = start; i <= end; i += 1) ids.push(`w-${String(i).padStart(3, '0')}`);
  return ids;
}

export const MOCK_VOCAB_SETS: VocabSet[] = [
  {
    id: 'vs-1',
    title: 'Academic Word List — Essentials',
    topic: 'Academic',
    description: 'Những từ học thuật nền tảng xuất hiện thường xuyên trong văn bản học thuật.',
    level: 'B1',
    bookId: 'book-1',
    wordIds: wordIds(1, 10),
  },
  {
    id: 'vs-2',
    title: 'IELTS Writing Vocabulary',
    topic: 'IELTS',
    description: 'Từ vựng nâng band cho Writing Task 1 & 2.',
    level: 'B2',
    bookId: 'book-2',
    wordIds: wordIds(11, 18),
  },
  {
    id: 'vs-3',
    title: 'Cohesion & Linking Words',
    topic: 'Cohesion',
    description: 'Từ nối và cụm từ tạo mạch lạc trong viết học thuật.',
    level: 'B1',
    bookId: 'book-1',
    wordIds: wordIds(4, 6),
  },
  {
    id: 'vs-4',
    title: 'Business English Core',
    topic: 'Business',
    description: 'Từ vựng thương mại thiết yếu cho email và thuyết trình.',
    level: 'B2',
    bookId: 'book-4',
    wordIds: wordIds(19, 24),
  },
  {
    id: 'vs-5',
    title: 'Research Methods Vocabulary',
    topic: 'Academic',
    description: 'Từ vựng phục vụ viết báo cáo và nghiên cứu.',
    level: 'C1',
    bookId: 'book-3',
    wordIds: wordIds(8, 15),
  },
];

function progressFor(wordId: string, index: number): VocabProgress {
  const states: VocabProgress['state'][] = ['mastered', 'learning', 'reviewing', 'new'];
  return {
    wordId,
    state: states[index % states.length],
    favorite: index % 5 === 0,
    reviewCount: index % 4,
    lastReviewedIso: '2026-12-20T09:00:00+07:00',
  };
}

export const MOCK_VOCAB_PROGRESS: VocabProgress[] = MOCK_VOCAB_WORDS.map((word, index) =>
  progressFor(word.id, index)
);
