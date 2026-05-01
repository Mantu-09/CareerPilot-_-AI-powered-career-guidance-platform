/**
 * Firebase Verification Service (Lazy-loaded)
 * ─────────────────────────────────────────────
 * Handles email verification link + phone OTP via Firebase Auth.
 * All Firebase operations happen client-side, then we send the
 * resulting ID token to our backend for server-side verification.
 *
 * Firebase SDK is now dynamically imported — only loaded when
 * verification operations are triggered by user action.
 *
 * Flow:
 *   Email:  sendEmailVerification() → user clicks link → reload → getIdToken() → POST /firebase-email
 *   Phone:  sendPhoneOtp() → user enters code → confirmOtp() → getIdToken() → POST /firebase-phone
 */

import { getFirebaseAuth, createRecaptchaVerifier } from '../config/firebase';
import { API_BASE_URL } from '../config/apiBaseUrl';

// ─── State ───────────────────────────────────────────────────────────────────
let phoneConfirmationResult: any = null;

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Get the auth token we use with our own backend */
const getAuthToken = () => localStorage.getItem('authToken');

/**
 * Ensure the current user has a Firebase account.
 * If they don't, create one with the same email + a random password.
 * This allows us to use Firebase services without changing our primary auth flow.
 */
export const ensureFirebaseUser = async (email: string, password?: string): Promise<void> => {
  try {
    const { auth } = await getFirebaseAuth();
    const { signInWithEmailAndPassword, createUserWithEmailAndPassword } = await import('firebase/auth');

    if (auth.currentUser) return; // Already signed in

    // Try signing in first (user may already exist in Firebase)
    try {
      await signInWithEmailAndPassword(auth, email, password || generateTempPassword(email));
      return;
    } catch {
      // User doesn't exist in Firebase — create them
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password || generateTempPassword(email));
    } catch (err: any) {
      // If account already exists with different password, try with temp
      if (err.code === 'auth/email-already-in-use') {
        // Can't sign in — this is an edge case. Log warning.
        console.warn('Firebase account exists but password mismatch. Email verification may not work.');
      }
      throw err;
    }
  } catch (err: any) {
    console.error('ensureFirebaseUser error:', err.message);
    throw err;
  }
};

/** Deterministic temp password for Firebase (not security-critical — our backend uses its own JWT) */
function generateTempPassword(email: string): string {
  // Hash-like deterministic string so the same email always produces the same password
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    const char = email.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit int
  }
  return `CP_${Math.abs(hash).toString(36)}_Fx!${email.length}`;
}

// ─── Email Verification ──────────────────────────────────────────────────────

/**
 * Send Firebase email verification link.
 * Requires the user to be signed into Firebase first.
 */
export const sendFirebaseEmailVerification = async (email: string): Promise<{ success: boolean; message: string }> => {
  try {
    await ensureFirebaseUser(email);
    const { auth } = await getFirebaseAuth();
    const { sendEmailVerification } = await import('firebase/auth');

    const fbUser = auth.currentUser;
    if (!fbUser) throw new Error('Firebase user not available');

    if (fbUser.emailVerified) {
      // Already verified in Firebase — just sync to backend
      const idToken = await fbUser.getIdToken(true);
      await syncEmailVerificationToBackend(idToken);
      return { success: true, message: 'Email already verified!' };
    }

    await sendEmailVerification(fbUser, {
      url: `${window.location.origin}/profile?emailVerified=true`,
      handleCodeInApp: false,
    });

    return { success: true, message: 'Verification email sent! Check your inbox and click the link.' };
  } catch (err: any) {
    console.error('sendFirebaseEmailVerification error:', err);

    if (err.code === 'auth/too-many-requests') {
      return { success: false, message: 'Too many requests. Please wait before trying again.' };
    }

    return { success: false, message: err.message || 'Failed to send verification email' };
  }
};

/**
 * Check if the Firebase user's email is now verified (after clicking link)
 * and sync that status to our backend.
 */
