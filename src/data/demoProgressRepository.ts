export type DemoSkill = {
  id: string;
  name: string;
  description: string;
  evidenceState: 'not-yet-measured';
};

const skills: DemoSkill[] = [
  {
    id: 'speaking',
    name: 'Speaking',
    description: 'Express ideas clearly in short spoken messages and conversations.',
    evidenceState: 'not-yet-measured',
  },
  {
    id: 'listening',
    name: 'Listening',
    description: 'Understand familiar words, questions and everyday spoken messages.',
    evidenceState: 'not-yet-measured',
  },
  {
    id: 'vocabulary',
    name: 'Vocabulary',
    description: 'Recognize and use useful words in the right context.',
    evidenceState: 'not-yet-measured',
  },
  {
    id: 'pronunciation',
    name: 'Pronunciation',
    description: 'Make speech understandable through clear word production.',
    evidenceState: 'not-yet-measured',
  },
  {
    id: 'grammar',
    name: 'Grammar in conversation',
    description: 'Use common sentence patterns to communicate meaning.',
    evidenceState: 'not-yet-measured',
  },
  {
    id: 'fluency',
    name: 'Fluency',
    description: 'Connect thoughts at a comfortable pace in familiar situations.',
    evidenceState: 'not-yet-measured',
  },
];

export type DemoProgressOverview = {
  hasVerifiedEvidence: false;
  statusLabel: 'NOT YET MEASURED';
  note: string;
  skills: DemoSkill[];
};

function cloneSkill(skill: DemoSkill): DemoSkill {
  return { ...skill };
}

export function getDemoProgressOverview(): DemoProgressOverview {
  return {
    hasVerifiedEvidence: false,
    statusLabel: 'NOT YET MEASURED',
    note: 'No completed lesson attempts or validated speaking assessments are available in this build. Progress will appear when real local learning evidence is recorded.',
    skills: skills.map(cloneSkill),
  };
}

export function getDemoSkillDetail(skillId: string): DemoSkill | null {
  const skill = skills.find((entry) => entry.id === skillId);
  return skill ? cloneSkill(skill) : null;
}
