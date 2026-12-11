export const PUBLICATION_STAGE: {
  readonly APPROVED_PUBLIC_INDEXED: 'approved_public_indexed';
  readonly PUBLISHED_AWAITING_SITEMAP: 'published_awaiting_sitemap';
  readonly AWAITING_EDITORIAL_VERIFICATION: 'awaiting_editorial_verification';
  readonly PREVIEW_ONLY: 'preview_only';
  readonly INTENTIONALLY_NOINDEX: 'intentionally_noindex';
};

export const CANDIDATE_NEW_EXAM_HUB_PATHS: Set<string>;
export const EDITORIAL_HOLD_PATHS: Set<string>;
export const PREVIEW_ONLY_PATHS: Set<string>;

export function normalizePolicyPath(p: string): string;
export function getPublicationPolicyForPath(
  routePath: string,
  options?: {
    isInDefaultSitemap?: boolean;
    isIntentionalNoindex?: boolean;
    allowSitemapExpansion?: boolean;
  }
): {
  path: string;
  stage: string;
  robots: string;
  allowSitemapInclusion: boolean;
};
