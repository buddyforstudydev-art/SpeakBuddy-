import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigation, usePreventRemove } from '@react-navigation/native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { AppDialog } from '@/components/AppDialog';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import {
  comfortOptions,
  dailyMinutesOptions,
  deadlines,
  learningGoals,
  nativeLanguages,
  type OnboardingDraft,
} from '@/application/onboarding';
import { getLearnerProfile, updateLearnerPreferences } from '@/application/learnerProfile';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const questionTitles = [
  'What do you want to speak English for?',
  'When would you like to work towards this goal?',
  'How much time can you practise most days?',
  'Which language are you most comfortable using?',
  'How comfortable do you feel speaking English today?',
];

const questionHints = [
  'Choose the outcome that matters most to you now.',
  'Your timeline is a target, not a promise of fluency by that date.',
  'Choose a routine you can repeat on most days.',
  'Your language preference helps us choose explanations when reviewed content is available.',
  'This is self-reported context. It does not change your proficiency or CEFR level.',
];

const stepLabels = ['YOUR GOAL', 'YOUR TIMELINE', 'YOUR DAILY ROUTINE', 'YOUR LANGUAGE', 'YOUR STARTING POINT'];

const minuteDescriptions: Record<number, string> = {
  5: 'A gentle start',
  10: 'A steady daily routine',
  15: 'A focused practice session',
  20: 'More time to explore',
  30: 'A longer session when it suits you',
};

const comfortDescriptions: Record<string, string> = {
  not_speaking: 'I am just getting started.',
  words_only: 'I recognise some words, but joining them is difficult.',
  simple_sentences: 'I can share a few ideas in simple sentences.',
  short_conversation: 'I can manage a short everyday exchange.',
  hesitant: 'I can speak, though I often pause or self-correct.',
  comfortable: 'I can hold a conversation and want to keep improving.',
};

