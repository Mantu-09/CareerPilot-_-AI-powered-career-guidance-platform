import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Conversation, Message, ConnectionRequest, RoommateProfile, Notification } from '../models';
import { AuthRequest } from '../middleware/auth.middleware';
import { isBlocked } from '../middleware/block.middleware';
import { emitNotification } from '../utils/socketEmit';
import { sequelize } from '../config/database';

// ============================================
// Chat Controller — Instagram-style DMs
// Guard: all endpoints require accepted connection
// ============================================

/**
 * Check if two users have an accepted connection
 */
const checkConnection = async (user1: string, user2: string): Promise<boolean> => {
  const conn = await ConnectionRequest.findOne({
    where: {
      status: 'accepted',
      [Op.or]: [
        { sender_id: user1, receiver_id: user2 },
        { sender_id: user2, receiver_id: user1 },
      ],
    },
  });
  return !!conn;
};

/**
 * List conversations for current user
 */
// Deploy: 2026-05-21 — fix safeParseCity bulletproof + LinkedIn chat UI
/** Safe parse for preferred_cities field — handles string, JSON array, null, undefined, any type */
const safeParseCity = (raw: any): string => {
  if (raw === null || raw === undefined) return '';
  // If already an array
  if (Array.isArray(raw)) return String(raw[0] || '');
  // Force to string first (handles numbers, objects, etc.)
  const str = String(raw).trim();
  if (!str || str === 'null' || str === 'undefined') return '';
  // Try JSON parse (e.g. '["Mumbai","Delhi"]')
  if (str.startsWith('[') || str.startsWith('{')) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) return String(parsed[0] || '');
      return str;
    } catch {
      // Fall through to plain string handling
    }
  }
  // Plain string — take first comma-separated value
  return str.split(',')[0].trim();
};

/** Enrich a single conversation with other_user info and last message */
const enrichConversation = async (conv: any, userId: string) => {
  const otherUserId = conv.user1_id === userId ? conv.user2_id : conv.user1_id;
  const otherProfile = await RoommateProfile.findOne({ where: { user_id: otherUserId } });
  const lastMessage = await Message.findOne({
    where: { conversation_id: conv.id },
    order: [['created_at', 'DESC']],
  });
  const unreadCount = await Message.count({
    where: {
      conversation_id: conv.id,
      sender_id: { [Op.ne]: userId },
      is_read: false,
    },
  });
  return {
    id: conv.id,
    user1_id: conv.user1_id,
    user2_id: conv.user2_id,
    last_message_at: conv.last_message_at,
    created_at: conv.created_at,
    other_user: {
      user_id: otherUserId,
      display_name: otherProfile?.display_name || 'RentMate User',
      profile_photo_url: otherProfile?.profile_photo_url || null,
      is_verified: otherProfile?.is_verified || false,
      occupation: otherProfile?.occupation || null,
      preferred_city: safeParseCity(otherProfile?.preferred_cities),
    },
    last_message: lastMessage ? lastMessage.toJSON() : null,
    unread_count: unreadCount,
  };
};

/**
 * List conversations for current user
 */
export const listConversations = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;

    const conversations = await Conversation.findAll({
      where: {
        [Op.or]: [{ user1_id: userId }, { user2_id: userId }],
      },
      order: [['created_at', 'DESC']],
    });

    const enriched = await Promise.all(conversations.map((c) => enrichConversation(c, userId)));

    res.json({ success: true, data: { conversations: enriched, total: enriched.length } });
  } catch (error: any) {
    console.error('Error listing conversations:', error);
    res.status(500).json({ success: false, message: 'Failed to list conversations', error: error.message });
  }
};

/**
 * Get a single conversation by ID
 */
export const getConversation = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { id } = req.params;

    const conv = await Conversation.findByPk(id);
    if (!conv) {
      res.status(404).json({ success: false, message: 'Conversation not found' });
      return;
    }
    if (conv.user1_id !== userId && conv.user2_id !== userId) {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }
    const enriched = await enrichConversation(conv, userId);
    res.json({ success: true, data: enriched });
  } catch (error: any) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch conversation', error: error.message });
  }
};

/**
 * Create or get existing conversation
 */
