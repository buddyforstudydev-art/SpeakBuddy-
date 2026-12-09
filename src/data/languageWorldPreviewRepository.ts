import {
  getDemoLanguageWorldPreview,
  getDemoLesson,
  type DemoLanguageWorldPreview,
} from './demoLearningRepository';

export type LanguageMissionWordPreview = Readonly<{
  id: string;
  word: string;
  partOfSpeech: string;
  topic: 'Everyday communication';
  meaning: string;
  example: string;
  learningHint: string;
  relatedForms: readonly string[];
  usefulPhrases: readonly string[];
  hindiExplanation: null;
  demoOnly: true;
  missionId: string;
}>;

export type LanguageGrammarPatternPreview = Readonly<{
  id: string;
  title: string;
  communicativePurpose: string;
  form: string;
  explanation: string;
  examples: readonly string[];
  commonError: string;
  options: readonly Readonly<{ id: string; label: string }>[];
  acceptedAnswers: readonly string[];
  exercisePrompt: string;
  exerciseInstruction: string;
  feedback: string;
  demoOnly: true;
}>;

export type LanguagePhrasePreview = Readonly<{
  id: string;
  phrase: string;
  purpose: string;
  situation: string;
  demoOnly: true;
}>;

export type LanguageMissionPreview = Readonly<{
  id: string;
  worldId: string;
  worldTitle: string;
  lessonId: string;
  title: string;
  objective: string;
  levelLabel: string;
  estimatedMinutes: number;
  context: string;
  vocabulary: readonly LanguageMissionWordPreview[];
  grammarPatterns: readonly LanguageGrammarPatternPreview[];
  phrases: readonly LanguagePhrasePreview[];
  speakingPrompt: string;
  sentenceStarters: readonly string[];
  lessonNote: string;
  demoOnly: true;
}>;

function cloneWorld(world: DemoLanguageWorldPreview): DemoLanguageWorldPreview {
  return {
    ...world,
    focusAreas: world.focusAreas.map((item) => ({ ...item })),
    missions: world.missions.map((item) => ({ ...item })),
  };
}

const missionVocabulary: readonly LanguageMissionWordPreview[] = [
  {
    id: 'world1-name',
    word: 'name',
    partOfSpeech: 'noun',
    topic: 'Everyday communication',
    meaning: 'The word or words people use to identify a person.',
    example: 'My name is Asha.',
    learningHint: 'Use “name” when you introduce yourself or ask what to call someone.',
    relatedForms: ['names (plural)', 'named (verb)', 'naming (verb form)'],
    usefulPhrases: ['My name is…', 'What is your name?', 'What should I call you?'],
    hindiExplanation: null,
    demoOnly: true,
    missionId: 'meet-someone-new',
  },
  {
    id: 'world1-from',
    word: 'from',
    partOfSpeech: 'preposition',
    topic: 'Everyday communication',
    meaning: 'Used to show the place or origin where a person comes from.',
    example: 'I am from Pune.',
    learningHint: 'Use “from” after “be” to talk about your place of origin.',
    relatedForms: [],
    usefulPhrases: ['I am from…', 'Where are you from?', 'People from my city'],
    hindiExplanation: null,
    demoOnly: true,
    missionId: 'meet-someone-new',
  },
  {
    id: 'world1-study',
    word: 'study',
    partOfSpeech: 'verb',
    topic: 'Everyday communication',
    meaning: 'To spend time learning about a subject.',
    example: 'I study English.',
    learningHint: 'Use the base verb after “I” for a simple present statement.',
    relatedForms: ['studies', 'studied', 'studying', 'student (noun)'],
    usefulPhrases: ['study English', 'study at college', 'study for an exam'],
    hindiExplanation: null,
    demoOnly: true,
    missionId: 'meet-someone-new',
  },
  {
    id: 'world1-enjoy',
    word: 'enjoy',
    partOfSpeech: 'verb',
    topic: 'Everyday communication',
    meaning: 'To get pleasure from an activity or experience.',
    example: 'I enjoy reading.',
    learningHint: '“Enjoy” is commonly followed by a noun or an -ing verb form.',
    relatedForms: ['enjoys', 'enjoyed', 'enjoying', 'enjoyment (noun)'],
    usefulPhrases: ['I enjoy reading.', 'What do you enjoy?', 'enjoy spending time'],
    hindiExplanation: null,
    demoOnly: true,
    missionId: 'meet-someone-new',
  },
];

