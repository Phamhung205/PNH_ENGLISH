export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type SortDirection = 'asc' | 'desc';

export type EntityState = 'active' | 'archived';

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface QueryOptions {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: string;
  sortDirection?: SortDirection;
}

export interface OptionItem {
  value: string;
  label: string;
}

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  Easy: 'Dễ',
  Medium: 'Trung bình',
  Hard: 'Khó',
};
