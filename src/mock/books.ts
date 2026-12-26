import type { Book, Chapter, Unit, UnitContent, UnitVocabItem } from '@/types';

function cover(_title: string): string {
  return (
    'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=' +
    encodeURIComponent(
      `minimalist editorial cover artwork for an English academic coursebook, warm ivory and refined cobalt palette, elegant typographic grid, premium publishing aesthetic, studio lighting, no legible text`
    ) +
    `&image_size=portrait_4_3`
  );
}

const NOW = '2026-09-01T08:00:00+07:00';

interface BookSeed {
  id: string;
  title: string;
  author: string;
  publisher: string;
  level: Book['level'];
  category: string;
  description: string;
  chapters: Array<{ title: string; description: string; units: Array<{ title: string; topic: string }> }>;
}

const BOOK_SEEDS: BookSeed[] = [
  {
    id: 'book-1',
    title: 'Academic English Foundation',
    author: 'Dr. Laura Mitchell',
    publisher: 'Cambridge University Press',
    level: 'B1',
    category: 'Academic English',
    description:
      'Nền tảng tiếng Anh học thuật cho sinh viên năm nhất: kỹ năng đọc hiểu, từ vựng học thuật, ngữ pháp cốt lõi và viết đoạn văn.',
    chapters: [
      {
        title: 'Academic Reading Foundations',
        description: 'Chiến lược đọc hiểu văn bản học thuật và ghi chú hiệu quả.',
        units: [
          { title: 'Skimming & Scanning', topic: 'Reading Skills' },
          { title: 'Identifying Main Ideas', topic: 'Reading Skills' },
          { title: 'Note-taking Strategies', topic: 'Study Skills' },
        ],
      },
      {
        title: 'Core Academic Grammar',
        description: 'Các cấu trúc ngữ pháp thiết yếu trong văn bản học thuật.',
        units: [
          { title: 'Tenses in Academic Writing', topic: 'Grammar' },
          { title: 'Passive Voice & Reported Speech', topic: 'Grammar' },
          { title: 'Conditionals & Modals', topic: 'Grammar' },
        ],
      },
      {
        title: 'Building Academic Vocabulary',
        description: 'Xây dựng vốn từ học thuật theo chủ đề.',
        units: [
          { title: 'Word Families & Collocations', topic: 'Vocabulary' },
          { title: 'Academic Word List Essentials', topic: 'Vocabulary' },
          { title: 'Linking Words & Cohesion', topic: 'Vocabulary' },
        ],
      },
    ],
  },
  {
    id: 'book-2',
    title: 'IELTS Academic Writing & Reading',
    author: 'Emma Sullivan',
    publisher: 'Oxford University Press',
    level: 'B2',
    category: 'IELTS',
    description:
      'Luyện thi IELTS học thuật: phân tích biểu đồ, viết luận luận điểm, và kỹ năng đọc hiểu dạng True/False/Not Given.',
    chapters: [
      {
        title: 'IELTS Writing Task 1',
        description: 'Mô tả biểu đồ, bảng số liệu và quy trình.',
        units: [
          { title: 'Describing Trends', topic: 'Writing Task 1' },
          { title: 'Comparing Data', topic: 'Writing Task 1' },
          { title: 'Process & Maps', topic: 'Writing Task 1' },
        ],
      },
      {
        title: 'IELTS Writing Task 2',
        description: 'Phát triển lập luận và cấu trúc bài luận.',
        units: [
          { title: 'Opinion Essays', topic: 'Writing Task 2' },
          { title: 'Discussion Essays', topic: 'Writing Task 2' },
          { title: 'Problem–Solution Essays', topic: 'Writing Task 2' },
        ],
      },
    ],
  },
  {
    id: 'book-3',
    title: 'English for Computer Science',
    author: 'Prof. Daniel Reeves',
    publisher: 'Pearson Education',
    level: 'C1',
    category: 'English for Specific Purposes',
    description:
      'Tiếng Anh chuyên ngành Công nghệ thông tin: thuật ngữ lập trình, tài liệu kỹ thuật và thuyết trình dự án.',
    chapters: [
      {
        title: 'Technical Foundations',
        description: 'Từ vựng và kỹ năng đọc tài liệu kỹ thuật.',
        units: [
          { title: 'Programming Terminology', topic: 'ESP — IT' },
          { title: 'Reading API Documentation', topic: 'ESP — IT' },
        ],
      },
      {
        title: 'Professional Communication',
        description: 'Giao tiếp kỹ thuật trong môi trường làm việc.',
        units: [
          { title: 'Writing Bug Reports', topic: 'ESP — IT' },
          { title: 'Presenting Technical Projects', topic: 'ESP — IT' },
        ],
      },
    ],
  },
  {
    id: 'book-4',
    title: 'Business English Essentials',
    author: 'Sophie Laurent',
    publisher: 'HarperCollins Learning',
    level: 'B2',
    category: 'Business English',
    description:
      'Tiếng Anh thương mại: email công việc, đàm phán, thuyết trình và từ vựng kinh doanh thiết yếu.',
    chapters: [
      {
        title: 'Business Communication',
        description: 'Email, họp và giao tiếp nơi công sở.',
        units: [
          { title: 'Professional Emails', topic: 'Business' },
          { title: 'Meetings & Negotiations', topic: 'Business' },
        ],
      },
      {
        title: 'Business Vocabulary',
        description: 'Từ vựng tài chính, marketing và quản trị.',
        units: [
          { title: 'Marketing & Sales', topic: 'Business' },
          { title: 'Finance & Management', topic: 'Business' },
        ],
      },
    ],
  },
];