export const createConversation = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { other_user_id } = req.body;

    if (!other_user_id) {
      res.status(400).json({ success: false, message: 'other_user_id is required' });
      return;
    }

    // Check connection
    const connected = await checkConnection(userId, other_user_id);
    if (!connected) {
      res.status(403).json({ success: false, message: 'You must be connected to start a conversation' });
      return;
    }

    // Check block
    if (await isBlocked(userId, other_user_id)) {
      res.status(403).json({ success: false, message: 'Cannot chat with this user' });
      return;
    }

    // Normalize ordering for unique constraint
    const [u1, u2] = [userId, other_user_id].sort();

    // Find or create
    let conversation = await Conversation.findOne({
      where: {
        [Op.or]: [
          { user1_id: u1, user2_id: u2 },
          { user1_id: u2, user2_id: u1 },
        ],
      },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        user1_id: u1,
        user2_id: u2,
      });
    }

    res.json({ success: true, data: conversation });
  } catch (error: any) {
    console.error('Error creating conversation:', error);
    res.status(500).json({ success: false, message: 'Failed to create conversation', error: error.message });
  }
};

/**
 * Get messages for a conversation
 */
export const getMessages = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { id } = req.params;
    const { page = '1', limit = '30' } = req.query;

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string)));
    const offset = (pageNum - 1) * limitNum;

    // Verify user is part of conversation
    const conversation = await Conversation.findByPk(id);
    if (!conversation) {
      res.status(404).json({ success: false, message: 'Conversation not found' });
      return;
    }

    if (conversation.user1_id !== userId && conversation.user2_id !== userId) {
      res.status(403).json({ success: false, message: 'Not authorized to view this conversation' });
      return;
    }

    const { rows: messages, count: total } = await Message.findAndCountAll({
      where: { conversation_id: id },
      order: [['created_at', 'DESC']],
      limit: limitNum,
      offset,
    });

    res.json({
      success: true,
      data: {
        messages: messages.reverse(), // Return in chronological order
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch messages', error: error.message });
  }
};

/**
 * Send a message (REST fallback — Socket.io preferred)
 */
export const sendMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { id } = req.params;
    const { content, message_type = 'text' } = req.body;

    if (!content || content.trim().length === 0) {
      res.status(400).json({ success: false, message: 'Message content is required' });
      return;
    }

    // Verify conversation
    const conversation = await Conversation.findByPk(id);
    if (!conversation) {
      res.status(404).json({ success: false, message: 'Conversation not found' });
      return;
    }

    if (conversation.user1_id !== userId && conversation.user2_id !== userId) {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    // Check block
    const otherUserId = conversation.user1_id === userId ? conversation.user2_id : conversation.user1_id;
    if (await isBlocked(userId, otherUserId)) {
      res.status(403).json({ success: false, message: 'Cannot send messages to this user' });
      return;
    }

    // Sanitize content (basic HTML strip)
    const sanitizedContent = content.replace(/<[^>]*>/g, '').substring(0, 5000);

    const message = await Message.create({
      conversation_id: id,
      sender_id: userId,
      content: sanitizedContent,
      message_type,
    });

    // Update conversation timestamp
    conversation.last_message_at = new Date();
    await conversation.save();

    // Check if this is the first unread message and create notification
    const existingUnread = await Message.count({
      where: {
        conversation_id: id,
        sender_id: userId,
        is_read: false,
      },
    });

    if (existingUnread <= 1) {
      const senderProfile = await RoommateProfile.findOne({ where: { user_id: userId } });
      const msgNotif = await Notification.create({
        user_id: otherUserId,
        type: 'message:new',
        title: `${senderProfile?.display_name || 'Someone'} sent you a message`,
        body: sanitizedContent.substring(0, 100),
        metadata: JSON.stringify({ conversation_id: id, sender_id: userId }),
      });

      // Real-time: push message notification to recipient instantly
      const unreadCount = await Notification.count({ where: { user_id: otherUserId, is_read: false } });
      emitNotification(otherUserId, msgNotif, unreadCount);
    }

    res.status(201).json({ success: true, data: message });
  } catch (error: any) {
    console.error('Error sending message:', error);
    res.status(500).json({ success: false, message: 'Failed to send message', error: error.message });
  }
};

/**
 * Mark all messages in conversation as read
 */
export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { id } = req.params;

    const conversation = await Conversation.findByPk(id);
    if (!conversation) {
      res.status(404).json({ success: false, message: 'Conversation not found' });
      return;
    }

    if (conversation.user1_id !== userId && conversation.user2_id !== userId) {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    await Message.update(
      { is_read: true },
      {
        where: {
          conversation_id: id,
          sender_id: { [Op.ne]: userId },
          is_read: false,
        },
      }
    );

    res.json({ success: true, message: 'Messages marked as read' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to mark as read', error: error.message });
  }
};

export default {
  listConversations,
  getConversation,
  createConversation,
  getMessages,
  sendMessage,
  markAsRead,
};
