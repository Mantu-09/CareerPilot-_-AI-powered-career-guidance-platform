/**
 * pushNotification.ts
 * ────────────────────────────────────────────────────────────────
 * Web Push service for CareerPilot.
 * Handles storing/removing subscriptions and sending push notifications.
 *
 * Flow:
 *   1. Frontend subscribes via PushManager → POST /api/v1/notifications/subscribe
 *   2. Cron job (deadlineAlerts.ts) calls sendPushToUser() after DB insert
 *   3. If push fails (410 Gone) → stale subscription is auto-deleted
 */

import webpush from 'web-push';
import { pool } from '../config/database';

// ── VAPID setup ───────────────────────────────────────────────────────────────

const VAPID_PUBLIC_KEY  = process.env.VAPID_PUBLIC_KEY  || '';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '';
const VAPID_SUBJECT     = process.env.VAPID_SUBJECT     || 'mailto:mantu@careerpilot.software';

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  console.log('[Push] VAPID keys configured ✅');
} else {
  console.warn('[Push] VAPID keys not set — push notifications disabled');
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface PushSubscriptionJSON {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  expirationTime?: number | null;
}

export interface PushPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  data?: Record<string, unknown>;
  vibrate?: number[];
  actions?: Array<{ action: string; title: string }>;
}

// ── Store subscription ────────────────────────────────────────────────────────

/**
 * Upsert a push subscription for a user.
 * Safe to call multiple times (idempotent via ON CONFLICT DO NOTHING).
 */
export async function saveSubscription(
  userId: string,
  subscription: PushSubscriptionJSON,
): Promise<void> {
  await pool.query(
    `INSERT INTO push_subscriptions (user_id, subscription)
     VALUES ($1, $2)
     ON CONFLICT (user_id, (subscription->>'endpoint')) DO UPDATE
       SET subscription = EXCLUDED.subscription,
           updated_at   = NOW()`,
    [userId, JSON.stringify(subscription)],
  );
  console.log(`[Push] Saved subscription for user ${userId}`);
}

// ── Remove stale subscription ─────────────────────────────────────────────────

/**
 * Remove a subscription by endpoint.
 * When userId is provided, only deletes the row if it belongs to that user
 * (prevents one user from unsubscribing another user's notifications).
 */
export async function removeSubscription(endpoint: string, userId?: string): Promise<void> {
  if (userId) {
    await pool.query(
      `DELETE FROM push_subscriptions WHERE subscription->>'endpoint' = $1 AND user_id = $2`,
      [endpoint, userId],
    );
  } else {
    await pool.query(
      `DELETE FROM push_subscriptions WHERE subscription->>'endpoint' = $1`,
      [endpoint],
    );
  }
  console.log(`[Push] Removed subscription: ${endpoint.slice(0, 60)}…`);
}

// ── Send push to one user ─────────────────────────────────────────────────────

/**
 * Send a push notification to ALL active subscriptions for a user.
 * Silently removes expired/invalid subscriptions (410 Gone).
 * Returns the count of successful pushes.
 */
export async function sendPushToUser(
  userId: string,
  payload: PushPayload,
): Promise<number> {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return 0;

  let rows: { id: string; subscription: PushSubscriptionJSON }[];
  try {
    const result = await pool.query(
      `SELECT id, subscription FROM push_subscriptions WHERE user_id = $1`,
      [userId],
    );
    rows = result.rows;
  } catch (err) {
    console.error(`[Push] DB error fetching subscriptions for user ${userId}:`, err);
    return 0;
  }

  if (rows.length === 0) return 0;

  const payloadStr = JSON.stringify({
    title:   payload.title,
    body:    payload.body,
    icon:    payload.icon    ?? '/icons/icon-192.png',
    badge:   payload.badge   ?? '/icons/icon-72.png',
    vibrate: payload.vibrate ?? [200, 100, 200],
    data:    payload.data    ?? {},
    actions: payload.actions ?? [
      { action: 'open',    title: 'Ask CareerPilot' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
  });

  let successCount = 0;

  await Promise.allSettled(
    rows.map(async (row) => {
      try {
        await webpush.sendNotification(row.subscription as webpush.PushSubscription, payloadStr, {
          TTL: 86400, // 24 hours — deliver even if device is offline
          urgency: 'normal',
          topic: 'careerpilot-alert',
        });
        successCount++;
      } catch (err: any) {
        const statusCode = err?.statusCode ?? err?.status ?? 0;
        if (statusCode === 410 || statusCode === 404) {
          // Subscription expired or unsubscribed — clean up
          await removeSubscription(row.subscription.endpoint).catch(() => {});
        } else {
          console.error(`[Push] Failed to send to user ${userId}:`, err?.message ?? err);
        }
      }
    }),
  );

  if (successCount > 0) {
    console.log(`[Push] Delivered ${successCount}/${rows.length} push(es) to user ${userId}`);
  }

  return successCount;
}

// ── Send push to multiple users ───────────────────────────────────────────────

/**
 * Broadcast a push notification to a list of user IDs.
 * Used by batch cron jobs (e.g. deadline alerts for 100s of users).
 */
export async function sendPushToUsers(
  userIds: string[],
  payload: PushPayload,
): Promise<void> {
  await Promise.allSettled(
    userIds.map((uid) => sendPushToUser(uid, payload)),
  );
}

export default { saveSubscription, removeSubscription, sendPushToUser, sendPushToUsers };
