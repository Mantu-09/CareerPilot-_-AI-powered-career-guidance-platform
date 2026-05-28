import { Router } from 'express';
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
} from '../controllers/ai.controller';

const router = Router();

// ============================================================
// PUBLIC ROUTES (rate-limited, no auth required for search)
// ============================================================

// Platform-wide AI search (Grok-like)
router.post('/search', aiSearch);

// Find similar entities
router.get('/similar/:entityType/:entityId', getSimilar);

// ============================================================
// AUTHENTICATED ROUTES (requires JWT token)
// ============================================================

// AI Chat (conversational)
router.post('/chat', aiChat);

// AI Chat with streaming (SSE)
router.post('/chat/stream', aiChatStream);

// Auto-generate session title from first message (Gemini Flash, fast + cheap)
router.post('/generate-title', generateSessionTitle);

// Chat history
router.get('/chat/history', getChatHistory);

// Get specific chat session
router.get('/chat/session/:sessionId', getChatSession);

// Student memory system
router.get('/memories', getMemories);
router.post('/memories', addMemory);

// ============================================================
// ADMIN ROUTES
// ============================================================

// Trigger embedding sync
router.post('/admin/sync', triggerSync);

// Get sync status
router.get('/admin/sync-status', getSyncStatus);

export default router;

