/**
 * Coherent Publication & Sitemap Release Policy (Single Source of Truth)
 *
 * Explicitly separates:
 * - approved_public_indexed: Production public indexable pages included in baseline 54-URL sitemap.xml
 * - published_awaiting_sitemap: Editorial-verified, ad-free, HTTP-200 new pages allowed to emit index, follow
 *   and queued for owner-authorized sitemap expansion (ALLOW_SITEMAP_EXPANSION=true -> 63 URLs)
 * - awaiting_editorial_verification: Draft/unverified pages (strictly noindex, follow; never enters sitemap)
 * - preview_only: Non-production preview/staging pages (strictly noindex, nofollow; never enters sitemap)
 * - intentionally_noindex: Auth, dashboards, thin/reversible filters, and 71,023 incomplete college stubs
 *
 * NEVER rely on sitemap exclusion alone as an indexability control.
 */

export const PUBLICATION_STAGE = {
  APPROVED_PUBLIC_INDEXED: 'approved_public_indexed',
  PUBLISHED_AWAITING_SITEMAP: 'published_awaiting_sitemap',
  AWAITING_EDITORIAL_VERIFICATION: 'awaiting_editorial_verification',
  PREVIEW_ONLY: 'preview_only',
  INTENTIONALLY_NOINDEX: 'intentionally_noindex',
};

export const CANDIDATE_NEW_EXAM_HUB_PATHS = new Set([
  '/exams/cuet-pg',
  '/exams/mht-cet',
  '/exams/viteee',
  '/exams/xat',
  '/exams/cbse-boards',
  '/exams/comedk',
  '/exams/iit-jam',
  '/exams/cmat',
  '/exams/ailet',
]);

export const EDITORIAL_HOLD_PATHS = new Set([]);
export const PREVIEW_ONLY_PATHS = new Set([]);

export function normalizePolicyPath(p) {
  const s = String(p || '/').trim().split('?')[0].split('#')[0];
  return s === '/' ? '/' : s.replace(/\/+$/, '');
}

export function getPublicationPolicyForPath(routePath, {
  isInDefaultSitemap = false,
  isIntentionalNoindex = false,
  allowSitemapExpansion = false,
} = {}) {
  const clean = normalizePolicyPath(routePath);

  if (PREVIEW_ONLY_PATHS.has(clean)) {
    return {
      path: clean,
      stage: PUBLICATION_STAGE.PREVIEW_ONLY,
      robots: 'noindex, nofollow',
      allowSitemapInclusion: false,
    };
  }

  if (EDITORIAL_HOLD_PATHS.has(clean)) {
    return {
      path: clean,
      stage: PUBLICATION_STAGE.AWAITING_EDITORIAL_VERIFICATION,
      robots: 'noindex, follow',
      allowSitemapInclusion: false,
    };
  }

  if (isIntentionalNoindex) {
    return {
      path: clean,
      stage: PUBLICATION_STAGE.INTENTIONALLY_NOINDEX,
      robots: 'noindex, follow',
      allowSitemapInclusion: false,
    };
  }

  if (CANDIDATE_NEW_EXAM_HUB_PATHS.has(clean)) {
    return {
      path: clean,
      stage: PUBLICATION_STAGE.PUBLISHED_AWAITING_SITEMAP,
      robots: 'index, follow',
      allowSitemapInclusion: Boolean(allowSitemapExpansion),
    };
  }

  if (isInDefaultSitemap) {
    return {
      path: clean,
      stage: PUBLICATION_STAGE.APPROVED_PUBLIC_INDEXED,
      robots: 'index, follow',
      allowSitemapInclusion: true,
    };
  }

  return {
    path: clean,
    stage: PUBLICATION_STAGE.INTENTIONALLY_NOINDEX,
    robots: 'noindex, follow',
    allowSitemapInclusion: false,
  };
}
