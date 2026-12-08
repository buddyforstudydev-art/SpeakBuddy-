import { useEffect, useId, useState, type PropsWithChildren } from 'react';
import { createPortal } from 'react-dom';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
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

export function AppBottomSheet({
  visible,
  title,
  description,
  onClose,
  children,
}: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useSpeakBuddyTheme();
  const dialogId = useId();
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    if (!visible || !portalReady || typeof document === 'undefined') return;

    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const dialog = document.getElementById(dialogId);
    if (!dialog) return;

    const getFocusableElements = () => Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );

    const focusable = getFocusableElements();
    focusable[0]?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;
      const items = getFocusableElements();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [dialogId, onClose, portalReady, visible]);

  if (!visible || !portalReady || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <View style={styles.root} pointerEvents="box-none">
      <Pressable
        style={StyleSheet.absoluteFill}
        accessibilityRole="button"
        accessibilityLabel="Close bottom sheet"
        onPress={onClose}
      />
      <View
        id={dialogId}
        accessible
        role="dialog"
        aria-modal={true}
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
    </View>,
    document.body,
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'fixed' as 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 10000,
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
