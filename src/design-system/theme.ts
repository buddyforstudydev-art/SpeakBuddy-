import { useColorScheme } from 'nativewind';

import { colors } from './tokens';

export function useSpeakBuddyTheme() {
  const { colorScheme } = useColorScheme();
  const mode = colorScheme === 'light' ? 'light' : 'dark';
  return { mode, colors: colors[mode] } as const;
}
