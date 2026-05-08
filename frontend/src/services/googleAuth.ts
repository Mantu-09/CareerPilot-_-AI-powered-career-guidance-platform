/**
 * Google Sign-In Service
 * ──────────────────────
 * Uses popup flow with same-origin authDomain (no COOP issues).
 *
 * HOW IT WORKS:
 *   - authDomain is set to careerpilot.software (our domain)
 *   - Vercel proxies /__/auth/* to Firebase's auth handler
 *   - This makes the popup same-origin → no COOP blocking
 *   - Firebase popup works perfectly
 *
 * Flow:
 *   1. User clicks "Sign in with Google"
 *   2. Popup opens (same-origin, no COOP issues)
 *   3. User picks Google account → popup returns credential
 *   4. We force-refresh the Firebase ID token
 *   5. POST /api/v1/auth/google → backend verifies, returns our JWT
 *   6. App stores JWT like normal login
 */

import { getFirebaseAuth, getGoogleProvider } from '../config/firebase';
import { API_BASE_URL } from '../config/apiBaseUrl';

export interface GoogleLoginResult {
  success: boolean;
  error?: string;
  redirecting?: boolean;
  data?: {
    token: string;
    refreshToken: string;
    user: any;
    isNewUser: boolean;
  };
}

/**
 * Exchange a Firebase UserCredential for our backend JWT.
 */
async function exchangeFirebaseCredential(credential: any): Promise<GoogleLoginResult> {
  const firebaseUser = credential.user;
  // Force-refresh to get a guaranteed-fresh token
  const idToken = await firebaseUser.getIdToken(true);

  const response = await fetch(`${API_BASE_URL}/api/v1/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });

  const data = await response.json();

  if (response.ok && data.success) {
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

  return { success: false, error: data.message || 'Google sign-in failed on server' };
}

/**
 * Trigger Google Sign-In via popup (same-origin, no COOP issues).
 */
export const signInWithGoogle = async (): Promise<GoogleLoginResult> => {
  try {
    const { auth } = await getFirebaseAuth();
    const googleProvider = await getGoogleProvider();
    const { signInWithPopup } = await import('firebase/auth');

    const result = await signInWithPopup(auth, googleProvider);
    return await exchangeFirebaseCredential(result);
  } catch (err: any) {
    // Domain not authorized in Firebase Console
    if (
      err.code === 'auth/unauthorized-domain' ||
      err.code === 'auth/operation-not-supported-in-this-environment'
    ) {
      console.error('Google sign-in blocked:', err.code);
      return {
        success: false,
        error: 'Google sign-in is temporarily unavailable. Please use email/password.',
      };
    }

    if (err.code === 'auth/internal-error') {
      return { success: false, error: 'Google sign-in encountered an error. Please try again.' };
    }

    // User closed the popup — not an error, just cancelled
    if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/user-cancelled') {
      return { success: false, error: '' };
    }

    if (err.code === 'auth/cancelled-popup-request') {
      return { success: false, error: '' };
    }

    if (err.code === 'auth/popup-blocked') {
      return { success: false, error: 'Popup was blocked by your browser. Please allow popups for this site.' };
    }

    if (err.code === 'auth/network-request-failed') {
      return { success: false, error: 'Network error. Please check your internet connection.' };
    }

    console.error('Google sign-in error:', err);
    return { success: false, error: err.message || 'Google sign-in failed' };
  }
};

/**
 * Handle redirect result (kept for backward compatibility).
 * With the same-origin popup approach, this is rarely needed.
 */
export const handleGoogleRedirectResult = async (): Promise<GoogleLoginResult | null> => {
  try {
    const pending = sessionStorage.getItem('google_auth_redirect');
    if (!pending) return null;

    sessionStorage.removeItem('google_auth_redirect');

    const { auth } = await getFirebaseAuth();
    const { getRedirectResult } = await import('firebase/auth');

    const result = await getRedirectResult(auth);
    if (!result) return null;

    return await exchangeFirebaseCredential(result);
  } catch (err: any) {
    console.error('Google redirect result error:', err);
    sessionStorage.removeItem('google_auth_redirect');
    return { success: false, error: err.message || 'Google sign-in failed after redirect' };
  }
};

const googleAuthService = { signInWithGoogle, handleGoogleRedirectResult };
export default googleAuthService;
