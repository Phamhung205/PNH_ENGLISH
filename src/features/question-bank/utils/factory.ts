import { uid } from '@/repositories/mockStore';
import { ABC_LABELS, DEFAULT_LEVEL, DEFAULT_WRITING_RUBRIC, getQuestionTypeMeta } from '../constants';
import type {
  A2Level,
  A2Question,
  Abc,
  AbcOption,
  AbcQuestionBlock,
  ClozeGap,
  LetterOption,
  ListeningExtractQuestion,
  ListeningPictureQuestion,
  MatchPerson,
  MatchPersonRow,
  MatchRow,
  NoteGap,
  OpenGap,
  P5AnswerRow,
  QuestionTypeCode,
  RubricCriterion,
} from '../types';

export function createOption(label: Abc, text = ''): AbcOption {
  return { label, text };
}

export function createAbcOptions(): AbcOption[] {
  return ABC_LABELS.map((label) => createOption(label));
}

export function createAbcBlock(): AbcQuestionBlock {
  return {
    id: uid('item'),
    prompt: '',
    options: createAbcOptions(),
    correctAnswer: '',
    explanation: '',
  };
}

export function createRubrics(): RubricCriterion[] {
  return DEFAULT_WRITING_RUBRIC().map((item) => ({ id: uid('rubric'), ...item }));
}

function createPictureQuestion(): ListeningPictureQuestion {
  return {
    id: uid('item'),
    prompt: '',
    images: [],
    correctAnswer: '',
    explanation: '',
  };
}

function createExtractQuestion(): ListeningExtractQuestion {
  return {
    id: uid('item'),
    audio: null,
    prompt: '',
    options: createAbcOptions(),
    correctAnswer: '',
    explanation: '',
  };
}

function createPerson(label: Abc): MatchPerson {
  return { id: uid('person'), label, name: '', description: '', extra: '', avatar: null };
}

function createMatchRow(order: number): MatchRow {
  return { id: uid('row'), order, prompt: '', correctLabel: '', explanation: '' };
}

function createClozeGap(index: number): ClozeGap {
  return { id: uid('gap'), index, options: createAbcOptions(), correctAnswer: '', explanation: '' };
}

function createOpenGap(index: number): OpenGap {
  return {
    id: uid('gap'),
    index,
    correctAnswer: '',
    acceptedAnswers: [],
    caseSensitive: false,
    trimWhitespace: true,
    maxWords: 1,
    explanation: '',
  };
}

function createNoteGap(index: number): NoteGap {
  return {
    id: uid('gap'),
    index,
    correctAnswer: '',
    acceptedAnswers: [],
    dataType: 'Word',
    maxWords: 2,
    explanation: '',
  };
}

/** Nhãn A–H mặc định cho Listening Part 5. */
export function createLetterOptions(count = 8): LetterOption[] {
  return Array.from({ length: count }, (_, index) => ({
    label: String.fromCharCode(65 + index),
    text: '',
  }));
}

export interface CreateContext {
  createdBy: string;
  createdByName: string;
  level?: A2Level;
}

