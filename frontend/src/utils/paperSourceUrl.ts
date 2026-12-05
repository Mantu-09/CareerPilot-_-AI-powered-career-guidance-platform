/**
 * Shared validation & conducting-body official source mapping for /papers & paper cards.
 *
 * Ensures placeholder / demo URLs (orimi.com, w3.org, example.com, dummy/test PDFs)
 * are NEVER rendered as live PDF links across any component or modal.
 */

const PLACEHOLDER_HOST_PATTERN = /(^|\.)(orimi\.com|w3\.org|example\.com|example\.org|example\.net|localhost|127\.0\.0\.1)$/i;
const PLACEHOLDER_PATH_OR_SUBSTRING = [
  'pdf-test.pdf',
  'dummy.pdf',
  'sample.pdf',
  'test.pdf',
  'wcag21/techniques/pdf',
  '/placeholder',
];

export interface OfficialPaperSource {
  authority: string;
  url: string;
  label: string;
  isInternal: boolean;
}

/**
 * Returns true if the candidate URL is missing, unsafe, or matches the placeholder PDF denylist.
 */
export function isPlaceholderPdfUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (!trimmed || trimmed === '#') return true;

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:')) return true;
  for (const token of PLACEHOLDER_PATH_OR_SUBSTRING) {
    if (lower.includes(token)) return true;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return true;
    if (PLACEHOLDER_HOST_PATTERN.test(parsed.hostname)) return true;
  } catch {
    return true;
  }

  return false;
}

export interface PaperLike {
  title?: string | null;
  fileUrl?: string | null;
  solutionUrl?: string | null;
  languageEnUrl?: string | null;
  languageHiUrl?: string | null;
  solutionEnUrl?: string | null;
  solutionHiUrl?: string | null;
  hasSolution?: boolean;
  examType?: { name?: string | null; slug?: string | null } | null;
  board?: { name?: string | null; shortName?: string | null } | null;
}

/** Returns a verified, non-placeholder PDF URL for the requested language, or null. */
export function getVerifiedPaperPdfUrl(paper: PaperLike, lang: 'en' | 'hi' = 'en'): string | null {
  const candidates =
    lang === 'hi'
      ? [paper.languageHiUrl]
      : [paper.languageEnUrl, paper.fileUrl];
  for (const candidate of candidates) {
    if (candidate && !isPlaceholderPdfUrl(candidate)) {
      return candidate.trim();
    }
  }
  return null;
}

/** Returns a verified, non-placeholder solution URL if present, or null. */
export function getVerifiedSolutionUrl(paper: PaperLike, lang: 'en' | 'hi' = 'en'): string | null {
  if (paper.hasSolution === false) return null;
  const candidates =
    lang === 'hi'
      ? [paper.solutionHiUrl, paper.solutionEnUrl, paper.solutionUrl]
      : [paper.solutionEnUrl, paper.solutionUrl];
  for (const candidate of candidates) {
    if (candidate && !isPlaceholderPdfUrl(candidate)) {
      return candidate.trim();
    }
  }
  return null;
}

export function hasVerifiedPaperPdf(paper: PaperLike): boolean {
  return Boolean(getVerifiedPaperPdfUrl(paper, 'en'));
}

export function hasVerifiedHindiPdf(paper: PaperLike): boolean {
  return Boolean(getVerifiedPaperPdfUrl(paper, 'hi'));
}

export function hasVerifiedSolution(paper: PaperLike): boolean {
  return Boolean(getVerifiedSolutionUrl(paper, 'en'));
}

/**
 * Official conducting-body archive / portal URLs grounded strictly in docs/adsense/VERIFICATION-LOG.md
 * and verified statutory portals indexed across CareerPilot.
 */
const CONDUCTING_BODY_SOURCES: Array<{ pattern: RegExp; source: OfficialPaperSource }> = [
  {
    pattern: /jee[\s_-]*adv/i,
    source: {
      authority: 'IIT Joint Admission Board (JEE Advanced)',
      url: 'https://jeeadv.ac.in/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /jee[\s_-]*main|\bjee\b/i,
    source: {
      authority: 'NTA (jeemain.nta.nic.in)',
      url: 'https://jeemain.nta.nic.in/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\bneet\b/i,
    source: {
      authority: 'NTA NEET (neet.nta.nic.in)',
      url: 'https://neet.nta.nic.in/public-notices/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\bgate\b/i,
    source: {
      authority: 'GATE Official Portal (IIT)',
      url: 'https://gate2027.iitm.ac.in/question_paper_pattern',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\bcat\b/i,
    source: {
      authority: 'IIM CAT Portal (iimcat.ac.in)',
      url: 'https://iimcat.ac.in/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\bupsc\b|civil\s+services/i,
    source: {
      authority: 'UPSC Official Portal (upsc.gov.in)',
      url: 'https://www.upsc.gov.in/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\bcuet\b/i,
    source: {
      authority: 'NTA CUET (cuet.nta.nic.in)',
      url: 'https://cuet.nta.nic.in/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\bclat\b/i,
    source: {
      authority: 'Consortium of NLUs',
      url: 'https://consortiumofnlus.ac.in/clat-2027/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\bbitsat\b/i,
    source: {
      authority: 'BITS Pilani Admissions',
      url: 'https://www.bits-pilani.ac.in/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\bssc\b/i,
    source: {
      authority: 'Staff Selection Commission (ssc.gov.in)',
      url: 'https://ssc.gov.in/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\baktu\b/i,
    source: {
      authority: 'AKTU Official Portal (aktu.ac.in)',
      url: 'https://aktu.ac.in/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\b(?:icse|isc|cisce)\b/i,
    source: {
      authority: 'CISCE Official Portal (cisce.org)',
      url: 'https://cisce.org/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\bnios\b/i,
    source: {
      authority: 'NIOS Official Portal (nios.ac.in)',
      url: 'https://www.nios.ac.in/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\bwbjee\b/i,
    source: {
      authority: 'WBJEEB Portal (wbjeeb.nic.in)',
      url: 'https://wbjeeb.nic.in/wbjee/',
      label: 'Official source',
      isInternal: false,
    },
  },
  {
    pattern: /\bcbse\b/i,
    source: {
      authority: 'CBSE Official Portal (cbse.gov.in)',
      url: 'https://www.cbse.gov.in/',
      label: 'Official source',
      isInternal: false,
    },
  },
];

export function getOfficialPaperSource(paper: PaperLike): OfficialPaperSource {
  const haystack = [
    paper.examType?.slug,
    paper.examType?.name,
    paper.board?.shortName,
    paper.board?.name,
    paper.title,
  ]
    .filter(Boolean)
    .join(' ');

  for (const entry of CONDUCTING_BODY_SOURCES) {
    if (entry.pattern.test(haystack)) {
      return entry.source;
    }
  }

  return {
    authority: 'Official Examination Portals Directory',
    url: '/exam-calendar',
    label: 'Official source',
    isInternal: true,
  };
}
