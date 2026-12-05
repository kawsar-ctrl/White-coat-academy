import { McqQuestion, SubjectId } from '../types/learning';
import { normalizeQuestionToNctb } from './nctbChapterMapper';
import { BOARD_EXAM_YEARS, BOARD_NAMES, shuffleArray } from './questionMetadata';

const ALL_SUBJECT_IDS: readonly SubjectId[] = [
  'bio_1',
  'bio_2',
  'chem_1',
  'chem_2',
  'phys_1',
  'phys_2',
  'eng',
  'gk',
];

interface SharedPackBuckets {
  preBySubject: Record<SubjectId, McqQuestion[]>;
  postBySubject: Record<SubjectId, McqQuestion[]>;
}

let sharedPackPromise: Promise<SharedPackBuckets> | null = null;
const subjectCache = new Map<SubjectId, McqQuestion[]>();
const subjectInFlight = new Map<SubjectId, Promise<McqQuestion[]>>();

function createEmptySubjectBuckets(): Record<SubjectId, McqQuestion[]> {
  return {
    bio_1: [],
    bio_2: [],
    chem_1: [],
    chem_2: [],
    phys_1: [],
    phys_2: [],
    eng: [],
    gk: [],
  };
}

function loadSharedPack(): Promise<SharedPackBuckets> {
  if (!sharedPackPromise) {
    sharedPackPromise = Promise.all([
      import('./coreQuestions'),
      import('./pastYearQuestions'),
      import('./extraPracticeQuestions'),
      import('./nctbSupplementQuestions'),
    ]).then(([coreMod, pastMod, extraMod, suppMod]) => {
      const preBySubject = createEmptySubjectBuckets();
      const postBySubject = createEmptySubjectBuckets();

      for (const raw of [
        ...coreMod.CORE_QUESTIONS,
        ...pastMod.PAST_YEAR_QUESTIONS,
        ...extraMod.EXTRA_PRACTICE_QUESTIONS,
      ]) {
        const normalized = normalizeQuestionToNctb(raw);
        preBySubject[normalized.subjectId]?.push(normalized);
      }

      for (const raw of suppMod.NCTB_SUPPLEMENT_QUESTIONS) {
        const normalized = normalizeQuestionToNctb(raw);
        postBySubject[normalized.subjectId]?.push(normalized);
      }

      return { preBySubject, postBySubject };
    });
  }
  return sharedPackPromise;
}

async function importExpandedBank(subjectId: SubjectId): Promise<McqQuestion[]> {
  switch (subjectId) {
    case 'bio_1':
      return (await import('./bio1QuestionBank')).BIO1_EXPANDED_QUESTIONS;
    case 'bio_2':
      return (await import('./bio2QuestionBank')).BIO2_EXPANDED_QUESTIONS;
    case 'chem_1':
      return (await import('./chem1QuestionBank')).CHEM1_EXPANDED_QUESTIONS;
    case 'chem_2':
      return (await import('./chem2QuestionBank')).CHEM2_EXPANDED_QUESTIONS;
    case 'phys_1':
      return (await import('./phys1QuestionBank')).PHYS1_EXPANDED_QUESTIONS;
    case 'phys_2':
      return (await import('./phys2QuestionBank')).PHYS2_EXPANDED_QUESTIONS;
    case 'eng':
      return (await import('./engQuestionBank')).ENG_EXPANDED_QUESTIONS;
    case 'gk':
      return (await import('./gkQuestionBank')).GK_EXPANDED_QUESTIONS;
  }
}

function assignBoardExamMetadata(questions: McqQuestion[]): McqQuestion[] {
  let boardIdx = 0;
  return questions.map((q) => {
    if (q.difficulty !== 'board' || q.pastExam || q.boardExam) {
      return q;
    }
    const board = BOARD_NAMES[boardIdx % BOARD_NAMES.length];
    const year = BOARD_EXAM_YEARS[Math.floor(boardIdx / BOARD_NAMES.length) % BOARD_EXAM_YEARS.length];
    boardIdx += 1;
    return {
      ...q,
      boardExam: { board, year },
    };
  });
}

