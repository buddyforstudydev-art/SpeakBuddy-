export type PhaseTwoPreviewMode = 'debate' | 'group-discussion';
export type PhaseTwoPreviewScreen = 'overview' | 'briefing' | 'session' | 'paused' | 'summary';

export type PhaseTwoPreviewTurn = Readonly<{
  speakerLabel: string;
  speakerType: 'simulated-participant' | 'learner';
  statement?: string;
  learnerPrompt: string;
  responsePlaceholder: string;
}>;

export type PhaseTwoPreviewConfig = Readonly<{
  title: string;
  subtitle: string;
  topicTitle: string;
  topicContext: string;
  learningObjective: string;
  sessionFormat: readonly string[];
  participants: readonly Readonly<{ role: string; contribution: string }>[];
  usefulExpressions: readonly string[];
  turns: readonly PhaseTwoPreviewTurn[];
  communicationFeedback: string;
  taskFeedback: string;
}>;

export const phaseTwoPreviewConfigs: Record<PhaseTwoPreviewMode, PhaseTwoPreviewConfig> = {
  debate: {
    title: 'AI Debate',
    subtitle: 'Practise presenting a position and responding to a different viewpoint.',
    topicTitle: 'Should schools include outdoor learning every week?',
    topicContext: 'An illustrative classroom topic used only to demonstrate the interface. It is not an approved or released lesson topic.',
    learningObjective: 'State a clear opinion, support it with a reason and example, respond respectfully to a counterargument, and close with a concise summary.',
    sessionFormat: [
      'Read the motion and choose a position.',
      'Present your opening response in your own words.',
      'Consider a different viewpoint and respond to it.',
      'Finish with a short closing statement.',
    ],
    participants: [
      { role: 'Simulated opponent', contribution: 'Presents one prepared alternative viewpoint. This is scripted sample text, not a live AI response.' },
    ],
    usefulExpressions: [
      'I believe this because…',
      'One example is…',
      'I understand that point; however…',
      'To conclude, my main reason is…',
    ],
    turns: [
      {
        speakerLabel: 'Simulated opponent · scripted',
        speakerType: 'simulated-participant',
        statement: 'Outdoor learning can give students a change of environment and create opportunities to connect classroom ideas with the world around them.',
        learnerPrompt: 'What is your position on the motion? Give one clear reason.',
        responsePlaceholder: 'I agree or disagree because…',
      },
      {
        speakerLabel: 'Simulated opponent · scripted',
        speakerType: 'simulated-participant',
        statement: 'A school may have limited outdoor space, and poor weather can make outdoor lessons difficult to plan every week.',
        learnerPrompt: 'Respond to this concern. Offer an example, alternative or practical solution.',
        responsePlaceholder: 'I understand that concern. One way to address it is…',
      },
      {
        speakerLabel: 'Your closing statement',
        speakerType: 'learner',
        learnerPrompt: 'Conclude the debate by restating your position and strongest reason.',
        responsePlaceholder: 'To conclude, I believe…',
      },
    ],
    communicationFeedback: 'A future reviewed experience could highlight clarity, useful linking phrases and one language improvement supported by reliable speech or text evidence.',
    taskFeedback: 'A future reviewed debate rubric could reflect position clarity, reasons, examples, response to a counterargument and the closing statement.',
  },
  'group-discussion': {
    title: 'AI Group Discussion',
    subtitle: 'Practise contributing ideas and responding to different viewpoints in a structured discussion.',
    topicTitle: 'How can schools make everyday learning more engaging?',
    topicContext: 'An illustrative classroom discussion topic used only to demonstrate the interface. It is not an approved or released content-pack topic.',
    learningObjective: 'Share a relevant opinion, give a reason or example, respond respectfully to another viewpoint, and summarize shared ideas.',
    sessionFormat: [
      'Meet three clearly labelled simulated discussion roles.',
      'Listen to one viewpoint at a time.',
      'Contribute an idea and respond to a different perspective.',
      'Summarize one shared point and one difference.',
    ],
    participants: [
      { role: 'Analytical contributor', contribution: 'Offers a structured idea and a practical example.' },
      { role: 'Critical contributor', contribution: 'Asks a clarifying question and introduces another perspective.' },
      { role: 'Inclusive facilitator', contribution: 'Invites contributions and helps the discussion reach a summary.' },
    ],
    usefulExpressions: [
      'One idea could be…',
      'For example…',
      'I see your point. Another way to look at it is…',
      'A point we share is…',
    ],
    turns: [
      {
        speakerLabel: 'Analytical contributor · scripted',
        speakerType: 'simulated-participant',
        statement: 'Learning can feel more engaging when students connect a topic to practical examples and everyday experiences.',
        learnerPrompt: 'Share one idea that could make everyday learning more engaging. Explain why it may help.',
        responsePlaceholder: 'One idea could be… because…',
      },
      {
        speakerLabel: 'Critical contributor · scripted',
        speakerType: 'simulated-participant',
        statement: 'That may work for some learners. How could the same idea support students who prefer quieter or more structured activities?',
        learnerPrompt: 'Respond to this different viewpoint respectfully. Add a practical example if possible.',
        responsePlaceholder: 'I see that point. Another option could be…',
      },
      {
        speakerLabel: 'Inclusive facilitator · scripted',
        speakerType: 'simulated-participant',
        statement: 'We have considered two perspectives. Let us bring the most useful ideas together.',
        learnerPrompt: 'Summarize one idea the group shares and one point where the viewpoints differ.',
        responsePlaceholder: 'A point we share is… One difference is…',
      },
    ],
    communicationFeedback: 'A future reviewed experience could highlight clear contributions, relevant vocabulary and one actionable language suggestion supported by reliable evidence.',
    taskFeedback: 'A future reviewed discussion rubric could reflect relevance, reasons and examples, respectful responses, turn-taking and the final summary.',
  },
};

