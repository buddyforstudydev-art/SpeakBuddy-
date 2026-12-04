import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText } from './AppText';
import { radius, spacing } from '@/design-system/tokens';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

type Props = PressableProps & {
  label: string;
  variant?: Variant;
  loading?: boolean;
};

export function PrimaryButton({
  label,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
  accessibilityState,
  ...props
}: Props) {
  const { colors } = useSpeakBuddyTheme();
  const unavailable = disabled || loading;

  const variantStyle = {
    primary: {
      backgroundColor: unavailable ? colors.tertiary : colors.goldSurface,
      borderColor: 'transparent',
      textColor: '#0A0C12',
    },
    secondary: {
      backgroundColor: colors.glassStrong,
      borderColor: colors.border,
      textColor: colors.text,
    },
    danger: {
      backgroundColor: colors.error,
      borderColor: 'transparent',
      textColor: '#FFFFFF',
    },
    ghost: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      textColor: colors.gold,
    },
  }[variant];

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{
        ...accessibilityState,
        disabled: unavailable,
        busy: loading,
      }}
      disabled={unavailable}
      hitSlop={4}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: variantStyle.backgroundColor,
          borderColor: variantStyle.borderColor,
          opacity: unavailable && variant !== 'primary' ? 0.55 : 1,
          transform: [{ scale: pressed && !unavailable ? 0.99 : 1 }],
        },
        typeof style === 'function' ? style({ pressed }) : style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variantStyle.textColor} accessibilityLabel="Loading" />
      ) : (
        <AppText style={[styles.label, { color: variantStyle.textColor }]}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    minWidth: 48,
    paddingHorizontal: spacing.xl,
    borderWidth: 1,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '700',
    textAlign: 'center',
  },
});
