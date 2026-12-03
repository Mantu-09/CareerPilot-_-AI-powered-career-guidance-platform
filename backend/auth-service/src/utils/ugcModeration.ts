/**
 * Lightweight UGC spam/profanity guard & report payload validator.
 * Used across feedback, tutor reviews, paper requests, and moderation report endpoints.
 */

// Conservative hard-profanity and obvious spam phrases only (avoids false positives on law/economics terms).
const BLOCKED_TERMS_RE =
  /\b(fuck\w*|shit\w*|bitch\w*|asshole\w*|bastard\w*|dickhead\w*|porn\w*|xxx|casino|viagra|cialis|crypto\s*giveaway|whatsapp\s*loan|free\s*followers|buy\s*backlinks)\b/i;

const REPEATED_CHAR_RE = /(.)\1{9,}/;
const URL_RE = /https?:\/\/\S+|www\.\S+/gi;

export interface UgcValidationResult {
  ok: boolean;
  reason?: string;
}

export function validateUgcText(
  text: unknown,
  fieldName = 'content',
  options: { minLength?: number; maxUrls?: number } = {}
): UgcValidationResult {
  if (typeof text !== 'string') {
    return { ok: false, reason: `${fieldName} must be text.` };
  }

  const trimmed = text.trim();
  const minLength = options.minLength ?? 3;
  if (trimmed.length < minLength) {
    return {
      ok: false,
      reason: `${fieldName} must be at least ${minLength} characters.`,
    };
  }

  if (BLOCKED_TERMS_RE.test(trimmed)) {
    return {
      ok: false,
      reason: `${fieldName} contains disallowed or abusive language.`,
    };
  }

  if (REPEATED_CHAR_RE.test(trimmed)) {
    return {
      ok: false,
      reason: `${fieldName} appears to contain repetitive spam characters.`,
    };
  }

  const maxUrls = options.maxUrls ?? 2;
  const urls = trimmed.match(URL_RE) || [];
  if (urls.length > maxUrls) {
    return {
      ok: false,
      reason: `${fieldName} contains too many external links.`,
    };
  }

  return { ok: true };
}

export const ALLOWED_REPORT_REASONS = [
  'copyright',
  'inaccurate',
  'spam',
  'abuse',
  'other',
] as const;

export type ReportReason = (typeof ALLOWED_REPORT_REASONS)[number];

export function normalizeReportPayload(body: Record<string, unknown> = {}): {
  ok: boolean;
  reason?: ReportReason;
  details?: string;
  error?: string;
} {
  const rawReason = String(body.reason || 'other').toLowerCase().trim();
  const reason: ReportReason = (ALLOWED_REPORT_REASONS as readonly string[]).includes(rawReason)
    ? (rawReason as ReportReason)
    : 'other';

  const details = typeof body.details === 'string' ? body.details.trim().slice(0, 500) : '';
  if (details) {
    const check = validateUgcText(details, 'report details', { minLength: 3, maxUrls: 1 });
    if (!check.ok) {
      return { ok: false, error: check.reason };
    }
  }

  return { ok: true, reason, details };
}
