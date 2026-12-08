export type DemoPracticeMode = 'free-talk' | 'role-play';

export type DemoPracticeScenario = {
  id: string;
  mode: DemoPracticeMode;
  title: string;
  setting: string;
  objective: string;
  openingLine: string;
  sampleLearnerReply: string;
  sampleBuddyReply: string;
  demoOnly: true;
};

const scenarios: DemoPracticeScenario[] = [
  {
    id: 'daily-reflection',
    mode: 'free-talk',
    title: 'Talk about your day',
    setting: 'A relaxed, everyday conversation',
    objective: 'Practise sharing one detail about something you did today.',
    openingLine: 'What is one thing you did today?',
    sampleLearnerReply: 'I went to college and met my friends.',
    sampleBuddyReply: 'That sounds like a good day. What did you enjoy most?',
    demoOnly: true,
  },
  {
    id: 'talk-about-a-hobby',
    mode: 'free-talk',
    title: 'Talk about something you enjoy',
    setting: 'A relaxed conversation about hobbies',
    objective: 'Practise describing one activity that makes you happy.',
    openingLine: 'What do you enjoy doing in your free time?',
    sampleLearnerReply: 'I enjoy listening to music and playing cricket.',
    sampleBuddyReply: 'That sounds interesting. When did you start enjoying it?',
    demoOnly: true,
  },
  {
    id: 'describe-a-place',
    mode: 'free-talk',
    title: 'Describe a place you like',
    setting: 'Sharing a familiar place',
    objective: 'Practise describing a familiar place and why it matters to you.',
    openingLine: 'What is a place you enjoy visiting?',
    sampleLearnerReply: 'I like visiting the park near my home because it is quiet.',
    sampleBuddyReply: 'What do you usually do there?',
    demoOnly: true,
  },
  {
    id: 'make-a-small-plan',
    mode: 'free-talk',
    title: 'Share a small goal',
    setting: 'Planning a simple next step',
    objective: 'Practise telling someone about a small goal you would like to try.',
    openingLine: 'Is there something new you would like to try this week?',
    sampleLearnerReply: 'I want to read for fifteen minutes each day.',
    sampleBuddyReply: 'That sounds manageable. What will help you get started?',
    demoOnly: true,
  },
  {
    id: 'order-a-drink',
    mode: 'role-play',
    title: 'Order a drink',
    setting: 'At a small café',
    objective: 'Practise making a polite order and answering a simple follow-up.',
    openingLine: 'Barista: “Hello! What would you like today?”',
    sampleLearnerReply: 'Could I have a cup of tea, please?',
    sampleBuddyReply: 'Barista: “Of course. Would you like it with milk?”',
    demoOnly: true,
  },
  {
    id: 'ask-for-directions',
    mode: 'role-play',
    title: 'Ask for directions',
    setting: 'On a busy street',
    objective: 'Practise asking where a familiar place is.',
    openingLine: 'Local resident: “Hi there. Can I help you?”',
    sampleLearnerReply: 'Could you tell me how to get to the bus station?',
    sampleBuddyReply: 'Local resident: “Walk straight ahead and turn left at the next street.”',
    demoOnly: true,
  },
  {
    id: 'introduce-yourself',
    mode: 'role-play',
    title: 'Introduce yourself',
    setting: 'Meeting someone new at college',
    objective: 'Practise giving your name and one detail about yourself.',
    openingLine: 'New classmate: “Hi! I do not think we have met. What is your name?”',
    sampleLearnerReply: 'Hi, I am Asha. I am studying computer applications.',
    sampleBuddyReply: 'New classmate: “Nice to meet you, Asha. What do you enjoy studying most?”',
    demoOnly: true,
  },
];

export function getDemoPracticeScenarios(mode?: DemoPracticeMode): DemoPracticeScenario[] {
  return scenarios.filter((scenario) => !mode || scenario.mode === mode);
}

export function getDemoPracticeScenario(
  mode: DemoPracticeMode,
  scenarioId?: string,
): DemoPracticeScenario | null {
  const selected = scenarios.find((scenario) => (
    scenario.mode === mode &&
    (scenarioId ? scenario.id === scenarioId : mode === 'free-talk')
  ));
  return selected ?? null;
}
