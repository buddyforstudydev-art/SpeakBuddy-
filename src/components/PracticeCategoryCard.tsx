import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { radius, spacing } from '@/design-system/tokens';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Props = {
  title: string;
  eyebrow: string;
  description: string;
  accessibilityLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  availability: 'preview' | 'not-connected';
  onPress: () => void;
};

export function PracticeCategoryCard({
  title,
  eyebrow,
  description,
  accessibilityLabel,
  icon,
  availability,
  onPress,
}: Props) {
  const { colors } = useSpeakBuddyTheme();
  const status = availability === 'preview' ? 'SAMPLE PREVIEW' : 'NOT CONNECTED';
  const statusColor = availability === 'preview' ? colors.violet : colors.tertiary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.glass,
          borderColor: colors.border,
          opacity: pressed ? 0.82 : 1,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={[styles.iconWrap, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name={icon} size={23} color={availability === 'preview' ? colors.violet : colors.tertiary} />
        </View>
        <AppText variant="caption" style={{ color: statusColor, fontWeight: '700' }}>
          {status}
        </AppText>
      </View>
      <View style={styles.copy}>
        <AppText variant="caption" muted>{eyebrow}</AppText>
        <AppText variant="h2">{title}</AppText>
        <AppText muted>{description}</AppText>
      </View>
      <View style={styles.actionRow}>
        <AppText variant="bodySmall" style={{ color: colors.gold, fontWeight: '700' }}>
          {availability === 'preview' ? 'Open sample' : 'View availability'}
        </AppText>
        <Ionicons name="arrow-forward" size={18} color={colors.gold} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    gap: spacing.xs,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