export const MOCK_BOOKS: Book[] = BOOK_SEEDS.map((seed) => ({
  id: seed.id,
  title: seed.title,
  author: seed.author,
  publisher: seed.publisher,
  level: seed.level,
  category: seed.category,
  description: seed.description,
  coverUrl: cover(seed.title),
  archived: false,
  createdAt: NOW,
  updatedAt: NOW,
}));

export const MOCK_CHAPTERS: Chapter[] = BOOK_SEEDS.flatMap((seed) =>
  seed.chapters.map((chapter, chapterIndex) => ({
    id: `${seed.id}-ch-${chapterIndex + 1}`,
    bookId: seed.id,
    title: chapter.title,
    order: chapterIndex + 1,
    description: chapter.description,
  }))
);

export const MOCK_UNITS: Unit[] = BOOK_SEEDS.flatMap((seed) =>
  seed.chapters.flatMap((chapter, chapterIndex) =>
    chapter.units.map((unit, unitIndex) => ({
      id: `${seed.id}-ch-${chapterIndex + 1}-u-${unitIndex + 1}`,
      bookId: seed.id,
      chapterId: `${seed.id}-ch-${chapterIndex + 1}`,
      title: unit.title,
      order: unitIndex + 1,
      topic: unit.topic,
      description: `${unit.title} — ${chapter.description}`,
      durationMinutes: 45 + unitIndex * 15,
      objectives: [
        `Nắm vững kiến thức cốt lõi của "${unit.title}"`,
        'Vận dụng từ vựng và cấu trúc vào ngữ cảnh học thuật',
        'Thực hành qua bài tập tương tác và quiz củng cố',
      ],
      difficulty: unitIndex === 0 ? 'Easy' : unitIndex === 1 ? 'Medium' : 'Hard',
    }))
  )
);

