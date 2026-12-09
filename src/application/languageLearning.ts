import {
  getLanguageWorldPreviewList,
  getLanguageWorldPreviewById,
  getLanguageMissionPreviewById,
  getLanguageMissionVocabulary,
  getLanguageMissionWordById,
  getLanguageGrammarPatternById,
  type LanguageMissionPreview,
  type LanguageMissionWordPreview,
  type LanguageGrammarPatternPreview,
} from '@/data/languageWorldPreviewRepository';
import {
  deriveMissionJourney,
  evaluateGrammarAnswer,
  evaluateGuidedPracticeDraft,
  evaluateVocabularyRecallAnswer,
  type LanguageMissionStageId,
} from '@/domain/languageLearningEngine';

export type {
  LanguageMissionPreview,
  LanguageMissionWordPreview,
  LanguageGrammarPatternPreview,
};

export function getLanguageWorlds() {
  return getLanguageWorldPreviewList();
}

export function getLanguageWorld(worldId: string) {
  return getLanguageWorldPreviewById(worldId);
}

export function getLanguageMission(missionId: string): LanguageMissionPreview | null {
  return getLanguageMissionPreviewById(missionId);
}

export function getLanguageMissionWords(missionId: string, query = ''): LanguageMissionWordPreview[] {
  return getLanguageMissionPreviewById(missionId)
    ? getLanguageMissionVocabulary(query).filter((word) => word.missionId === missionId)
    : [];
}

export function getLanguageWord(wordId: string): LanguageMissionWordPreview | null {
  return getLanguageMissionWordById(wordId);
}

export function getLanguageGrammarPattern(patternId: string): LanguageGrammarPatternPreview | null {
  return getLanguageGrammarPatternById(patternId);
}

export function checkLanguageGrammarAnswer(
  patternId: string,
  answer: string,
): ReturnType<typeof evaluateGrammarAnswer> | null {
  const pattern = getLanguageGrammarPatternById(patternId);
  if (!pattern) return null;
  return evaluateGrammarAnswer(answer, pattern.acceptedAnswers);
}

export function checkGuidedPracticeDraft(missionId: string, draft: string) {
  const mission = getLanguageMissionPreviewById(missionId);
  if (!mission) return null;
  return evaluateGuidedPracticeDraft(
    draft,
    mission.vocabulary.map((word) => word.word),
  );
}

export function checkVocabularyRecallAnswer(missionId: string, wordId: string, answer: string) {
  const mission = getLanguageMissionPreviewById(missionId);
  const targetWord = mission?.vocabulary.find((word) => word.id === wordId);
  if (!targetWord) return null;
  return evaluateVocabularyRecallAnswer(answer, targetWord.word);
}

export function getLanguageMissionJourney(
  _missionId: string,
  completedStages: readonly LanguageMissionStageId[] = [],
) {
  return deriveMissionJourney(completedStages);
}
