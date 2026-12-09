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

export type DemoLanguageFocus = {
  vocabulary: {
    term: string;
    meaning: string;
    example: string;
  }[];
  grammar: {
    pattern: string;
    explanation: string;
    examples: string[];
  };
  usefulPhrases: {
    phrase: string;
    purpose: string;
  }[];
  speakingChallenge: {
    prompt: string;
    sentenceStarters: string[];
  };
};

export type DemoLanguageMission = {
  id: string;
  title: string;
  objective: string;
  availability: 'preview-available' | 'planned-not-authored';
  lessonId?: string;
};

export type DemoLanguageWorldPreview = {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  levelLabel: string;
  outcome: string;
  focusAreas: {
    id: 'vocabulary' | 'grammar' | 'phrases' | 'speaking';
    label: string;
    summary: string;
  }[];
  missions: DemoLanguageMission[];
  note: string;
};

export type DemoLesson = {
  id: string;
  title: string;
  objective: string;
  skill: string;
  durationMinutes: number;
  recommendationReason: string;
  languageFocus: DemoLanguageFocus;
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
    languageFocus: {
      vocabulary: lesson.languageFocus.vocabulary.map((item) => ({ ...item })),
      grammar: {
        ...lesson.languageFocus.grammar,
        examples: [...lesson.languageFocus.grammar.examples],
      },
      usefulPhrases: lesson.languageFocus.usefulPhrases.map((item) => ({ ...item })),
      speakingChallenge: {
        ...lesson.languageFocus.speakingChallenge,
        sentenceStarters: [...lesson.languageFocus.speakingChallenge.sentenceStarters],
      },
    },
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
  languageFocus: {
    vocabulary: [
      { term: 'name', meaning: 'the word people use to identify you', example: 'My name is Asha.' },
      { term: 'from', meaning: 'used to say where you come from', example: 'I am from Pune.' },
      { term: 'study', meaning: 'to learn a subject', example: 'I study English.' },
      { term: 'enjoy', meaning: 'to like doing something', example: 'I enjoy reading.' },
    ],
    grammar: {
      pattern: 'Use “My name is…” and “I am from…”',
      explanation: 'Use “is” after “my name” and “am” after “I” to introduce your name and where you come from.',
      examples: ['My name is Asha.', 'I am from Pune.'],
    },
    usefulPhrases: [
      { phrase: 'Nice to meet you.', purpose: 'A friendly response when you meet someone.' },
      { phrase: 'What should I call you?', purpose: 'A polite way to ask someone’s name.' },
    ],
    speakingChallenge: {
      prompt: 'Introduce yourself and share where you are from and one thing you enjoy.',
      sentenceStarters: ['My name is…', 'I am from…', 'I enjoy…'],
    },
  },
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

const everydayEnglishWorldPreview: DemoLanguageWorldPreview = {
  id: 'everyday-english',
  number: 1,
  title: 'Everyday English',
  subtitle: 'Build confidence for your first real-life conversations.',
  levelLabel: 'A1-TARGETED DESIGN PREVIEW',
  outcome: 'Introduce yourself, say where you are from, and share one thing you enjoy.',
  focusAreas: [
    { id: 'vocabulary', label: 'Useful words', summary: 'name · from · study · enjoy' },
    { id: 'grammar', label: 'Grammar in context', summary: '“My name is…” · “I am from…”' },
    { id: 'phrases', label: 'Natural phrases', summary: '“Nice to meet you.”' },
    { id: 'speaking', label: 'Speaking mission', summary: 'Give a short self-introduction.' },
  ],
  missions: [
    {
      id: 'meet-someone-new',
      title: 'Meet someone new',
      objective: 'Introduce yourself and share one personal detail.',
      availability: 'preview-available',
      lessonId: introLesson.id,
    },
    {
      id: 'keep-the-conversation-going',
      title: 'Keep the conversation going',
      objective: 'Ask and answer a simple follow-up question.',
      availability: 'planned-not-authored',
    },
    {
      id: 'share-what-you-enjoy',
      title: 'Share what you enjoy',
      objective: 'Talk about one activity or interest.',
      availability: 'planned-not-authored',
    },
  ],
  note: 'This is a design and content preview, not an approved CEFR curriculum, an assessed learner level, or evidence of vocabulary mastery.',
};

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

export function getDemoLanguageWorldPreview(): DemoLanguageWorldPreview {
  return {
    ...everydayEnglishWorldPreview,
    focusAreas: everydayEnglishWorldPreview.focusAreas.map((item) => ({ ...item })),
    missions: everydayEnglishWorldPreview.missions.map((mission) => ({ ...mission })),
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
