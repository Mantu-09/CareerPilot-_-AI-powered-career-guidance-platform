// ============================================
// socketEmit — thin wrapper around the global io singleton
// Use this in controllers to emit Socket.io events without
// creating circular imports with index.ts
// ============================================

/**
 * Get the Socket.io server instance from the global singleton.
 * Returns null before the server boots (safe to call, no-op).
 */
const getIO = (): any => (global as any).__socketIO ?? null;

/**
 * Emit a real-time notification to a specific user's personal room.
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
  if (!io) return;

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
};

/**
 * Emit only an unread count update (e.g. after mark-as-read).
 */
export const emitUnreadCount = (userId: string, count: number): void => {
  const io = getIO();
  if (!io) return;
  io.to(`user:${userId}`).emit('notification:unread_count', { count });
};
