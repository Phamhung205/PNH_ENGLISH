import { createRepository } from '@/repositories/mockStore';
import type { A2Question, A2Test } from '../types';
import { MOCK_A2_QUESTIONS } from './mockQuestions';
import { MOCK_A2_TESTS } from './mockTests';

/**
 * Repository cho ngân hàng câu hỏi A2 Key.
 * Dùng localStorage qua `createRepository`, tách biệt hoàn toàn với
 * `questionRepository` cũ để không ảnh hưởng phân hệ khác.
 */
export const a2QuestionRepository = createRepository<A2Question>(
  'a2_questions',
  MOCK_A2_QUESTIONS
);

export const a2TestRepository = createRepository<A2Test>('a2_tests', MOCK_A2_TESTS);
