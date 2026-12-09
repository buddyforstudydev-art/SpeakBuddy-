import {
  getDemoTodaySnapshot,
  getDemoLearningPath,
  getDemoPlanOverview,
  getDemoLesson,
  getDemoLanguageWorldPreview,
  isDemoSentenceAnswerCorrect,
} from '@/data/demoLearningRepository';

export const getTodayLearningPreview = getDemoTodaySnapshot;
export const getLearningPathPreview = getDemoLearningPath;
export const getLearningPlanPreview = getDemoPlanOverview;
export const getLessonPreview = getDemoLesson;
export const getLanguageWorldPreview = getDemoLanguageWorldPreview;
export const checkSampleSentenceAnswer = isDemoSentenceAnswerCorrect;

export type {
  DemoActivity,
  DemoLanguageWorldPreview,
} from '@/data/demoLearningRepository';
