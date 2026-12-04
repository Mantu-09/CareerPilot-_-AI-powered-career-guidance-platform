import {
  ADSENSE_CLIENT as C_ADSENSE_CLIENT,
  PRIMARY_PRODUCTION_HOSTS as C_PRIMARY_PRODUCTION_HOSTS,
  EEA_UK_CH_REGIONS as C_EEA_UK_CH_REGIONS,
  AD_ALLOWED_EXACT as C_AD_ALLOWED_EXACT,
  AD_ALLOWED_EXAMS as C_AD_ALLOWED_EXAMS,
  AD_ALLOWED_CAREERS as C_AD_ALLOWED_CAREERS,
  AD_ALLOWED_GUIDES as C_AD_ALLOWED_GUIDES,
  isPrimaryProductionHost as checkPrimaryProductionHost,
  isAdsenseBuildEnabled as checkAdsenseBuildEnabled,
  buildStaticAdsenseScriptTag as createStaticAdsenseScriptTag,
  isAdAllowedPath as checkAdAllowedPath,
} from './adAllowList.shared.mjs';

export const ADSENSE_CLIENT: string = C_ADSENSE_CLIENT;
export const PRIMARY_PRODUCTION_HOSTS: Set<string> = C_PRIMARY_PRODUCTION_HOSTS;
export const EEA_UK_CH_REGIONS: string[] = C_EEA_UK_CH_REGIONS;
export const AD_ALLOWED_EXACT: Set<string> = C_AD_ALLOWED_EXACT;
export const AD_ALLOWED_EXAMS: Set<string> = C_AD_ALLOWED_EXAMS;
export const AD_ALLOWED_CAREERS: Set<string> = C_AD_ALLOWED_CAREERS;
export const AD_ALLOWED_GUIDES: Set<string> = C_AD_ALLOWED_GUIDES;

export function isPrimaryProductionHost(hostname?: string): boolean {
  const target = hostname ?? (typeof window !== 'undefined' ? window.location.hostname : '');
  return checkPrimaryProductionHost(target);
}

export function isAdsenseBuildEnabled(envObj?: Record<string, unknown>): boolean {
  return checkAdsenseBuildEnabled(envObj);
}

export function buildStaticAdsenseScriptTag(client: string = ADSENSE_CLIENT): string {
  return createStaticAdsenseScriptTag(client);
}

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
  return checkAdAllowedPath(inputUrl, options);
}