const grammarPatterns: readonly LanguageGrammarPatternPreview[] = [
  {
    id: 'my-name-is',
    title: 'Introduce your name',
    communicativePurpose: 'Tell someone what they should call you.',
    form: 'My name + is + [name].',
    explanation: 'Use “is” with the singular subject “my name”. The pattern gives the listener the name you want to share.',
    examples: ['My name is Asha.', 'My name is Rahul.'],
    commonError: 'My name am Asha.',
    options: [{ id: 'is', label: 'is' }, { id: 'am', label: 'am' }, { id: 'are', label: 'are' }],
    acceptedAnswers: ['is'],
    exercisePrompt: 'My name ___ Asha.',
    exerciseInstruction: 'Choose the verb that completes this introduction.',
    feedback: '“My name” is a singular subject, so use “is”.',
    demoOnly: true,
  },
  {
    id: 'i-am-from',
    title: 'Say where you are from',
    communicativePurpose: 'Share your place of origin.',
    form: 'I + am + from + [place].',
    explanation: 'Use “am” with “I”. “From” introduces the place you come from.',
    examples: ['I am from Pune.', 'I am from Maharashtra.'],
    commonError: 'I is from Pune.',
    options: [{ id: 'is', label: 'is' }, { id: 'am', label: 'am' }, { id: 'are', label: 'are' }],
    acceptedAnswers: ['am'],
    exercisePrompt: 'I ___ from Pune.',
    exerciseInstruction: 'Choose the verb that works with “I”.',
    feedback: 'The verb “be” changes with its subject: “I am”.',
    demoOnly: true,
  },
  {
    id: 'i-study',
    title: 'Talk about what you study',
    communicativePurpose: 'Share a subject you learn.',
    form: 'I + base verb + [subject].',
    explanation: 'In a simple present statement with “I”, use the base form of the verb.',
    examples: ['I study English.', 'I study computer science.'],
    commonError: 'I studies English.',
    options: [{ id: 'study', label: 'study' }, { id: 'studies', label: 'studies' }, { id: 'studying', label: 'studying' }],
    acceptedAnswers: ['study'],
    exercisePrompt: 'I ___ English.',
    exerciseInstruction: 'Choose the verb form for a simple present statement with “I”.',
    feedback: 'Use the base form “study” after “I”.',
    demoOnly: true,
  },
  {
    id: 'i-enjoy',
    title: 'Talk about what you enjoy',
    communicativePurpose: 'Share an activity or interest.',
    form: 'I + enjoy + noun / verb-ing.',
    explanation: 'After “enjoy”, use a noun or the -ing form of a verb.',
    examples: ['I enjoy music.', 'I enjoy reading.'],
    commonError: 'I enjoy to read.',
    options: [{ id: 'read', label: 'read' }, { id: 'reading', label: 'reading' }, { id: 'reads', label: 'reads' }],
    acceptedAnswers: ['reading'],
    exercisePrompt: 'I enjoy ___.',
    exerciseInstruction: 'Choose the -ing form that follows “enjoy” in this example.',
    feedback: 'Use “reading” after “enjoy” in this sentence.',
    demoOnly: true,
  },
];

const phrases: readonly LanguagePhrasePreview[] = [
  { id: 'nice-to-meet-you', phrase: 'Nice to meet you.', purpose: 'Respond warmly when you meet someone for the first time.', situation: 'After someone introduces themselves.', demoOnly: true },
  { id: 'what-call-you', phrase: 'What should I call you?', purpose: 'Ask politely how someone would like to be addressed.', situation: 'When you are learning a new person’s name.', demoOnly: true },
  { id: 'i-enjoy', phrase: 'I enjoy…', purpose: 'Share an activity or interest and invite a follow-up question.', situation: 'When the conversation moves from names to interests.', demoOnly: true },
];

