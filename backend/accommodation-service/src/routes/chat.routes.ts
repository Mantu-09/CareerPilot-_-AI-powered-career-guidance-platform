import { Router } from 'express';
import chatController from '../controllers/chat.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All chat endpoints require auth
router.use(authenticate);

// List conversations
router.get('/conversations', chatController.listConversations);

// Get single conversation by ID (for direct navigation after create)
router.get('/conversations/:id', chatController.getConversation);

// Create/get conversation
router.post('/conversations', chatController.createConversation);

// Get messages for conversation
router.get('/conversations/:id/messages', chatController.getMessages);

// Send message (REST fallback)
router.post('/conversations/:id/messages', chatController.sendMessage);

// Mark messages as read
router.patch('/conversations/:id/read', chatController.markAsRead);

export default router;
