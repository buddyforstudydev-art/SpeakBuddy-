import type { PropsWithChildren } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

type Props = PropsWithChildren<{
  visible: boolean;
  title: string;
  description?: string;
  onClose: () => void;
}>;

const modalAccessibilityProps = Platform.OS === 'web'
  ? {}
  : { accessibilityViewIsModal: true };

export function AppBottomSheet({
  visible,
  title,
  description,
  onClose,
  children,
}: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useSpeakBuddyTheme();

  // React Native Web keeps a closing Modal in the DOM during its exit animation.
  // Multiple overlapping Modal instances can leave an inactive aria-modal node
  // without a dialog role. Closed web sheets are unmounted to avoid that state.
  if (Platform.OS === 'web' && !visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={styles.root}
        accessible
        accessibilityRole="dialog"
        accessibilityLabel={title}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel="Close bottom sheet"
          onPress={onClose}
        />
        <View
          {...modalAccessibilityProps}
          accessibilityLabel={title}
          style={[
            styles.sheet,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
              paddingBottom: Math.max(insets.bottom, spacing.md),
            },
          ]}
        >
          <View style={styles.handleRow}>
            <View style={[styles.handle, { backgroundColor: colors.tertiary }]} />
          </View>
          <View style={styles.heading}>
            <View style={styles.headingCopy}>
              <AppText variant="h2">{title}</AppText>
              {description ? <AppText variant="bodySmall" muted>{description}</AppText> : null}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close bottom sheet"
              hitSlop={10}
              onPress={onClose}
              style={[styles.closeButton, { backgroundColor: colors.glassStrong }]}
            >
              <Ionicons name="close" size={20} color={colors.text} />
            </Pressable>
          </View>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    maxHeight: '88%',
    minHeight: 220,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  handleRow: { alignItems: 'center', paddingVertical: spacing.sm },
  handle: { width: 42, height: 4, borderRadius: radius.pill, opacity: 0.7 },
  heading: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, paddingBottom: spacing.md },
  headingCopy: { flex: 1, gap: spacing.xs },
  closeButton: { width: 40, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { gap: spacing.md, paddingBottom: spacing.xl },
});