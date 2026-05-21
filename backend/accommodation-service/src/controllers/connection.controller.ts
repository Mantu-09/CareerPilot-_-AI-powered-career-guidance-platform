import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { ConnectionRequest, RoommateProfile, Notification } from '../models';
import { AuthRequest } from '../middleware/auth.middleware';
import { isBlocked } from '../middleware/block.middleware';
import { emitNotification } from '../utils/socketEmit';

// ============================================
// Connection Request Controller
// LinkedIn-style connection flow
// ============================================

/**
 * Safe city parser — handles 3 formats Sequelize may return:
 *   1. Already-parsed JS Array:  ['Delhi', 'Mumbai']  (Sequelize ARRAY type)
 *   2. JSON string:              '["Delhi","Mumbai"]'
 *   3. Plain CSV string:         'Phagwara, Punjab'
 */
const safeParseCity = (raw?: string | string[] | null): string => {
  if (!raw) return '';
  // Case 1: Sequelize already parsed it as a JS array
  if (Array.isArray(raw)) return raw[0] || '';
  // Case 2 & 3: it's a string — try JSON parse first
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed[0] || '';
    return String(parsed);
  } catch {
    // Case 3: plain CSV string like 'Phagwara, Punjab'
    return raw.split(',')[0].trim();
  }
};

/**
 * Send a connection request
 */
export const sendRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { receiver_id, message } = req.body;

    if (!receiver_id) {
      res.status(400).json({ success: false, message: 'receiver_id is required' });
      return;
    }

    // Cannot send to self
    if (userId === receiver_id) {
      res.status(400).json({ success: false, message: 'Cannot send a request to yourself' });
      return;
    }

    // Check block
    if (await isBlocked(userId, receiver_id)) {
      res.status(403).json({ success: false, message: 'Cannot connect with this user' });
      return;
    }

    // Check duplicate
    const existing = await ConnectionRequest.findOne({
      where: { sender_id: userId, receiver_id },
    });
    if (existing) {
      res.status(409).json({ success: false, message: 'Connection request already exists' });
      return;
    }

    // Check reverse request
    const reverse = await ConnectionRequest.findOne({
      where: { sender_id: receiver_id, receiver_id: userId, status: 'pending' },
    });
    if (reverse) {
      // Auto-accept: they sent a request first
      reverse.status = 'accepted';
      await reverse.save();

      // Create notification
      await Notification.create({
        user_id: receiver_id,
        type: 'connection:accepted',
        title: 'Connection accepted!',
        body: 'Your connection request was accepted.',
        metadata: JSON.stringify({ sender_id: userId }),
      });

      res.json({
        success: true,
        message: 'Connection automatically accepted — they already sent you a request!',
        data: reverse,
      });
      return;
    }

    // ── Validate receiver has a RentMate profile ──────────────────────────
    const receiverProfile = await RoommateProfile.findOne({
      where: { user_id: receiver_id },
      attributes: ['id', 'display_name'],
    });
    if (!receiverProfile) {
      res.status(404).json({ success: false, message: 'This user does not have a RentMate profile.' });
      return;
    }

    const request = await ConnectionRequest.create({
      sender_id: userId,
      receiver_id,
      message: message?.substring(0, 500),
    });

    // Create notification for receiver — non-fatal if it fails
    try {
      const senderProfile = await RoommateProfile.findOne({ where: { user_id: userId } });
      const newNotif = await Notification.create({
        user_id: receiver_id,
        type: 'connection:request_received',
        title: `${senderProfile?.display_name || 'Someone'} wants to connect`,
        body: message || 'Sent you a connection request.',
        metadata: JSON.stringify({ sender_id: userId, request_id: request.id }),
      });
      const unread = await Notification.count({ where: { user_id: receiver_id, is_read: false } });
      emitNotification(receiver_id, newNotif, unread);
    } catch (notifError: any) {
      console.warn('Notification creation failed (non-fatal):', notifError.message);
    }

    res.status(201).json({
      success: true,
      message: 'Connection request sent!',
      data: request,
    });
  } catch (error: any) {
    console.error('Error sending connection request:', {
      name: error.name,
      message: error.message,
      parent: error.parent?.message,
      sql: error.parent?.sql?.substring(0, 200),
      status: error.status,
      code: error.parent?.code,
      constraint: error.parent?.constraint,
    });
    // Expose error details temporarily for debugging
    res.status(500).json({
      success: false,
      message: 'Failed to send request',
      debug_error: error.message,
      debug_constraint: error.parent?.constraint,
      debug_code: error.parent?.code,
    });
  }
};