/** Tạo câu hỏi mới với nội dung mặc định đúng theo từng dạng bài. */
export function createDefaultQuestion(
  questionType: QuestionTypeCode,
  ctx: CreateContext
): A2Question {
  const meta = getQuestionTypeMeta(questionType);
  const now = new Date().toISOString();
  const base = {
    id: uid('A2Q'),
    title: '',
    skill: meta.skill,
    part: meta.part,
    level: ctx.level ?? DEFAULT_LEVEL,
    tags: [] as string[],
    description: '',
    source: '',
    status: 'Draft' as const,
    createdBy: ctx.createdBy,
    createdByName: ctx.createdByName,
    createdAt: now,
    updatedAt: now,
    version: 1,
    reviewHistory: [],
  };

  switch (questionType) {
    case 'reading_p1':
      return {
        ...base,
        questionType: 'reading_p1',
        skill: 'Reading',
        part: 1,
        content: {
          documentType: 'Notice',
          documentText: '',
          media: [],
          question: '',
          options: createAbcOptions(),
          correctAnswer: '',
          explanation: '',
        },
      };
    case 'reading_p2':
      return {
        ...base,
        questionType: 'reading_p2',
        skill: 'Reading',
        part: 2,
        content: {
          people: [createPerson('A'), createPerson('B'), createPerson('C')],
          rows: [createMatchRow(1)],
          allowReuse: true,
        },
      };
    case 'reading_p3':
      return {
        ...base,
        questionType: 'reading_p3',
        skill: 'Reading',
        part: 3,
        content: { readingTitle: '', passageHtml: '', media: [], subQuestions: [createAbcBlock()] },
      };
    case 'reading_p4':
      return {
        ...base,
        questionType: 'reading_p4',
        skill: 'Reading',
        part: 4,
        content: {
          passageTitle: '',
          passageTemplate: 'Tom usually {{1}} to school. He {{2}} English every day.',
          gaps: [createClozeGap(1), createClozeGap(2)],
        },
      };
    case 'reading_p5':
      return {
        ...base,
        questionType: 'reading_p5',
        skill: 'Reading',
        part: 5,
        content: {
          passageTitle: '',
          passageTemplate: '',
          gaps: [],
        },
      };
    case 'writing_p6':
      return {
        ...base,
        questionType: 'writing_p6',
        skill: 'Writing',
        part: 6,
        content: {
          taskTitle: '',
          situation: '',
          recipient: '',
          bulletPoints: [''],
          minWords: 25,
          sampleAnswer: '',
          rubrics: createRubrics(),
          guidance: '',
        },
      };
    case 'writing_p7':
      return {
        ...base,
        questionType: 'writing_p7',
        skill: 'Writing',
        part: 7,
        content: {
          taskTitle: '',
          instruction: '',
          images: [],
          minWords: 35,
          sampleAnswer: '',
          rubrics: createRubrics(),
          guidance: '',
        },
      };
    case 'listening_p1':
      return {
        ...base,
        questionType: 'listening_p1',
        skill: 'Listening',
        part: 1,
        content: {
          audio: null,
          audioScript: '',
          scriptPolicy: 'after_submit',
          questions: [createPictureQuestion()],
        },
      };
    case 'listening_p2':
      return {
        ...base,
        questionType: 'listening_p2',
        skill: 'Listening',
        part: 2,
        content: {
          audio: null,
          audioScript: '',
          scriptPolicy: 'after_submit',
          noteTitle: '',
          noteTemplate: '',
          gaps: [],
        },
      };
    case 'listening_p3':
      return {
        ...base,
        questionType: 'listening_p3',
        skill: 'Listening',
        part: 3,
        content: {
          audio: null,
          audioScript: '',
          scriptPolicy: 'after_submit',
          conversationTitle: '',
          questions: Array.from({ length: 5 }, () => createAbcBlock()),
        },
      };
    case 'listening_p4':
      return {
        ...base,
        questionType: 'listening_p4',
        skill: 'Listening',
        part: 4,
        content: { questions: [createExtractQuestion()] },
      };
    case 'listening_p5':
      return {
        ...base,
        questionType: 'listening_p5',
        skill: 'Listening',
        part: 5,
        content: {
          audio: null,
          audioScript: '',
          scriptPolicy: 'after_submit',
          people: [{ id: uid('person'), order: 1, name: '' }],
          options: createLetterOptions(8),
          answers: [],
          allowReuse: true,
        },
      };
    default:
      return {
        ...base,
        questionType: 'reading_p1',
        skill: 'Reading',
        part: 1,
        content: {
          documentType: 'Notice',
          documentText: '',
          media: [],
          question: '',
          options: createAbcOptions(),
          correctAnswer: '',
          explanation: '',
        },
      };
  }
}

/** Tạo một dòng ghép mới cho Reading Part 2. */
export function createMatchRowAt(order: number): MatchRow {
  return createMatchRow(order);
}

export function createPersonFor(label: Abc): MatchPerson {
  return createPerson(label);
}

export function createP5Person(order: number): MatchPersonRow {
  return { id: uid('person'), order, name: '' };
}

export function createP5Answer(order: number): P5AnswerRow {
  return { id: uid('answer'), order, person: '', correctLabel: '', explanation: '' };
}

export { createClozeGap, createOpenGap, createNoteGap };
