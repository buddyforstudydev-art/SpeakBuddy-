export type DemoActivityType =
  | 'repeat'
  | 'read-aloud'
  | 'sentence-completion'
  | 'quick-fire-qa'
  | 'listen-and-pick'
  | 'guided-dialogue';

export type DemoActivity = {
  id: string;
  type: DemoActivityType;
  title: string;
  instruction: string;
  prompt: string;
  sampleText?: string;
  acceptedAnswers?: string[];
  choices?: { id: string; label: string }[];
  correctChoiceId?: string;
  sampleResponse?: string;
};

export type DemoLesson = {
  id: string;
  title: string;
  objective: string;
  skill: string;
  durationMinutes: number;
  recommendationReason: string;
  activities: DemoActivity[];
  demoOnly: true;
};

export type DemoLessonSummary = {
  id: string;
  title: string;
  skill: string;
  durationMinutes: number;
  recommendationReason: string;
  availability: 'preview-available' | 'content-not-in-preview';
};

export type DemoWeek = {
  number: number;
  title: string;
  focus: string;
  rationale: string;
  lessons: DemoLessonSummary[];
};

function cloneActivity(activity: DemoActivity): DemoActivity {
  return {
    ...activity,
    acceptedAnswers: activity.acceptedAnswers ? [...activity.acceptedAnswers] : undefined,
    choices: activity.choices?.map((choice) => ({ ...choice })),
  };
}

function cloneLesson(lesson: DemoLesson): DemoLesson {
  return {
    ...lesson,
    activities: lesson.activities.map(cloneActivity),
  };
}

function cloneLessonSummary(lesson: DemoLessonSummary): DemoLessonSummary {
  return { ...lesson };
}

function cloneWeek(week: DemoWeek): DemoWeek {
  return {
    ...week,
    lessons: week.lessons.map(cloneLessonSummary),
  };
}

const introLesson: DemoLesson = {
  id: 'intro-basics',
  title: 'Your first introduction',
  objective: 'Share your name and one simple detail about yourself.',
  skill: 'Speaking foundations',
  durationMinutes: 6,
  recommendationReason: 'A short introduction is a useful first step for everyday conversations.',
  demoOnly: true,
  activities: [
    {
      id: 'repeat-hello',
      type: 'repeat',
      title: 'Repeat a useful phrase',
      instruction: 'Read the phrase slowly and say it aloud. This preview does not record or assess your voice.',
      prompt: 'Hello, my name is Sam.',
      sampleText: 'Hello, my name is Sam.',
    },
    {
      id: 'read-intro',
      type: 'read-aloud',
      title: 'Read a short introduction',
      instruction: 'Read the example at your own pace. Speech capture is not connected in this preview.',
      prompt: 'Read this sentence:',
      sampleText: 'I live in India and I enjoy learning new things.',
    },
    {
      id: 'complete-name',
      type: 'sentence-completion',
      title: 'Complete the sentence',
      instruction: 'Type the missing word to complete the introduction.',
      prompt: 'My name ___ Asha.',
      acceptedAnswers: ['is'],
      sampleText: 'Use “is” to connect the subject and the name.',
    },
    {
      id: 'quick-question',
      type: 'quick-fire-qa',
      title: 'Answer a simple question',
      instruction: 'Write a short answer. Your response stays in this temporary preview and is not scored.',
      prompt: 'Where do you live?',
      sampleResponse: 'I live in Pune.',
    },
    {
      id: 'listen-pick',
      type: 'listen-and-pick',
      title: 'Choose what you understood',
      instruction: 'Audio is not included in this preview. Read the sample line, then choose its meaning.',
      prompt: 'Sample transcript: “I am from Jaipur.”',
      choices: [
        { id: 'a', label: 'The speaker lives in Jaipur now.' },
        { id: 'b', label: 'The speaker comes from Jaipur.' },
        { id: 'c', label: 'The speaker is visiting Jaipur tomorrow.' },
      ],
      correctChoiceId: 'b',
      sampleText: 'This text-only substitute does not test listening ability.',
    },
    {
      id: 'guided-dialogue',
      type: 'guided-dialogue',
      title: 'Try a short introduction',
      instruction: 'Write one friendly reply to continue the sample conversation. There is no AI response in this preview.',
      prompt: 'Buddy: “Hi! I’m Buddy. What should I call you?”',
      sampleResponse: 'You can say: “You can call me Asha.”',
    },
  ],
};

