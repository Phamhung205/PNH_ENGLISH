import { useCallback } from 'react';
import { useCollection } from '@/hooks/useCollection';
import { uid } from '@/repositories';
import { a2TestRepository } from '../data/repository';
import { DEFAULT_LEVEL } from '../constants';
import type { A2Level, A2Test } from '../types';

/** Hook quản lý danh sách bộ đề (Test) A2 – dùng để phân loại câu hỏi. */
export function useA2Tests() {
  const collection = useCollection<A2Test>(a2TestRepository);

  const createTest = useCallback(
    async (name: string, level: A2Level = DEFAULT_LEVEL, description = '') => {
      const test: A2Test = {
        id: uid('a2-test'),
        name,
        description,
        level,
        createdAt: new Date().toISOString(),
      };
      await collection.create(test);
      return test;
    },
    [collection]
  );

  return { ...collection, createTest };
}

export type UseA2TestsResult = ReturnType<typeof useA2Tests>;
