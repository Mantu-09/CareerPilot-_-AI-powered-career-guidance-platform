// ─── CareerPilot API Base URL Configuration ──────────────────────────────────
// ALL services are embedded in the single unified backend: careerpilot-apii.onrender.com
// DO NOT add per-service env var overrides for production — they caused stale
// Render env vars to point to dead old services (careerpilot-ai-powered-career-guidance etc.)
// Updated: 2026-09-08

const UNIFIED_PROD_BASE = 'https://careerpilot-apii.onrender.com';

const isLocalHost = (host: string): boolean =>
  host === 'localhost' || host === '127.0.0.1' || host === '::1';

const isProd = (): boolean =>
  typeof window !== 'undefined' && !isLocalHost(window.location.hostname);

const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

// ─── Auth / Main ─────────────────────────────────────────────────────────────
export const getApiBaseUrl = (): string => {
  if (!isProd()) return 'http://localhost:3001';
  // Respect env var ONLY in local dev (env var is not set on Render for this)
  const envUrl = process.env.REACT_APP_API_URL?.trim();
  if (envUrl && !isProd()) return trimTrailingSlash(envUrl);
  return UNIFIED_PROD_BASE;
};

// ─── Accommodation (RentMate) ─────────────────────────────────────────────────
// Hard-wired to the unified backend — do NOT use REACT_APP_ACCOMMODATION_API_URL
// in production (Render still had it pointing to the old dead service).
export const getAccomApiBaseUrl = (): string => {
  if (!isProd()) return 'http://localhost:3001/api/v1/accommodation';
  return `${UNIFIED_PROD_BASE}/api/v1/accommodation`;
};

// ─── Papers ───────────────────────────────────────────────────────────────────
export const getPapersApiBaseUrl = (): string => {
  if (!isProd()) return 'http://localhost:3001/api';
  return `${UNIFIED_PROD_BASE}/api`;
};

// ─── Assessment ───────────────────────────────────────────────────────────────
export const getAssessmentApiBaseUrl = (): string => {
  if (!isProd()) return 'http://localhost:3001/api/v1/assessment';
  return `${UNIFIED_PROD_BASE}/api/v1/assessment`;
};

// ─── AI ───────────────────────────────────────────────────────────────────────
// Hard-wired — do NOT use REACT_APP_AI_API_URL in production.
export const getAiApiBaseUrl = (): string => {
  if (!isProd()) return 'http://localhost:3001/api/v1/ai';
  return `${UNIFIED_PROD_BASE}/api/v1/ai`;
};

// ─── Notes ───────────────────────────────────────────────────────────────────
// Hard-wired — do NOT use REACT_APP_NOTES_API_URL in production.
export const getNotesApiBaseUrl = (): string => {
  if (!isProd()) return 'http://localhost:3001/api/notes';
  return `${UNIFIED_PROD_BASE}/api/notes`;
};

// ─── Exported constants (evaluated once at module load) ───────────────────────
export const API_BASE_URL        = getApiBaseUrl();
export const ACCOM_API_BASE_URL  = getAccomApiBaseUrl();
export const PAPERS_API_BASE_URL = getPapersApiBaseUrl();
export const ASSESSMENT_API_BASE_URL = getAssessmentApiBaseUrl();
export const AI_API_BASE_URL     = getAiApiBaseUrl();
export const NOTES_API_BASE_URL  = getNotesApiBaseUrl();
