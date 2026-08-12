const LOCAL_API_BASE_URL = 'http://localhost:3001';
const PROD_API_BASE_URL = 'https://careerpilot-apii.onrender.com';

// Accommodation service runs on a SEPARATE service on Render
const LOCAL_ACCOM_BASE_URL = 'http://localhost:3009/api/v1/accommodation';
const PROD_ACCOM_BASE_URL = 'https://careerpilot-ai-powered-career-guidance.onrender.com/api/v1/accommodation';

// AI service — runs on the same Render service as accommodation (careerpilot-ai-powered-career-guidance)
const LOCAL_AI_BASE_URL = 'http://localhost:3013/api/v1/ai';
const PROD_AI_BASE_URL = 'https://careerpilot-ai-powered-career-guidance.onrender.com/api/v1/ai';

// Papers service — proxied through auth-service (careerpilot-apii.onrender.com)
// When careerpilot-papers-service is eventually created on Render, set REACT_APP_PAPERS_API_URL
const LOCAL_PAPERS_BASE_URL = 'http://localhost:3012/api';
const PROD_PAPERS_BASE_URL = 'https://careerpilot-apii.onrender.com/api';

// Assessment service
const LOCAL_ASSESSMENT_BASE_URL = 'http://localhost:3003/api/v1/assessment';
const PROD_ASSESSMENT_BASE_URL = 'https://careerpilot-apii.onrender.com/api/v1/assessment';

const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

const isLocalHost = (host: string): boolean =>
  host === 'localhost' || host === '127.0.0.1' || host === '::1';

export const getApiBaseUrl = (): string => {
  // Local development — always use localhost
  if (typeof window !== 'undefined' && isLocalHost(window.location.hostname)) {
    return LOCAL_API_BASE_URL;
  }

  // Production — use env var if set, otherwise fallback to Render URL
  const envUrl = process.env.REACT_APP_API_URL?.trim();
  if (envUrl) return trimTrailingSlash(envUrl);

  return PROD_API_BASE_URL;
};

export const getAccomApiBaseUrl = (): string => {
  if (typeof window !== 'undefined' && isLocalHost(window.location.hostname)) {
    return LOCAL_ACCOM_BASE_URL;
  }
  const envUrl = process.env.REACT_APP_ACCOMMODATION_API_URL?.trim();
  if (envUrl) return trimTrailingSlash(envUrl);
  return PROD_ACCOM_BASE_URL;
};

export const getPapersApiBaseUrl = (): string => {
  if (typeof window !== 'undefined' && isLocalHost(window.location.hostname)) {
    return LOCAL_PAPERS_BASE_URL;
  }
  const envUrl = process.env.REACT_APP_PAPERS_API_URL?.trim();
  if (envUrl) return trimTrailingSlash(envUrl);
  return PROD_PAPERS_BASE_URL;
};

export const getAssessmentApiBaseUrl = (): string => {
  if (typeof window !== 'undefined' && isLocalHost(window.location.hostname)) {
    return LOCAL_ASSESSMENT_BASE_URL;
  }
  const envUrl = process.env.REACT_APP_ASSESSMENT_API_URL?.trim();
  if (envUrl) return trimTrailingSlash(envUrl);
  return PROD_ASSESSMENT_BASE_URL;
};

export const getAiApiBaseUrl = (): string => {
  if (typeof window !== 'undefined' && isLocalHost(window.location.hostname)) {
    return LOCAL_AI_BASE_URL;
  }
  const envUrl = process.env.REACT_APP_AI_API_URL?.trim();
  if (envUrl) return trimTrailingSlash(envUrl);
  return PROD_AI_BASE_URL;
};

export const API_BASE_URL = getApiBaseUrl();
export const ACCOM_API_BASE_URL = getAccomApiBaseUrl();
export const PAPERS_API_BASE_URL = getPapersApiBaseUrl();
export const ASSESSMENT_API_BASE_URL = getAssessmentApiBaseUrl();
export const AI_API_BASE_URL = getAiApiBaseUrl();

// Notes service — Handwritten Notes module (port 3015 locally)
const LOCAL_NOTES_BASE_URL = 'http://localhost:3015/api/notes';
const PROD_NOTES_BASE_URL  = 'https://careerpilot-ai-powered-career-guidance.onrender.com/api/notes';

export const getNotesApiBaseUrl = (): string => {
  if (typeof window !== 'undefined' && isLocalHost(window.location.hostname)) {
    return LOCAL_NOTES_BASE_URL;
  }
  const envUrl = process.env.REACT_APP_NOTES_API_URL?.trim();
  if (envUrl) return trimTrailingSlash(envUrl);
  return PROD_NOTES_BASE_URL;
};

export const NOTES_API_BASE_URL = getNotesApiBaseUrl();
