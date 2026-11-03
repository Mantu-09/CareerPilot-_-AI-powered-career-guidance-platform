/**
 * College Finder — Advisor Chat Controller (Prompt 9)
 *
 * Exposes:
 *   • POST /colleges/college-advisor/chat: Streaming SSE conversation with tool-calling
 *   • GET /colleges/college-advisor/conversations: List authenticated user's conversations
 *   • GET /colleges/college-advisor/conversations/:id: Get full conversation messages (IDOR protected)
 *   • DELETE /colleges/college-advisor/conversations/:id: Delete single conversation (DPDP erasure)
 *   • DELETE /colleges/college-advisor/conversations: Bulk erase all user's conversations
 */

import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import {
  CfAdvisorConversation,
  CfAdvisorMessage,
} from '../../models/college-finder';
import { handleAdvisorChatStream } from '../../services/college-finder/cfChat.service';
import { logger } from '../../utils/logger';

export class CfChatController {
  /**
   * POST /colleges/college-advisor/chat
   * SSE streaming endpoint with tool calling.
   */
  static async chat(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required for Advisor Chat.' });
        return;
      }

      // Configure Server-Sent Events headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');

      await handleAdvisorChatStream(
        {
          userId,
          conversationId: req.body.conversationId || undefined,
          message: req.body.message,
          context: req.body.context,
        },
        req,
        res,
      );
    } catch (err: any) {
      logger.error(`[CfChatController.chat] Unexpected stream error: ${err.message}`, {
        error: err.stack,
      });
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: 'Failed to initiate advisor stream.' });
      }
    }
  }

  /**
   * GET /colleges/college-advisor/conversations
   * Lists the authenticated student's past conversations.
   */
  static async listConversations(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required.' });
      }

      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
      const offset = (page - 1) * limit;

      const { count, rows } = await CfAdvisorConversation.findAndCountAll({
        where: { userId },
        order: [['lastMessageAt', 'DESC']],
        limit,
        offset,
      });

      return res.status(200).json({
        success: true,
        data: {
          conversations: rows.map((c) => ({
            id: c.id,
            title: c.title,
            college_slug: c.collegeSlug,
            message_count: c.messageCount,
            last_message_at: c.lastMessageAt,
            created_at: c.createdAt,
          })),
          pagination: {
            total: count,
            page,
            limit,
            total_pages: Math.ceil(count / limit) || 1,
          },
        },
      });
    } catch (err: any) {
      logger.error(`[CfChatController.listConversations] Error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to list conversations.' });
    }
  }

  /**
   * GET /colleges/college-advisor/conversations/:id
   * Retrieves messages for a specific conversation with strict ownership check (no IDOR).
   */
  static async getConversation(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required.' });
      }

      const { id } = req.params;

      const conversation = await CfAdvisorConversation.findOne({
        where: { id, userId },
        include: [
          {
            model: CfAdvisorMessage,
            as: 'messages',
            attributes: [
              'id',
              'role',
              'content',
              'toolNames',
              'collegeCards',
              'comparisonData',
              'sources',
              'followUpSuggestions',
              'createdAt',
            ],
          },
        ],
        order: [[{ model: CfAdvisorMessage, as: 'messages' }, 'createdAt', 'ASC']],
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found or access denied.',
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          id: conversation.id,
          title: conversation.title,
          college_slug: conversation.collegeSlug,
          message_count: conversation.messageCount,
          last_message_at: conversation.lastMessageAt,
          messages: (conversation as any).messages || [],
        },
      });
    } catch (err: any) {
      logger.error(`[CfChatController.getConversation] Error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to retrieve conversation.' });
    }
  }

  /**
   * DELETE /colleges/college-advisor/conversations/:id
   * Erases a single conversation (DPDP Right to Erasure).
   */
  static async deleteConversation(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required.' });
      }

      const { id } = req.params;

      const conversation = await CfAdvisorConversation.findOne({
        where: { id, userId },
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found or access denied.',
        });
      }

      await conversation.destroy();

      return res.status(200).json({
        success: true,
        message: 'Conversation erased successfully.',
      });
    } catch (err: any) {
      logger.error(`[CfChatController.deleteConversation] Error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to delete conversation.' });
    }
  }

  /**
   * DELETE /colleges/college-advisor/conversations
   * Erases ALL conversations for the authenticated user (DPDP Right to be Forgotten).
   */
  static async clearAllConversations(req: AuthRequest, res: Response): Promise<Response> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required.' });
      }

      const deletedCount = await CfAdvisorConversation.destroy({
        where: { userId },
      });

      return res.status(200).json({
        success: true,
        message: `All ${deletedCount} conversation(s) erased successfully.`,
        deleted_count: deletedCount,
      });
    } catch (err: any) {
      logger.error(`[CfChatController.clearAllConversations] Error: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Failed to erase conversations.' });
    }
  }
}
