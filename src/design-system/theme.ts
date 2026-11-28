import { useColorScheme } from "react-native";
import { colors } from "./tokens";
export function useSpeakBuddyTheme() { const scheme=useColorScheme(); const mode=scheme==="light"?"light":"dark"; return { mode, colors:colors[mode] } as const; }