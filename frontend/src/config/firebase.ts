/**
 * Firebase Client Configuration
 * ──────────────────────────────
 * All values come from environment variables (REACT_APP_ prefix for CRA).
 * Never commit real keys — use .env.local which is git-ignored.
 *
 * Setup:
 *   1. Go to https://console.firebase.google.com → Project Settings → General
 *   2. Under "Your apps", click the Web (</>) icon to register your app
 *   3. Copy the config object values into frontend/.env.local
 */

import { initializeApp } from 'firebase/app';
import { getAuth, RecaptchaVerifier, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey:            process.env.REACT_APP_FIREBASE_API_KEY            || '',
  authDomain:        process.env.REACT_APP_FIREBASE_AUTH_DOMAIN        || '',
  projectId:         process.env.REACT_APP_FIREBASE_PROJECT_ID         || '',
  storageBucket:     process.env.REACT_APP_FIREBASE_STORAGE_BUCKET     || '',
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || '',
  appId:             process.env.REACT_APP_FIREBASE_APP_ID             || '',
  measurementId:     process.env.REACT_APP_FIREBASE_MEASUREMENT_ID     || '',
};

// Validate required config in development
if (process.env.NODE_ENV === 'development') {
  const missing = ['apiKey', 'authDomain', 'projectId', 'appId'].filter(
    (k) => !firebaseConfig[k as keyof typeof firebaseConfig]
  );
  if (missing.length) {
    console.warn(
      `⚠️ Firebase: Missing env vars for [${missing.join(', ')}]. ` +
      `Phone/Email verification will not work until you configure frontend/.env.local`
    );
  }
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Recaptcha verifier factory — creates invisible reCAPTCHA for phone auth
export const createRecaptchaVerifier = (containerId: string = 'recaptcha-container') => {
  // Clear any existing verifier first
  if ((window as any).__recaptchaVerifier) {
    try {
      (window as any).__recaptchaVerifier.clear();
    } catch {
      // ignore
    }
  }

  const verifier = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
    callback: () => {
      // reCAPTCHA solved — phone auth can proceed
    },
    'expired-callback': () => {
      console.warn('reCAPTCHA expired — user needs to re-trigger');
    },
  });

  (window as any).__recaptchaVerifier = verifier;
  return verifier;
};

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');

export { app, auth, googleProvider };
export default app;