/**
 * Get received pending requests
 */
export const getReceivedRequests = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;

    const requests = await ConnectionRequest.findAll({
      where: { receiver_id: userId, status: 'pending' },
      order: [['created_at', 'DESC']],
    });

    // Attach sender profile info
    const enriched = await Promise.all(
      requests.map(async (r) => {
        const senderProfile = await RoommateProfile.findOne({ where: { user_id: r.sender_id } });
        return {
          ...r.toJSON(),
          sender: senderProfile
            ? {
                user_id: r.sender_id,
                display_name: senderProfile.display_name,
                age: senderProfile.age,
                gender: senderProfile.gender,
                occupation: senderProfile.occupation,
                institution_or_company: senderProfile.institution_or_company,
                preferred_city: safeParseCity(senderProfile.preferred_cities),
                profile_photo_url: senderProfile.profile_photo_url,
                is_verified: senderProfile.is_verified,
              }
            : {
                // Fallback: no RoommateProfile yet, still show the request
                user_id: r.sender_id,
                display_name: 'RentMate User',
                age: null,
                gender: null,
                occupation: null,
                institution_or_company: null,
                preferred_city: null,
                profile_photo_url: null,
                is_verified: false,
              },
        };
      })
    );

    res.json({ success: true, data: enriched });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch requests', error: error.message });
  }
};

/**
 * Get sent requests
 */
export const getSentRequests = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;

    const requests = await ConnectionRequest.findAll({
      where: { sender_id: userId },
      order: [['created_at', 'DESC']],
    });

    const enriched = await Promise.all(
      requests.map(async (r) => {
        const receiverProfile = await RoommateProfile.findOne({ where: { user_id: r.receiver_id } });
        return {
          ...r.toJSON(),
          receiver: receiverProfile
            ? {
                user_id: r.receiver_id,
                display_name: receiverProfile.display_name,
                age: receiverProfile.age,
                gender: receiverProfile.gender,
                occupation: receiverProfile.occupation,
                institution_or_company: receiverProfile.institution_or_company,
                preferred_city: safeParseCity(receiverProfile.preferred_cities),
                profile_photo_url: receiverProfile.profile_photo_url,
                is_verified: receiverProfile.is_verified,
              }
            : null,
        };
      })
    );

    res.json({ success: true, data: enriched });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch sent requests', error: error.message });
  }
};

/**
 * Accept a connection request
 */
export const acceptRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { id } = req.params;

    const request = await ConnectionRequest.findByPk(id);
    if (!request) {
      res.status(404).json({ success: false, message: 'Request not found' });
      return;
    }

    if (request.receiver_id !== userId) {
      res.status(403).json({ success: false, message: 'Only the receiver can accept' });
      return;
    }

    if (request.status !== 'pending') {
      res.status(400).json({ success: false, message: `Request is already ${request.status}` });
      return;
    }

    request.status = 'accepted';
    await request.save();

    // Notify sender
    const receiverProfile = await RoommateProfile.findOne({ where: { user_id: userId } });
    const acceptNotif = await Notification.create({
      user_id: request.sender_id,
      type: 'connection:accepted',
      title: `${receiverProfile?.display_name || 'Someone'} accepted your request`,
      body: 'You can now message each other!',
      metadata: JSON.stringify({ receiver_id: userId, request_id: id }),
    });

    // Real-time: push accepted notification to original sender
    const unreadSender = await Notification.count({ where: { user_id: request.sender_id, is_read: false } });
    emitNotification(request.sender_id, acceptNotif, unreadSender);

    res.json({
      success: true,
      message: 'Connection accepted!',
      data: request,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to accept request', error: error.message });
  }
};

/**
 * Decline a connection request
 */
