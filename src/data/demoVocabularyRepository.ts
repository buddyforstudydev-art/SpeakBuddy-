export type DemoVocabularyEntry = {
  id: string;
  word: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  learningHint: string;
  demoOnly: true;
};

const sampleWords: DemoVocabularyEntry[] = [
  {
    id: 'introduce',
    word: 'introduce',
    partOfSpeech: 'verb',
    meaning: 'To tell someone your name or present a person to someone else.',
    example: 'Let me introduce myself. My name is Asha.',
    learningHint: 'Useful when you meet someone for the first time.',
    demoOnly: true,
  },
  {
    id: 'practice',
    word: 'practice',
    partOfSpeech: 'noun / verb',
    meaning: 'An activity done regularly to improve a skill.',
    example: 'I practise speaking English for ten minutes each day.',
    learningHint: 'Use it to talk about repeated learning activities.',
    demoOnly: true,
  },
  {
    id: 'confident',
    word: 'confident',
    partOfSpeech: 'adjective',
    meaning: 'Feeling sure about your ability to do something.',
    example: 'I feel more confident when I prepare before a conversation.',
    learningHint: 'Often used with “feel”, “become” or “sound”.',
    demoOnly: true,
  },
  {
    id: 'explain',
    word: 'explain',
    partOfSpeech: 'verb',
    meaning: 'To make an idea or situation easier to understand.',
    example: 'Could you explain that word again, please?',
    learningHint: 'A useful verb for asking for and giving information.',
    demoOnly: true,
  },
  {
    id: 'improve',
    word: 'improve',
    partOfSpeech: 'verb',
    meaning: 'To make something better or become better.',
    example: 'I want to improve my spoken English.',
    learningHint: 'Can describe a skill, result or situation.',
    demoOnly: true,
  },
  {
    id: 'comfortable',
    word: 'comfortable',
    partOfSpeech: 'adjective',
    meaning: 'Feeling relaxed and without difficulty in a situation.',
    example: 'I feel comfortable asking simple questions.',
    learningHint: 'Often followed by “with” or “doing something”.',
    demoOnly: true,
  },
  {
    id: 'question',
    word: 'question',
    partOfSpeech: 'noun',
    meaning: 'A sentence or phrase used to ask for information.',
    example: 'May I ask you a question?',
    learningHint: 'Use it when you need information or clarification.',
    demoOnly: true,
  },
  {
    id: 'answer',
    word: 'answer',
    partOfSpeech: 'noun / verb',
    meaning: 'A response to a question or problem.',
    example: 'Please answer in one complete sentence.',
    learningHint: 'Can describe a spoken or written response.',
    demoOnly: true,
  },
];

function cloneVocabularyEntry(entry: DemoVocabularyEntry): DemoVocabularyEntry {
  return { ...entry };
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
