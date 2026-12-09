import {
  searchDemoVocabulary,
  getDemoVocabularyWord,
  getDemoVocabularyReviewSet,
  type DemoVocabularyEntry,
} from '@/data/demoVocabularyRepository';
import {
  getLanguageMissionWords,
  getLanguageWord,
  type LanguageMissionWordPreview,
} from '@/application/languageLearning';

export type VocabularyPreviewEntry = DemoVocabularyEntry | LanguageMissionWordPreview;

export function searchVocabularyPreview(query: string): VocabularyPreviewEntry[] {
  return [
    ...getLanguageMissionWords('meet-someone-new', query),
    ...searchDemoVocabulary(query),
  ];
}

export function getVocabularyWordPreview(wordId: string): VocabularyPreviewEntry | null {
  return getLanguageWord(wordId) ?? getDemoVocabularyWord(wordId);
}

export function getSampleVocabularyReviewSet(limit = 5): VocabularyPreviewEntry[] {
  const missionWords = getLanguageMissionWords('meet-someone-new');
  const sampleWords = getDemoVocabularyReviewSet(100);
  const safeLimit = Number.isFinite(limit)
    ? Math.max(0, Math.min(100, Math.floor(limit)))
    : 5;
  return [...missionWords, ...sampleWords].slice(0, safeLimit);
}
