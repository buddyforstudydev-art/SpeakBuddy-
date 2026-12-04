import { useCallback, useEffect, useMemo, useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatePanel } from '@/components/StatePanel';
import { Screen } from '@/components/Screen';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import {
  comfortOptions,
  dailyMinutesOptions,
  deadlines,
  emptyOnboardingDraft,
  firstIncompleteStep,
  learningGoals,
  nativeLanguages,
  type OnboardingDraft,
} from '@/data/onboarding';
import {
  completeOnboarding,
  loadLearnerProfile,
  saveOnboardingDraft,
} from '@/data/learnerProfileRepository';

const questionTitles = [
  'What is your main goal for learning spoken English?',
  'By when would you like to make progress toward this goal?',
  'How many minutes can you practise on most days?',
  'What is your native or most comfortable language?',
  'How comfortable are you speaking English today?',
];

const questionHints = [
  'Choose the outcome that matters most to you.',
  'This helps shape your plan. It is not a promise of a result by that date.',
  'Choose a target you can realistically maintain.',
  'Hindi is the first reviewed help language in the MVP. Other languages can be saved as learner context, but reviewed explanations may not yet be available.',
  'This is your own starting view, not a test score or CEFR placement.',
];

export default function OnboardingScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [draft, setDraft] = useState<OnboardingDraft>(emptyOnboardingDraft);
  const [step, setStep] = useState(0);
  const [languageQuery, setLanguageQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadDraft = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const profile = await loadLearnerProfile();
      const nextDraft = profile?.draft ?? emptyOnboardingDraft;
      setDraft(nextDraft);
      setStep(firstIncompleteStep(nextDraft));
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDraft();
  }, [loadDraft]);

  const filteredLanguages = useMemo(
    () => nativeLanguages.filter((language) =>
      language.name.toLocaleLowerCase().includes(languageQuery.trim().toLocaleLowerCase()),
    ),
    [languageQuery],
  );

  const valid = useMemo(() => {
    if (step === 0) return Boolean(draft.goal);
    if (step === 1) return Boolean(draft.deadline);
    if (step === 2) return Boolean(draft.dailyMinutes);
    if (step === 3) {
      return Boolean(
        draft.nativeLanguage &&
          (draft.nativeLanguage.code !== 'other' || draft.nativeLanguage.name.trim().length >= 2),
      );
    }
    return Boolean(draft.speakingComfort);
  }, [draft, step]);

  function updateDraft(next: Partial<OnboardingDraft>) {
    setDraft((current) => ({ ...current, ...next }));
    setError('');
  }

  async function continueStep() {
    if (!valid || saving) return;
    setSaving(true);
    setError('');
    try {
      if (step < 4) {
        await saveOnboardingDraft(draft);
        setStep((current) => current + 1);
      } else {
        await completeOnboarding(draft);
        router.replace('/diagnostic');
      }
    } catch {
      setError('We could not save this answer. Your previous saved answers are unchanged. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function renderChoice(
    selected: boolean,
    label: string,
    onPress: () => void,
    accessibilityLabel: string,
  ) {
    return (
      <Pressable
        key={accessibilityLabel}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={accessibilityLabel}
        hitSlop={4}
        onPress={onPress}
        style={[
          styles.option,
          {
            borderColor: selected ? colors.gold : colors.border,
            backgroundColor: selected ? colors.glassStrong : colors.glass,
          },
        ]}
      >
        <View style={[styles.radio, { borderColor: selected ? colors.gold : colors.tertiary }]}>
          {selected ? <View style={[styles.radioDot, { backgroundColor: colors.gold }]} /> : null}
        </View>
        <AppText style={styles.optionText}>{label}</AppText>
      </Pressable>
    );
  }

  if (loading) {
    return (
      <Screen>
        <StatePanel
          state="loading"
          title="Restoring your saved answers"
          description="Opening your locally saved onboarding progress."
        />
      </Screen>
    );
  }

  if (loadFailed) {
    return (
      <Screen>
        <StatePanel
          state="error"
          title="Your saved answers could not be loaded"
          description="Your existing profile was not changed. Check your device storage and retry."
          actionLabel="Try again"
          onAction={() => { void loadDraft(); }}
          secondaryLabel="Back to welcome"
          onSecondaryAction={() => router.replace('/welcome')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.progressHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}
          style={styles.backButton}
          onPress={() => step > 0 ? setStep((current) => current - 1) : router.back()}
        >
          <AppText style={{ color: colors.gold }}>Back</AppText>
        </Pressable>
        <AppText variant="caption" muted>STEP {step + 1} OF 5</AppText>
      </View>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Onboarding progress"
        accessibilityValue={{ min: 0, max: 5, now: step + 1 }}
        style={[styles.progressTrack, { backgroundColor: colors.border }]}
      >
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.progressFill, { backgroundColor: colors.gold, width: `${(step + 1) * 20}%` as `${number}%` }]}
        />
      </View>
      <View style={styles.heading}>
        <AppText variant="display" accessibilityRole="header">{questionTitles[step]}</AppText>
        <AppText muted>{questionHints[step]}</AppText>
      </View>

      {step === 0 ? (
        <View style={styles.options} accessibilityRole="radiogroup">
          {learningGoals.map((item) =>
            renderChoice(draft.goal === item.value, item.label, () => updateDraft({ goal: item.value }), item.label),
          )}
          {draft.goal === 'other' ? (
            <TextInput
              value={draft.goalDetail}
              onChangeText={(goalDetail) => updateDraft({ goalDetail })}
              placeholder="Add a short clarification (optional)"
              placeholderTextColor={colors.tertiary}
              maxLength={80}
              accessibilityLabel="Optional goal clarification"
              style={[styles.input, { color: colors.text, borderColor: colors.border }]}
            />
          ) : null}
        </View>
      ) : null}

      {step === 1 ? (
        <View style={styles.options} accessibilityRole="radiogroup">
          {deadlines.map((item) =>
            renderChoice(draft.deadline === item.value, item.label, () => updateDraft({ deadline: item.value }), item.label),
          )}
        </View>
      ) : null}

      {step === 2 ? (
        <View style={styles.options} accessibilityRole="radiogroup">
          {dailyMinutesOptions.map((minutes) =>
            renderChoice(draft.dailyMinutes === minutes, minutes + ' minutes', () => updateDraft({ dailyMinutes: minutes }), minutes + ' minutes a day'),
          )}
        </View>
      ) : null}

      {step === 3 ? (
        <View style={styles.options} accessibilityRole="radiogroup">
          {!draft.nativeLanguage || draft.nativeLanguage.code !== 'other' ? (
            <>
              <TextInput
                value={languageQuery}
                onChangeText={setLanguageQuery}
                placeholder="Search language"
                placeholderTextColor={colors.tertiary}
                accessibilityLabel="Search native language"
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />
              {filteredLanguages.length ? (
                filteredLanguages.map((language) =>
                  renderChoice(
                    draft.nativeLanguage?.code === language.code,
                    language.name,
                    () => updateDraft({ nativeLanguage: language }),
                    language.name,
                  ),
                )
              ) : (
                <AppText variant="bodySmall" muted>
                  No matching language was found. You can still enter it under Other language.
                </AppText>
              )}
              {renderChoice(false, 'Other language', () => updateDraft({ nativeLanguage: { code: 'other', name: '' } }), 'Other language')}
            </>
          ) : (
            <>
              <AppText muted>Enter the name of your language.</AppText>
              <TextInput
                value={draft.nativeLanguage.name}
                onChangeText={(name) => updateDraft({ nativeLanguage: { code: 'other', name } })}
                placeholder="Your language"
                placeholderTextColor={colors.tertiary}
                maxLength={40}
                accessibilityLabel="Other native language"
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />
              <Pressable accessibilityRole="button" onPress={() => updateDraft({ nativeLanguage: null })}>
                <AppText style={{ color: colors.gold }}>Choose from the list instead</AppText>
              </Pressable>
            </>
          )}
        </View>
      ) : null}

      {step === 4 ? (
        <View style={styles.options} accessibilityRole="radiogroup">
          {comfortOptions.map((item) =>
            renderChoice(
              draft.speakingComfort === item.value,
              item.label,
              () => updateDraft({ speakingComfort: item.value }),
              item.label,
            ),
          )}
        </View>
      ) : null}

      {error ? (
        <View accessible accessibilityRole="alert" accessibilityLiveRegion="assertive">
          <AppText style={{ color: colors.error }}>{error}</AppText>
        </View>
      ) : null}

      <View style={styles.footer}>
        <PrimaryButton
          label={step === 4 ? 'Save my answers' : 'Continue'}
          loading={saving}
          disabled={!valid || saving || loading}
          onPress={continueStep}
        />
        <AppText variant="caption" muted style={styles.caption}>
          Your answers are saved on this device. You can review them from Me; editing is not available in this build.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 },
  backButton: { minHeight: 44, minWidth: 48, justifyContent: 'center' },
  progressTrack: { height: 5, borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },
  heading: { gap: 10 },
  options: { gap: 10 },
  option: { minHeight: 56, borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  optionText: { flex: 1 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  input: { minHeight: 52, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontSize: 16 },
  footer: { gap: 10, paddingTop: 4 },
  caption: { textAlign: 'center' },
});
