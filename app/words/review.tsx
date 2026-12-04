import { router } from 'expo-router';

import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';

export default function VocabularyReviewScreen() {
  return (
    <Screen>
      <StatePanel
        state="notice"
        title="Spaced review is not active yet"
        description="SpeakBuddy does not calculate due-word dates or review intervals in this build. No words have been placed into a review queue."
        actionLabel="Browse sample words"
        onAction={() => router.replace('/(tabs)/words')}
        secondaryLabel="Return to Today"
        onSecondaryAction={() => router.replace('/(tabs)/learn')}
      />
      <PrimaryButton
        label="Back"
        variant="ghost"
        onPress={() => router.back()}
        accessibilityLabel="Go back"
      />
    </Screen>
  );
}
