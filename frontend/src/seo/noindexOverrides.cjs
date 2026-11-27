/**
 * Single source-of-truth toggle per URL dropped from sitemap.xml during the AdSense audit.
 * Flipping any entry from `true` -> `false` reverses BOTH `noindex` directives (build + client)
 * and restores the URL to sitemap.xml on next build.
 */
const REVERSIBLE_NOINDEX_FLAGS = {
  '/paper-requests': true,
  '/feedback': true,
  '/papers/jee-advanced-2024': true,
  '/papers/gate-cs-2025': true,
  '/papers/upsc-prelims-2025': true,
  '/papers/neet-ug-2025': true,
  '/colleges/data-and-methods': true,
};

function isReversibleNoindex(pathname) {
  const clean = String(pathname || '/').replace(/\/+$/, '') || '/';
  return Boolean(REVERSIBLE_NOINDEX_FLAGS[clean]);
}

function getReversibleRobotsDirective(pathname) {
  return isReversibleNoindex(pathname) ? 'noindex, follow' : 'index, follow';
}

module.exports = {
  REVERSIBLE_NOINDEX_FLAGS,
  isReversibleNoindex,
  getReversibleRobotsDirective,
};
