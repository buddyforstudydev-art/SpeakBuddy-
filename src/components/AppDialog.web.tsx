import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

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
  const dialogId = useId();
  const onCancelRef = useRef(onCancel);
  const [portalReady, setPortalReady] = useState(false);
  onCancelRef.current = onCancel;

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
    const dialogElement = dialog as HTMLElement;

    const focusableSelector = [
      'button:not([disabled])',
      '[role="button"]:not([aria-disabled="true"])',
      'a[href]',
      'input:not([disabled])',
      'textarea:not([disabled])',
      'select:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(', ');
    const getFocusableElements = () => Array.from(
      dialogElement.querySelectorAll<HTMLElement>(focusableSelector),
    ).filter((element) => element.getAttribute('aria-hidden') !== 'true');

    const focusable = getFocusableElements();
    (focusable[0] ?? dialogElement).focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancelRef.current();
        return;
      }

      if (event.key !== 'Tab') return;
      const items = getFocusableElements();
      if (items.length === 0) {
        event.preventDefault();
        dialogElement.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialogElement.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialogElement.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [dialogId, portalReady, visible]);

  if (!visible || !portalReady || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <View style={styles.backdrop} pointerEvents="box-none">
      <Pressable
        style={StyleSheet.absoluteFill}
        accessibilityRole="button"
        accessibilityLabel="Close dialog"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        tabIndex={-1}
        onPress={onCancel}
      />
      <View
        id={dialogId}
        role="dialog"
        aria-modal={true}
        accessible
        tabIndex={-1}
        accessibilityLabel={title + '. ' + description}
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
    </View>,
    document.body,
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'fixed' as 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 10001,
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
