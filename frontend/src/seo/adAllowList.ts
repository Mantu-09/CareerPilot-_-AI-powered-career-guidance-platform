import allowListCjs from './adAllowList.cjs';

export const ADSENSE_CLIENT: string = allowListCjs.ADSENSE_CLIENT;
export const EEA_UK_CH_REGIONS: string[] = allowListCjs.EEA_UK_CH_REGIONS;
export const AD_ALLOWED_EXACT: Set<string> = allowListCjs.AD_ALLOWED_EXACT;
export const AD_ALLOWED_EXAMS: Set<string> = allowListCjs.AD_ALLOWED_EXAMS;
export const AD_ALLOWED_CAREERS: Set<string> = allowListCjs.AD_ALLOWED_CAREERS;
export const AD_ALLOWED_GUIDES: Set<string> = allowListCjs.AD_ALLOWED_GUIDES;

export interface AdAllowOptions {
  noindex?: boolean;
  apiUnavailable?: boolean;
  isErrorPage?: boolean;
}

const viteEnv: Record<string, any> =
  (typeof import.meta !== 'undefined' && (import.meta as any).env) || {};

/**
 * Default-off AdSense slot gate (`ADS_ENABLED=false` unless explicitly enabled).
 */
export const ADS_ENABLED: boolean =
  String(viteEnv.VITE_ADS_ENABLED || (typeof process !== 'undefined' ? process.env?.ADS_ENABLED : '') || 'false').toLowerCase() === 'true';

/**
 * Returns true strictly for indexable, high-value public content pages (>=300 unique main words,
 * non-empty / non-503 feed, non-auth, non-noindex, non-error).
 */
export function isAdAllowedPath(inputUrl: string, options: AdAllowOptions = {}): boolean {
  return allowListCjs.isAdAllowedPath(inputUrl, options);
}
