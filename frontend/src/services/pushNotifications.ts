/**
 * pushNotifications.ts  — Frontend Push Notification Service
 * ─────────────────────────────────────────────────────────────
 * Handles requesting permission, subscribing via PushManager,
 * and posting the subscription to the backend.
 *
 * NOTE: This is a CRA project — env vars use REACT_APP_ prefix.
 * Add to frontend/.env:
 *   REACT_APP_VAPID_PUBLIC_KEY=BLX...ius
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || '';
const VAPID_PUBLIC_KEY = process.env.REACT_APP_VAPID_PUBLIC_KEY || '';

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Convert a VAPID public key (base64url) to a Uint8Array
 * required by pushManager.subscribe()
 */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const output = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) {
    output[i] = rawData.charCodeAt(i);
  }
  return output;
}

/**
 * Check if push notifications are supported in this browser.
 */
export function isPushSupported(): boolean {
  return (
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

/**
 * Get current push permission state.
 */
export function getPushPermission(): NotificationPermission {
  if (!('Notification' in window)) return 'denied';
  return Notification.permission;
}

// ── Core subscription flow ────────────────────────────────────────────────────

/**
 * Subscribe to push notifications.
 * 1. Request Notification permission
 * 2. Get or create a PushManager subscription
 * 3. POST it to the backend
 *
 * IMPORTANT: Only call this after a user gesture (button click, onboarding complete).
 * Never call on page load — browsers will auto-deny it.
 *
 * Returns the subscription, or null if denied / not supported.
 */
export async function subscribeToPush(authToken: string): Promise<PushSubscription | null> {
  if (!isPushSupported()) {
    console.warn('[Push] Not supported in this browser');
    return null;
  }

  if (!VAPID_PUBLIC_KEY) {
    console.warn('[Push] REACT_APP_VAPID_PUBLIC_KEY not set');
    return null;
  }

  // Request permission (triggers browser prompt if 'default')
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    console.log(`[Push] Permission ${permission}`);
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.ready;

    // Return existing subscription if already subscribed
    const existing = await registration.pushManager.getSubscription();
    if (existing) {
      // Re-sync to backend in case it was lost from DB
      await postSubscriptionToBackend(existing, authToken);
      return existing;
    }

    // Create new subscription
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY).buffer as ArrayBuffer,
    });

    await postSubscriptionToBackend(subscription, authToken);
    console.log('[Push] Subscribed and saved ✅');
    return subscription;
  } catch (err) {
    console.error('[Push] Subscription failed:', err);
    return null;
  }
}

/**
 * Unsubscribe from push notifications and remove from backend.
 */
export async function unsubscribeFromPush(authToken: string): Promise<void> {
  if (!isPushSupported()) return;

  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return;

    await subscription.unsubscribe();
    // Notify backend (best-effort — don't block on failure)
    await postSubscriptionToBackend(null, authToken, 'DELETE').catch(() => {});
    console.log('[Push] Unsubscribed');
  } catch (err) {
    console.error('[Push] Unsubscribe failed:', err);
  }
}

// ── Backend communication ─────────────────────────────────────────────────────