export async function loadSubjectQuestions(subjectId: SubjectId): Promise<McqQuestion[]> {
  const cached = subjectCache.get(subjectId);
  if (cached) return cached;

  const pending = subjectInFlight.get(subjectId);
  if (pending) return pending;

  const task = Promise.all([loadSharedPack(), importExpandedBank(subjectId)])
    .then(([shared, expandedRaw]) => {
      const pre = shared.preBySubject[subjectId] || [];
      const post = shared.postBySubject[subjectId] || [];
      const expanded = expandedRaw.map(normalizeQuestionToNctb);
      const finalized = assignBoardExamMetadata([...pre, ...expanded, ...post]);
      subjectCache.set(subjectId, finalized);
      return finalized;
    })
    .finally(() => {
      subjectInFlight.delete(subjectId);
    });

  subjectInFlight.set(subjectId, task);
  return task;
}

export async function loadQuestionsBySubjects(subjectIds: readonly SubjectId[]): Promise<McqQuestion[]> {
  const unique = Array.from(new Set(subjectIds));
  if (unique.length === 0) return [];
  const lists = await Promise.all(unique.map((id) => loadSubjectQuestions(id)));
  return lists.flat();
}

export async function loadAllQuestions(): Promise<McqQuestion[]> {
  return loadQuestionsBySubjects(ALL_SUBJECT_IDS);
}

export async function loadMedicalModelQuestions(options?: {
  onlyPastYear?: boolean;
  randomize?: boolean;
  extraQuestions?: McqQuestion[];
}): Promise<McqQuestion[]> {
  const builtInPool = await loadAllQuestions();
  const shouldRandomize = options?.randomize ?? true;
  const fullPool = options?.extraQuestions?.length
    ? [...options.extraQuestions, ...builtInPool]
    : builtInPool;

  const pickByFilter = (
    predicate: (q: McqQuestion) => boolean,
    count: number
  ): McqQuestion[] => {
    const primaryPool = fullPool.filter(
      (q) => predicate(q) && (!options?.onlyPastYear || Boolean(q.pastExam))
    );
    const orderedPrimary = shouldRandomize ? shuffleArray(primaryPool) : primaryPool;
    if (orderedPrimary.length >= count) {
      return orderedPrimary.slice(0, count);
    }
    const usedIds = new Set(orderedPrimary.map((q) => q.id));
    const fallbackPool = fullPool.filter((q) => predicate(q) && !usedIds.has(q.id));
    const orderedFallback = shouldRandomize ? shuffleArray(fallbackPool) : fallbackPool;
    return [...orderedPrimary, ...orderedFallback].slice(0, count);
  };

  return [
    ...pickByFilter((q) => q.medicalGroup === 'bio', 30),
    ...pickByFilter((q) => q.medicalGroup === 'chem', 25),
    ...pickByFilter((q) => q.subjectId === 'phys_1', 10),
    ...pickByFilter((q) => q.subjectId === 'phys_2', 10),
    ...pickByFilter((q) => q.medicalGroup === 'eng', 15),
    ...pickByFilter((q) => q.medicalGroup === 'gk', 10),
  ];
}

export async function loadSprintModelQuestions(
  extraQuestions?: McqQuestion[]
): Promise<McqQuestion[]> {
  const builtInPool = await loadAllQuestions();
  const fullPool = extraQuestions?.length ? [...extraQuestions, ...builtInPool] : builtInPool;

  const pickByFilter = (
    predicate: (q: McqQuestion) => boolean,
    count: number
  ): McqQuestion[] => {
    const pool = shuffleArray(fullPool.filter(predicate));
    return pool.slice(0, Math.min(count, pool.length));
  };

  return [
    ...pickByFilter((q) => q.medicalGroup === 'bio', 15),
    ...pickByFilter((q) => q.medicalGroup === 'chem', 13),
    ...pickByFilter((q) => q.subjectId === 'phys_1', 5),
    ...pickByFilter((q) => q.subjectId === 'phys_2', 5),
    ...pickByFilter((q) => q.medicalGroup === 'eng', 7),
    ...pickByFilter((q) => q.medicalGroup === 'gk', 5),
  ];
}
