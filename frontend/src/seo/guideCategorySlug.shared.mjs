/**
 * Shared Guide Category Slug helper.
 * Used identically across React UI pages, seoConfig, entry-server, and postbuild.js
 * so category URLs never diverge into %20-encoded 404s.
 */
export const GUIDE_CATEGORIES = [
  {
    name: 'Choosing a Stream and Career',
    slug: 'choosing-a-stream-and-career',
    description: 'Guides on choosing Class 11–12 streams, PCM vs PCB vs PCMB, and commerce careers after Class 12 in India.'
  },
  {
    name: 'College Selection',
    slug: 'college-selection',
    description: 'Guides on NIRF rankings, campus placement reality, JoSAA cutoff trends, NEET counselling quotas, and shortlisting Indian colleges.'
  },
  {
    name: 'Job Search & Career Launch',
    slug: 'job-search-and-career-launch',
    description: 'Guides on fresher resumes, LinkedIn profiles, first internships, and structured campus placement preparation.'
  }
];

export function slugifyGuideCategory(category) {
  return String(category || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function resolveGuideCategory(slugOrName, categories) {
  const raw = String(slugOrName || '').trim();
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  const normalizedTarget = slugifyGuideCategory(decoded);
  const candidateNames = Array.isArray(categories) && categories.length > 0
    ? categories
    : GUIDE_CATEGORIES.map((c) => c.name);

  for (const name of candidateNames) {
    if (
      name.toLowerCase() === decoded.toLowerCase() ||
      slugifyGuideCategory(name) === normalizedTarget
    ) {
      const meta = GUIDE_CATEGORIES.find((c) => c.name === name);
      return {
        name,
        slug: slugifyGuideCategory(name),
        description: meta?.description || `Practical, unbiased guides on ${name} for Indian students.`
      };
    }
  }
  return null;
}
