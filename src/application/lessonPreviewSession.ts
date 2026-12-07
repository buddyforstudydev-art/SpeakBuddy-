import type { DemoActivity } from '@/data/demoLearningRepository';

export type LessonPreviewFeedback = Readonly<{
  kind: 'example' | 'retry' | 'info';
  message: string;
}>;

export type LessonPreviewSessionState =
  | Readonly<{
      status: 'active';
      lessonId: string;
      activityIndex: number;
      response: string;
      selectedChoiceId: string | null;
      feedback: LessonPreviewFeedback | null;
      readyForNext: boolean;
    }>
  | Readonly<{
      status: 'completed';
      lessonId: string;
      activityCount: number;
    }>;

export function createLessonPreviewSession(
  lessonId: string,
  activityCount: number,
): LessonPreviewSessionState {
  if (!lessonId.trim() || !Number.isSafeInteger(activityCount) || activityCount < 1) {
    throw new TypeError('A lesson preview needs an ID and at least one activity.');
  }

  return {
    status: 'active',
    lessonId,
    activityIndex: 0,
    response: '',
    selectedChoiceId: null,
    feedback: null,
    readyForNext: false,
  };
}

export function updateLessonPreviewResponse(
  state: LessonPreviewSessionState,
  response: string,
): LessonPreviewSessionState {
  if (state.status !== 'active') return state;
  return {
    ...state,
    response,
    feedback: null,
    readyForNext: false,
  };
}

export function selectLessonPreviewChoice(
  state: LessonPreviewSessionState,
  activity: DemoActivity,
  choiceId: string,
): LessonPreviewSessionState {
  if (state.status !== 'active' || !activity.choices?.some((choice) => choice.id === choiceId)) {
    return state;
  }

  return {
    ...state,
    selectedChoiceId: choiceId,
    feedback: null,
    readyForNext: false,
  };
}

export function canSubmitLessonPreviewActivity(
  state: LessonPreviewSessionState,
  activity: DemoActivity,
): boolean {
  if (state.status !== 'active' || state.readyForNext) return false;
  if (activity.type === 'repeat' || activity.type === 'read-aloud') return false;
  if (activity.type === 'listen-and-pick') return Boolean(state.selectedChoiceId);
  return state.response.trim().length > 0;
}

export function shouldAdvanceLessonPreviewActivity(
  state: LessonPreviewSessionState,
  activity: DemoActivity,
): boolean {
  if (state.status !== 'active') return false;
  return state.readyForNext || activity.type === 'repeat' || activity.type === 'read-aloud';
}

export function submitLessonPreviewActivity(
  state: LessonPreviewSessionState,
  activity: DemoActivity,
  isAcceptedSentenceAnswer: (answer: string, acceptedAnswers: string[]) => boolean,
): LessonPreviewSessionState {
  if (state.status !== 'active' || !canSubmitLessonPreviewActivity(state, activity)) return state;

  if (activity.type === 'sentence-completion') {
    const accepted = isAcceptedSentenceAnswer(state.response, activity.acceptedAnswers ?? []);
    return {
      ...state,
      feedback: accepted
        ? {
            kind: 'example',
            message: 'That completes this sample sentence. This text check is not a proficiency score.',
          }
        : {
            kind: 'retry',
            message: 'That does not match the sample answer yet. You can try another response or reveal the optional hint.',
          },
      readyForNext: accepted,
    };
  }

  if (activity.type === 'listen-and-pick') {
    const selected = activity.choices?.find((choice) => choice.id === state.selectedChoiceId);
    const correct = activity.choices?.find((choice) => choice.id === activity.correctChoiceId);
    if (!selected || !correct) return state;

    return {
      ...state,
      feedback: selected.id === correct.id
        ? {
            kind: 'example',
            message: 'That matches the meaning of the sample transcript. This is not a listening assessment.',
          }
        : {
            kind: 'retry',
            message: `Not quite. Choose another option. Sample explanation: ${correct.label} This text-only activity does not test listening ability.`,
          },
      readyForNext: selected.id === correct.id,
    };
  }

  if (activity.type === 'quick-fire-qa') {
    return {
      ...state,
      feedback: {
        kind: 'info',
        message: 'Your text is visible only in this temporary preview. It is not saved, sent or evaluated.',
      },
      readyForNext: true,
    };
  }

  if (activity.type === 'guided-dialogue') {
    return {
      ...state,
      feedback: {
        kind: 'info',
        message: 'Your reply is ready for the preview. No AI model is connected to generate a response.',
      },
      readyForNext: true,
    };
  }

  return state;
}

export function advanceLessonPreviewActivity(
  state: LessonPreviewSessionState,
  activity: DemoActivity,
  activityCount: number,
): LessonPreviewSessionState {
  if (state.status !== 'active' || !shouldAdvanceLessonPreviewActivity(state, activity)) {
    return state;
  }

  if (state.activityIndex + 1 >= activityCount) {
    return {
      status: 'completed',
      lessonId: state.lessonId,
      activityCount,
    };
  }

  return {
    status: 'active',
    lessonId: state.lessonId,
    activityIndex: state.activityIndex + 1,
    response: '',
    selectedChoiceId: null,
    feedback: null,
    readyForNext: false,
  };
}

export function getLessonPreviewActionLabel(
  state: LessonPreviewSessionState,
  activity: DemoActivity,
  activityCount: number,
): string {
  if (state.status === 'completed') return 'Preview complete';
  if (activity.type === 'repeat' || activity.type === 'read-aloud') return 'Continue text preview';
  if (shouldAdvanceLessonPreviewActivity(state, activity)) {
    return state.activityIndex + 1 >= activityCount ? 'Finish sample preview' : 'Continue to next activity';
  }
  if (activity.type === 'sentence-completion') return 'Check sample answer';
  if (activity.type === 'listen-and-pick') return 'Check selected answer';
  if (activity.type === 'quick-fire-qa') return 'Show sample response';
  return 'Preview my reply';
}
