import type { PropsWithChildren } from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';

import { cardSurfaces, radius, spacing } from '@/design-system/tokens';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Variant = keyof typeof cardSurfaces;

export function GlassCard({
  children,
  style,
  variant = 'default',
}: PropsWithChildren<{ style?: ViewStyle; variant?: Variant }>) {
  const { colors } = useSpeakBuddyTheme();
  const surface = cardSurfaces[variant];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors[surface.background],
          borderColor: colors[surface.border],
        },
        surface.elevation === 'raised' ? styles.raised : styles.flat,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.card,
    gap: spacing.md,
  },
  flat: {
    elevation: 0,
  },
  raised: {
    elevation: 2,
    shadowColor: '#000000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
});
