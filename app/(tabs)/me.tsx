import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { FeaturePlaceholder } from '@/components/FeaturePlaceholder';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';

export default function MeScreen() {
  return (
    <Screen>
      <FeaturePlaceholder
        title="Me"
        description="Manage your learner profile, preferences and app settings."
        icon="👤"
      />
      {__DEV__ ? (
        <View style={{ gap: 10 }}>
          <AppText variant="caption" muted>DEVELOPER TOOLS</AppText>
          <PrimaryButton
            label="Open local storage checks"
            onPress={() => router.push('/dev/native-storage-check')}
          />
        </View>
      ) : null}
    </Screen>
  );
}
