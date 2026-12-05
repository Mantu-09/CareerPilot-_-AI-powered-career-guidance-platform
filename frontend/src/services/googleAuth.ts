/**
 * Google Sign-In Service — DEBUG VERSION
 * Shows exact error details in UI to diagnose the issue.
 */

import { getFirebaseAuth, getGoogleProvider } from '../config/firebase';
import { API_BASE_URL } from '../config/apiBaseUrl';

export interface GoogleLoginResult {
  success: boolean;
  error?: string;
  requiresAgeConfirmation?: boolean;
  pendingIdToken?: string;
  data?: {
    token: string;
    refreshToken: string;
    user: any;
    isNewUser: boolean;
  };
}

export async function exchangeFirebaseIdToken(
  idToken: string,
  options?: { ageConfirmed?: boolean }
): Promise<GoogleLoginResult> {
  console.log('[GoogleAuth] Step 4: Got ID token, sending to backend...');

  const url = `${API_BASE_URL}/api/v1/auth/google`;
  console.log('[GoogleAuth] Backend URL:', url);

  const payload: { idToken: string; ageConfirmed?: boolean } = { idToken };
  if (options?.ageConfirmed) {
    payload.ageConfirmed = true;
  }

  const response = await fetch(url, {
    method: 'POST',
    credentials: 'include',                        // required for HttpOnly cookie defense-in-depth
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  console.log('[GoogleAuth] Step 5: Backend response:', response.status, data.success);
  console.log('[GoogleAuth] Has token:', !!data.data?.token, '| Has refreshToken:', !!data.data?.refreshToken);

  if (response.ok && data.success) {
    if (!data.data?.refreshToken) {
      console.error('[GoogleAuth] ⚠️  Backend did NOT return refreshToken — session will NOT persist across reloads!');
    }
    return {
      success: true,
      data: {
        token: data.data.token,
        refreshToken: data.data.refreshToken,
        user: data.data.user,
        isNewUser: data.data.isNewUser || false,
      },
    };
  }

  if (data?.requiresAgeConfirmation || data?.code === 'AGE_CONFIRMATION_REQUIRED') {
    return {
      success: false,
      requiresAgeConfirmation: true,
      pendingIdToken: idToken,
      error: data.message || 'Please confirm you are 16 years of age or older to create an account.',
    };
  }

  return { success: false, error: `Backend error (${response.status}): ${data.message || 'Unknown'}` };
}

async function exchangeFirebaseCredential(
  credential: any,
  options?: { ageConfirmed?: boolean }
): Promise<GoogleLoginResult> {
  const firebaseUser = credential.user;
  console.log('[GoogleAuth] Step 3: Got Firebase user, getting ID token...');
  const idToken = await firebaseUser.getIdToken(true);
  return exchangeFirebaseIdToken(idToken, options);
}

export const signInWithGoogle = async (options?: { ageConfirmed?: boolean; pendingIdToken?: string }): Promise<GoogleLoginResult> => {
  try {
    if (options?.pendingIdToken) {
      return await exchangeFirebaseIdToken(options.pendingIdToken, { ageConfirmed: options.ageConfirmed });
    }
    console.log('[GoogleAuth] Step 1: Loading Firebase...');
    const { auth } = await getFirebaseAuth();
    const googleProvider = await getGoogleProvider();
    const { signInWithPopup } = await import('firebase/auth');

    console.log('[GoogleAuth] Step 2: Opening popup...');
    console.log('[GoogleAuth] authDomain:', (auth as any).config?.authDomain);
    
    const result = await signInWithPopup(auth, googleProvider);
    console.log('[GoogleAuth] Step 2b: Popup returned, user:', result.user?.email);
    
    return await exchangeFirebaseCredential(result, options);
  } catch (err: any) {
    const code = err.code || 'NO_CODE';
    const msg = err.message || 'NO_MESSAGE';
    
    // Log the FULL error for debugging
    console.error('[GoogleAuth] FULL ERROR:', { code, message: msg, err });

    if (code === 'auth/popup-closed-by-user' || code === 'auth/user-cancelled' || code === 'auth/cancelled-popup-request') {
      return { success: false, error: '' };
    }

    if (code === 'auth/popup-blocked') {
      return { success: false, error: 'Popup blocked by browser. Please allow popups for this site.' };
    }

    if (code === 'auth/unauthorized-domain') {
      return { success: false, error: `Domain not authorized: ${window.location.hostname}. Add it in Firebase Console > Auth > Settings > Authorized domains.` };
    }

    if (code === 'auth/network-request-failed') {
      return { success: false, error: 'Network error. Check your internet connection.' };
    }

    // SHOW THE REAL ERROR instead of hiding it
    return { success: false, error: `[DEBUG] Firebase error: ${code} — ${msg}` };
  }
};

export const handleGoogleRedirectResult = async (): Promise<GoogleLoginResult | null> => {
  return null;
};

const googleAuthService = { signInWithGoogle, handleGoogleRedirectResult };
export default googleAuthService;
