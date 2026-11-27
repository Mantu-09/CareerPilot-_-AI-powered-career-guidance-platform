export declare const ADSENSE_CLIENT: string;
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

export declare function isAdAllowedPath(inputUrl: string, options?: AdAllowOptions): boolean;

declare const allowList: {
  ADSENSE_CLIENT: string;
  EEA_UK_CH_REGIONS: string[];
  AD_ALLOWED_EXACT: Set<string>;
  AD_ALLOWED_EXAMS: Set<string>;
  AD_ALLOWED_CAREERS: Set<string>;
  AD_ALLOWED_GUIDES: Set<string>;
  isAdAllowedPath: typeof isAdAllowedPath;
};

export default allowList;
