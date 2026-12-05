/**
 * Display-layer formatters and safety guards for public /jobs cards and modals.
 * Pure functions — never mutate stored job objects.
 */

const EMPLOYER_VOICE_PATTERN =
  /\b(we are|we['’]re|we have|we seek|we offer|we provide|we believe|we partner|our team|our company|our mission|our culture|our organization|our organisation|our clients|join us|join our|about us|who we are|why join|you will work with our|at [A-Z][A-Za-z0-9&. -]{1,30},?\s+we)\b/i;

const MAX_EXCERPT_CHARS = 300;

export interface JobDescriptionDisplay {
  isEmployerVoice: boolean;
  text: string;
  wasTruncated: boolean;
  showSourceNotice: boolean;
  sourceName: string;
  sourceUrl: string | null;
}

/**
 * Validates that an external application/company URL is a specific job or careers URL
 * rather than missing, malformed, or a bare domain homepage (e.g. "https://example.com/").
 */
export function isBareHomepageUrl(rawUrl?: string | null): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return true;
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return true;
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    return cleanPath.length === 0 && !parsed.search && !parsed.hash;
  } catch {
    return true;
  }
}

const TRACKING_QUERY_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'ref',
  'referralcode',
  'referral_code',
  'fbclid',
  'gclid',
]);

/**
 * Removes marketing/AI referral parameters (utm_*, ref, referralCode, etc.)
 * while preserving essential ATS job identifiers (e.g. gh_jid, jobId).
 */
export function sanitizeExternalJobUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const toDelete: string[] = [];
    parsed.searchParams.forEach((_v, key) => {
      if (TRACKING_QUERY_PARAMS.has(key.toLowerCase())) toDelete.push(key);
    });
    for (const k of toDelete) parsed.searchParams.delete(k);
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

/**
 * Returns a usable external application URL or null when missing / bare homepage.
 */
export function getSafeJobApplyUrl(applyLink?: string | null, companyWebsite?: string | null): string | null {
  for (const candidate of [applyLink, companyWebsite]) {
    if (!isBareHomepageUrl(candidate)) {
      return sanitizeExternalJobUrl(candidate);
    }
  }
  return null;
}

/**
 * Safe employer label when a listing is missing `company`.
 */
export function getSafeCompanyDisplay(company?: string | null): { hasCompany: boolean; label: string } {
  const trimmed = typeof company === 'string' ? company.trim() : '';
  return {
    hasCompany: trimmed.length > 0,
    label: trimmed || 'Employer name not listed',
  };
}

/**
 * Truncates text cleanly on a word boundary to at most `maxChars` characters.
 */
export function truncateExcerpt(raw: string, maxChars: number = MAX_EXCERPT_CHARS): { excerpt: string; wasTruncated: boolean } {
  const normalized = raw.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxChars) {
    return { excerpt: normalized, wasTruncated: false };
  }
  const budget = Math.max(20, maxChars - 1); // reserve 1 char for ellipsis
  let slice = normalized.slice(0, budget);
  const lastSpace = slice.lastIndexOf(' ');
  if (lastSpace > budget * 0.6) {
    slice = slice.slice(0, lastSpace);
  }
  return {
    excerpt: `${slice.trimEnd()}…`,
    wasTruncated: true,
  };
}

function getSourceHostLabel(url?: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./i, '');
  } catch {
    return null;
  }
}

/**
 * Computes safe display representation for a job description without altering `rawDescription`.
 * Descriptions written in employer voice render a max ~300-character excerpt paired with
 * explicit source attribution ("Read the full description at the source").
 */
export function getJobDescriptionDisplay(
  rawDescription?: string | null,
  company?: string | null,
  applyLink?: string | null,
  companyWebsite?: string | null,
): JobDescriptionDisplay | null {
  const text = typeof rawDescription === 'string' ? rawDescription.trim() : '';
  if (!text) return null;

  const isEmployerVoice = EMPLOYER_VOICE_PATTERN.test(text);
  const safeApplyUrl = getSafeJobApplyUrl(applyLink, companyWebsite);
  const cleanCompany = typeof company === 'string' ? company.trim() : '';
  const sourceName = cleanCompany || getSourceHostLabel(safeApplyUrl || applyLink || companyWebsite) || 'the employer career portal';

  if (!isEmployerVoice) {
    return {
      isEmployerVoice: false,
      text,
      wasTruncated: false,
      showSourceNotice: false,
      sourceName,
      sourceUrl: safeApplyUrl,
    };
  }

  const { excerpt, wasTruncated } = truncateExcerpt(text, MAX_EXCERPT_CHARS);
  return {
    isEmployerVoice: true,
    text: excerpt,
    wasTruncated,
    showSourceNotice: true,
    sourceName,
    sourceUrl: safeApplyUrl,
  };
}
