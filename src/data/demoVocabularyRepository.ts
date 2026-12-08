export type DemoVocabularyEntry = {
  id: string;
  word: string;
  partOfSpeech: string;
  topic: 'Everyday communication' | 'Learning and growth' | 'Confidence and comfort';
  meaning: string;
  example: string;
  learningHint: string;
  relatedForms: string[];
  usefulPhrases: string[];
  hindiExplanation: null;
  demoOnly: true;
};

const sampleWords: DemoVocabularyEntry[] = [
  {
    id: 'introduce',
    word: 'introduce',
    partOfSpeech: 'verb',
    topic: 'Everyday communication',
    meaning: 'To tell someone your name or present a person to someone else.',
    example: 'Let me introduce myself. My name is Asha.',
    learningHint: 'Useful when you meet someone for the first time.',
    relatedForms: ['introduces', 'introduced', 'introducing', 'introduction (noun)'],
    usefulPhrases: ['introduce yourself', 'introduce someone to a group', 'a brief introduction'],
    hindiExplanation: null,
    demoOnly: true,
  },
  {
    id: 'practice',
    word: 'practice',
    partOfSpeech: 'noun / verb',
    topic: 'Learning and growth',
    meaning: 'An activity done regularly to improve a skill.',
    example: 'I practise speaking English for ten minutes each day.',
    learningHint: 'Use it to talk about repeated learning activities.',
    relatedForms: ['practice (noun)', 'practise (verb, British English)', 'practices', 'practised', 'practising'],
    usefulPhrases: ['daily practice', 'practise speaking', 'put something into practice'],
    hindiExplanation: null,
    demoOnly: true,
  },
  {
    id: 'confident',
    word: 'confident',
    partOfSpeech: 'adjective',
    topic: 'Confidence and comfort',
    meaning: 'Feeling sure about your ability to do something.',
    example: 'I feel more confident when I prepare before a conversation.',
    learningHint: 'Often used with “feel”, “become” or “sound”.',
    relatedForms: ['confidence (noun)', 'confidently (adverb)', 'self-confidence (noun)'],
    usefulPhrases: ['feel confident', 'become more confident', 'confident about something'],
    hindiExplanation: null,
    demoOnly: true,
  },
  {
    id: 'explain',
    word: 'explain',
    partOfSpeech: 'verb',
    topic: 'Everyday communication',
    meaning: 'To make an idea or situation easier to understand.',
    example: 'Could you explain that word again, please?',
    learningHint: 'A useful verb for asking for and giving information.',
    relatedForms: ['explains', 'explained', 'explaining', 'explanation (noun)'],
    usefulPhrases: ['explain something clearly', 'explain how something works', 'ask someone to explain'],
    hindiExplanation: null,
    demoOnly: true,
  },
  {
    id: 'improve',
    word: 'improve',
    partOfSpeech: 'verb',
    topic: 'Learning and growth',
    meaning: 'To make something better or become better.',
    example: 'I want to improve my spoken English.',
    learningHint: 'Can describe a skill, result or situation.',
    relatedForms: ['improves', 'improved', 'improving', 'improvement (noun)'],
    usefulPhrases: ['improve your English', 'make an improvement', 'room for improvement'],
    hindiExplanation: null,
    demoOnly: true,
  },
  {
    id: 'comfortable',
    word: 'comfortable',
    partOfSpeech: 'adjective',
    topic: 'Confidence and comfort',
    meaning: 'Feeling relaxed and without difficulty in a situation.',
    example: 'I feel comfortable asking simple questions.',
    learningHint: 'Often followed by “with” or “doing something”.',
    relatedForms: ['comfort (noun)', 'comfortably (adverb)', 'uncomfortable (adjective)'],
    usefulPhrases: ['feel comfortable with', 'be comfortable doing something', 'make someone comfortable'],
    hindiExplanation: null,
    demoOnly: true,
  },
  {
    id: 'question',
    word: 'question',
    partOfSpeech: 'noun',
    topic: 'Everyday communication',
    meaning: 'A sentence or phrase used to ask for information.',
    example: 'May I ask you a question?',
    learningHint: 'Use it when you need information or clarification.',
    relatedForms: ['questions (plural)', 'questioned', 'questioning'],
    usefulPhrases: ['ask a question', 'answer a question', 'a good question'],
    hindiExplanation: null,
    demoOnly: true,
  },
  {
    id: 'answer',
    word: 'answer',
    partOfSpeech: 'noun / verb',
    topic: 'Everyday communication',
    meaning: 'A response to a question or problem.',
    example: 'Please answer in one complete sentence.',
    learningHint: 'Can describe a spoken or written response.',
    relatedForms: ['answers', 'answered', 'answering', 'answerable (adjective)'],
    usefulPhrases: ['give an answer', 'answer a question', 'the answer to something'],
    hindiExplanation: null,
    demoOnly: true,
  },
];

function cloneVocabularyEntry(entry: DemoVocabularyEntry): DemoVocabularyEntry {
  return {
    ...entry,
    relatedForms: [...entry.relatedForms],
    usefulPhrases: [...entry.usefulPhrases],
  };
}

export function getDemoVocabulary(): DemoVocabularyEntry[] {
  return sampleWords.map(cloneVocabularyEntry);
}

export function getDemoVocabularyReviewSet(limit = 5): DemoVocabularyEntry[] {
  const safeLimit = Number.isFinite(limit)
    ? Math.min(sampleWords.length, Math.max(0, Math.floor(limit)))
    : 5;
  return sampleWords.slice(0, safeLimit).map(cloneVocabularyEntry);
}

export function getDemoVocabularyWord(wordId: string): DemoVocabularyEntry | null {
  const entry = sampleWords.find((item) => item.id === wordId);
  return entry ? cloneVocabularyEntry(entry) : null;
}

export function searchDemoVocabulary(query: string): DemoVocabularyEntry[] {
  const normalized = query.trim().toLocaleLowerCase('en-US');
  const matching = !normalized
    ? sampleWords
    : sampleWords.filter((entry) => (
      entry.word.toLocaleLowerCase('en-US').includes(normalized) ||
      entry.meaning.toLocaleLowerCase('en-US').includes(normalized)
    ));
  return matching.map(cloneVocabularyEntry);
}
