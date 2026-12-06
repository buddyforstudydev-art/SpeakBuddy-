import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { useColorScheme } from 'nativewind';

import {
  getAppearancePreference,
  saveAppearancePreference,
  type AppearancePreference,
} from '@/application/appearanceSettings';

type AppearanceLoadStatus = 'loading' | 'ready' | 'error';

type AppearancePreferenceContextValue = {
  preference: AppearancePreference;
  status: AppearanceLoadStatus;
  saving: boolean;
  errorMessage: string | null;
  reload: () => Promise<void>;
  updatePreference: (preference: AppearancePreference) => Promise<boolean>;
};

const AppearancePreferenceContext = createContext<AppearancePreferenceContextValue | null>(null);

export function AppearancePreferenceProvider({ children }: PropsWithChildren) {
  const { setColorScheme } = useColorScheme();
  const setColorSchemeRef = useRef(setColorScheme);
  setColorSchemeRef.current = setColorScheme;
  const applyColorScheme = useCallback((value: AppearancePreference) => {
    setColorSchemeRef.current(value);
  }, []);
  const [preference, setPreference] = useState<AppearancePreference>('system');
  const [status, setStatus] = useState<AppearanceLoadStatus>('loading');
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setStatus('loading');
    setErrorMessage(null);
    try {
      const saved = await getAppearancePreference();
      setPreference(saved);
      applyColorScheme(saved);
      setStatus('ready');
    } catch {
      setStatus('error');
      setErrorMessage('Your saved appearance preference could not be loaded. SpeakBuddy is keeping the current system appearance.');
      applyColorScheme('system');
    }
  }, [applyColorScheme]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const updatePreference = useCallback(async (
    nextPreference: AppearancePreference,
  ): Promise<boolean> => {
    if (saving) return false;
    setSaving(true);
    setErrorMessage(null);
    try {
      await saveAppearancePreference(nextPreference);
      setPreference(nextPreference);
      applyColorScheme(nextPreference);
      setStatus('ready');
      return true;
    } catch {
      setErrorMessage('The appearance was not changed. Your previous saved preference is unchanged. Please try again.');
      return false;
    } finally {
      setSaving(false);
    }
  }, [saving, applyColorScheme]);

  const value = useMemo<AppearancePreferenceContextValue>(() => ({
    preference,
    status,
    saving,
    errorMessage,
    reload,
    updatePreference,
  }), [preference, status, saving, errorMessage, reload, updatePreference]);

  return (
    <AppearancePreferenceContext.Provider value={value}>
      {children}
    </AppearancePreferenceContext.Provider>
  );
}

export function useAppearancePreference(): AppearancePreferenceContextValue {
  const value = useContext(AppearancePreferenceContext);
  if (!value) {
    throw new Error('useAppearancePreference must be used inside AppearancePreferenceProvider.');
  }
  return value;
}
