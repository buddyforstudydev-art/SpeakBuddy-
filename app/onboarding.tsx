import { useCallback, useEffect, useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { normalizeLearnerReturnPath } from '@/navigation/learnerRouteAccess';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';
import {
  comfortOptions,
  dailyMinutesOptions,
  deadlines,
  emptyOnboardingDraft,
  firstIncompleteStep,
  learningGoals,
  nativeLanguages,
  type OnboardingDraft,
} from '@/application/onboarding';
import {
  completeOnboarding,
  getLearnerProfile,
  saveOnboardingDraft,
} from '@/application/onboarding';

const questionTitles = [
  'What do you want to speak English for?',
  'When would you like to work towards this goal?',
  'How much time can you practise most days?',
  'Which language are you most comfortable using?',
  'How comfortable do you feel speaking English today?',
];

const questionHints = [
  'Choose one outcome that matters most to you. You can start with a small, practical goal.',
  'Your timeline helps frame your practice target. It is not a promise of fluency by that date.',
  'Choose a daily commitment you can repeat, even on busy days.',
  'Hindi is the first reviewed help language in this MVP. Other languages can be saved as your preference, but reviewed explanations may not yet be available.',
  'Choose what feels closest today. This is self-reported context, not a test result or CEFR placement.',
];

const stepLabels = ['YOUR GOAL', 'YOUR TIMELINE', 'YOUR DAILY ROUTINE', 'YOUR LANGUAGE', 'YOUR STARTING POINT'];

const goalDescriptions: Record<string, string> = {
  everyday: 'Feel more comfortable in everyday conversations.',
  education: 'Speak more confidently in classes and college.',
  interviews: 'Prepare for interviews and job-related conversations.',
  work: 'Communicate more clearly in meetings and at work.',
  fluency: 'Build smoother, more comfortable spoken English.',
  other: 'Choose this and add a short description.',
};

const comfortDescriptions: Record<string, string> = {
  not_speaking: 'I am just getting started.',
  words_only: 'I recognise some words, but joining them is difficult.',
  simple_sentences: 'I can share a few ideas in simple sentences.',
  short_conversation: 'I can manage a short everyday exchange.',
  hesitant: 'I can speak, though I often pause or self-correct.',
  comfortable: 'I can hold a conversation and want to keep improving.',
};

const minuteDescriptions: Record<number, string> = {
  5: 'A gentle start',
  10: 'A steady daily routine',
  15: 'A focused practice session',
  20: 'More time to explore',
  30: 'A longer session when it suits you',
};

export default function OnboardingScreen() {
  const { colors } = useSpeakBuddyTheme();
  const params = useLocalSearchParams<{ next?: string | string[]; preview?: string | string[] }>();
  const next = normalizeLearnerReturnPath(params.next);
  const previewMode = __DEV__ && params.preview === '1';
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
    if (previewMode) {
      setDraft(emptyOnboardingDraft);
      setStep(0);
      setLoading(false);
      return;
    }
    try {
      const profile = await getLearnerProfile();
      const nextDraft = profile?.draft ?? emptyOnboardingDraft;
      setDraft(nextDraft);
      setStep(firstIncompleteStep(nextDraft));
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [previewMode]);

  useEffect(() => {
    void loadDraft();
  }, [loadDraft]);

  const filteredLanguages = useMemo(() => {
    const query = languageQuery.trim().toLocaleLowerCase();
    return nativeLanguages.filter((language) => (
      language.name.toLocaleLowerCase().includes(query) ||
      language.code.toLocaleLowerCase().includes(query)
    ));
  }, [languageQuery]);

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
        if (!previewMode) await saveOnboardingDraft(draft);
        setStep((current) => current + 1);
        setLanguageQuery('');
      } else if (previewMode) {
        router.replace({
          pathname: '/diagnostic',
          params: { ...(next ? { next } : {}), preview: '1' },
        });
      } else {
        await completeOnboarding(draft);
        router.replace(next ? { pathname: '/diagnostic', params: { next } } : '/diagnostic');
      }
    } catch {
      setError('We could not save this answer. Your previous saved answers are unchanged. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function goBack() {
    if (saving) return;
    if (step > 0) {
      setStep((current) => current - 1);
      setLanguageQuery('');
      setError('');
      return;
    }
    router.back();
  }

  function renderChoice(
    selected: boolean,
    label: string,
    onPress: () => void,
    accessibilityLabel: string,
    description?: string,
  ) {
    return (
      <Pressable
        key={accessibilityLabel}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint="Selects this answer for your onboarding."
        hitSlop={4}
        onPress={onPress}
        style={({ pressed }) => [
          styles.option,
          {
            borderColor: selected ? colors.gold : colors.border,
            backgroundColor: selected ? colors.glassStrong : colors.glass,
            opacity: pressed ? 0.86 : 1,
          },
        ]}
      >
        <View style={styles.optionCopy}>
          <AppText variant="bodyLarge" style={{ fontWeight: selected ? '700' : '500' }}>
            {label}
          </AppText>
          {description ? <AppText variant="bodySmall" muted>{description}</AppText> : null}
        </View>
        <Ionicons
          name={selected ? 'checkmark-circle' : 'ellipse-outline'}
          size={22}
          color={selected ? colors.gold : colors.tertiary}
        />
      </Pressable>
    );
  }

  if (loading) {
    return (
      <Screen>
        <StatePanel state="loading" title="Restoring your saved answers" description="Opening your locally saved onboarding progress." />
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
        <PrimaryButton
          size="compact"
          label="Back"
          variant="ghost"
          onPress={goBack}
          disabled={saving}
          accessibilityLabel="Go back one onboarding step"
        />
        <View style={styles.stepMeta}>
          <AppText variant="caption" muted>{stepLabels[step]}</AppText>
          <AppText variant="bodySmall" style={styles.stepCount}>Step {step + 1} of 5</AppText>
        </View>
      </View>

      <ProgressBar
        value={((step + 1) / 5) * 100}
        label={`Onboarding progress, step ${step + 1} of 5`}
        showValue={false}
        height={6}
      />

      <ScreenHeader
        eyebrow={`QUESTION ${step + 1} · 5`}
        title={questionTitles[step]}
        description={questionHints[step]}
      />

      {step === 0 ? (
        <View style={styles.options} accessibilityRole="radiogroup">
          {learningGoals.map((item) => renderChoice(
            draft.goal === item.value,
            item.label,
            () => updateDraft({ goal: item.value }),
            item.label,
            goalDescriptions[item.value],
          ))}
          {draft.goal === 'other' ? (
            <View style={styles.inputGroup}>
              <TextInput
                value={draft.goalDetail}
                onChangeText={(goalDetail) => updateDraft({ goalDetail })}
                placeholder="Add a short clarification (optional)"
                placeholderTextColor={colors.tertiary}
                maxLength={80}
                accessibilityLabel="Optional goal clarification"
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />
              <AppText variant="caption" muted>{draft.goalDetail.length}/80</AppText>
            </View>
          ) : null}
        </View>
      ) : null}

      {step === 1 ? (
        <View style={styles.options} accessibilityRole="radiogroup">
          {deadlines.map((item) => renderChoice(
            draft.deadline === item.value,
            item.label,
            () => updateDraft({ deadline: item.value }),
            item.label,
          ))}
        </View>
      ) : null}

      {step === 2 ? (
        <View style={styles.options} accessibilityRole="radiogroup">
          {dailyMinutesOptions.map((minutes) => renderChoice(
            draft.dailyMinutes === minutes,
            `${minutes} minutes a day`,
            () => updateDraft({ dailyMinutes: minutes }),
            `${minutes} minutes a day`,
            minuteDescriptions[minutes],
          ))}
        </View>
      ) : null}

      {step === 3 ? (
        <View style={styles.options} accessibilityRole="radiogroup">
          {!draft.nativeLanguage || draft.nativeLanguage.code !== 'other' ? (
            <>
              <View style={styles.searchGroup}>
                <TextInput
                  value={languageQuery}
                  onChangeText={setLanguageQuery}
                  placeholder="Search language"
                  placeholderTextColor={colors.tertiary}
                  accessibilityLabel="Search native language"
                  autoCapitalize="none"
                  returnKeyType="search"
                  style={[styles.input, styles.searchInput, { color: colors.text, borderColor: colors.border }]}
                />
                {languageQuery.length > 0 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Clear language search"
                    hitSlop={8}
                    onPress={() => setLanguageQuery('')}
                    style={styles.clearSearch}
                  >
                    <Ionicons name="close-circle" size={19} color={colors.tertiary} />
                  </Pressable>
                ) : null}
              </View>
              {filteredLanguages.length ? (
                filteredLanguages.map((language) => renderChoice(
                  draft.nativeLanguage?.code === language.code,
                  language.name,
                  () => updateDraft({ nativeLanguage: language }),
                  language.name,
                  language.code === 'hi'
                    ? 'Reviewed Hindi help content is available in the MVP.'
                    : 'Saved as your language preference; reviewed help content may not be available yet.',
                ))
              ) : (
                <AppText variant="bodySmall" muted>
                  No matching language was found. Choose Other language to enter it yourself.
                </AppText>
              )}
              {renderChoice(
                false,
                'Other language',
                () => updateDraft({ nativeLanguage: { code: 'other', name: '' } }),
                'Other language',
                'Enter a language that is not listed.',
              )}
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
              <AppText variant="caption" muted>{draft.nativeLanguage.name.length}/40</AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Choose a listed language instead"
                hitSlop={8}
                onPress={() => updateDraft({ nativeLanguage: null })}
                style={styles.inlineAction}
              >
                <AppText style={{ color: colors.gold, fontWeight: '700' }}>Choose from the list</AppText>
              </Pressable>
            </>
          )}
        </View>
      ) : null}

      {step === 4 ? (
        <View style={styles.options} accessibilityRole="radiogroup">
          {comfortOptions.map((item) => renderChoice(
            draft.speakingComfort === item.value,
            item.label,
            () => updateDraft({ speakingComfort: item.value }),
            item.label,
            comfortDescriptions[item.value],
          ))}
        </View>
      ) : null}

      {error ? (
        <View accessible accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.error}>
          <Ionicons name="alert-circle-outline" size={19} color={colors.error} />
          <AppText style={[styles.errorText, { color: colors.error }]}>{error}</AppText>
        </View>
      ) : !valid ? (
        <AppText variant="caption" muted style={styles.validationHint}>
          {step === 3 && draft.nativeLanguage?.code === 'other'
            ? 'Enter at least two characters to continue.'
            : step === 3 && !draft.nativeLanguage
              ? 'Choose a language to continue.'
              : 'Choose one option to continue.'}
        </AppText>
      ) : null}

      <View style={styles.footer}>
        <PrimaryButton
          label={step === 4 ? (previewMode ? 'Continue to diagnostic preview' : 'Save my answers') : 'Continue'}
          size="large"
          loading={saving}
          disabled={!valid || saving || loading}
          onPress={continueStep}
        />
        <AppText variant="caption" muted style={styles.caption}>
          {previewMode
            ? 'Preview only: answers stay in temporary screen state and will not change your saved learner profile.'
            : 'Your answers are saved on this device as you continue. Speaking comfort is self-reported and does not set a proficiency level.'}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progressHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  stepMeta: { alignItems: 'flex-end', gap: 2 },
  stepCount: { fontWeight: '700' },
  options: { gap: spacing.sm },
  option: {
    minHeight: 64,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.card,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  optionCopy: { flex: 1, gap: spacing.xs },
  inputGroup: { gap: spacing.xs },
  searchGroup: { position: 'relative', justifyContent: 'center' },
  input: { minHeight: 52, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, fontSize: 16 },
  searchInput: { paddingRight: 48 },
  clearSearch: { position: 'absolute', right: spacing.md, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  inlineAction: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  error: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  errorText: { flex: 1 },
  validationHint: { textAlign: 'center' },
  footer: { gap: spacing.sm },
  caption: { textAlign: 'center' },
});
