import type { TranslationKey } from '@/i18n';

export const APP_NAME = 'My Bookshelf';

/** Privacy promises shown in Settings. These describe how the app is built, not toggles. */
export const PRIVACY_PROMISES: readonly TranslationKey[] = [
  'privacy.offline',
  'privacy.noAccount',
  'privacy.local',
  'privacy.noTracking',
  'privacy.camera',
  'privacy.backup',
];
