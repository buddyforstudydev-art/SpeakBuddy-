import {
  getAppearancePreference as readPreference,
  saveAppearancePreference as writePreference,
  type AppearancePreference,
} from '@/data/appearanceSettingsRepository';

export type { AppearancePreference };

export function getAppearancePreference(): Promise<AppearancePreference> {
  return readPreference();
}

export function saveAppearancePreference(preference: AppearancePreference): Promise<void> {
  return writePreference(preference);
}
