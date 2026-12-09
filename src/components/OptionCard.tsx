import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { radius, spacing } from '@/design-system/tokens';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Props = {
  label: string;
  description?: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
  testID?: string;
};

export function OptionCard({
  label,
  description,
  selected,
  disabled = false,
  onPress,
  testID,
}: Props) {
  const { colors } = useSpeakBuddyTheme();

  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityLabel={description ? `${label}. ${description}` : label}
      aria-checked={selected}
      accessibilityState={{ checked: selected, selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: selected ? colors.glassStrong : colors.glass,
          borderColor: selected ? colors.gold : colors.border,
          opacity: disabled ? 0.5 : 1,
          transform: [{ scale: pressed && !disabled ? 0.99 : 1 }],
        },
      ]}
    >
      <View style={styles.copy}>
        <AppText variant="bodyLarge" style={{ fontWeight: selected ? '700' : '500' }}>
          {label}
        </AppText>
        {description ? (
          <AppText variant="bodySmall" muted>{description}</AppText>
        ) : null}
      </View>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.indicator,
          {
            borderColor: selected ? colors.gold : colors.tertiary,
            backgroundColor: selected ? colors.gold : 'transparent',
          },
        ]}
      >
        {selected ? <View style={[styles.indicatorDot, { backgroundColor: colors.background }]} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 64,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.card,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  indicator: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
  },
});
