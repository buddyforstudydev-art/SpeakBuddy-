import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

type Props = {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  confirmVariant?: 'primary' | 'secondary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
};

export function AppDialog({
  visible,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
}: Props) {
  const { colors } = useSpeakBuddyTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel="Close dialog"
          onPress={onCancel}
        />
        <View
          accessible
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={[styles.dialog, { backgroundColor: colors.raised, borderColor: colors.border }]}
        >
          <View style={[styles.iconWrap, { backgroundColor: colors.glassStrong }]}>
            <Ionicons
              name={confirmVariant === 'danger' ? 'alert-circle-outline' : 'help-circle-outline'}
              size={25}
              color={confirmVariant === 'danger' ? colors.error : colors.violet}
            />
          </View>
          <AppText variant="h2">{title}</AppText>
          <AppText variant="bodySmall" muted>{description}</AppText>
          <View style={styles.actions}>
            <PrimaryButton label={cancelLabel} variant="secondary" onPress={onCancel} />
            <PrimaryButton label={confirmLabel} variant={confirmVariant} onPress={onConfirm} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.64)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  dialog: {
    width: '100%',
    maxWidth: 440,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { gap: spacing.sm, marginTop: spacing.xs },
});