export type PhaseTwoPreviewState = Readonly<{
  mode: PhaseTwoPreviewMode;
  screen: PhaseTwoPreviewScreen;
  turnIndex: number;
  response: string;
}>;

export function createPhaseTwoPreviewState(mode: PhaseTwoPreviewMode): PhaseTwoPreviewState {
  return { mode, screen: 'overview', turnIndex: 0, response: '' };
}

export function openPhaseTwoPreviewBriefing(state: PhaseTwoPreviewState): PhaseTwoPreviewState {
  return state.screen === 'overview' ? { ...state, screen: 'briefing' } : state;
}

export function startPhaseTwoPreview(state: PhaseTwoPreviewState): PhaseTwoPreviewState {
  return state.screen === 'briefing'
    ? { ...state, screen: 'session', turnIndex: 0, response: '' }
    : state;
}

export function updatePhaseTwoPreviewResponse(
  state: PhaseTwoPreviewState,
  response: string,
): PhaseTwoPreviewState {
  return state.screen === 'session' ? { ...state, response: response.slice(0, 600) } : state;
}

export function canSubmitPhaseTwoPreviewResponse(state: PhaseTwoPreviewState): boolean {
  const config = phaseTwoPreviewConfigs[state.mode];
  return state.screen === 'session' &&
    state.turnIndex >= 0 &&
    state.turnIndex < config.turns.length &&
    state.response.trim().length > 0;
}

/**
 * Advances a text-only UI prototype. The learner's response is deliberately
 * cleared and never copied to a repository, summary, URL or analytics event.
 */
export function submitPhaseTwoPreviewResponse(state: PhaseTwoPreviewState): PhaseTwoPreviewState {
  if (!canSubmitPhaseTwoPreviewResponse(state)) return state;
  const lastTurn = state.turnIndex >= phaseTwoPreviewConfigs[state.mode].turns.length - 1;
  return lastTurn
    ? { ...state, screen: 'summary', response: '' }
    : { ...state, turnIndex: state.turnIndex + 1, response: '' };
}

export function pausePhaseTwoPreview(state: PhaseTwoPreviewState): PhaseTwoPreviewState {
  return state.screen === 'session' ? { ...state, screen: 'paused' } : state;
}

export function resumePhaseTwoPreview(state: PhaseTwoPreviewState): PhaseTwoPreviewState {
  return state.screen === 'paused' ? { ...state, screen: 'session' } : state;
}
