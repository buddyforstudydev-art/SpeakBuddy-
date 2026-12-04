import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/PrimaryButton';
import { resolvePanelAccessibility, type PanelState } from '@/design-system/accessibility';
import { radius, spacing } from '@/design-system/tokens';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Props = {
  state: PanelState;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
};

const stateIcon: Record<Exclude<PanelState, 'loading'>, keyof typeof Ionicons.glyphMap> = {
  empty: 'sparkles-outline',
  error: 'alert-circle-outline',
  offline: 'cloud-offline-outline',
  notice: 'information-circle-outline',
};

export function StatePanel({
  state,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}: Props) {
  const { colors } = useSpeakBuddyTheme();
  const accessibility = resolvePanelAccessibility(state);

  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: colors.glass, borderColor: colors.border },
      ]}
    >
      <View
        accessible
        accessibilityRole={accessibility.role}
        accessibilityLabel={`${title}. ${description}`}
        accessibilityLiveRegion={accessibility.liveRegion}
        accessibilityState={{ busy: accessibility.busy }}
        style={styles.message}
      >
        <View style={[styles.iconWrap, { backgroundColor: colors.glassStrong }]}>
          {state === 'loading' ? (
            <ActivityIndicator color={colors.gold} accessibilityLabel="Loading" />
          ) : (
            <Ionicons
              name={stateIcon[state]}
              size={26}
              color={state === 'error' ? colors.error : colors.gold}
            />
          )}
        </View>
        <AppText variant="h3">{title}</AppText>
        <AppText muted style={styles.description}>{description}</AppText>
      </View>
      {actionLabel && onAction ? (
        <View style={styles.actions}>
          <PrimaryButton label={actionLabel} onPress={onAction} />
          {secondaryLabel && onSecondaryAction ? (
            <PrimaryButton label={secondaryLabel} variant="secondary" onPress={onSecondaryAction} />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  message: {
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  description: {
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