export default function EditProfileScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [draft, setDraft] = useState<OnboardingDraft | null>(null);
  const [savedProfileDraft, setSavedProfileDraft] = useState<OnboardingDraft | null>(null);
  const [step, setStep] = useState(0);
  const [languageQuery, setLanguageQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [discardDialogVisible, setDiscardDialogVisible] = useState(false);
  const [error, setError] = useState('');
  const pendingRemovalRef = useRef<(() => void) | null>(null);
  const mountedRef = useRef(false);
  const loadRequestIdRef = useRef(0);
  const saveInFlightRef = useRef(false);
  const navigation = useNavigation();

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      // Any unfinished read belongs to an editor instance that no longer exists.
      loadRequestIdRef.current += 1;
    };
  }, []);

  const loadProfile = useCallback(async () => {
    const requestId = ++loadRequestIdRef.current;
    if (!mountedRef.current) return;

    setLoading(true);
    setLoadFailed(false);
    try {
      const profile = await getLearnerProfile();
      if (!mountedRef.current || requestId !== loadRequestIdRef.current) return;

      if (!profile || !profile.onboardingCompleted) {
        setDraft(null);
        setLoadFailed(true);
        return;
      }
      setDraft(profile.draft);
      setSavedProfileDraft(profile.draft);
      setStep(0);
    } catch {
      if (mountedRef.current && requestId === loadRequestIdRef.current) {
        setLoadFailed(true);
      }
    } finally {
      if (mountedRef.current && requestId === loadRequestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadProfile();
    return () => {
      // A retry or a later screen visit must not be overwritten by this read.
      loadRequestIdRef.current += 1;
    };
  }, [loadProfile]);

  const filteredLanguages = useMemo(() => {
    const query = languageQuery.trim().toLocaleLowerCase();
    return nativeLanguages.filter((language) => (
      language.name.toLocaleLowerCase().includes(query) ||
      language.code.toLocaleLowerCase().includes(query)
    ));
  }, [languageQuery]);

  const valid = useMemo(() => {
    if (!draft) return false;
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

  const isDirty = useMemo(() => {
    if (!draft || !savedProfileDraft) return false;
    return JSON.stringify(draft) !== JSON.stringify(savedProfileDraft);
  }, [draft, savedProfileDraft]);
  usePreventRemove(step > 0 || isDirty, ({ data }) => {
    if (saving) {
      setError('Your preferences are being saved. Please wait before leaving this screen.');
      return;
    }
    if (step > 0) {
      setStep((current) => Math.max(0, current - 1));
      setLanguageQuery('');
      setError('');
      return;
    }
    pendingRemovalRef.current = () => navigation.dispatch(data.action);
    setDiscardDialogVisible(true);
  });

  useEffect(() => {
    if (isDirty) return;
    const performRemoval = pendingRemovalRef.current;
    pendingRemovalRef.current = null;
    performRemoval?.();
  }, [isDirty, step]);


  function updateDraft(update: Partial<OnboardingDraft>) {
    setDraft((current) => current ? { ...current, ...update } : current);
    setError('');
  }

  function selectGoal(goal: NonNullable<OnboardingDraft['goal']>) {
    updateDraft({ goal, ...(goal === 'other' ? {} : { goalDetail: '' }) });
  }

  async function continueStep() {
    if (!draft || !valid || saving || saveInFlightRef.current) return;
    if (step < 4) {
      setStep((current) => current + 1);
      setLanguageQuery('');
      setError('');
      return;
    }

    // Set the ref synchronously: two taps in the same render frame must
    // not start two SQLite preference updates.
    saveInFlightRef.current = true;
    setSaving(true);
    setError('');
    try {
      await updateLearnerPreferences(draft);
      if (mountedRef.current) {
        setSavedProfileDraft(draft);
        setStep(0);
        pendingRemovalRef.current = () => {
          if (router.canGoBack()) router.back();
          else router.replace('/profile');
        };
      }
    } catch {
      if (mountedRef.current) {
        setError('We could not save your preferences. Your previously saved profile remains unchanged. Please retry.');
      }
    } finally {
      saveInFlightRef.current = false;
      if (mountedRef.current) setSaving(false);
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
    if (isDirty) {
      pendingRemovalRef.current = () => {
        if (router.canGoBack()) router.back();
        else router.replace('/profile');
      };
      setDiscardDialogVisible(true);
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace('/profile');
  }

  function confirmDiscard() {
    setDiscardDialogVisible(false);
    if (savedProfileDraft) setDraft(savedProfileDraft);
    setLanguageQuery('');
    setError('');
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
        accessibilityState={{ selected, checked: selected }}
        aria-checked={selected}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint="Selects this learning preference."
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
        <StatePanel state="loading" title="Loading your preferences" description="Reading your saved answers from this device." />
      </Screen>
    );
  }

  if (loadFailed || !draft) {
    return (
      <Screen>
        <StatePanel
          state="error"
          title="Your learning preferences could not be loaded"
          description="The saved profile was not changed. Retry to read it again, or return to your profile."
          actionLabel="Try again"
          onAction={() => { void loadProfile(); }}
          secondaryLabel="Back to profile"
          onSecondaryAction={() => router.replace('/profile')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.progressHeader}>
        <PrimaryButton
          size="compact"
          label={step === 0 ? 'Cancel' : 'Back'}
          variant="ghost"
          onPress={goBack}
          disabled={saving}
          accessibilityLabel={step === 0 ? 'Cancel editing preferences' : 'Go back one preference'}
        />
        <View style={styles.stepMeta}>
          <AppText variant="caption" muted>{stepLabels[step]}</AppText>
          <AppText variant="bodySmall" style={styles.stepCount}>Step {step + 1} of 5</AppText>
        </View>
      </View>

      <ProgressBar
        value={((step + 1) / 5) * 100}
        label={'Preference edit progress, step ' + (step + 1) + ' of 5'}
        showValue={false}
        height={6}
      />

      <ScreenHeader
        eyebrow={'EDIT PREFERENCE ' + (step + 1) + ' · 5'}
        title={questionTitles[step]}
        description={questionHints[step]}
      />

      {step === 0 ? (
        <View style={styles.options} accessibilityRole="radiogroup">
          {learningGoals.map((item) => renderChoice(
            draft.goal === item.value,
            item.label,
            () => selectGoal(item.value),
            item.label,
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
            minutes + ' minutes a day',
            () => updateDraft({ dailyMinutes: minutes }),
            minutes + ' minutes a day',
            minuteDescriptions[minutes],
          ))}
        </View>
      ) : null}

      {step === 3 ? (
        <View style={styles.options} accessibilityRole="radiogroup">
          {draft.nativeLanguage?.code !== 'other' ? (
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
                    : 'Saved as your language preference; reviewed explanations may not be available yet.',
                ))
              ) : (
                <AppText variant="bodySmall" muted>No matching language. Choose Other language to enter it yourself.</AppText>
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
            : 'Choose one option to continue.'}
        </AppText>
      ) : null}

      <View style={styles.footer}>
        <PrimaryButton
          label={step === 4 ? 'Save preferences' : 'Continue'}
          size="large"
          loading={saving}
          disabled={!valid || saving}
          onPress={() => { void continueStep(); }}
        />
        <AppText variant="caption" muted style={styles.caption}>
          These changes update your device-local profile only. They do not change a diagnostic result, assign a CEFR level or generate a new learning plan.
        </AppText>
      </View>

      <AppDialog
        visible={discardDialogVisible}
        title="Discard profile changes?"
        description="Your edits have not been saved. Leave this form and discard the temporary changes?"
        confirmLabel="Discard changes"
        cancelLabel="Continue editing"
        confirmVariant="danger"
        onCancel={() => setDiscardDialogVisible(false)}
        onConfirm={confirmDiscard}
      />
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
  input: { minHeight: 52, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, fontSize: 16 },
  searchGroup: { position: 'relative', justifyContent: 'center' },
  searchInput: { paddingRight: 48 },
  clearSearch: { position: 'absolute', right: spacing.md, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  inlineAction: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  error: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  errorText: { flex: 1 },
  validationHint: { textAlign: 'center' },
  footer: { gap: spacing.sm },
  caption: { textAlign: 'center' },
});
