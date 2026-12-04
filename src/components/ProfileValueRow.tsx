import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { spacing } from '@/design-system/tokens';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Props = {
  label: string;
  value: string;
};

export function ProfileValueRow({ label, value }: Props) {
  const { colors } = useSpeakBuddyTheme();
  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <AppText variant="bodySmall" muted>{label}</AppText>
      <AppText style={styles.value}>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  value: {
    fontWeight: '600',
  },
});