export const declineRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { id } = req.params;

    const request = await ConnectionRequest.findByPk(id);
    if (!request) {
      res.status(404).json({ success: false, message: 'Request not found' });
      return;
    }

    if (request.receiver_id !== userId) {
      res.status(403).json({ success: false, message: 'Only the receiver can decline' });
      return;
    }

    if (request.status !== 'pending') {
      res.status(400).json({ success: false, message: `Request is already ${request.status}` });
      return;
    }

    request.status = 'declined';
    await request.save();

    res.json({ success: true, message: 'Connection declined', data: request });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to decline request', error: error.message });
  }
};

/**
 * Withdraw a sent request
 */
export const withdrawRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { id } = req.params;

    const request = await ConnectionRequest.findByPk(id);
    if (!request) {
      res.status(404).json({ success: false, message: 'Request not found' });
      return;
    }

    if (request.sender_id !== userId) {
      res.status(403).json({ success: false, message: 'Only the sender can withdraw' });
      return;
    }

    if (request.status !== 'pending') {
      res.status(400).json({ success: false, message: `Cannot withdraw — request is ${request.status}` });
      return;
    }

    await request.destroy();

    res.json({ success: true, message: 'Request withdrawn' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to withdraw request', error: error.message });
  }
};

/**
 * Get all accepted connections for current user
 */
export const getConnections = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;

    const connections = await ConnectionRequest.findAll({
      where: {
        status: 'accepted',
        [Op.or]: [{ sender_id: userId }, { receiver_id: userId }],
      },
      order: [['updated_at', 'DESC']],
    });

    const enriched = await Promise.all(
      connections.map(async (c) => {
        const otherUserId = c.sender_id === userId ? c.receiver_id : c.sender_id;
        const profile = await RoommateProfile.findOne({ where: { user_id: otherUserId } });
        return {
          ...c.toJSON(),
          connected_user: profile
            ? {
                user_id: otherUserId,
                display_name: profile.display_name,
                age: profile.age,
                gender: profile.gender,
                occupation: profile.occupation,
                institution_or_company: profile.institution_or_company,
                preferred_city: safeParseCity(profile.preferred_cities),
                profile_photo_url: profile.profile_photo_url,
                is_verified: profile.is_verified,
                bio: profile.bio,
              }
            : null,
        };
      })
    );

    res.json({ success: true, data: enriched });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch connections', error: error.message });
  }
};

/**
 * Get connection status between current user and another user
 */
export const getConnectionStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { user_id: otherUserId } = req.params;

    const request = await ConnectionRequest.findOne({
      where: {
        [Op.or]: [
          { sender_id: userId, receiver_id: otherUserId },
          { sender_id: otherUserId, receiver_id: userId },
        ],
      },
    });

    if (!request) {
      res.json({ success: true, data: { status: 'none', request: null } });
      return;
    }

    let relationship = 'none';
    if (request.status === 'accepted') {
      relationship = 'connected';
    } else if (request.status === 'pending' && request.sender_id === userId) {
      relationship = 'pending_sent';
    } else if (request.status === 'pending' && request.receiver_id === userId) {
      relationship = 'pending_received';
    } else if (request.status === 'declined') {
      relationship = 'declined';
    } else if (request.status === 'withdrawn') {
      relationship = 'withdrawn';
    }

    res.json({
      success: true,
      data: {
        status: relationship,
        request: request.toJSON(),
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to check status', error: error.message });
  }
};

/**
 * Remove a connection (delete accepted request)
 */
export const removeConnection = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { user_id: otherUserId } = req.params;

    const request = await ConnectionRequest.findOne({
      where: {
        status: 'accepted',
        [Op.or]: [
          { sender_id: userId, receiver_id: otherUserId },
          { sender_id: otherUserId, receiver_id: userId },
        ],
      },
    });

    if (!request) {
      res.status(404).json({ success: false, message: 'Connection not found' });
      return;
    }

    await request.destroy();
    res.json({ success: true, message: 'Connection removed' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to remove connection', error: error.message });
  }
};

export default {
  sendRequest,
  getReceivedRequests,
  getSentRequests,
  acceptRequest,
  declineRequest,
  withdrawRequest,
  getConnections,
  getConnectionStatus,
  removeConnection,
};
