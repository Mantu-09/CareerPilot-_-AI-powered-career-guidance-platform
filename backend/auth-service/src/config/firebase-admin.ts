/**
 * Firebase Admin SDK Configuration
 * ─────────────────────────────────
 * Used for server-side token verification, user management, and security.
 *
 * Setup options (pick ONE):
 *
 *   Option A — Service Account JSON file (recommended for dev):
 *     1. Firebase Console → Project Settings → Service Accounts → Generate New Private Key
 *     2. Save the file as  backend/auth-service/firebase-service-account.json
 *     3. Set  FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-service-account.json  in .env
 *     4. Add the JSON file to .gitignore (already done)
 *
 *   Option B — Environment variable with base64-encoded JSON (recommended for production):
 *     1. Base64 encode the service-account JSON:
 *        PowerShell:  [Convert]::ToBase64String([IO.File]::ReadAllBytes("path/to/key.json"))
 *        Linux/Mac:   base64 < path/to/key.json
 *     2. Set  FIREBASE_SERVICE_ACCOUNT_BASE64=<base64string>  in .env
 *
 *   Option C — Application Default Credentials (GCP hosted only):
 *     When running on GCE/Cloud Run/Cloud Functions, ADC is auto-discovered.
 *     Just set  FIREBASE_PROJECT_ID  env var.
 */

// firebase-admin v14 uses named exports instead of namespace
import { initializeApp, getApps, type App } from 'firebase-admin/app';
import { cert, applicationDefault } from 'firebase-admin/app';
import { getAuth, type Auth, type DecodedIdToken } from 'firebase-admin/auth';
import { logger } from '../utils/logger';
import path from 'path';
import fs from 'fs';

let firebaseApp: App | null = null;

const parseFirebaseServiceAccount = (input: string): any => {
  let value = input.trim();

  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }

  if (value.startsWith('{')) {
    return JSON.parse(value);
  }

  const compactBase64 = value.replace(/\s+/g, '');
  const decoded = Buffer.from(compactBase64, 'base64').toString('utf-8');
  return JSON.parse(decoded);
};

export const initializeFirebaseAdmin = (): App => {
  if (firebaseApp) return firebaseApp;

  // Avoid re-initializing if already done (e.g. hot reload)
  const existingApps = getApps();
  if (existingApps.length > 0) {
    firebaseApp = existingApps[0];
    return firebaseApp;
  }

  try {
    // Option A: Service account JSON file
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
    if (serviceAccountPath) {
      const resolvedPath = path.resolve(__dirname, '../../', serviceAccountPath);
      if (fs.existsSync(resolvedPath)) {
        const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf-8'));
        firebaseApp = initializeApp({
          credential: cert(serviceAccount),
          projectId: serviceAccount.project_id,
        });
        logger.info('🔥 Firebase Admin initialized with service account file');
        return firebaseApp;
      } else {
        logger.warn(`⚠️ Firebase service account file not found at: ${resolvedPath}`);
      }
    }

    // Option B: Base64-encoded service account
    const base64ServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
    if (base64ServiceAccount) {
      const serviceAccount = parseFirebaseServiceAccount(base64ServiceAccount);
      firebaseApp = initializeApp({
        credential: cert(serviceAccount),
        projectId: serviceAccount.project_id,
      });
      logger.info('🔥 Firebase Admin initialized from FIREBASE_SERVICE_ACCOUNT_BASE64');
      return firebaseApp;
    }

    // Option C: Application Default Credentials (GCP)
    const projectId = process.env.FIREBASE_PROJECT_ID;
    if (projectId) {
      firebaseApp = initializeApp({
        credential: applicationDefault(),
        projectId,
      });
      logger.info('🔥 Firebase Admin initialized with Application Default Credentials');
      return firebaseApp;
    }

    // Fallback: Initialize without credentials (limited functionality)
    logger.warn(
      '⚠️ Firebase Admin SDK not configured — phone/email OTP verification via Firebase will be disabled.\n' +
      '   Set FIREBASE_SERVICE_ACCOUNT_PATH or FIREBASE_SERVICE_ACCOUNT_BASE64 in your .env file.\n' +
      '   The app will fall back to the built-in OTP system.'
    );
    // Return a dummy — callers must check isFirebaseConfigured()
    return null as any;

  } catch (error: any) {
    logger.error(`❌ Firebase Admin initialization failed: ${error.message}`);
    return null as any;
  }
};

/**
 * Check if Firebase Admin is properly configured and ready
 */
export const isFirebaseConfigured = (): boolean => {
  return firebaseApp !== null;
};

/**
 * Get the Firebase Admin Auth instance
 */
export const getFirebaseAuth = (): Auth | null => {
  if (!firebaseApp) return null;
  return getAuth(firebaseApp);
};

/**
 * Verify a Firebase ID token (from frontend)
 * Returns the decoded token with uid, email, phone_number, etc.
 */
export const verifyFirebaseToken = async (idToken: string): Promise<DecodedIdToken | null> => {
  const authInstance = getFirebaseAuth();
  if (!authInstance) return null;

  try {
    // First try without checkRevoked (faster, avoids extra round-trip)
    const decodedToken = await authInstance.verifyIdToken(idToken);
    return decodedToken;
  } catch (error: any) {
    const code = error.code || error.errorInfo?.code || 'unknown';
    logger.warn(`Firebase token verification failed: code=${code}, message=${error.message}`);

    // If the token is expired, it could be a clock skew issue or stale token
    if (code === 'auth/id-token-expired') {
      logger.warn('Firebase ID token expired — this may indicate clock skew between client and server, or a stale token from popup/redirect delay.');
    }

    // If the token is revoked, the user needs to re-authenticate
    if (code === 'auth/id-token-revoked') {
      logger.warn('Firebase ID token has been revoked — user needs to re-authenticate.');
    }

    return null;
  }
};

// Initialize on import
initializeFirebaseAdmin();

export default { initializeFirebaseAdmin, isFirebaseConfigured, getFirebaseAuth, verifyFirebaseToken };
