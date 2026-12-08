import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export type ToastOptions = {
  type?: ToastType;
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
};

type ToastEntry = ToastOptions & {
  id: number;
  message: string;
};

type ToastContextValue = {
  showToast: (message: string, options?: ToastOptions) => void;
  dismissToast: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const iconByType: Record<ToastType, keyof typeof Ionicons.glyphMap> = {
  success: 'checkmark-circle-outline',
  info: 'information-circle-outline',
  warning: 'alert-circle-outline',
  error: 'close-circle-outline',
};

export function ToastProvider({ children }: PropsWithChildren) {
  const { colors } = useSpeakBuddyTheme();
  const insets = useSafeAreaInsets();
  const nextId = useRef(0);
  const [queue, setQueue] = useState<ToastEntry[]>([]);
  const current = queue[0] ?? null;

  const dismissToast = useCallback(() => {
    setQueue((items) => items.slice(1));
  }, []);

  const showToast = useCallback((message: string, options: ToastOptions = {}) => {
    const trimmed = message.trim();
    if (!trimmed) return;

    const entry: ToastEntry = {
      id: ++nextId.current,
      message: trimmed,
      type: options.type ?? 'info',
      actionLabel: options.actionLabel,
      onAction: options.onAction,
      durationMs: options.durationMs,
    };

    setQueue((items) => {
      if (items.length >= 4) return [...items.slice(0, 3), entry];
      return [...items, entry];
    });
  }, []);

  useEffect(() => {
    if (!current) return undefined;
    const timeout = setTimeout(
      dismissToast,
      current.durationMs ?? (current.type === 'error' ? 6000 : current.actionLabel ? 4000 : 3000),
    );
    return () => clearTimeout(timeout);
  }, [current, dismissToast]);

  const contextValue = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);
  const accent = current
    ? current.type === 'success'
      ? colors.success
      : current.type === 'warning'
        ? colors.warning
        : current.type === 'error'
          ? colors.error
          : colors.info
    : colors.info;

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {current ? (
        <View
          pointerEvents="box-none"
          style={[styles.host, { bottom: Math.max(insets.bottom, spacing.md) + 72 }]}
        >
          <View
            accessible
            accessibilityRole={current.type === 'error' ? 'alert' : 'text'}
            accessibilityLiveRegion={current.type === 'error' ? 'assertive' : 'polite'}
            style={[styles.toast, { backgroundColor: colors.raised, borderColor: colors.border }]}
          >
            <Ionicons name={iconByType[current.type ?? 'info']} size={21} color={accent} />
            <AppText variant="bodySmall" style={styles.message}>{current.message}</AppText>
            {current.actionLabel && current.onAction ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={current.actionLabel}
                hitSlop={8}
                onPress={() => {
                  current.onAction?.();
                  dismissToast();
                }}
                style={styles.action}
              >
                <AppText variant="bodySmall" style={{ color: colors.gold, fontWeight: '700' }}>
                  {current.actionLabel}
                </AppText>
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss notification"
              hitSlop={8}
              onPress={dismissToast}
              style={styles.close}
            >
              <Ionicons name="close" size={18} color={colors.tertiary} />
            </Pressable>
          </View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) {
    throw new Error('useToast must be used inside ToastProvider.');
  }
  return value;
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    alignItems: 'center',
    zIndex: 1000,
  },
  toast: {
    width: '100%',
    maxWidth: 560,
    minHeight: 56,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    elevation: 8,
    shadowColor: '#000000',
    shadowOpacity: 0.24,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  message: { flex: 1 },
  action: { paddingHorizontal: spacing.xs, paddingVertical: spacing.sm },
  close: { width: 32, height: 40, alignItems: 'center', justifyContent: 'center' },
});