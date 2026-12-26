import type {
  A2Question,
  A2ReviewRecord,
  MediaRef,
  RubricCriterion,
} from '../types';

const NOW = '2026-12-01T08:00:00+07:00';
const SAMPLE_AUDIO = 'https://www.w3schools.com/html/horse.mp3';

function imageUrl(prompt: string): string {
  return `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(
    prompt
  )}&image_size=landscape_4_3`;
}

function img(id: string, prompt: string, order: number, fileName = 'picture.jpg'): MediaRef {
  return { id, kind: 'image', fileName, sizeLabel: '148 KB', url: imageUrl(prompt), order };
}

function audio(id: string, fileName = 'listening.mp3', order = 0): MediaRef {
  return { id, kind: 'audio', fileName, sizeLabel: '1.2 MB', url: SAMPLE_AUDIO, order };
}

function rubric(items: [string, string, number][]): RubricCriterion[] {
  return items.map(([criterion, description, maxScore], index) => ({
    id: `rub-${index + 1}`,
    criterion,
    description,
    maxScore,
    guidance: '',
  }));
}

const WRITING_RUBRIC = rubric([
  ['Task Achievement', 'Hoàn thành đầy đủ các yêu cầu của đề bài.', 2],
  ['Organization', 'Bố cục rõ ràng, có mở đoạn và kết đoạn.', 2],
  ['Grammar', 'Ngữ pháp chính xác ở trình độ A2.', 2],
  ['Vocabulary', 'Từ vựng phù hợp và đa dạng.', 2],
  ['Coherence & Cohesion', 'Liên kết câu và đoạn mạch lạc.', 2],
]);

function reviewRecord(decision: 'Approved' | 'Rejected', reason?: string): A2ReviewRecord[] {
  return [
    {
      id: `rev-${decision}-${Math.random().toString(36).slice(2, 6)}`,
      reviewerId: 'adm-01',
      reviewerName: 'Lê Thảo Vy',
      decision,
      reason,
      reviewedAt: NOW,
    },
  ];
}

