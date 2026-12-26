import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CollectionRepository } from '@/repositories/apiRepository';

export interface UseCollectionResult<T extends { id: string }> {
  items: T[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  setItems: (items: T[]) => void;
  create: (item: T) => Promise<T>;
  update: (id: string, patch: Partial<T>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  reset: () => Promise<void>;
}

interface UseCollectionOptions<T> {
  /** Optional client-side sort applied to the exposed items list. */
  sort?: (a: T, b: T) => number;
}

/**
 * Reads a repository collection into React state and exposes CRUD helpers that
 * persist through the backend API. Surfaces loading/error/empty states so pages
 * can distinguish "no data" from "server unreachable".
 */
export function useCollection<T extends { id: string }>(
  repository: CollectionRepository<T>,
  options?: UseCollectionOptions<T>
): UseCollectionResult<T> {
  const [items, setItemsState] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await repository.getAll();
      setItemsState(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải dữ liệu.');
    } finally {
      setIsLoading(false);
    }
  }, [repository]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const create = useCallback(
    async (item: T) => {
      const created = await repository.create(item);
      setItemsState((prev) => [created, ...prev]);
      return created;
    },
    [repository]
  );

  const update = useCallback(
    async (id: string, patch: Partial<T>) => {
      const updated = await repository.update(id, patch);
      if (updated) {
        setItemsState((prev) => prev.map((item) => (item.id === id ? updated : item)));
      }
    },
    [repository]
  );

  const remove = useCallback(
    async (id: string) => {
      await repository.remove(id);
      setItemsState((prev) => prev.filter((item) => item.id !== id));
    },
    [repository]
  );

  const reset = useCallback(async () => {
    await repository.reset();
    await reload();
  }, [repository, reload]);

  const sortedItems = useMemo(() => {
    if (!options?.sort) return items;
    return [...items].sort(options.sort);
  }, [items, options]);

  return {
    items: sortedItems,
    isLoading,
    error,
    reload,
    setItems: setItemsState,
    create,
    update,
    remove,
    reset,
  };
}