const availableLessons: DemoLessonSummary[] = [
  {
    id: introLesson.id,
    title: introLesson.title,
    skill: introLesson.skill,
    durationMinutes: introLesson.durationMinutes,
    recommendationReason: introLesson.recommendationReason,
    availability: 'preview-available',
  },
  {
    id: 'greetings-and-names',
    title: 'Greetings and names',
    skill: 'Everyday phrases',
    durationMinutes: 5,
    recommendationReason: 'Builds on the introduction with polite greetings and follow-up questions.',
    availability: 'content-not-in-preview',
  },
  {
    id: 'simple-questions',
    title: 'Ask a simple question',
    skill: 'Conversation skills',
    durationMinutes: 7,
    recommendationReason: 'Practises keeping a conversation going with clear questions.',
    availability: 'content-not-in-preview',
  },
];

const learningPath: DemoWeek[] = [
  {
    number: 1,
    title: 'First conversations',
    focus: 'Introductions, greetings and simple questions',
    rationale: 'Start with short phrases that help you begin a conversation.',
    lessons: availableLessons,
  },
  {
    number: 2,
    title: 'Everyday situations',
    focus: 'Places, directions and daily routines',
    rationale: 'Use familiar words to handle common day-to-day situations.',
    lessons: [
      { id: 'daily-routines', title: 'Talk about your day', skill: 'Fluency', durationMinutes: 7, recommendationReason: 'Practise describing a familiar routine.', availability: 'content-not-in-preview' },
      { id: 'asking-directions', title: 'Ask for directions', skill: 'Conversation skills', durationMinutes: 8, recommendationReason: 'Practise asking for help clearly.', availability: 'content-not-in-preview' },
    ],
  },
  {
    number: 3,
    title: 'Share experiences',
    focus: 'Past events, preferences and short explanations',
    rationale: 'Connect short sentences to share more information.',
    lessons: [
      { id: 'past-experience', title: 'Talk about yesterday', skill: 'Grammar in context', durationMinutes: 8, recommendationReason: 'Practise simple past-time communication.', availability: 'content-not-in-preview' },
      { id: 'likes-preferences', title: 'Share what you enjoy', skill: 'Vocabulary', durationMinutes: 6, recommendationReason: 'Build language for preferences and reasons.', availability: 'content-not-in-preview' },
    ],
  },
  {
    number: 4,
    title: 'Speak with confidence',
    focus: 'Explain ideas and complete a practical task',
    rationale: 'Bring familiar language together in a realistic speaking task.',
    lessons: [
      { id: 'make-a-request', title: 'Make a polite request', skill: 'Practical communication', durationMinutes: 8, recommendationReason: 'Apply the phrases you have practised in context.', availability: 'content-not-in-preview' },
      { id: 'share-an-opinion', title: 'Share an opinion', skill: 'Fluency', durationMinutes: 9, recommendationReason: 'Practise expressing an idea in connected sentences.', availability: 'content-not-in-preview' },
    ],
  },
];

export type DemoTodaySnapshot = {
  label: 'DEMO PREVIEW';
  dailyGoalMinutes: number;
  suggestedLesson: DemoLessonSummary;
  note: string;
};

export function getDemoTodaySnapshot(dailyGoalMinutes = 10): DemoTodaySnapshot {
  const safeMinutes = Number.isFinite(dailyGoalMinutes)
    ? Math.min(30, Math.max(5, Math.round(dailyGoalMinutes)))
    : 10;

  return {
    label: 'DEMO PREVIEW',
    dailyGoalMinutes: safeMinutes,
    suggestedLesson: cloneLessonSummary(availableLessons[0]),
    note: 'Sample content only. It does not represent a generated or adaptive learner plan.',
  };
}

export function getDemoLearningPath(): DemoWeek[] {
  return learningPath.map(cloneWeek);
}

export function getDemoPlanOverview(): {
  title: string;
  durationWeeks: number;
  note: string;
  weeks: DemoWeek[];
} {
  return {
    title: 'A four-week starter path',
    durationWeeks: 4,
    note: 'This is a fixed demonstration outline, not a personalized plan or proficiency estimate.',
    weeks: learningPath.map(cloneWeek),
  };
}

export function getDemoLesson(lessonId: string): DemoLesson | null {
  return lessonId === introLesson.id ? cloneLesson(introLesson) : null;
}

export function normalizeDemoAnswer(answer: string): string {
  return answer.trim().toLocaleLowerCase('en-US').replace(/[.!?]+$/u, '');
}

export function isDemoSentenceAnswerCorrect(answer: string, acceptedAnswers: string[]): boolean {
  const normalized = normalizeDemoAnswer(answer);
  return normalized.length > 0 && acceptedAnswers.some(
    (accepted) => normalizeDemoAnswer(accepted) === normalized,
  );
}