export const MOCK_A2_QUESTIONS: A2Question[] = [
  /* ---------------- READING PART 1 ---------------- */
  {
    id: 'A2Q-R1-0001',
    title: 'Library notice — closing time',
    skill: 'Reading',
    part: 1,
    questionType: 'reading_p1',
    testId: 'a2-test-1',
    level: 'A2',
    tags: ['School', 'Daily Life'],
    description: 'Đọc thông báo của thư viện và chọn đáp án đúng.',
    source: 'Cambridge A2 Key – Test 1, Part 1',
    status: 'Approved',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 2,
    reviewHistory: reviewRecord('Approved'),
    content: {
      documentType: 'Notice',
      documentText:
        '<p><strong>LIBRARY NOTICE</strong></p><p>The school library will close at 4 p.m. on Friday for a staff meeting. It will open again at 8 a.m. on Monday.</p>',
      media: [],
      question: 'When will the library be open again?',
      options: [
        { label: 'A', text: 'On Friday afternoon' },
        { label: 'B', text: 'On Monday morning' },
        { label: 'C', text: 'On Saturday morning' },
      ],
      correctAnswer: 'B',
      explanation: 'Thông báo ghi thư viện mở lại lúc 8 giờ sáng thứ Hai.',
    },
  },

  /* ---------------- READING PART 2 ---------------- */
  {
    id: 'A2Q-R2-0002',
    title: 'Matching — After-school clubs',
    skill: 'Reading',
    part: 2,
    questionType: 'reading_p2',
    testId: 'a2-test-1',
    level: 'A2',
    tags: ['School', 'Hobbies'],
    description: 'Nối sở thích của học sinh với câu lạc bộ phù hợp.',
    source: 'Cambridge A2 Key – Test 1, Part 2',
    status: 'Approved',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
    reviewHistory: reviewRecord('Approved'),
    content: {
      people: [
        {
          id: 'person-a',
          label: 'A',
          name: 'Emma',
          description: 'Loves drawing and painting.',
          extra: 'Prefers quiet activities.',
          avatar: null,
        },
        {
          id: 'person-b',
          label: 'B',
          name: 'Jack',
          description: 'Plays football every weekend.',
          extra: '',
          avatar: null,
        },
        {
          id: 'person-c',
          label: 'C',
          name: 'Sofia',
          description: 'Enjoys singing and music.',
          extra: '',
          avatar: null,
        },
      ],
      rows: [
        {
          id: 'row-1',
          order: 1,
          prompt: 'Who wants to join an art class?',
          correctLabel: 'A',
          explanation: 'Emma thích vẽ và hội hoạ.',
        },
        {
          id: 'row-2',
          order: 2,
          prompt: 'Who likes team sports?',
          correctLabel: 'B',
          explanation: 'Jack chơi bóng đá mỗi cuối tuần.',
        },
        {
          id: 'row-3',
          order: 3,
          prompt: 'Who is interested in the choir?',
          correctLabel: 'C',
          explanation: 'Sofia thích hát và âm nhạc.',
        },
      ],
      allowReuse: false,
    },
  },

  /* ---------------- READING PART 3 ---------------- */
  {
    id: 'A2Q-R3-0003',
    title: 'Long text — My school trip',
    skill: 'Reading',
    part: 3,
    questionType: 'reading_p3',
    testId: 'a2-test-1',
    level: 'A2',
    tags: ['Travel', 'School'],
    description: 'Đọc đoạn văn về chuyến đi của lớp và trả lời câu hỏi.',
    source: 'Cambridge A2 Key – Test 1, Part 3',
    status: 'Approved',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
    reviewHistory: reviewRecord('Approved'),
    content: {
      readingTitle: 'My school trip',
      passageHtml:
        '<p>Last month my class went to the science museum. We travelled by bus and it took an hour. I liked the space room best because we could touch real rocks from the Moon. In the afternoon we had lunch in the park and played games.</p>',
      media: [img('m-r3-1', 'bright school bus parked in front of a science museum, sunny day, editorial photography', 0)],
      subQuestions: [
        {
          id: 'sub-1',
          prompt: 'How did the class travel to the museum?',
          options: [
            { label: 'A', text: 'By train' },
            { label: 'B', text: 'By bus' },
            { label: 'C', text: 'By car' },
          ],
          correctAnswer: 'B',
          explanation: 'Đoạn văn nói "We travelled by bus".',
        },
        {
          id: 'sub-2',
          prompt: 'What did the writer like best?',
          options: [
            { label: 'A', text: 'The space room' },
            { label: 'B', text: 'The gift shop' },
            { label: 'C', text: 'The park' },
          ],
          correctAnswer: 'A',
          explanation: 'Tác giả thích phòng không gian nhất ("the space room best").',
        },
      ],
    },
  },

  /* ---------------- READING PART 4 ---------------- */
  {
    id: 'A2Q-R4-0004',
    title: 'Cloze — A busy week',
    skill: 'Reading',
    part: 4,
    questionType: 'reading_p4',
    testId: 'a2-test-1',
    level: 'A2',
    tags: ['Daily Life'],
    description: 'Chọn từ đúng để điền vào chỗ trống.',
    source: 'Cambridge A2 Key – Test 1, Part 4',
    status: 'Approved',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
    reviewHistory: reviewRecord('Approved'),
    content: {
      passageTitle: 'A busy week',
      passageTemplate:
        'Tom usually {{1}} to school by bus. After class, he {{2}} his homework before dinner.',
      gaps: [
        {
          id: 'gap-1',
          index: 1,
          options: [
            { label: 'A', text: 'go' },
            { label: 'B', text: 'goes' },
            { label: 'C', text: 'going' },
          ],
          correctAnswer: 'B',
          explanation: 'Chủ ngữ số ít "Tom" → động từ thêm -es: goes.',
        },
        {
          id: 'gap-2',
          index: 2,
          options: [
            { label: 'A', text: 'does' },
            { label: 'B', text: 'do' },
            { label: 'C', text: 'doing' },
          ],
          correctAnswer: 'A',
          explanation: 'Thì hiện tại đơn, chủ ngữ "he" → does.',
        },
      ],
    },
  },

  /* ---------------- READING PART 5 ---------------- */
  {
    id: 'A2Q-R5-0005',
    title: 'Open cloze — Weekend plans',
    skill: 'Reading',
    part: 5,
    questionType: 'reading_p5',
    testId: 'a2-test-2',
    level: 'A2',
    tags: ['Hobbies', 'Daily Life'],
    description: 'Điền một từ thích hợp vào mỗi chỗ trống.',
    source: 'Cambridge A2 Key – Test 2, Part 5',
    status: 'Pending',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
    reviewHistory: [],
    content: {
      passageTitle: 'Weekend plans',
      passageTemplate: 'On Saturday I am going {{1}} visit my grandmother. We always have lunch {{2}}.',
      gaps: [
        {
          id: 'og-1',
          index: 1,
          correctAnswer: 'to',
          acceptedAnswers: ['to'],
          caseSensitive: false,
          trimWhitespace: true,
          maxWords: 1,
          explanation: 'Cấu trúc "be going to + verb".',
        },
        {
          id: 'og-2',
          index: 2,
          correctAnswer: 'together',
          acceptedAnswers: ['together'],
          caseSensitive: false,
          trimWhitespace: true,
          maxWords: 1,
          explanation: '"have lunch together" nghĩa là ăn trưa cùng nhau.',
        },
      ],
    },
  },

  /* ---------------- WRITING PART 6 ---------------- */
  {
    id: 'A2Q-W6-0006',
    title: 'Email — Invite a friend',
    skill: 'Writing',
    part: 6,
    questionType: 'writing_p6',
    testId: 'a2-test-1',
    level: 'A2',
    tags: ['Friends', 'Hobbies'],
    description: 'Viết email mời bạn tham gia câu lạc bộ.',
    source: 'Cambridge A2 Key – Test 1, Part 6',
    status: 'Approved',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
    reviewHistory: reviewRecord('Approved'),
    content: {
      taskTitle: 'Invite a friend to a club',
      situation:
        'Your English club is starting a new reading club. Write an email to your friend Alex and invite him to join.',
      recipient: 'Your friend Alex',
      bulletPoints: ['Say when the club starts.', 'Tell him what you will do there.', 'Ask him to reply.'],
      minWords: 25,
      sampleAnswer:
        'Hi Alex, our English club is starting a new reading club on Monday at 4 p.m. We will read short stories and talk about them together. Would you like to come? Please write back soon. Best wishes, Nam.',
      rubrics: WRITING_RUBRIC,
      guidance: 'Viết 3 phần: lời chào, nội dung chính và lời kết. Dùng thì hiện tại đơn và tương lai đơn.',
    },
  },

  /* ---------------- WRITING PART 7 ---------------- */
  {
    id: 'A2Q-W7-0007',
    title: 'Story from pictures — A rainy day',
    skill: 'Writing',
    part: 7,
    questionType: 'writing_p7',
    testId: 'a2-test-1',
    level: 'A2',
    tags: ['Daily Life', 'Travel'],
    description: 'Viết câu chuyện dựa trên 3 bức tranh.',
    source: 'Cambridge A2 Key – Test 1, Part 7',
    status: 'Draft',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
    reviewHistory: [],
    content: {
      taskTitle: 'A rainy day',
      instruction: 'Look at the three pictures. Write the story shown in the pictures.',
      images: [
        img('m-w7-1', 'a boy leaving home with an umbrella under grey sky, editorial illustration', 0),
        img('m-w7-2', 'a boy waiting at a bus stop in the rain, editorial illustration', 1),
        img('m-w7-3', 'a kind driver giving the boy a lift in a car, warm colors, editorial illustration', 2),
      ],
      minWords: 35,
      sampleAnswer:
        'Last Sunday, Minh wanted to visit his cousin. When he left home, the sky was grey and it started to rain. He waited at the bus stop, but no bus came. Then a kind driver stopped and gave him a lift. Minh was very happy.',
      rubrics: WRITING_RUBRIC,
      guidance: 'Kể theo trình tự tranh, dùng thì quá khứ đơn và các từ nối như first, then, finally.',
    },
  },

  /* ---------------- LISTENING PART 1 ---------------- */
  {
    id: 'A2Q-L1-0008',
    title: 'Listening P1 — Choosing a present',
    skill: 'Listening',
    part: 1,
    questionType: 'listening_p1',
    testId: 'a2-test-3',
    level: 'A2',
    tags: ['Shopping', 'Friends'],
    description: 'Nghe và chọn bức tranh đúng.',
    source: 'Cambridge A2 Key – Listening Test, Part 1',
    status: 'Approved',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
    reviewHistory: reviewRecord('Approved'),
    content: {
      audio: audio('m-l1-audio', 'choosing-a-present.mp3'),
      audioScript: 'Woman: What did you buy for your sister? Boy: I bought her a book about animals.',
      scriptPolicy: 'after_submit',
      questions: [
        {
          id: 'lp1-1',
          prompt: 'What did the boy buy?',
          images: [
            img('m-l1-1a', 'a gift box with a red ribbon, studio product photo', 0),
            img('m-l1-1b', 'a stack of colorful books, studio product photo', 1),
            img('m-l1-1c', 'a bunch of flowers in a vase, studio product photo', 2),
          ],
          correctAnswer: 'B',
          explanation: 'Người nói cho biết đã mua "a book about animals".',
        },
      ],
    },
  },

  /* ---------------- LISTENING PART 2 ---------------- */
  {
    id: 'A2Q-L2-0009',
    title: 'Listening P2 — Class trip notes',
    skill: 'Listening',
    part: 2,
    questionType: 'listening_p2',
    testId: 'a2-test-3',
    level: 'A2',
    tags: ['Travel', 'School'],
    description: 'Nghe và điền thông tin vào bảng ghi chú.',
    source: 'Cambridge A2 Key – Listening Test, Part 2',
    status: 'Approved',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
    reviewHistory: reviewRecord('Approved'),
    content: {
      audio: audio('m-l2-audio', 'class-trip.mp3'),
      audioScript: 'Teacher: The trip is to the zoo. We meet at eight thirty and the ticket is five pounds.',
      scriptPolicy: 'after_exam',
      noteTitle: 'Class Trip',
      noteTemplate: 'Destination: {{1}}\nDeparture time: {{2}}\nTicket price: {{3}}',
      gaps: [
        {
          id: 'ng-1',
          index: 1,
          correctAnswer: 'zoo',
          acceptedAnswers: ['zoo', 'the zoo'],
          dataType: 'Word',
          maxWords: 2,
          explanation: 'Giáo viên nói chuyến đi đến "the zoo".',
        },
        {
          id: 'ng-2',
          index: 2,
          correctAnswer: '8.30',
          acceptedAnswers: ['8.30', 'eight thirty', '8:30'],
          dataType: 'Time',
          maxWords: 2,
          explanation: 'Gặp nhau lúc "eight thirty".',
        },
        {
          id: 'ng-3',
          index: 3,
          correctAnswer: '5',
          acceptedAnswers: ['5', 'five', '£5'],
          dataType: 'Number',
          maxWords: 1,
          explanation: 'Giá vé là "five pounds".',
        },
      ],
    },
  },

  /* ---------------- LISTENING PART 3 ---------------- */
  {
    id: 'A2Q-L3-0010',
    title: 'Listening P3 — A conversation about hobbies',
    skill: 'Listening',
    part: 3,
    questionType: 'listening_p3',
    testId: 'a2-test-3',
    level: 'A2',
    tags: ['Hobbies'],
    description: 'Nghe hội thoại dài và trả lời 5 câu hỏi.',
    source: 'Cambridge A2 Key – Listening Test, Part 3',
    status: 'Pending',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
    reviewHistory: [],
    content: {
      audio: audio('m-l3-audio', 'hobbies-conversation.mp3'),
      audioScript:
        'Anna and Ben talk about their weekend. Anna plays tennis on Saturday, Ben reads books on Sunday.',
      scriptPolicy: 'after_submit',
      conversationTitle: 'Weekend hobbies',
      questions: [
        {
          id: 'l3-1',
          prompt: 'What does Anna do on Saturday?',
          options: [
            { label: 'A', text: 'She plays tennis.' },
            { label: 'B', text: 'She reads books.' },
            { label: 'C', text: 'She goes swimming.' },
          ],
          correctAnswer: 'A',
          explanation: 'Anna chơi tennis vào thứ Bảy.',
        },
        {
          id: 'l3-2',
          prompt: 'What does Ben do on Sunday?',
          options: [
            { label: 'A', text: 'He plays football.' },
            { label: 'B', text: 'He reads books.' },
            { label: 'C', text: 'He watches TV.' },
          ],
          correctAnswer: 'B',
          explanation: 'Ben đọc sách vào Chủ nhật.',
        },
        {
          id: 'l3-3',
          prompt: 'Where do they meet?',
          options: [
            { label: 'A', text: 'At school' },
            { label: 'B', text: 'At the park' },
            { label: 'C', text: 'At home' },
          ],
          correctAnswer: 'A',
          explanation: 'Họ gặp nhau ở trường.',
        },
        {
          id: 'l3-4',
          prompt: 'How often does Anna practise?',
          options: [
            { label: 'A', text: 'Every day' },
            { label: 'B', text: 'Once a week' },
            { label: 'C', text: 'Never' },
          ],
          correctAnswer: 'B',
          explanation: 'Anna luyện tập mỗi tuần một lần.',
        },
        {
          id: 'l3-5',
          prompt: 'What is Ben going to try next month?',
          options: [
            { label: 'A', text: 'A new sport' },
            { label: 'B', text: 'A music class' },
            { label: 'C', text: 'A cooking course' },
          ],
          correctAnswer: 'C',
          explanation: 'Ben sẽ thử một khoá nấu ăn.',
        },
      ],
    },
  },

  /* ---------------- LISTENING PART 4 ---------------- */
  {
    id: 'A2Q-L4-0011',
    title: 'Listening P4 — Short extracts',
    skill: 'Listening',
    part: 4,
    questionType: 'listening_p4',
    testId: 'a2-test-3',
    level: 'A2',
    tags: ['Daily Life'],
    description: 'Mỗi câu có một đoạn audio riêng.',
    source: 'Cambridge A2 Key – Listening Test, Part 4',
    status: 'Draft',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
    reviewHistory: [],
    content: {
      questions: [
        {
          id: 'l4-1',
          audio: audio('m-l4-audio-1', 'extract-1.mp3'),
          prompt: 'What time does the shop open?',
          options: [
            { label: 'A', text: 'At 9 a.m.' },
            { label: 'B', text: 'At 10 a.m.' },
            { label: 'C', text: 'At 8 a.m.' },
          ],
          correctAnswer: 'A',
          explanation: 'Cửa hàng mở cửa lúc 9 giờ sáng.',
        },
        {
          id: 'l4-2',
          audio: audio('m-l4-audio-2', 'extract-2.mp3'),
          prompt: 'What will the weather be like tomorrow?',
          options: [
            { label: 'A', text: 'Sunny' },
            { label: 'B', text: 'Rainy' },
            { label: 'C', text: 'Snowy' },
          ],
          correctAnswer: 'C',
          explanation: 'Dự báo ngày mai có tuyết.',
        },
      ],
    },
  },

  /* ---------------- LISTENING PART 5 ---------------- */
  {
    id: 'A2Q-L5-0012',
    title: 'Listening P5 — Matching people and activities',
    skill: 'Listening',
    part: 5,
    questionType: 'listening_p5',
    testId: 'a2-test-3',
    level: 'A2',
    tags: ['Hobbies', 'Friends'],
    description: 'Nghe và ghép mỗi người với hoạt động phù hợp.',
    source: 'Cambridge A2 Key – Listening Test, Part 5',
    status: 'Approved',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
    reviewHistory: reviewRecord('Approved'),
    content: {
      audio: audio('m-l5-audio', 'matching-activities.mp3'),
      audioScript: 'Marco likes swimming, Mary enjoys painting and Paul loves playing the guitar.',
      scriptPolicy: 'after_submit',
      people: [
        { id: 'p5-p1', order: 1, name: 'Marco' },
        { id: 'p5-p2', order: 2, name: 'Mary' },
        { id: 'p5-p3', order: 3, name: 'Paul' },
      ],
      options: [
        { label: 'A', text: 'painting' },
        { label: 'B', text: 'playing the guitar' },
        { label: 'C', text: 'swimming' },
        { label: 'D', text: 'cooking' },
        { label: 'E', text: 'reading' },
        { label: 'F', text: 'cycling' },
        { label: 'G', text: 'singing' },
        { label: 'H', text: 'dancing' },
      ],
      answers: [
        { id: 'p5-a1', order: 1, person: 'Marco', correctLabel: 'C', explanation: 'Marco thích bơi.' },
        { id: 'p5-a2', order: 2, person: 'Mary', correctLabel: 'A', explanation: 'Mary thích vẽ.' },
        { id: 'p5-a3', order: 3, person: 'Paul', correctLabel: 'B', explanation: 'Paul thích chơi guitar.' },
      ],
      allowReuse: false,
    },
  },

  /* ---------------- EXTRA: Rejected / Archived demo ---------------- */
  {
    id: 'A2Q-R1-0013',
    title: 'Sign — No parking',
    skill: 'Reading',
    part: 1,
    questionType: 'reading_p1',
    testId: 'a2-test-2',
    level: 'A1',
    tags: ['Daily Life'],
    description: 'Đọc biển báo và chọn đáp án đúng.',
    source: 'Cambridge A2 Key – Test 2, Part 1',
    status: 'Rejected',
    createdBy: 'tea-01',
    createdByName: 'ThS. Trần Hoàng Nam',
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
    reviewHistory: reviewRecord('Rejected', 'Thiếu phần giải thích rõ ràng và hình ảnh minh hoạ.'),
    content: {
      documentType: 'Sign',
      documentText: '<p><strong>NO PARKING</strong></p><p>Vehicles will be removed.</p>',
      media: [],
      question: 'What does the sign mean?',
      options: [
        { label: 'A', text: 'You can park here for free.' },
        { label: 'B', text: 'You must not park here.' },
        { label: 'C', text: 'Parking is allowed at night.' },
      ],
      correctAnswer: 'B',
      explanation: '"No parking" nghĩa là không được đỗ xe ở đây.',
    },
  },
  {
    id: 'A2Q-R3-0014',
    title: 'Long text — A letter from a pen friend',
    skill: 'Reading',
    part: 3,
    questionType: 'reading_p3',
    testId: 'a2-test-2',
    level: 'A2',
    tags: ['Friends', 'Travel'],
    description: 'Đọc lá thư và trả lời câu hỏi.',
    source: 'Cambridge A2 Key – Test 2, Part 3',
    status: 'Archived',
    createdBy: 'adm-01',
    createdByName: 'Lê Thảo Vy',
    createdAt: NOW,
    updatedAt: NOW,
    version: 3,
    reviewHistory: reviewRecord('Approved'),
    content: {
      readingTitle: 'A letter from a pen friend',
      passageHtml:
        '<p>Hi! My name is Lucy and I live in a small town near the sea. In summer my family goes to the beach every weekend. I like swimming and eating ice cream there.</p>',
      media: [],
      subQuestions: [
        {
          id: 'sub-a',
          prompt: 'Where does Lucy live?',
          options: [
            { label: 'A', text: 'In a big city' },
            { label: 'B', text: 'Near the sea' },
            { label: 'C', text: 'In the mountains' },
          ],
          correctAnswer: 'B',
          explanation: 'Lucy sống ở một thị trấn nhỏ gần biển.',
        },
      ],
    },
  },
];
