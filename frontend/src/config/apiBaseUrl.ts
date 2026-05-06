const LOCAL_API_BASE_URL = 'http://localhost:3001';
// Use Render URL directly — api.careerpilot.software SSL is broken
const PROD_API_BASE_URL = 'https://careerpilot-apii.onrender.com';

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

export const API_BASE_URL = getApiBaseUrl();

