const PREFIX = 'english_hub_db_v1_';
const LEGACY_DASHBOARD_PREFIX = 'english_hub_mock_dashboard_v1_';

export function makeKey(name: string): string {
  return `${PREFIX}${name}`;
}

export function readCollection<T>(name: string, seed: T[]): T[] {
  if (typeof window === 'undefined') return seed;
  const raw = window.localStorage.getItem(makeKey(name));
  if (!raw) {
    window.localStorage.setItem(makeKey(name), JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(raw) as T[];
  } catch {
    window.localStorage.removeItem(makeKey(name));
    return seed;
  }
}

export function writeCollection<T>(name: string, items: T[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(makeKey(name), JSON.stringify(items));
}

export function readValue<T>(name: string, seed: T): T {
  if (typeof window === 'undefined') return seed;
  const raw = window.localStorage.getItem(makeKey(name));
  if (!raw) {
    window.localStorage.setItem(makeKey(name), JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    window.localStorage.removeItem(makeKey(name));
    return seed;
  }
}

export function writeValue<T>(name: string, value: T): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(makeKey(name), JSON.stringify(value));
}

export function delay(ms = 110): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;
}

export interface CollectionRepository<T extends { id: string }> {
  name: string;
  list(): T[];
  saveAll(items: T[]): void;
  getAll(): Promise<T[]>;
  getById(id: string): Promise<T | undefined>;
  create(item: T): Promise<T>;
  update(id: string, patch: Partial<T>): Promise<T | undefined>;
  remove(id: string): Promise<boolean>;
  reset(): void;
}

export function createRepository<T extends { id: string }>(
  name: string,
  seed: T[]
): CollectionRepository<T> {
  return {
    name,
    list() {
      return readCollection(name, seed);
    },
    saveAll(items: T[]) {
      writeCollection(name, items);
    },
    async getAll() {
      await delay();
      return readCollection(name, seed);
    },
    async getById(id: string) {
      await delay();
      return readCollection(name, seed).find((item) => item.id === id);
    },
    async create(item: T) {
      const items = readCollection(name, seed);
      items.unshift(item);
      writeCollection(name, items);
      await delay();
      return item;
    },
    async update(id: string, patch: Partial<T>) {
      const items = readCollection(name, seed);
      const index = items.findIndex((item) => item.id === id);
      if (index < 0) return undefined;
      items[index] = { ...items[index], ...patch };
      writeCollection(name, items);
      await delay();
      return items[index];
    },
    async remove(id: string) {
      const items = readCollection(name, seed);
      const next = items.filter((item) => item.id !== id);
      writeCollection(name, next);
      await delay();
      return next.length !== items.length;
    },
    reset() {
      if (typeof window === 'undefined') return;
      window.localStorage.removeItem(makeKey(name));
    },
  };
}

/** Clears every mock/demo key so seeded data is restored on next read. */
export function resetAllDemoData(): void {
  if (typeof window === 'undefined') return;
  const keys: string[] = [];
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (key && (key.startsWith(PREFIX) || key.startsWith(LEGACY_DASHBOARD_PREFIX))) {
      keys.push(key);
    }
  }
  keys.forEach((key) => window.localStorage.removeItem(key));
}
