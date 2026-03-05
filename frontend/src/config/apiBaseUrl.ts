const LOCAL_API_BASE_URL = 'http://localhost:3001';
const PROD_API_BASE_URL = 'https://careerpilot-api-kxxk.onrender.com';

const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

const isLocalHost = (host: string): boolean =>
  host === 'localhost' || host === '127.0.0.1' || host === '::1';

export const getApiBaseUrl = (): string => {
  const envUrl = process.env.REACT_APP_API_URL?.trim();
  if (envUrl) return trimTrailingSlash(envUrl);

  if (typeof window !== 'undefined' && isLocalHost(window.location.hostname)) {
    return LOCAL_API_BASE_URL;
  }

  return PROD_API_BASE_URL;
};

export const API_BASE_URL = getApiBaseUrl();
