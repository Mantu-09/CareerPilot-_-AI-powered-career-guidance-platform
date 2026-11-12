/**
 * Translation Dictionary Types for College Finder (Phase 12 Task 6)
 */

export interface TranslationStrings {
  common: {
    search: string;
    filter: string;
    compare: string;
    predict: string;
    advisor: string;
    counselling: string;
    verified: string;
    unverified: string;
    betaTag: string;
    loading: string;
    error: string;
    clear: string;
    save: string;
    cancel: string;
    submit: string;
  };
  advisor: {
    title: string;
    subtitle: string;
    placeholder: string;
    askQuestion: string;
    speakButton: string;
    stopSpeaking: string;
    uploadScorecard: string;
    speechNotSupported: string;
    listening: string;
    groundedBadge: string;
    neutralizedWarning: string;
    crisisBannerTitle: string;
    crisisBannerHelpline: string;
  };
  scorecard: {
    modalTitle: string;
    uploadPrompt: string;
    fileLimitNotice: string;
    extracting: string;
    reviewTitle: string;
    applyProfile: string;
    immediateDiscardNotice: string;
    consentStoreNotice: string;
  };
  tools: {
    fees: string;
    placements: string;
    cutoffs: string;
    roi: string;
    recognition: string;
    deadlines: string;
    campus: string;
  };
}

export interface SupportedLanguage {
  code: string;
  label: string;
  native: string;
  speechLocale: string;
  isBeta: boolean;
}
