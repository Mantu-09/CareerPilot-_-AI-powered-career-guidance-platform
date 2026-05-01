/**
 * Google Sign-In Service
 * ──────────────────────
 * Handles "Sign in with Google" via Firebase Auth.
 * Firebase SDK is loaded lazily — only when user triggers sign-in.
 *
 * Flow (redirect-based — avoids popup-blocker issues):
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
 * Trigger Google Sign-In.
 * Tries popup first; falls back to redirect if the popup is blocked / closed.
 * Firebase SDK is loaded lazily on first call.
 */
export const signInWithGoogle = async (): Promise<GoogleLoginResult> => {
  try {
    // Dynamically load Firebase Auth modules
    const { auth } = await getFirebaseAuth();
    const googleProvider = await getGoogleProvider();
    const { signInWithPopup, signInWithRedirect } = await import('firebase/auth');

    // Try popup first — gives instant result without page reload
    const result = await signInWithPopup(auth, googleProvider);
    return await exchangeFirebaseCredential(result);
  } catch (err: any) {
    console.warn('Google popup sign-in failed, falling back to redirect:', err.code);

    // Popup blocked / closed / cancelled → fall back to redirect
    if (
      err.code === 'auth/popup-closed-by-user' ||
      err.code === 'auth/popup-blocked' ||
      err.code === 'auth/cancelled-popup-request'
    ) {
      try {
        const { auth } = await getFirebaseAuth();
        const googleProvider = await getGoogleProvider();
        const { signInWithRedirect } = await import('firebase/auth');

        // Set flag so AuthContext knows a redirect is in progress
        sessionStorage.setItem('google_auth_redirect', 'true');
        await signInWithRedirect(auth, googleProvider);
        // Page will navigate away — this return is only reached in edge cases
        return { success: false, redirecting: true };
      } catch (redirectErr: any) {
        console.error('Google redirect sign-in also failed:', redirectErr);
        return { success: false, error: redirectErr.message || 'Google sign-in failed' };
      }
    }

    if (err.code === 'auth/network-request-failed') {
      return { success: false, error: 'Network error. Please check your internet connection.' };
    }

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
