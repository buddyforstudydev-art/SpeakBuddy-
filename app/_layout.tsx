import "../global.css";
import { Stack } from "expo-router"; import { StatusBar } from "expo-status-bar"; import { SafeAreaProvider } from "react-native-safe-area-context"; import { useSpeakBuddyTheme } from "@/design-system/theme";
function RootNavigator(){const {mode,colors}=useSpeakBuddyTheme();return <><StatusBar style={mode==="dark"?"light":"dark"}/><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.background}}}><Stack.Screen name="(tabs)"/></Stack></>;}
export default function RootLayout(){return <SafeAreaProvider><RootNavigator/></SafeAreaProvider>;}