async function postSubscriptionToBackend(
  subscription: PushSubscription | null,
  authToken: string,
  method: 'POST' | 'DELETE' = 'POST',
): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/v1/notifications/subscribe`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: subscription ? JSON.stringify({ subscription: subscription.toJSON() }) : undefined,
  });

  if (!res.ok) {
    const err = await res.text().catch(() => res.statusText);
    throw new Error(`[Push] Backend error: ${res.status} ${err}`);
  }
}

// ── Convenience hook helper ───────────────────────────────────────────────────

/**
 * Check if the user is currently subscribed to push notifications.
 */
export async function isCurrentlySubscribed(): Promise<boolean> {
  if (!isPushSupported()) return false;
  const registration = await navigator.serviceWorker.ready.catch(() => null);
  if (!registration) return false;
  const sub = await registration.pushManager.getSubscription().catch(() => null);
  return sub !== null;
}

// ── FCM Token Registration (for mobile/PWA push when offline) ─────────────────

import { ACCOM_API_BASE_URL } from '../config/apiBaseUrl';

const FCM_VAPID_KEY = process.env.REACT_APP_FCM_VAPID_KEY || '';

const getDeviceType = (): 'web' | 'android' | 'ios' => {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'web';
};

const getDeviceName = (): string => {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return `iPhone — ${/OS ([\d_]+)/.exec(ua)?.[1]?.replace(/_/g, '.') || 'iOS'}`;
  if (/iPad/.test(ua))   return `iPad — ${/OS ([\d_]+)/.exec(ua)?.[1]?.replace(/_/g, '.') || 'iPadOS'}`;
  if (/Android/.test(ua)) return `Android — ${/Android ([\d.]+)/.exec(ua)?.[1] || ''}`.trimEnd();
  const browser = /Edg/.test(ua) ? 'Edge' : /Chrome/.test(ua) ? 'Chrome' : /Firefox/.test(ua) ? 'Firefox' : /Safari/.test(ua) ? 'Safari' : 'Browser';
  return `${browser} — Web`;
};

/**
 * Register this device's FCM token with the backend.
 * Call this after login — enables push notifications when the app is in background/closed.
 * Requires REACT_APP_FCM_VAPID_KEY and Firebase config env vars.
 */
export async function registerFCMToken(accessToken: string): Promise<boolean> {
  try {
    if (!isPushSupported()) return false;
    if (!FCM_VAPID_KEY) {
      console.warn('[FCM] REACT_APP_FCM_VAPID_KEY not set — skipping FCM registration');
      return false;
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return false;

    // Dynamic import to avoid bundle bloat when FCM is not used
    const { getMessaging, getToken } = await import('firebase/messaging');
    const { getApps, initializeApp } = await import('firebase/app');

    const firebaseConfig = {
      apiKey:            process.env.REACT_APP_FIREBASE_API_KEY             || '',
      authDomain:        process.env.REACT_APP_FIREBASE_AUTH_DOMAIN         || '',
      projectId:         process.env.REACT_APP_FIREBASE_PROJECT_ID          || '',
      storageBucket:     process.env.REACT_APP_FIREBASE_STORAGE_BUCKET      || '',
      messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || '',
      appId:             process.env.REACT_APP_FIREBASE_APP_ID              || '',
    };

    const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    const messaging = getMessaging(app);
    const registration = await navigator.serviceWorker.ready;

    const fcm_token = await getToken(messaging, {
      vapidKey: FCM_VAPID_KEY,
      serviceWorkerRegistration: registration,
    });

    if (!fcm_token) {
      console.warn('[FCM] Empty token returned');
      return false;
    }

    // Send token to backend
    const res = await fetch(`${ACCOM_API_BASE_URL}/devices/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        fcm_token,
        device_type: getDeviceType(),
        device_name: getDeviceName(),
      }),
    });

    if (res.ok) {
      localStorage.setItem('fcm_token', fcm_token);
      console.log('[FCM] Device registered for push notifications ✅');
      return true;
    }

    console.warn('[FCM] Backend registration failed:', res.status);
    return false;
  } catch (err: any) {
    console.warn('[FCM] Registration error (non-fatal):', err.message);
    return false;
  }
}

/**
 * Unregister FCM token on logout.
 */
export async function unregisterFCMToken(accessToken: string): Promise<void> {
  try {
    const fcm_token = localStorage.getItem('fcm_token');
    if (!fcm_token || !accessToken) return;

    await fetch(`${ACCOM_API_BASE_URL}/devices/unregister`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ fcm_token }),
    }).catch(() => {});

    localStorage.removeItem('fcm_token');
    console.log('[FCM] Device unregistered ✓');
  } catch (err: any) {
    console.warn('[FCM] Unregister error:', err.message);
  }
}

