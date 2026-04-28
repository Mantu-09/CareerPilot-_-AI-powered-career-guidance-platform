import React from 'react';

/**
 * OnPageSEOBlock — DISABLED
 * 
 * Previously this component injected hidden H1/H2 tags with `sr-only aria-hidden="true"`.
 * This is a cloaking technique that Google penalizes. Hidden headings that differ from
 * visible page content are considered deceptive SEO.
 * 
 * SEO keywords are now properly placed in:
 * - Visible page headings (H1/H2 in each page component)
 * - Meta tags (via SEORouter + react-helmet-async)
 * - JSON-LD structured data (via schema generators)
 * - Internal links section (visible footer links)
 */
const OnPageSEOBlock: React.FC = () => {
  return null;
};

export default OnPageSEOBlock;

