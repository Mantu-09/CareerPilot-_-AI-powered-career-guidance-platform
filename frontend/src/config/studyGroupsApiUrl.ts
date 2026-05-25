const LOCAL_GROUPS_URL = 'http://localhost:3014';
// REST calls proxied through auth-service; Socket.io will need the dedicated service URL
const PROD_GROUPS_URL = process.env.REACT_APP_STUDY_GROUPS_API_URL || 'https://careerpilot-apii.onrender.com';

export function getStudyGroupsApiUrl(): string {
  if (typeof window !== 'undefined' && (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  )) {
    return LOCAL_GROUPS_URL;
  }
  return PROD_GROUPS_URL;
}

export const STUDY_GROUPS_API_URL = getStudyGroupsApiUrl();
