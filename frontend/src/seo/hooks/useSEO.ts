/**
 * useSEO Hook
 * 
 * DEPRECATED: This hook previously performed direct DOM manipulation for SEO meta tags.
 * This conflicted with react-helmet-async used by SEORouter, causing race conditions.
 * 
 * All SEO metadata is now managed declaratively by SEORouter (src/seo/components/SEORouter.tsx)
 * which uses react-helmet-async to update title, meta, canonical, and JSON-LD per route.
 * 
 * This hook is kept as a no-op to avoid breaking existing page components that call it.
 * You can safely remove `useSEO()` calls from pages — they have no effect.
 */

import { SEOMetadata } from '../metadata/seoConfig';

export function useSEO(_metadata: SEOMetadata) {
  // No-op — SEORouter handles all meta tag updates via react-helmet-async.
  // Keeping this function to maintain backward compatibility with page components.
}

export default useSEO;

