import type { Difficulty } from './common';

export type EnglishLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export const ENGLISH_LEVELS: EnglishLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export interface Book {
  id: string;
  title: string;
  author: string;
  publisher: string;
  level: EnglishLevel;
  category: string;
  description: string;
  coverUrl?: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Chapter {
  id: string;
  bookId: string;
  title: string;
  order: number;
  description: string;
}

export interface Unit {
  id: string;
  bookId: string;
  chapterId: string;
  title: string;
  order: number;
  topic: string;
  description: string;
  durationMinutes: number;
  objectives: string[];
  difficulty: Difficulty;
}

export interface UnitVocabItem {
  word: string;
  ipa: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  exampleVi: string;
}

export interface GrammarNote {
  title: string;
  rule: string;
  examples: string[];
}

export interface ReadingPassage {
  title: string;
  passage: string;
}

export interface UnitSection {
  id: string;
  heading: string;
  body: string;
  bullets?: string[];
}

export interface UnitContent {
  unitId: string;
  objectives: string[];
  sections: UnitSection[];
  vocabulary: UnitVocabItem[];
  grammar: GrammarNote[];
  reading?: ReadingPassage;
  exerciseQuestionIds: string[];
}

export interface BookLearningState {
  bookId: string;
  completedUnitIds: string[];
  currentUnitId?: string;
  progressPercent: number;
  lastAccessedIso: string;
}
