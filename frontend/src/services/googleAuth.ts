/**
 * Google Sign-In Service
 * ──────────────────────
 * Uses REDIRECT flow exclusively — no popup.
 * Popup is broken by Cross-Origin-Opener-Policy (COOP) headers
 * that prevent window.closed polling.
 *
 * Flow:
 *   1. User clicks "Sign in with Google"
 *   2. Page redirects to Google → user picks account
 *   3. Google redirects back to the app
 *   4. AuthContext calls handleGoogleRedirectResult() on mount
 *   5. We get a Firebase ID token (force-refreshed)
 *   6. POST /api/v1/auth/google → backend verifies, returns our JWT
 *   7. App stores JWT like normal login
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
 * Trigger Google Sign-In — redirect only (no popup, avoids COOP issues).
 */
export const signInWithGoogle = async (): Promise<GoogleLoginResult> => {
  try {
    const { auth } = await getFirebaseAuth();
    const googleProvider = await getGoogleProvider();
    const { signInWithRedirect } = await import('firebase/auth');

    // Save the current page URL so we can redirect back after auth
    sessionStorage.setItem('google_auth_redirect', 'true');
    sessionStorage.setItem('google_auth_return_url', window.location.href);

    await signInWithRedirect(auth, googleProvider);

    // Page navigates away — this line is rarely reached
    return { success: false, redirecting: true };
  } catch (err: any) {
    sessionStorage.removeItem('google_auth_redirect');
    sessionStorage.removeItem('google_auth_return_url');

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
      return {
        success: false,
        error: 'Google sign-in encountered an error. Please try again.',
      };
    }

    if (err.code === 'auth/network-request-failed') {
      return { success: false, error: 'Network error. Please check your internet connection.' };
    }

    console.error('Google sign-in error:', err);
    return { success: false, error: err.message || 'Google sign-in failed' };
  }
};

/**
 * Called on app mount to check if the user is returning from a Google redirect.
 * Returns null if no redirect result is pending.
 */
export const handleGoogleRedirectResult = async (): Promise<GoogleLoginResult | null> => {
  try {
    const pending = sessionStorage.getItem('google_auth_redirect');
    if (!pending) return null;

    // Clean up flags
    sessionStorage.removeItem('google_auth_redirect');

    const { auth } = await getFirebaseAuth();
    const { getRedirectResult } = await import('firebase/auth');

    const result = await getRedirectResult(auth);
    if (!result) {
      // No result means the redirect didn't complete (user cancelled, etc.)
      sessionStorage.removeItem('google_auth_return_url');
      return null;
    }

    const loginResult = await exchangeFirebaseCredential(result);
    sessionStorage.removeItem('google_auth_return_url');
    return loginResult;
  } catch (err: any) {
    console.error('Google redirect result error:', err);
    sessionStorage.removeItem('google_auth_redirect');
    sessionStorage.removeItem('google_auth_return_url');
    return { success: false, error: err.message || 'Google sign-in failed after redirect' };
  }
};

const googleAuthService = { signInWithGoogle, handleGoogleRedirectResult };
export default googleAuthService;
