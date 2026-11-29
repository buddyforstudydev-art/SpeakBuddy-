export type LearningGoal =
  | 'everyday'
  | 'education'
  | 'interviews'
  | 'work'
  | 'fluency'
  | 'other';

export type LearningDeadline =
  | 'asap'
  | 'one_month'
  | 'three_months'
  | 'six_months'
  | 'none';

export type DailyMinutes = 5 | 10 | 15 | 20 | 30;

export type SpeakingComfort =
  | 'not_speaking'
  | 'words_only'
  | 'simple_sentences'
  | 'short_conversation'
  | 'hesitant'
  | 'comfortable';

export type NativeLanguage = { code: string; name: string };

export type OnboardingDraft = {
  goal: LearningGoal | null;
  goalDetail: string;
  deadline: LearningDeadline | null;
  dailyMinutes: DailyMinutes | null;
  nativeLanguage: NativeLanguage | null;
  speakingComfort: SpeakingComfort | null;
};

export const emptyOnboardingDraft: OnboardingDraft = {
  goal: null,
  goalDetail: '',
  deadline: null,
  dailyMinutes: null,
  nativeLanguage: null,
  speakingComfort: null,
};

export const learningGoals: { value: LearningGoal; label: string }[] = [
  { value: 'everyday', label: 'Speak confidently in everyday situations' },
  { value: 'education', label: 'Improve spoken English for college or education' },
  { value: 'interviews', label: 'Prepare for interviews and job opportunities' },
  { value: 'work', label: 'Improve communication at work' },
  { value: 'fluency', label: 'Improve fluency and pronunciation' },
  { value: 'other', label: 'Another goal' },
];

export const deadlines: { value: LearningDeadline; label: string }[] = [
  { value: 'asap', label: 'As soon as possible' },
  { value: 'one_month', label: 'Within one month' },
  { value: 'three_months', label: 'Within three months' },
  { value: 'six_months', label: 'Within six months' },
  { value: 'none', label: 'No fixed deadline' },
];

export const dailyMinutesOptions: DailyMinutes[] = [5, 10, 15, 20, 30];

export const comfortOptions: { value: SpeakingComfort; label: string }[] = [
  { value: 'not_speaking', label: 'I cannot speak English yet' },
  { value: 'words_only', label: 'I know some words but struggle to make sentences' },
  { value: 'simple_sentences', label: 'I can speak simple sentences' },
  { value: 'short_conversation', label: 'I can have a short conversation' },
  { value: 'hesitant', label: 'I can speak, but I hesitate or make frequent mistakes' },
  { value: 'comfortable', label: 'I am comfortable speaking but want to improve' },
];

export const nativeLanguages: NativeLanguage[] = [
  { code: 'hi', name: 'Hindi · हिन्दी' },
  { code: 'mr', name: 'Marathi · मराठी' },
  { code: 'bn', name: 'Bengali · বাংলা' },
  { code: 'ta', name: 'Tamil · தமிழ்' },
  { code: 'te', name: 'Telugu · తెలుగు' },
  { code: 'kn', name: 'Kannada · ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam · മലയാളം' },
  { code: 'gu', name: 'Gujarati · ગુજરાતી' },
  { code: 'pa', name: 'Punjabi · ਪੰਜਾਬੀ' },
  { code: 'or', name: 'Odia · ଓଡ଼ିଆ' },
  { code: 'as', name: 'Assamese · অসমীয়া' },
  { code: 'ur', name: 'Urdu · اردو' },
];

export function firstIncompleteStep(draft: OnboardingDraft): number {
  if (!draft.goal) return 0;
  if (!draft.deadline) return 1;
  if (!draft.dailyMinutes) return 2;
  if (
    !draft.nativeLanguage ||
    (draft.nativeLanguage.code === 'other' && draft.nativeLanguage.name.trim().length < 2)
  ) return 3;
  if (!draft.speakingComfort) return 4;
  return 4;
}

export function isOnboardingDraftComplete(draft: OnboardingDraft): boolean {
  return Boolean(
    draft.goal &&
      draft.deadline &&
      draft.dailyMinutes &&
      draft.nativeLanguage?.code &&
      draft.nativeLanguage.name.trim() &&
      draft.speakingComfort,
  );
}
