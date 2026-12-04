export type LearnerPackAvailability = {
  id: 'preview-content' | 'production-lessons' | 'speech-models';
  title: string;
  state: 'bundled-preview' | 'not-integrated' | 'blocked';
  canInstall: boolean;
  canRemove: boolean;
  details: string;
  blockers: string[];
};

export function getLearnerPackAvailability(): LearnerPackAvailability[] {
  return [
    {
      id: 'preview-content',
      title: 'Demonstration content',
      state: 'bundled-preview',
      canInstall: false,
      canRemove: false,
      details: 'Sample Today, lesson and vocabulary examples are bundled in the app. They are not a downloadable curriculum pack.',
      blockers: [],
    },
    {
      id: 'production-lessons',
      title: 'Production lesson packs',
      state: 'not-integrated',
      canInstall: false,
      canRemove: false,
      details: 'A production content manifest, learner-app registry and verified install flow are not connected yet.',
      blockers: ['production-content-registry-not-integrated'],
    },
    {
      id: 'speech-models',
      title: 'Speech and AI model packs',
      state: 'blocked',
      canInstall: false,
      canRemove: false,
      details: 'The Runtime Lab is a separate developer tool. Learner-app installation is blocked until exact model artifacts, integrity metadata and redistribution approval are complete.',
      blockers: [
        'not-connected-to-learner-app',
        'exact-artifact-metadata-not-pinned',
        'redistribution-review-pending',
      ],
    },
  ];
}
