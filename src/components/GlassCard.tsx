import type { PropsWithChildren } from "react";
import { View, StyleSheet, type ViewStyle } from "react-native";
import { radius, spacing } from "@/design-system/tokens";
import { useSpeakBuddyTheme } from "@/design-system/theme";
export function GlassCard({children,style}:PropsWithChildren<{style?:ViewStyle}>){const {colors}=useSpeakBuddyTheme();return <View style={[styles.card,{backgroundColor:colors.glass,borderColor:colors.border},style]}>{children}</View>;}
const styles=StyleSheet.create({card:{borderWidth:1,borderRadius:radius.lg,padding:spacing.card,gap:spacing.md}});