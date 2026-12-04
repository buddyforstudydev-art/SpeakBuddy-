import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Redirect } from 'expo-router';

import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { loadLearnerProfile } from '@/data/learnerProfileRepository';
import { resolveInitialDestination, type InitialDestination } from '@/navigation/guards';

export default function IndexRoute() {
  const { colors } = useSpeakBuddyTheme();
  const [destination, setDestination] = useState<InitialDestination | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    loadLearnerProfile()
      .then((profile) => {
        if (active) setDestination(resolveInitialDestination(profile));
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => { active = false; };
  }, [attempt]);

  if (destination) return <Redirect href={destination} />;

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background }}>
        <StatePanel
          state="error"
          title="Your learning data could not be opened"
          description="SpeakBuddy stopped before changing anything. Retry to reopen your local learner profile."
          actionLabel="Try again"
          onAction={() => {
            setError(false);
            setDestination(null);
            setAttempt((value) => value + 1);
          }}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background }}>
      <StatePanel
        state="loading"
        title="Preparing your learning space"
        description="Opening your learner profile stored on this device."
      />
    </View>
  );
}
