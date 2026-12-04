import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { spacing } from '@/design-system/tokens';

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  trailing?: ReactNode;
};

export function ScreenHeader({ eyebrow, title, description, trailing }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.copy}>
        {eyebrow ? <AppText variant="caption" muted>{eyebrow}</AppText> : null}
        <AppText variant="h1">{title}</AppText>
        {description ? <AppText muted>{description}</AppText> : null}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  copy: {
    gap: spacing.xs,
  },
  trailing: {
    alignSelf: 'flex-start',
    paddingTop: spacing.xs,
  },
});
