import type { A2Test } from '../types';

const NOW = '2026-12-01T08:00:00+07:00';

export const MOCK_A2_TESTS: A2Test[] = [
  {
    id: 'a2-test-1',
    name: 'A2 Key – Test 1 (Đề chuẩn)',
    description: 'Đề luyện thi Cambridge A2 Key – Reading, Writing và Listening.',
    level: 'A2',
    createdAt: NOW,
  },
  {
    id: 'a2-test-2',
    name: 'A2 Key – Test 2',
    description: 'Đề luyện tập bổ trợ cho học kỳ 2.',
    level: 'A2',
    createdAt: NOW,
  },
  {
    id: 'a2-test-3',
    name: 'A2 Key – Listening Practice',
    description: 'Bộ đề luyện riêng kỹ năng Listening.',
    level: 'A2',
    createdAt: NOW,
  },
];
