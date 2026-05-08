/**
 * Google Sign-In Service
 * ──────────────────────
 * Uses Firebase popup flow with the default firebaseapp.com authDomain.
 *
 * The COOP "window.closed" console warnings are HARMLESS —
 * Firebase v12 uses postMessage internally to communicate the auth
 * result back from the popup, not window.closed polling.
 * The warnings appear but DO NOT prevent sign-in from completing.
 *
 * Flow:
 *   1. User clicks "Sign in with Google"
 *   2. Popup opens → user picks Google account
 *   3. Firebase returns credential via postMessage
 *   4. We force-refresh the Firebase ID token
 *   5. POST /api/v1/auth/google → backend verifies, returns JWT
 *   6. App stores JWT like normal login
 */

import { getFirebaseAuth, getGoogleProvider } from '../config/firebase';
import { API_BASE_URL } from '../config/apiBaseUrl';

export interface GoogleLoginResult {
  success: boolean;
  error?: string;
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
 * Sign in with Google via popup.
 */
export const signInWithGoogle = async (): Promise<GoogleLoginResult> => {
  try {
    const { auth } = await getFirebaseAuth();
    const googleProvider = await getGoogleProvider();
    const { signInWithPopup } = await import('firebase/auth');

    const result = await signInWithPopup(auth, googleProvider);
    return await exchangeFirebaseCredential(result);
  } catch (err: any) {
    if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/user-cancelled' || err.code === 'auth/cancelled-popup-request') {
      return { success: false, error: '' };
    }

    if (err.code === 'auth/popup-blocked') {
      return { success: false, error: 'Popup blocked by browser. Please allow popups for this site and try again.' };
    }

    if (err.code === 'auth/unauthorized-domain') {
      return { success: false, error: 'Google sign-in is temporarily unavailable. Please use email/password.' };
    }

    if (err.code === 'auth/network-request-failed') {
      return { success: false, error: 'Network error. Please check your internet connection.' };
    }

    console.error('Google sign-in error:', err.code, err.message);
    return { success: false, error: 'Google sign-in failed. Please try again.' };
  }
};

/**
 * Handle redirect result — kept for backward compatibility.
 * Not used in the current popup flow.
 */
export const handleGoogleRedirectResult = async (): Promise<GoogleLoginResult | null> => {
  return null;
};

const googleAuthService = { signInWithGoogle, handleGoogleRedirectResult };
export default googleAuthService;
