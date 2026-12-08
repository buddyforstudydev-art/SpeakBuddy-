export type DemoSkill = {
  id: string;
  name: string;
  description: string;
  evidenceState: 'not-yet-measured';
};

const skills: DemoSkill[] = [
  {
    id: 'listening',
    name: 'Listening comprehension',
    description: 'Understand spoken English, extract meaning and follow everyday messages and instructions.',
    evidenceState: 'not-yet-measured',
  },
  {
    id: 'speaking',
    name: 'Speaking fluency',
    description: 'Maintain connected speech, manage pauses and communicate ideas without excessive disruption.',
    evidenceState: 'not-yet-measured',
  },
  {
    id: 'pronunciation',
    name: 'Pronunciation and intelligibility',
    description: 'Make speech understandable through clear sounds, word stress, sentence stress and rhythm.',
    evidenceState: 'not-yet-measured',
  },
  {
    id: 'grammar',
    name: 'Grammar in use',
    description: 'Construct understandable and appropriate sentences in meaningful spoken and written contexts.',
    evidenceState: 'not-yet-measured',
  },
  {
    id: 'vocabulary',
    name: 'Vocabulary',
    description: 'Retrieve and use a range of words and expressions independently and in the right context.',
    evidenceState: 'not-yet-measured',
  },
  {
    id: 'interaction',
    name: 'Interaction',
    description: 'Respond relevantly, take turns, ask questions and maintain a two-way exchange.',
    evidenceState: 'not-yet-measured',
  },
  {
    id: 'discourse',
    name: 'Discourse and coherence',
    description: 'Organise ideas and connect information in explanations, opinions and extended speech.',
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
    note: 'No validated competency assessment results are available in this build. Approved lesson activity completion is shown separately and does not imply proficiency.',
    skills: skills.map(cloneSkill),
  };
}

export function getDemoSkillDetail(skillId: string): DemoSkill | null {
  const skill = skills.find((entry) => entry.id === skillId);
  return skill ? cloneSkill(skill) : null;
}
