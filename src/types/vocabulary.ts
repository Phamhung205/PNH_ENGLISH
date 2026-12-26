import type { EnglishLevel } from './content';

export interface VocabWord {
  id: string;
  word: string;
  ipa: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  exampleVi: string;
  audioUrl?: string;
}

export interface VocabSet {
  id: string;
  title: string;
  topic: string;
  description: string;
  level: EnglishLevel;
  bookId?: string;
  unitId?: string;
  wordIds: string[];
}

export type WordLearnState = 'new' | 'learning' | 'reviewing' | 'mastered';

export const WORD_STATE_LABELS: Record<WordLearnState, string> = {
  new: 'Từ mới',
  learning: 'Đang học',
  reviewing: 'Cần ôn',
  mastered: 'Đã thuộc',
};

export interface VocabProgress {
  wordId: string;
  state: WordLearnState;
  favorite: boolean;
  reviewCount: number;
  lastReviewedIso?: string;
}