const VOCAB_POOL: UnitVocabItem[] = [
  {
    word: 'analyze',
    ipa: '/ˈæn.əl.aɪz/',
    partOfSpeech: 'verb',
    meaning: 'phân tích',
    example: 'Researchers analyze the data to identify patterns.',
    exampleVi: 'Các nhà nghiên cứu phân tích dữ liệu để nhận diện mẫu hình.',
  },
  {
    word: 'significant',
    ipa: '/sɪɡˈnɪf.ə.kənt/',
    partOfSpeech: 'adjective',
    meaning: 'đáng kể, quan trọng',
    example: 'There was a significant improvement in scores.',
    exampleVi: 'Điểm số đã có sự cải thiện đáng kể.',
  },
  {
    word: 'approach',
    ipa: '/əˈprəʊtʃ/',
    partOfSpeech: 'noun',
    meaning: 'cách tiếp cận, phương pháp',
    example: 'This approach is widely used in academic writing.',
    exampleVi: 'Cách tiếp cận này được sử dụng rộng rãi trong viết học thuật.',
  },
  {
    word: 'consequently',
    ipa: '/ˈkɒn.sɪ.kwənt.li/',
    partOfSpeech: 'adverb',
    meaning: 'do đó, vì vậy',
    example: 'He studied hard; consequently, he passed the exam.',
    exampleVi: 'Anh ấy học chăm; do đó, anh đã đỗ kỳ thi.',
  },
  {
    word: 'framework',
    ipa: '/ˈfreɪm.wɜːk/',
    partOfSpeech: 'noun',
    meaning: 'khuôn khổ, cấu trúc',
    example: 'The essay follows a clear framework.',
    exampleVi: 'Bài luận tuân theo một khuôn khổ rõ ràng.',
  },
  {
    word: 'implement',
    ipa: '/ˈɪm.plɪ.ment/',
    partOfSpeech: 'verb',
    meaning: 'triển khai, thực hiện',
    example: 'The team will implement the new policy next month.',
    exampleVi: 'Nhóm sẽ triển khai chính sách mới vào tháng sau.',
  },
];

export const MOCK_UNIT_CONTENTS: UnitContent[] = MOCK_UNITS.map((unit, index) => ({
  unitId: unit.id,
  objectives: unit.objectives,
  sections: [
    {
      id: `${unit.id}-s1`,
      heading: 'Warm-up & Context',
      body: `Bài học "${unit.title}" mở đầu bằng ngữ cảnh thực tế giúp bạn làm quen chủ đề ${unit.topic}. Hãy đọc kỹ phần dẫn nhập trước khi đi vào nội dung chính.`,
      bullets: [
        'Nhận diện mục tiêu bài học',
        'Kích hoạt kiến thức nền liên quan',
        'Ghi chú các thuật ngữ cốt lõi',
      ],
    },
    {
      id: `${unit.id}-s2`,
      heading: 'Core Content',
      body: `Phần trọng tâm trình bày các khái niệm chính, cấu trúc ngữ pháp và mẫu câu học thuật thường gặp trong chủ đề "${unit.title}". Chú ý cách dùng từ nối và tính mạch lạc của văn bản.`,
      bullets: [
        'Phân tích ví dụ minh họa',
        'So sánh các cấu trúc tương đương',
        'Luyện tập đặt câu theo mẫu',
      ],
    },
    {
      id: `${unit.id}-s3`,
      heading: 'Practice & Application',
      body: 'Vận dụng kiến thức vừa học vào các bài tập thực hành. Sau khi hoàn thành, bạn có thể củng cố thêm bằng Quiz của Unit này.',
      bullets: [
        'Hoàn thành bài tập trong mục Exercises',
        'Tự kiểm tra bằng Quiz củng cố',
        'Đánh dấu hoàn thành Unit để theo dõi tiến độ',
      ],
    },
  ],
  vocabulary: VOCAB_POOL.map((item, vocabIndex) => ({
    ...item,
    word: vocabIndex === 0 ? item.word : item.word,
  })).slice(0, 4 + (index % 3)),
  grammar: [
    {
      title: 'Cấu trúc học thuật thường gặp',
      rule: 'Sử dụng mệnh đề quan hệ và câu bị động để diễn đạt khách quan, trang trọng trong văn phong học thuật.',
      examples: [
        'The results were analyzed using statistical software.',
        'The approach that was proposed earlier remains effective.',
      ],
    },
    {
      title: 'Từ nối tạo mạch lạc',
      rule: 'Dùng consequently, moreover, however, therefore để liên kết luận điểm.',
      examples: [
        'The sample was small; consequently, the findings are preliminary.',
        'Moreover, the data supports the initial hypothesis.',
      ],
    },
  ],
  reading: {
    title: `Reading: ${unit.title}`,
    passage: `Academic study demands active engagement with texts. Learners who ${unit.topic.toLowerCase()} effectively tend to perform better across disciplines. This passage explores practical strategies and the importance of consistent practice in mastering English for academic purposes.`,
  },
  exerciseQuestionIds: [],
}));
