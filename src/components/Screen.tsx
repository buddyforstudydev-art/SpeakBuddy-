import type { PropsWithChildren } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '@/design-system/tokens';
import { resolveScreenPadding } from '@/design-system/layout';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Props = PropsWithChildren<{
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardShouldPersistTaps?: 'always' | 'never' | 'handled';
  testID?: string;
}>;

export function Screen({
  children,
  scroll = true,
  contentStyle,
  contentContainerStyle,
  keyboardShouldPersistTaps = 'handled',
  testID,
}: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useSpeakBuddyTheme();
  const screenPadding = resolveScreenPadding(insets.top, insets.bottom, spacing.md, spacing.xl);

  const content = (
    <View
      testID={testID}
      style={[
        styles.content,
        {
          paddingTop: screenPadding.paddingTop,
          paddingBottom: screenPadding.paddingBottom,
        },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  if (!scroll) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        {content}
      </View>
    );
  }

  return (
    <ScrollView
      testID={testID ? `${testID}-scroll` : undefined}
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      automaticallyAdjustKeyboardInsets
    >
      {content}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    paddingHorizontal: spacing.screen,
    gap: spacing.section,
  },
});
