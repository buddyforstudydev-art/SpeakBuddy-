export type DemoGrammarOption = {
  id: string;
  label: string;
};

export type DemoGrammarQuestion = {
  id: string;
  prompt: string;
  instruction: string;
  options: DemoGrammarOption[];
  correctOptionId: string;
  explanation: string;
};

const questions: DemoGrammarQuestion[] = [
  {
    id: 'past-simple-yesterday',
    prompt: 'Yesterday, I ____ to college.',
    instruction: 'Choose the word that completes the sentence.',
    options: [
      { id: 'go', label: 'go' },
      { id: 'went', label: 'went' },
      { id: 'going', label: 'going' },
    ],
    correctOptionId: 'went',
    explanation: 'Use “went” because the sentence describes a completed action in the past. “Go” is the present form.',
  },
  {
    id: 'present-simple-routine',
    prompt: 'She ____ English every morning.',
    instruction: 'Choose the verb form that agrees with “she”.',
    options: [
      { id: 'practise', label: 'practise' },
      { id: 'practises', label: 'practises' },
      { id: 'practising', label: 'practising' },
    ],
    correctOptionId: 'practises',
    explanation: 'In the present simple, use the -s form with he, she and it: “She practises”.',
  },
  {
    id: 'polite-request',
    prompt: '____ you help me, please?',
    instruction: 'Choose the polite way to make this request.',
    options: [
      { id: 'Could', label: 'Could' },
      { id: 'Are', label: 'Are' },
      { id: 'Do', label: 'Do' },
    ],
    correctOptionId: 'Could',
    explanation: '“Could you help me, please?” is a polite request. “Could” makes the question sound more courteous.',
  },
];

export function getDemoGrammarQuestions(): DemoGrammarQuestion[] {
  return questions.map((question) => ({
    ...question,
    options: question.options.map((option) => ({ ...option })),
  }));
}

export function isDemoGrammarAnswerCorrect(questionId: string, optionId: string): boolean {
  const question = questions.find((item) => item.id === questionId);
  return Boolean(question && question.correctOptionId === optionId);
}
