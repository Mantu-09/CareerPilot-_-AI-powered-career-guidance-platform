// ============================================
// socketEmit — thin wrapper around the global io singleton
// Use this in controllers to emit Socket.io events without
// creating circular imports with index.ts
//
// ENHANCED: also sends FCM push notifications when the user
// is offline (not connected via Socket.io WebSocket).
// ============================================

/**
 * Get the Socket.io server instance from the global singleton.
 * Returns null before the server boots (safe to call, no-op).
 */
const getIO = (): any => (global as any).__socketIO ?? null;

/**
 * Check if a user is currently connected via Socket.io.
 * Returns true if they have at least one active socket in their room.
 */
const isUserOnline = (userId: string): boolean => {
  const io = getIO();
  if (!io) return false;
  const room = io.sockets.adapter.rooms.get(`user:${userId}`);
  return !!(room && room.size > 0);
};

/**
 * Send an FCM push notification to all registered devices for a user.
 * Only called when the user is offline (no active Socket.io connection).
 * Gracefully no-ops if FIREBASE_SERVICE_ACCOUNT_JSON is not configured.
 */
const sendFCMPush = async (
  userId: string,
  title: string,
  body: string,
  data?: Record<string, string>
): Promise<void> => {
  try {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!serviceAccountJson) return; // FCM not configured — skip silently

    // Lazy-load firebase-admin to avoid startup cost when not needed
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const admin = require('firebase-admin');

    // Initialize only once
    if (!admin.apps.length) {
      const serviceAccount = JSON.parse(serviceAccountJson);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    }

    // Lazy-load UserDevice to avoid circular imports
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { UserDevice } = require('../models');

    const devices = await UserDevice.findAll({
      where: { user_id: userId, is_active: true },
      attributes: ['fcm_token', 'device_type'],
    });

    if (!devices.length) return;

    const tokens: string[] = devices.map((d: any) => d.fcm_token);

    // Batch send to all registered devices
    const message = {
      notification: { title, body },
      data: {
        click_action: 'FLUTTER_NOTIFICATION_CLICK',
        userId,
        ...(data || {}),
      },
      tokens,
    };

    const response = await admin.messaging().sendEachForMulticast(message);

    // Deactivate tokens that are no longer valid (device uninstalled, etc.)
    if (response.failureCount > 0) {
      const invalidTokens: string[] = [];
      response.responses.forEach((resp: any, idx: number) => {
        if (!resp.success) {
          const code = resp.error?.code;
          if (
            code === 'messaging/invalid-registration-token' ||
            code === 'messaging/registration-token-not-registered'
          ) {
            invalidTokens.push(tokens[idx]);
          }
        }
      });

      if (invalidTokens.length > 0) {
        await UserDevice.update(
          { is_active: false },
          { where: { fcm_token: invalidTokens } }
        );
        console.log(`[FCM] Deactivated ${invalidTokens.length} invalid token(s) for user:${userId}`);
      }
    }

    if (response.successCount > 0) {
      console.log(`[FCM] Sent push to ${response.successCount}/${tokens.length} devices for user:${userId}`);
    }
  } catch (err: any) {
    // FCM errors are non-fatal — the in-app notification already saved to DB
    console.warn(`[FCM] Push notification failed for user:${userId}:`, err.message);
  }
};

/**
 * Emit a real-time notification to a specific user's personal room.
 * If the user is offline, also sends an FCM push notification.
 * Call this after every Notification.create() in any controller.
 *
 * @param userId   - the notification recipient's user ID
 * @param notif    - the newly created Notification model instance
 * @param unread   - current unread count (pass result of Notification.count)
 */
export const emitNotification = (
  userId: string,
  notif: any,
  unread: number
): void => {
  const io = getIO();
  const online = isUserOnline(userId);

  if (io) {
    // Emit the full notification object
    io.to(`user:${userId}`).emit('notification:new', {
      id:         notif.id,
      type:       notif.type,
      title:      notif.title,
      body:       notif.body,
      is_read:    false,
      created_at: notif.created_at || notif.createdAt || new Date().toISOString(),
      metadata:   (() => {
        try { return typeof notif.metadata === 'string' ? JSON.parse(notif.metadata) : notif.metadata; }
        catch { return {}; }
      })(),
    });

    // Emit updated unread count
    io.to(`user:${userId}`).emit('notification:unread_count', { count: unread });
  }

  // If user is offline: send FCM push notification
  // Fire-and-forget — non-fatal if FCM fails
  if (!online) {
    const metadata = (() => {
      try { return typeof notif.metadata === 'string' ? JSON.parse(notif.metadata) : (notif.metadata || {}); }
      catch { return {}; }
    })();

    sendFCMPush(userId, notif.title, notif.body || '', {
      notif_id:  String(notif.id || ''),
      notif_type: notif.type || '',
      ...Object.fromEntries(
        Object.entries(metadata).map(([k, v]) => [k, String(v)])
      ),
    }).catch(() => {/* already logged inside sendFCMPush */});
  }
};

/**
 * Emit only an unread count update (e.g. after mark-as-read).
 */
export const emitUnreadCount = (userId: string, count: number): void => {
  const io = getIO();
  if (!io) return;
  io.to(`user:${userId}`).emit('notification:unread_count', { count });
};