function cloneMission(mission: LanguageMissionPreview): LanguageMissionPreview {
  return {
    ...mission,
    vocabulary: mission.vocabulary.map((word) => ({
      ...word,
      relatedForms: [...word.relatedForms],
      usefulPhrases: [...word.usefulPhrases],
    })),
    grammarPatterns: mission.grammarPatterns.map((pattern) => ({
      ...pattern,
      examples: [...pattern.examples],
      options: pattern.options.map((option) => ({ ...option })),
      acceptedAnswers: [...pattern.acceptedAnswers],
    })),
    phrases: mission.phrases.map((phrase) => ({ ...phrase })),
    sentenceStarters: [...mission.sentenceStarters],
  };
}

function buildAvailableMission(): LanguageMissionPreview | null {
  const world = getDemoLanguageWorldPreview();
  const available = world.missions.find((item) => item.id === 'meet-someone-new' && item.lessonId);
  if (!available?.lessonId) return null;
  const lesson = getDemoLesson(available.lessonId);
  if (!lesson) return null;

  return {
    id: available.id,
    worldId: world.id,
    worldTitle: world.title,
    lessonId: lesson.id,
    title: available.title,
    objective: available.objective,
    levelLabel: world.levelLabel,
    estimatedMinutes: lesson.durationMinutes,
    context: 'You meet someone for the first time. You want to introduce yourself, share where you are from and find one friendly way to continue the conversation.',
    vocabulary: missionVocabulary.map((word) => ({ ...word })),
    grammarPatterns: grammarPatterns.map((pattern) => ({ ...pattern })),
    phrases: phrases.map((phrase) => ({ ...phrase })),
    speakingPrompt: lesson.languageFocus.speakingChallenge.prompt,
    sentenceStarters: [...lesson.languageFocus.speakingChallenge.sentenceStarters],
    lessonNote: lesson.recommendationReason,
    demoOnly: true,
  };
}

export function getLanguageWorldPreviewList(): DemoLanguageWorldPreview[] {
  return [cloneWorld(getDemoLanguageWorldPreview())];
}

export function getLanguageWorldPreviewById(worldId: string): DemoLanguageWorldPreview | null {
  if (typeof worldId !== 'string' || !worldId.trim()) return null;
  const world = getDemoLanguageWorldPreview();
  return world.id === worldId ? cloneWorld(world) : null;
}

export function getLanguageMissionPreviewById(missionId: string): LanguageMissionPreview | null {
  if (missionId !== 'meet-someone-new') return null;
  const mission = buildAvailableMission();
  return mission ? cloneMission(mission) : null;
}

export function getLanguageMissionVocabulary(query = ''): LanguageMissionWordPreview[] {
  const mission = buildAvailableMission();
  if (!mission) return [];
  const normalized = query.trim().toLocaleLowerCase('en-US');
  return mission.vocabulary
    .filter((word) => !normalized ||
      word.word.toLocaleLowerCase('en-US').includes(normalized) ||
      word.meaning.toLocaleLowerCase('en-US').includes(normalized) ||
      word.usefulPhrases.some((phrase) => phrase.toLocaleLowerCase('en-US').includes(normalized)))
    .map((word) => ({
      ...word,
      relatedForms: [...word.relatedForms],
      usefulPhrases: [...word.usefulPhrases],
    }));
}

export function getLanguageMissionWordById(wordId: string): LanguageMissionWordPreview | null {
  if (typeof wordId !== 'string' || !wordId.trim()) return null;
  const mission = buildAvailableMission();
  const word = mission?.vocabulary.find((item) => item.id === wordId);
  return word ? {
    ...word,
    relatedForms: [...word.relatedForms],
    usefulPhrases: [...word.usefulPhrases],
  } : null;
}

export function getLanguageGrammarPatternById(patternId: string): LanguageGrammarPatternPreview | null {
  if (typeof patternId !== 'string' || !patternId.trim()) return null;
  const mission = buildAvailableMission();
  const pattern = mission?.grammarPatterns.find((item) => item.id === patternId);
  return pattern ? {
    ...pattern,
    examples: [...pattern.examples],
    options: pattern.options.map((option) => ({ ...option })),
    acceptedAnswers: [...pattern.acceptedAnswers],
  } : null;
}
