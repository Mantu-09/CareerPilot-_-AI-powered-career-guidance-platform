export declare const ADSENSE_CLIENT: string;
export declare const PRIMARY_PRODUCTION_HOSTS: Set<string>;
export declare const EEA_UK_CH_REGIONS: string[];
export declare const AD_ALLOWED_EXACT: Set<string>;
export declare const AD_ALLOWED_EXAMS: Set<string>;
export declare const AD_ALLOWED_CAREERS: Set<string>;
export declare const AD_ALLOWED_GUIDES: Set<string>;

export interface AdAllowOptions {
  noindex?: boolean;
  apiUnavailable?: boolean;
  isErrorPage?: boolean;
}

export declare function normalizePath(inputUrl: string): string;
export declare function isPrimaryProductionHost(hostname?: string): boolean;
export declare function isAdsenseBuildEnabled(envObj?: Record<string, unknown>): boolean;
export declare function buildStaticAdsenseScriptTag(client?: string): string;
export declare function isAdAllowedPath(inputUrl: string, options?: AdAllowOptions): boolean;
export declare function isAdsEnabledFromEnv(envObj?: Record<string, unknown>): boolean;
