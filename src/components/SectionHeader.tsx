import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { radius, spacing } from '@/design-system/tokens';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Props = {
  title: string;
  eyebrow?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function SectionHeader({
  title,
  eyebrow,
  description,
  actionLabel,
  onAction,
}: Props) {
  const { colors } = useSpeakBuddyTheme();

  return (
    <View style={styles.container}>
      <View style={styles.copy}>
        {eyebrow ? <AppText variant="caption" muted>{eyebrow}</AppText> : null}
        <AppText variant="h3">{title}</AppText>
        {description ? <AppText muted>{description}</AppText> : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          hitSlop={8}
          onPress={onAction}
          style={({ pressed }) => [
            styles.action,
            { backgroundColor: pressed ? colors.glassStrong : 'transparent' },
          ]}
        >
          <AppText variant="bodySmall" style={{ color: colors.gold, fontWeight: '700' }}>
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  action: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
});
