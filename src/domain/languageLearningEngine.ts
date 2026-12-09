export type LanguageMissionStageId =
  | 'context'
  | 'vocabulary'
  | 'grammar'
  | 'phrases'
  | 'guided-practice'
  | 'speaking'
  | 'retrieval';

export type LanguageMissionStage = Readonly<{
  id: LanguageMissionStageId;
  order: number;
  title: string;
  purpose: string;
}>;

export const LANGUAGE_MISSION_STAGES: readonly LanguageMissionStage[] = [
  { id: 'context', order: 1, title: 'Enter the situation', purpose: 'Understand who is speaking, where you are and what you need to communicate.' },
  { id: 'vocabulary', order: 2, title: 'Meet the words', purpose: 'Understand useful words and how they work in natural examples.' },
  { id: 'grammar', order: 3, title: 'Notice grammar in use', purpose: 'See how a sentence pattern helps you express the mission goal.' },
  { id: 'phrases', order: 4, title: 'Collect natural phrases', purpose: 'Learn useful chunks you can use without building every sentence from zero.' },
  { id: 'guided-practice', order: 5, title: 'Practise with support', purpose: 'Retrieve words and build accurate sentences with clear guidance.' },
  { id: 'speaking', order: 6, title: 'Use it in speaking', purpose: 'Apply the language to a meaningful spoken task.' },
  { id: 'retrieval', order: 7, title: 'Bring it back', purpose: 'Revisit words, patterns and phrases so they remain available later.' },
];

export type GrammarAnswerEvaluation = Readonly<{
  isCorrect: boolean;
  normalizedAnswer: string;
}>;

export function normalizeLanguageAnswer(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('en-US')
    .replace(/[’‘]/gu, "'")
    .replace(/[.!?,;:]+$/gu, '')
    .replace(/\s+/gu, ' ');
}

/**
 * Deterministic exercise feedback for authored examples. This is not a
 * proficiency, mastery or CEFR scoring function.
 */
export function evaluateGrammarAnswer(
  answer: string,
  acceptedAnswers: readonly string[],
): GrammarAnswerEvaluation {
  if (typeof answer !== 'string' || !Array.isArray(acceptedAnswers)) {
    throw new TypeError('Grammar answer and accepted answers must be valid.');
  }
  const normalizedAnswer = normalizeLanguageAnswer(answer);
  return {
    isCorrect: normalizedAnswer.length > 0 &&
      acceptedAnswers.some((accepted) => normalizeLanguageAnswer(accepted) === normalizedAnswer),
    normalizedAnswer,
  };
}

export type GuidedPracticeEvaluation = Readonly<{
  containsTargetLanguage: boolean;
  matchedTargetWords: readonly string[];
  normalizedDraft: string;
}>;

export function evaluateGuidedPracticeDraft(
  draft: string,
  targetWords: readonly string[],
): GuidedPracticeEvaluation {
  if (typeof draft !== 'string' || !Array.isArray(targetWords)) {
    throw new TypeError('A practice draft and target word list are required.');
  }
  const normalizedDraft = normalizeLanguageAnswer(draft);
  const tokens = new Set(normalizedDraft.split(/[^a-z0-9'-]+/u).filter(Boolean));
  const matchedTargetWords = targetWords.filter((word) => {
    const normalizedWord = normalizeLanguageAnswer(word);
    return normalizedWord.length > 0 && tokens.has(normalizedWord);
  });
  return {
    containsTargetLanguage: matchedTargetWords.length > 0,
    matchedTargetWords,
    normalizedDraft,
  };
}

export type VocabularyRecallEvaluation = Readonly<{
  isMatch: boolean;
  normalizedAnswer: string;
}>;

export function evaluateVocabularyRecallAnswer(
  answer: string,
  targetWord: string,
): VocabularyRecallEvaluation {
  if (typeof answer !== 'string' || typeof targetWord !== 'string') {
    throw new TypeError('A recall answer and target word must be strings.');
  }
  const normalizedAnswer = normalizeLanguageAnswer(answer);
  return {
    isMatch: normalizedAnswer.length > 0 &&
      normalizedAnswer === normalizeLanguageAnswer(targetWord),
    normalizedAnswer,
  };
}

export function deriveMissionJourney(
  completedStageIds: readonly LanguageMissionStageId[] = [],
): Readonly<{
  completedCount: number;
  totalCount: number;
  nextStageId: LanguageMissionStageId | null;
  stages: readonly (LanguageMissionStage & { status: 'completed' | 'current' | 'upcoming' })[];
}> {
  const completed = new Set(completedStageIds);
  const firstIncomplete = LANGUAGE_MISSION_STAGES.find((stage) => !completed.has(stage.id));
  const stages = LANGUAGE_MISSION_STAGES.map((stage) => ({
    ...stage,
    status: completed.has(stage.id)
      ? 'completed' as const
      : firstIncomplete?.id === stage.id
        ? 'current' as const
        : 'upcoming' as const,
  }));
  return {
    completedCount: stages.filter((stage) => stage.status === 'completed').length,
    totalCount: stages.length,
    nextStageId: firstIncomplete?.id ?? null,
    stages,
  };
}
