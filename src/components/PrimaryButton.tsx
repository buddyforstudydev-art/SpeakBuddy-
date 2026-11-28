import { Pressable, StyleSheet, type PressableProps } from "react-native";
import { AppText } from "./AppText";
import { radius, spacing } from "@/design-system/tokens";
import { useSpeakBuddyTheme } from "@/design-system/theme";
type Props=PressableProps&{label:string};
export function PrimaryButton({label,disabled,style,...props}:Props){const {colors}=useSpeakBuddyTheme();return <Pressable accessibilityRole="button" disabled={disabled} style={({pressed})=>[styles.button,{backgroundColor:disabled?colors.tertiary:pressed?colors.goldPressed:colors.gold,opacity:disabled?0.55:1},typeof style==="function"?style({pressed}):style]} {...props}><AppText style={{color:"#0A0C12",fontWeight:"700"}}>{label}</AppText></Pressable>;}
const styles=StyleSheet.create({button:{minHeight:52,paddingHorizontal:spacing.xl,borderRadius:radius.md,alignItems:"center",justifyContent:"center"}});