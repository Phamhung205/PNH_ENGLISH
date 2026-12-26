/**
 * API-backed collection repository.
 *
 * Replaces the former localStorage/mock repository. Every read/write goes to
 * the configured backend through the domain services in `src/services`.
 * When the backend is unreachable or not configured, calls reject with an
 * `ApiError` — callers (useCollection, pages) surface that as an error state
 * instead of falling back to fake data.
 */

export interface CollectionRepository<T extends { id: string }> {
  name: string;
  /** Synchronous snapshot of the last fetched page (empty until first getAll). */
  list(): T[];
  saveAll(items: T[]): Promise<void>;
  getAll(): Promise<T[]>;
  getById(id: string): Promise<T | undefined>;
  create(item: T): Promise<T>;
  update(id: string, patch: Partial<T>): Promise<T | undefined>;
  remove(id: string): Promise<boolean>;
  /** Re-fetch from the server (used by useCollection.reset). */
  reset(): Promise<void>;
}

/** Minimal service contract a repository adapts to the backend. */
export interface ResourceService<T extends { id: string }> {
  list: () => Promise<T[]>;
  getById?: (id: string) => Promise<T | undefined>;
  create?: (item: T) => Promise<T>;
  update?: (id: string, patch: Partial<T>) => Promise<T | undefined>;
  remove?: (id: string) => Promise<unknown>;
  saveAll?: (items: T[]) => Promise<void>;
}

export function createApiRepository<T extends { id: string }>(
  name: string,
  service: ResourceService<T>
): CollectionRepository<T> {
  let cache: T[] = [];

  const notSupported = (op: string) =>
    Promise.reject(new Error(`Thao tác "${op}" chưa được Backend hỗ trợ cho "${name}".`));

  return {
    name,
    list() {
      return cache;
    },
    async saveAll(items: T[]) {
      if (service.saveAll) {
        await service.saveAll(items);
      } else {
        await notSupported('saveAll');
      }
      cache = items;
    },
    async getAll() {
      cache = await service.list();
      return cache;
    },
    async getById(id: string) {
      if (service.getById) return service.getById(id);
      const items = await this.getAll();
      return items.find((item) => item.id === id);
    },
    async create(item: T) {
      if (!service.create) return notSupported('create');
      const created = await service.create(item);
      cache = [created, ...cache.filter((entry) => entry.id !== created.id)];
      return created;
    },
    async update(id: string, patch: Partial<T>) {
      if (!service.update) return notSupported('update');
      const updated = await service.update(id, patch);
      if (updated) {
        cache = cache.map((entry) => (entry.id === id ? { ...entry, ...updated } : entry));
      }
      return updated;
    },
    async remove(id: string) {
      if (!service.remove) return notSupported('remove');
      await service.remove(id);
      cache = cache.filter((entry) => entry.id !== id);
      return true;
    },
    async reset() {
      cache = await service.list();
    },
  };
}

export { uid } from '@/utils/id';
