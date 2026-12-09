import { useCallback } from 'react';
import { View } from 'react-native';
import { Redirect } from 'expo-router';

import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { getLearnerProfile } from '@/application/learnerProfile';
import { isLocalLearnerSessionActive } from '@/application/localLearnerSession';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { resolveInitialDestination, type InitialDestination } from '@/navigation/guards';

export default function IndexRoute() {
  const { colors } = useSpeakBuddyTheme();
  const loadProfile = useCallback(async () => {
    const [profile, sessionActive] = await Promise.all([
      getLearnerProfile(),
      isLocalLearnerSessionActive(),
    ]);
    return { profile, sessionActive };
  }, []);
  const { state, retry } = useAsyncResource(loadProfile);

  if (state.status === 'success') {
    const destination: InitialDestination = resolveInitialDestination(
      state.value.profile,
      state.value.sessionActive,
    );
    return <Redirect href={destination} />;
  }

  if (state.status === 'error') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background }}>
        <StatePanel
          state="error"
          title="Your learning data could not be opened"
          description="SpeakBuddy stopped before changing anything. Retry to reopen your local learner profile."
          actionLabel="Try again"
          onAction={retry}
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
