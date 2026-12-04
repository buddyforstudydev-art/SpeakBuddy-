import type { PropsWithChildren } from 'react';
import { Text, type TextProps } from 'react-native';

import { resolveTextAccessibilityRole, type AppTextVariant } from '@/design-system/accessibility';
import { fontWeights, typography } from '@/design-system/tokens';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Variant = AppTextVariant;
type Props = PropsWithChildren<TextProps & { variant?: Variant; muted?: boolean }>;

export function AppText({
  children,
  variant = 'body',
  muted = false,
  style,
  accessibilityRole,
  ...props
}: Props) {
  const { colors } = useSpeakBuddyTheme();
  const resolvedRole = resolveTextAccessibilityRole(variant, accessibilityRole);

  return (
    <Text
      maxFontSizeMultiplier={2}
      {...props}
      accessibilityRole={resolvedRole}
      style={[
        typography[variant],
        { fontWeight: fontWeights[variant] },
        { color: muted ? colors.secondary : colors.text },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
