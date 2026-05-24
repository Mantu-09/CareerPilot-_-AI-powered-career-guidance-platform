import { Request, Response } from 'express';
import { Op } from 'sequelize';
import PaperRequest from '../models/PaperRequest.model';

// ─── Track upvotes per IP/session to prevent spam ────────────────────────────
// In-memory map: requestId -> Set of userIds/IPs who upvoted this session
// For production, use Redis. This works fine for now.
const upvoteTracker = new Map<string, Set<string>>();

const getVoterKey = (req: Request): string => {
  const user = (req as any).user;
  return user?.userId || req.ip || 'anonymous';
};

// ─── List Requests (public) ───────────────────────────────────────────────────
export const listRequests = async (req: Request, res: Response) => {
  try {
    const {
      status = 'pending',
      category,
      page = 1,
      limit = 20,
      sort = 'upvotes', // upvotes | createdAt
    } = req.query;

    const where: any = {};
    if (status && status !== 'all') where.status = status;
    if (category) where.categorySlug = category;

    const order: any[] = sort === 'upvotes'
      ? [['upvotes', 'DESC'], ['createdAt', 'DESC']]
      : [['createdAt', 'DESC']];

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows } = await PaperRequest.findAndCountAll({
      where,
      order,
      limit: Number(limit),
      offset,
    });

    // Mark which ones the current user has upvoted
    const voterKey = getVoterKey(req);
    const requests = rows.map(r => ({
      ...r.toJSON(),
      hasUpvoted: upvoteTracker.get(r.id)?.has(voterKey) || false,
    }));

    return res.json({
      success: true,
      data: {
        requests,
        pagination: {
          currentPage: Number(page),
          totalPages: Math.ceil(count / Number(limit)),
          totalItems: count,
        },
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Create Request (public / optional auth) ──────────────────────────────────
export const createRequest = async (req: Request, res: Response) => {
  try {
    const { title, examName, subject, year, categorySlug, description } = req.body;

    if (!title || title.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Title must be at least 5 characters' });
    }

    const user = (req as any).user;

    // Rate limit: max 3 requests per IP per day (basic)
    // For production use Redis

    const request = await PaperRequest.create({
      title: title.trim(),
      examName: examName?.trim(),
      subject: subject?.trim(),
      year: year ? Number(year) : undefined,
      categorySlug: categorySlug?.trim(),
      description: description?.trim(),
      requestedBy: user?.userId,
      upvotes: 1, // starts with 1 (own upvote)
    });

    // Auto-upvote for the creator
    const voterKey = getVoterKey(req);
    upvoteTracker.set(request.id, new Set([voterKey]));

    return res.status(201).json({
      success: true,
      data: { ...request.toJSON(), hasUpvoted: true },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Upvote / Un-upvote (toggle) ─────────────────────────────────────────────
export const toggleUpvote = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const voterKey = getVoterKey(req);

    const request = await PaperRequest.findByPk(id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    if (!upvoteTracker.has(id)) upvoteTracker.set(id, new Set());
    const voters = upvoteTracker.get(id)!;

    let hasUpvoted: boolean;
    if (voters.has(voterKey)) {
      // Un-upvote
      voters.delete(voterKey);
      await request.decrement('upvotes');
      hasUpvoted = false;
    } else {
      // Upvote
      voters.add(voterKey);
      await request.increment('upvotes');
      hasUpvoted = true;
    }

    await request.reload();
    return res.json({ success: true, data: { upvotes: request.upvotes, hasUpvoted } });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Admin: Update Status ─────────────────────────────────────────────────────
export const updateRequestStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;

    const validStatuses = ['pending', 'in_progress', 'fulfilled', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const request = await PaperRequest.findByPk(id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    await request.update({ status, adminNote: adminNote?.trim() });
    return res.json({ success: true, data: request });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Admin: Get Stats ─────────────────────────────────────────────────────────
export const getRequestStats = async (_req: Request, res: Response) => {
  try {
    const [pending, inProgress, fulfilled, rejected, topRequested] = await Promise.all([
      PaperRequest.count({ where: { status: 'pending' } }),
      PaperRequest.count({ where: { status: 'in_progress' } }),
      PaperRequest.count({ where: { status: 'fulfilled' } }),
      PaperRequest.count({ where: { status: 'rejected' } }),
      PaperRequest.findAll({ order: [['upvotes', 'DESC']], limit: 5 }),
    ]);

    return res.json({
      success: true,
      data: { pending, inProgress, fulfilled, rejected, topRequested },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
