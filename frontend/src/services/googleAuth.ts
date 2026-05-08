/**
 * Google Sign-In Service
 * ──────────────────────
 * Handles "Sign in with Google" via Firebase Auth using redirect flow.
 * Firebase SDK is loaded lazily — only when user triggers sign-in.
 *
 * WHY REDIRECT-ONLY (no popup):
 *   - Popup is blocked by Cross-Origin-Opener-Policy (COOP) headers
 *   - Popup is blocked by mobile browsers and popup blockers
 *   - Redirect is universally reliable across all browsers/devices
 *
 * Flow:
 *   1. User clicks "Sign in with Google"
 *   2. Page redirects to Google → user picks account
 *   3. Google redirects back to the app
 *   4. On mount, getRedirectResult() picks up the Firebase user
 *   5. We get a Firebase ID token
 *   6. POST /api/v1/auth/google → backend verifies token, finds/creates user, returns our JWT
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
  // Force-refresh the ID token to get a fresh one (avoids "expired token" errors)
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
 * Trigger Google Sign-In using redirect flow.
 * Avoids popup issues (COOP, popup blockers, mobile incompatibility).
 * Firebase SDK is loaded lazily on first call.
 */
export const signInWithGoogle = async (): Promise<GoogleLoginResult> => {
  try {
    const { auth } = await getFirebaseAuth();
    const googleProvider = await getGoogleProvider();
    const { signInWithRedirect } = await import('firebase/auth');

    // Set flag so AuthContext knows a redirect is in progress
    sessionStorage.setItem('google_auth_redirect', 'true');
    await signInWithRedirect(auth, googleProvider);

    // Page will navigate away — this return is only reached in edge cases
    return { success: false, redirecting: true };
  } catch (err: any) {
    // Clean up the redirect flag on error
    sessionStorage.removeItem('google_auth_redirect');

    // Domain not authorized in Firebase Console
    if (
      err.code === 'auth/unauthorized-domain' ||
      err.code === 'auth/operation-not-supported-in-this-environment'
    ) {
      console.error('Google sign-in blocked: domain not authorized in Firebase Console.', err.code);
      return {
        success: false,
        error: 'Google sign-in is temporarily unavailable. Please try again later or use email/password to sign in.',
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
 * Only loads Firebase if a redirect was actually in progress.
 */
export const handleGoogleRedirectResult = async (): Promise<GoogleLoginResult | null> => {
  try {
    // Only check if we're expecting a redirect result
    const pending = sessionStorage.getItem('google_auth_redirect');
    if (!pending) return null;

    sessionStorage.removeItem('google_auth_redirect');

    // Only load Firebase if we actually have a pending redirect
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
