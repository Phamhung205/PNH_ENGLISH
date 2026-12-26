import { apiClient } from '@/services/apiClient';
import { createApiRepository } from '@/repositories/apiRepository';
import type { A2Question, A2Test } from '../types';

/**
 * Repository cho ngân hàng câu hỏi A2 Key — giao tiếp trực tiếp với Backend.
 * Không còn dữ liệu mẫu; khi Backend chưa sẵn sàng, mọi thao tác báo lỗi
 * kết nối và UI hiển thị ErrorState tương ứng.
 */
const a2QuestionApi = {
  list: () => apiClient.list<A2Question>('/question-bank/a2/questions'),
  getById: (id: string) => apiClient.get<A2Question>(`/question-bank/a2/questions/${id}`),
  create: (item: A2Question) =>
    apiClient.post<A2Question>('/question-bank/a2/questions', item),
  update: (id: string, patch: Partial<A2Question>) =>
    apiClient.patch<A2Question>(`/question-bank/a2/questions/${id}`, patch),
  remove: (id: string) => apiClient.delete(`/question-bank/a2/questions/${id}`),
};

const a2TestApi = {
  list: () => apiClient.list<A2Test>('/question-bank/a2/tests'),
  getById: (id: string) => apiClient.get<A2Test>(`/question-bank/a2/tests/${id}`),
  create: (item: A2Test) => apiClient.post<A2Test>('/question-bank/a2/tests', item),
  update: (id: string, patch: Partial<A2Test>) =>
    apiClient.patch<A2Test>(`/question-bank/a2/tests/${id}`, patch),
  remove: (id: string) => apiClient.delete(`/question-bank/a2/tests/${id}`),
};

export const a2QuestionRepository = createApiRepository<A2Question>(
  'a2_questions',
  a2QuestionApi
);

export const a2TestRepository = createApiRepository<A2Test>('a2_tests', a2TestApi);
