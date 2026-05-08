/**
 * Google Sign-In Service
 * ──────────────────────
 * Handles "Sign in with Google" via Firebase Auth.
 * Firebase SDK is loaded lazily — only when user triggers sign-in.
 *
 * Strategy: Use popup (works despite COOP warnings which are harmless).
 * Redirect is only used as a last-resort fallback when popup is genuinely blocked.
 *
 * Flow:
 *   1. User clicks "Sign in with Google"
 *   2. Popup opens → user picks Google account
 *   3. Firebase returns credential
 *   4. We get a Firebase ID token (force-refreshed for freshness)
 *   5. POST /api/v1/auth/google → backend verifies token, returns our JWT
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
  // Force-refresh the ID token to get a guaranteed-fresh token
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
 * Trigger Google Sign-In using popup.
 * The COOP "window.closed" warnings in the console are harmless and expected —
 * they don't prevent the sign-in from completing.
 *
 * Falls back to redirect ONLY when popup is genuinely blocked by the browser.
 */
export const signInWithGoogle = async (): Promise<GoogleLoginResult> => {
  try {
    const { auth } = await getFirebaseAuth();
    const googleProvider = await getGoogleProvider();
    const { signInWithPopup } = await import('firebase/auth');

    // Popup flow — works despite COOP warnings (they're harmless)
    const result = await signInWithPopup(auth, googleProvider);
    return await exchangeFirebaseCredential(result);
  } catch (err: any) {
    // Domain not authorized in Firebase Console
    if (
      err.code === 'auth/unauthorized-domain' ||
      err.code === 'auth/operation-not-supported-in-this-environment'
    ) {
      console.error('Google sign-in blocked: domain not authorized in Firebase Console.', err.code);
      return {
        success: false,
        error: 'Google sign-in is temporarily unavailable. Please use email/password to sign in.',
      };
    }

    // Internal Firebase error
    if (err.code === 'auth/internal-error') {
      console.error('Firebase internal error during Google sign-in:', err);
      return {
        success: false,
        error: 'Google sign-in encountered an error. Please try again.',
      };
    }

    // Popup was blocked / closed by user → fall back to redirect
    if (
      err.code === 'auth/popup-closed-by-user' ||
      err.code === 'auth/popup-blocked' ||
      err.code === 'auth/cancelled-popup-request'
    ) {
      // If user simply closed the popup, don't show an error
      if (err.code === 'auth/popup-closed-by-user') {
        return { success: false, error: '' };
      }

      // Popup genuinely blocked → try redirect as fallback
      console.warn('Popup blocked, falling back to redirect flow');
      try {
        const { auth } = await getFirebaseAuth();
        const googleProvider = await getGoogleProvider();
        const { signInWithRedirect } = await import('firebase/auth');

        sessionStorage.setItem('google_auth_redirect', 'true');
        await signInWithRedirect(auth, googleProvider);
        return { success: false, redirecting: true };
      } catch (redirectErr: any) {
        console.error('Redirect fallback also failed:', redirectErr);
        if (redirectErr.code === 'auth/unauthorized-domain') {
          return {
            success: false,
            error: 'Google sign-in is temporarily unavailable. Please use email/password.',
          };
        }
        return { success: false, error: redirectErr.message || 'Google sign-in failed' };
      }
    }

    if (err.code === 'auth/network-request-failed') {
      return { success: false, error: 'Network error. Please check your internet connection.' };
    }

    if (err.code === 'auth/user-cancelled') {
      return { success: false, error: '' };
    }

    console.error('Google sign-in error:', err);
    return { success: false, error: err.message || 'Google sign-in failed' };
  }
};

/**
 * Called on app mount to check if the user is returning from a Google redirect.
 * Returns null if no redirect result is pending.
 * Only loads Firebase if a redirect was actually in progress.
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
