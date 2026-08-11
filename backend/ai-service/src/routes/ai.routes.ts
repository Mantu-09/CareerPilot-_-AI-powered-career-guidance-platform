import { Router, json as expressJson } from 'express';
import {
  aiSearch,
  aiChat,
  aiChatStream,
  getSimilar,
  triggerSync,
  getSyncStatus,
  getChatHistory,
  getChatSession,
  generateSessionTitle,
  getMemories,
  addMemory,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getDashboardStats,
  deleteMemory,
  shareRoadmap,
  getSharedRoadmap,
  analyzeMarksheetFile,
} from '../controllers/ai.controller';
import { requireAuth, optionalAuth, requireAdmin } from '../middleware/auth';

const router = Router();

// ============================================================
// PUBLIC ROUTES (rate-limited, no auth required)
// ============================================================

// Platform-wide AI search (Grok-like) — optional auth for personalization
router.post('/search', optionalAuth, aiSearch);

// Find similar entities — optional auth for personalization
router.get('/similar/:entityType/:entityId', optionalAuth, getSimilar);

// Public shared roadmap — anyone with link can view (no auth)
router.get('/roadmaps/:shareId', getSharedRoadmap);

// ============================================================
// AUTHENTICATED ROUTES (requires JWT token)
// ============================================================

// AI Chat (conversational)
router.post('/chat', requireAuth, aiChat);

// AI Chat with streaming (SSE)
router.post('/chat/stream', requireAuth, aiChatStream);

// Auto-generate session title from first message (Gemini Flash, fast + cheap)
router.post('/generate-title', requireAuth, generateSessionTitle);

// Chat history
router.get('/chat/history', requireAuth, getChatHistory);

// Get specific chat session
router.get('/chat/session/:sessionId', requireAuth, getChatSession);

// Student memory system
router.get('/memories', requireAuth, getMemories);
router.post('/memories', requireAuth, addMemory);
router.delete('/memories/:id', requireAuth, deleteMemory);

// Marksheet / file analysis — 5 MB body limit to accommodate base64-encoded files
// (base64 inflates ~33 %, so a 3.5 MB PDF becomes ~4.7 MB of JSON body)
router.post(
  '/chat/analyze-file',
  requireAuth,
  expressJson({ limit: '5mb' }),
  analyzeMarksheetFile,
);

// Notifications (authenticated)
router.get('/notifications', requireAuth, getNotifications);
router.patch('/notifications/:id/read', requireAuth, markNotificationRead);
router.post('/notifications/read-all', requireAuth, markAllNotificationsRead);

// ── Push subscription management ──────────────────────────────────────────────
import { saveSubscription, removeSubscription } from '../services/pushNotification';

// POST /api/v1/notifications/subscribe — save a push subscription
router.post('/notifications/subscribe', requireAuth, async (req: any, res: any) => {
  try {
    const { subscription } = req.body;
    if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
      return res.status(400).json({ success: false, message: 'Invalid subscription object' });
    }
    await saveSubscription(req.user.id, subscription);
    return res.json({ success: true, message: 'Push subscription saved' });
  } catch (err: any) {
    console.error('[Route] /notifications/subscribe error:', err);
    return res.status(500).json({ success: false, message: 'Failed to save subscription' });
  }
});

// DELETE /api/v1/notifications/subscribe — remove a push subscription
router.delete('/notifications/subscribe', requireAuth, async (req: any, res: any) => {
  try {
    const { endpoint } = req.body;
    if (!endpoint) {
      return res.status(400).json({ success: false, message: 'endpoint required' });
    }
    // Pass userId so removeSubscription can verify ownership before deleting
    await removeSubscription(endpoint, req.user.id || req.user.userId);
    return res.json({ success: true, message: 'Push subscription removed' });
  } catch (err: any) {
    console.error('[Route] DELETE /notifications/subscribe error:', err);
    return res.status(500).json({ success: false, message: 'Failed to remove subscription' });
  }
});

// Student progress dashboard stats
router.get('/stats', requireAuth, getDashboardStats);

// Share a roadmap (create public link)
router.post('/roadmaps/share', requireAuth, shareRoadmap);

// ============================================================
// ADMIN ROUTES — require authentication AND admin role
// ============================================================

// Trigger embedding sync — expensive operation, admin only
router.post('/admin/sync', requireAuth, requireAdmin, triggerSync);

// Get sync status — admin only
router.get('/admin/sync-status', requireAuth, requireAdmin, getSyncStatus);

export default router;


