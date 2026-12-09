import {
  searchDemoVocabulary,
  getDemoVocabularyWord,
  getDemoVocabularyReviewSet,
  type DemoVocabularyEntry,
} from '@/data/demoVocabularyRepository';

export function searchVocabularyPreview(query: string): DemoVocabularyEntry[] {
  return searchDemoVocabulary(query);
}

export function getVocabularyWordPreview(wordId: string): DemoVocabularyEntry | null {
  return getDemoVocabularyWord(wordId);
}

export function getSampleVocabularyReviewSet(limit = 5): DemoVocabularyEntry[] {
  return getDemoVocabularyReviewSet(limit);
}
