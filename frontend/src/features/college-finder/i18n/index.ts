/**
 * College Finder — Internationalization (i18n) Hub (Phase 12 Task 6)
 *
 * Supported Languages:
 *   • English (en) - Certified
 *   • Hindi (hi) - Beta
 *   • Punjabi (pa) - Beta
 *   • Tamil (ta) - Beta
 *   • Telugu (te) - Beta
 *   • Bengali (bn) - Beta
 *   • Marathi (mr) - Beta
 *   • Kannada (kn) - Beta
 *
 * Note on Review Governance:
 * All non-English UI strings and flows carry an explicit 'Beta' tag
 * until certified by regional native-speaker education counselors.
 */

import { TranslationStrings, SupportedLanguage } from './types';
import { en } from './en';
import { hi } from './hi';
import { pa } from './pa';
import { ta } from './ta';
import { te } from './te';
import { bn } from './bn';
import { mr } from './mr';
import { kn } from './kn';

export * from './types';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', label: 'English', native: 'English', speechLocale: 'en-IN', isBeta: false },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', speechLocale: 'hi-IN', isBeta: true },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', speechLocale: 'pa-IN', isBeta: true },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', speechLocale: 'ta-IN', isBeta: true },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', speechLocale: 'te-IN', isBeta: true },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', speechLocale: 'bn-IN', isBeta: true },
  { code: 'mr', label: 'Marathi', native: 'मराठी', speechLocale: 'mr-IN', isBeta: true },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', speechLocale: 'kn-IN', isBeta: true },
];

const TRANSLATION_MAP: Record<string, TranslationStrings> = {
  en,
  hi,
  pa,
  ta,
  te,
  bn,
  mr,
  kn,
};

export function getTranslation(langCode: string = 'en'): TranslationStrings {
  return TRANSLATION_MAP[langCode] || TRANSLATION_MAP.en;
}
