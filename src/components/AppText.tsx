import type { PropsWithChildren } from 'react';
import { Text, type TextProps } from 'react-native';

import { useSpeakBuddyTheme } from '@/design-system/theme';

type Variant = 'display' | 'h1' | 'h2' | 'h3' | 'body' | 'bodyLarge' | 'bodySmall' | 'caption';
type Props = PropsWithChildren<TextProps & { variant?: Variant; muted?: boolean }>;

const sizes = {
  display: { fontSize: 34, lineHeight: 42, fontWeight: '700' as const },
  h1: { fontSize: 28, lineHeight: 36, fontWeight: '700' as const },
  h2: { fontSize: 22, lineHeight: 30, fontWeight: '700' as const },
  h3: { fontSize: 18, lineHeight: 26, fontWeight: '600' as const },
  bodyLarge: { fontSize: 17, lineHeight: 26, fontWeight: '400' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  bodySmall: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
};

export function AppText({
  children,
  variant = 'body',
  muted = false,
  style,
  ...props
}: Props) {
  const { colors } = useSpeakBuddyTheme();

  return (
    <Text
      maxFontSizeMultiplier={2}
      {...props}
      style={[
        sizes[variant],
        { color: muted ? colors.secondary : colors.text },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
