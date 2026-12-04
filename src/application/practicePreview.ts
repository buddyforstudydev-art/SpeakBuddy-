import {
  getDemoPracticeScenarios,
  getDemoPracticeScenario,
  type DemoPracticeMode,
} from '@/data/demoPracticeRepository';
import {
  getDemoGrammarQuestions,
  isDemoGrammarAnswerCorrect,
} from '@/data/demoPracticeLibrary';

export type { DemoPracticeMode };

export const getPracticeScenarioPreviews = getDemoPracticeScenarios;
export const getPracticeScenarioPreview = getDemoPracticeScenario;
export const getGrammarSampleQuestions = getDemoGrammarQuestions;
export const checkGrammarSampleAnswer = isDemoGrammarAnswerCorrect;
