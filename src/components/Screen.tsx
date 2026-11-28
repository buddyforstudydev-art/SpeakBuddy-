import type { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { spacing } from "@/design-system/tokens";
import { useSpeakBuddyTheme } from "@/design-system/theme";
type Props=PropsWithChildren<{scroll?:boolean}>;
export function Screen({children,scroll=true}:Props) {
 const insets=useSafeAreaInsets(); const {colors}=useSpeakBuddyTheme();
 const content=<View style={[styles.content,{paddingTop:Math.max(insets.top,spacing.md),paddingBottom:spacing.xl}]}>{children}</View>;
 if(!scroll) return <View style={[styles.root,{backgroundColor:colors.background}]}>{content}</View>;
 return <ScrollView style={[styles.root,{backgroundColor:colors.background}]} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>{content}</ScrollView>;
}
const styles=StyleSheet.create({root:{flex:1},scrollContent:{flexGrow:1},content:{paddingHorizontal:spacing.screen,gap:spacing.section}});