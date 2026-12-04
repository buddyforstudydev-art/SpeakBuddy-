import { StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/AppText';
import { radius, spacing } from '@/design-system/tokens';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Props = {
  value: number;
  label: string;
  showValue?: boolean;
  height?: number;
  style?: ViewStyle;
};

export function ProgressBar({
  value,
  label,
  showValue = true,
  height = 8,
  style,
}: Props) {
  const { colors } = useSpeakBuddyTheme();
  const percentage = Number.isFinite(value)
    ? Math.min(100, Math.max(0, Math.round(value)))
    : 0;

  return (
    <View style={[styles.container, style]}>
      <View style={styles.labelRow}>
        <AppText variant="bodySmall" muted>{label}</AppText>
        {showValue ? (
          <AppText variant="bodySmall" style={styles.value}>{percentage}%</AppText>
        ) : null}
      </View>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 100, now: percentage }}
        style={[
          styles.track,
          { height, backgroundColor: colors.border },
        ]}
      >
        <View
          style={[
            styles.fill,
            { width: `${percentage}%`, backgroundColor: colors.gold },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  value: {
    fontVariant: ['tabular-nums'],
  },
  track: {
    width: '100%',
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
