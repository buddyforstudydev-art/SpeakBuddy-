import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/AppText";
import { GlassCard } from "@/components/GlassCard";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { useSpeakBuddyTheme } from "@/design-system/theme";

export default function LearnScreen() {
  const { colors } = useSpeakBuddyTheme();

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.row}>
          <View style={styles.greeting}>
            <AppText variant="caption" muted>
              YOUR DAILY PRACTICE
            </AppText>
            <AppText variant="h1">Hello, learner</AppText>
          </View>
          <View
            style={[
              styles.streak,
              { backgroundColor: colors.glass, borderColor: colors.border },
            ]}
          >
            <AppText>🔥 0</AppText>
          </View>
        </View>
        <AppText muted>
          A little speaking every day makes a difference.
        </AppText>
      </View>

      <GlassCard>
        <AppText variant="caption" muted>
          TODAY&apos;S NEXT STEP
        </AppText>
        <AppText variant="h2">Start with a simple introduction</AppText>
        <AppText muted>
          Practise saying your name, where you are from and what you do.
        </AppText>
        <PrimaryButton label="Start a lesson" onPress={() => {}} />
      </GlassCard>

      <View style={styles.section}>
        <AppText variant="h3">Your learning path</AppText>
        <GlassCard>
          <View style={styles.rowBetween}>
            <AppText variant="bodyLarge">Week 1 · Getting started</AppText>
            <AppText variant="caption" muted>
              0%
            </AppText>
          </View>
          <View style={[styles.track, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.fill,
                { backgroundColor: colors.gold, width: "0%" },
              ]}
            />
          </View>
          <AppText variant="bodySmall" muted>
            Your four-week plan will appear after your speaking check.
          </AppText>
        </GlassCard>
      </View>

      <View style={styles.section}>
        <AppText variant="h3">Meet Buddy</AppText>
        <GlassCard>
          <View style={styles.orb}>
            <AppText variant="h2" style={styles.orbText}>
              B
            </AppText>
          </View>
          <AppText variant="h3">Your private speaking partner</AppText>
          <AppText muted>
            Practise at your pace. Buddy will help you build confidence one
            conversation at a time.
          </AppText>
        </GlassCard>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greeting: { gap: 4 },
  streak: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  section: { gap: 12 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  track: { height: 8, borderRadius: 99, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 99 },
  orb: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#8B7BFF",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  orbText: { color: "#F4F1EA" },
});
