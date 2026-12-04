import {
  getDemoTodaySnapshot,
  getDemoLearningPath,
  getDemoPlanOverview,
  getDemoLesson,
  isDemoSentenceAnswerCorrect,
} from '@/data/demoLearningRepository';

export const getTodayLearningPreview = getDemoTodaySnapshot;
export const getLearningPathPreview = getDemoLearningPath;
export const getLearningPlanPreview = getDemoPlanOverview;
export const getLessonPreview = getDemoLesson;
export const checkSampleSentenceAnswer = isDemoSentenceAnswerCorrect;
