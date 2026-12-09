import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText } from './AppText';
import { buttonSizes, radius } from '@/design-system/tokens';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = keyof typeof buttonSizes;

type Props = PressableProps & {
  label: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

export function PrimaryButton({
  label,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
  accessibilityState,
  ...props
}: Props) {
  const { colors } = useSpeakBuddyTheme();
  const unavailable = disabled || loading;
  const metrics = buttonSizes[size];

  const variantStyle = {
    primary: {
      backgroundColor: unavailable ? colors.tertiary : colors.goldSurface,
      borderColor: 'transparent',
      textColor: colors.onAccent,
    },
    secondary: {
      backgroundColor: colors.glassStrong,
      borderColor: colors.border,
      textColor: colors.text,
    },
    danger: {
      backgroundColor: colors.error,
      borderColor: 'transparent',
      textColor: colors.dangerText,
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
          minHeight: metrics.minHeight,
          paddingHorizontal: metrics.paddingHorizontal,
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
    minWidth: 48,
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