export const checkAndSyncEmailVerification = async (): Promise<boolean> => {
  try {
    const { auth } = await getFirebaseAuth();
    const { reload } = await import('firebase/auth');

    const fbUser = auth.currentUser;
    if (!fbUser) return false;

    await reload(fbUser); // Refresh user data from Firebase

    if (fbUser.emailVerified) {
      const idToken = await fbUser.getIdToken(true);
      await syncEmailVerificationToBackend(idToken);
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

async function syncEmailVerificationToBackend(firebaseIdToken: string): Promise<void> {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE_URL}/api/v1/verify/firebase-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ firebaseIdToken }),
  });
  const data = await res.json();
  if (!data.success) {
    console.warn('Backend email sync failed:', data.message);
  }
}

// ─── Phone Verification ──────────────────────────────────────────────────────

/**
 * Send OTP to phone number via Firebase Phone Auth.
 * Uses invisible reCAPTCHA for bot protection.
 *
 * @param phoneNumber Full phone number with country code (e.g., "+919876543210")
 * @param recaptchaContainerId DOM element ID for reCAPTCHA (default: "recaptcha-container")
 */
export const sendFirebasePhoneOtp = async (
  phoneNumber: string,
  recaptchaContainerId = 'recaptcha-container'
): Promise<{ success: boolean; message: string }> => {
  try {
    const { auth } = await getFirebaseAuth();
    const { signInWithPhoneNumber } = await import('firebase/auth');

    // Ensure phone number has country code
    let formattedPhone = phoneNumber.trim();
    if (!formattedPhone.startsWith('+')) {
      // Default to India country code if none provided
      formattedPhone = formattedPhone.startsWith('91') ? `+${formattedPhone}` : `+91${formattedPhone}`;
    }

    const verifier = await createRecaptchaVerifier(recaptchaContainerId);
    phoneConfirmationResult = await signInWithPhoneNumber(auth, formattedPhone, verifier);

    return { success: true, message: `OTP sent to ${formattedPhone}` };
  } catch (err: any) {
    console.error('sendFirebasePhoneOtp error:', err);
    phoneConfirmationResult = null;

    if (err.code === 'auth/too-many-requests') {
      return { success: false, message: 'Too many attempts. Please wait before trying again.' };
    }
    if (err.code === 'auth/invalid-phone-number') {
      return { success: false, message: 'Invalid phone number format. Use +91XXXXXXXXXX.' };
    }
    if (err.code === 'auth/captcha-check-failed') {
      return { success: false, message: 'reCAPTCHA verification failed. Please try again.' };
    }

    return { success: false, message: err.message || 'Failed to send OTP' };
  }
};

/**
 * Verify the OTP code entered by the user.
 * On success, syncs phone verification status to our backend.
 */
export const verifyFirebasePhoneOtp = async (
  otpCode: string
): Promise<{ success: boolean; message: string }> => {
  try {
    if (!phoneConfirmationResult) {
      return { success: false, message: 'No OTP was sent. Please request a new one.' };
    }

    const result = await phoneConfirmationResult.confirm(otpCode);

    // Get the ID token and sync to backend
    const idToken = await result.user.getIdToken(true);
    const token = getAuthToken();

    const res = await fetch(`${API_BASE_URL}/api/v1/verify/firebase-phone`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ firebaseIdToken: idToken }),
    });

    const data = await res.json();
    phoneConfirmationResult = null;

    if (data.success) {
      return { success: true, message: 'Phone verified successfully!' };
    }
    return { success: false, message: data.message || 'Backend verification failed' };
  } catch (err: any) {
    console.error('verifyFirebasePhoneOtp error:', err);

    if (err.code === 'auth/invalid-verification-code') {
      return { success: false, message: 'Invalid OTP code. Please try again.' };
    }
    if (err.code === 'auth/code-expired') {
      phoneConfirmationResult = null;
      return { success: false, message: 'OTP expired. Please request a new one.' };
    }

    return { success: false, message: err.message || 'Verification failed' };
  }
};

// ─── Provider Detection ──────────────────────────────────────────────────────

/** Check which verification provider the backend is using */
export const getVerificationProvider = async (): Promise<'firebase' | 'local'> => {
  try {
    const token = getAuthToken();
    const res = await fetch(`${API_BASE_URL}/api/v1/verify/provider`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    return data?.data?.provider || 'local';
  } catch {
    return 'local';
  }
};

const firebaseVerificationService = {
  ensureFirebaseUser,
  sendFirebaseEmailVerification,
  checkAndSyncEmailVerification,
  sendFirebasePhoneOtp,
  verifyFirebasePhoneOtp,
  getVerificationProvider,
};

export default firebaseVerificationService;
