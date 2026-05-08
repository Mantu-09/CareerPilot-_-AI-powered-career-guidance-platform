/**
 * Firebase Client Configuration (Lazy-loaded)
 * ─────────────────────────────────────────────
 * Firebase SDK is ~150KB and was blocking initial page load.
 * This module now uses lazy initialization — Firebase is only
 * loaded when auth operations are actually needed (e.g., user
 * clicks "Sign in with Google").
 *
 * All exports are now async getters that dynamically import
 * Firebase modules on first use.
 */

const firebaseConfig = {
  apiKey:            process.env.REACT_APP_FIREBASE_API_KEY            || '',
  // Use our own domain as authDomain — Vercel proxies /__/auth/* to Firebase.
  // This makes auth same-origin, fixing COOP, redirect, and cookie issues.
  authDomain:        process.env.REACT_APP_FIREBASE_AUTH_DOMAIN === 'careerpilot-b61af.firebaseapp.com'
                       ? 'careerpilot.software'
                       : (process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || ''),
  projectId:         process.env.REACT_APP_FIREBASE_PROJECT_ID         || '',
  storageBucket:     process.env.REACT_APP_FIREBASE_STORAGE_BUCKET     || '',
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || '',
  appId:             process.env.REACT_APP_FIREBASE_APP_ID             || '',
  measurementId:     process.env.REACT_APP_FIREBASE_MEASUREMENT_ID     || '',
};

// Cached instances — initialized once on first use
let _app: any = null;
let _auth: any = null;
let _googleProvider: any = null;

/**
 * Lazily initialize Firebase App + Auth.
 * Only downloads the Firebase SDK when first called.
 */
export async function getFirebaseAuth() {
  if (_auth) return { app: _app, auth: _auth };

  const { initializeApp } = await import('firebase/app');
  const { getAuth } = await import('firebase/auth');

  _app = initializeApp(firebaseConfig);
  _auth = getAuth(_app);

  return { app: _app, auth: _auth };
}

/**
 * Lazily get GoogleAuthProvider instance.
 */
export async function getGoogleProvider() {
  if (_googleProvider) return _googleProvider;

  const { GoogleAuthProvider } = await import('firebase/auth');
  _googleProvider = new GoogleAuthProvider();
  _googleProvider.addScope('email');
  _googleProvider.addScope('profile');

  return _googleProvider;
}

/**
 * Create RecaptchaVerifier for phone auth (lazy).
 */
export async function createRecaptchaVerifier(containerId: string = 'recaptcha-container') {
  const { auth } = await getFirebaseAuth();
  const { RecaptchaVerifier } = await import('firebase/auth');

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
}

// For backward compatibility — these are now deprecated sync exports
// Components should migrate to the async getters above
export const app = null as any;  // Use getFirebaseAuth() instead
export const auth = null as any; // Use getFirebaseAuth() instead
export const googleProvider = null as any; // Use getGoogleProvider() instead
export default null as any;
