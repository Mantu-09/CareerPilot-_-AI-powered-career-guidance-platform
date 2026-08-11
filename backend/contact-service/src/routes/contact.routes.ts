import { Router, Request, Response, NextFunction } from 'express';
import { ContactSubmission, FAQ, SupportTicket, TicketMessage, NewsletterSubscriber } from '../models';
import { Op } from 'sequelize';
import jwt, { JwtPayload } from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';

const router = Router();

// ──────────────────────────────────────────────────────────────────────────────
// Inline JWT auth middleware (contact-service has no separate middleware file)
// ──────────────────────────────────────────────────────────────────────────────
interface AuthRequest extends Request {
  user?: { userId: string; role: string; email: string };
}

const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Authentication required' });
    return;
  }
  const secret = process.env.JWT_SECRET;
  if (!secret) { res.status(500).json({ success: false, message: 'Server configuration error' }); return; }
  try {
    const decoded = jwt.verify(authHeader.slice(7), secret) as JwtPayload & { userId?: string; role?: string; email?: string };
    (req as AuthRequest).user = { userId: decoded.userId || '', role: decoded.role || '', email: decoded.email || '' };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  const user = (req as AuthRequest).user;
  if (!['admin', 'super_admin', 'platform_admin', 'support'].includes(user?.role || '')) {
    res.status(403).json({ success: false, message: 'Admin access required' });
    return;
  }
  next();
};

// Rate limiter for public write endpoints (contact form, newsletter)
const publicWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please slow down.' },
});

// =====================
// CONTACT SUBMISSIONS
// =====================

// Submit contact form — public but rate-limited to prevent spam
router.post('/contact', publicWriteLimiter, async (req: Request, res: Response) => {
  try {
    const { name, email, phone, subject, message, category, userId } = req.body;
    const submission = await ContactSubmission.create({
      name, email, phone, subject, message,
      category: category || 'general',
      userId
    });
    res.status(201).json({
      success: true,
      message: 'Contact form submitted successfully. We will get back to you soon!',
      // Only return the ticket reference, not the full object with internal IDs
      data: { id: submission.id, createdAt: submission.createdAt }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to submit contact form' });
  }
});

// Get all contact submissions — admin only (contains full PII: names, emails, phone numbers)
router.get('/contact', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { status, category, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};
    if (status) where.status = status;
    if (category) where.category = category;
    const { count, rows } = await ContactSubmission.findAndCountAll({
      where, order: [['createdAt', 'DESC']], limit: Number(limit), offset
    });
    res.json({ success: true, data: rows, pagination: { total: count, page: Number(page), totalPages: Math.ceil(count / Number(limit)) } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch submissions' });
  }
});

// Update contact submission status — admin only
router.patch('/contact/:id', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, response, priority, assignedTo } = req.body;
    const submission = await ContactSubmission.findByPk(id);
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });
    const updates: any = {};
    if (status) updates.status = status;
    if (response) updates.response = response;
    if (priority) updates.priority = priority;
    if (assignedTo) updates.assignedTo = assignedTo;
    if (status === 'resolved') updates.resolvedAt = new Date();
    await submission.update(updates);
    res.json({ success: true, message: 'Submission updated', data: submission });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to update submission' });
  }
});

// =====================
// FAQs
// =====================

// Get all FAQs — public
router.get('/faqs', async (req: Request, res: Response) => {
  try {
    const { category, search } = req.query;
    const where: any = { isActive: true };
    if (category) where.category = category;
    if (search) {
      where[Op.or] = [
        { question: { [Op.like]: `%${search}%` } },
        { answer: { [Op.like]: `%${search}%` } }
      ];
    }
    const faqs = await FAQ.findAll({ where, order: [['order', 'ASC'], ['createdAt', 'DESC']] });
    res.json({ success: true, data: faqs });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch FAQs' });
  }
});

// Get FAQ categories — public
router.get('/faqs/categories', async (req: Request, res: Response) => {
  try {
    const faqs = await FAQ.findAll({ where: { isActive: true }, attributes: ['category'], group: ['category'] });
    res.json({ success: true, data: faqs.map(f => f.category) });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch categories' });
  }
});

// Mark FAQ as helpful — public (lightweight, no PII)
router.post('/faqs/:id/feedback', async (req: Request, res: Response) => {
  try {
    const faq = await FAQ.findByPk(req.params.id);
    if (!faq) return res.status(404).json({ success: false, message: 'FAQ not found' });
    if (req.body.helpful) { await faq.increment('helpfulCount'); }
    else { await faq.increment('notHelpfulCount'); }
    res.json({ success: true, message: 'Feedback recorded' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to record feedback' });
  }
});

// Create / Update / Delete FAQ — admin only
router.post('/faqs', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { question, answer, category, tags, order } = req.body;
    const faq = await FAQ.create({ question, answer, category: category || 'general', tags, order: order || 0 });
    res.status(201).json({ success: true, data: faq });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to create FAQ' });
  }
});

router.put('/faqs/:id', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const faq = await FAQ.findByPk(req.params.id);
    if (!faq) return res.status(404).json({ success: false, message: 'FAQ not found' });
    await faq.update(req.body);
    res.json({ success: true, data: faq });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to update FAQ' });
  }
});

router.delete('/faqs/:id', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const faq = await FAQ.findByPk(req.params.id);
    if (!faq) return res.status(404).json({ success: false, message: 'FAQ not found' });
    await faq.destroy();
    res.json({ success: true, message: 'FAQ deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to delete FAQ' });
  }
});

// =====================
// SUPPORT TICKETS
// =====================

// Create support ticket — require auth so userId comes from JWT, not body
router.post('/tickets', authenticate, async (req: Request, res: Response) => {
  try {
    const userIdStr = (req as AuthRequest).user!.userId;
    const { subject, description, category, priority, attachments } = req.body;
    const ticket = await SupportTicket.create({
      ticketNumber: '',
      userId: Number(userIdStr),   // model expects number; JWT gives string
      subject, description,
      category: category || 'other',
      priority: priority || 'medium',
      attachments
    });
    await TicketMessage.create({ ticketId: ticket.id, senderId: Number(userIdStr), senderType: 'user', message: description });
    res.status(201).json({ success: true, message: `Support ticket created. Your ticket number is ${ticket.ticketNumber}`, data: ticket });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to create ticket' });
  }
});

// Get user's tickets — auth required, only own tickets
router.get('/tickets/user/:userId', authenticate, async (req: Request, res: Response) => {
  try {
    const callerUserIdStr = (req as AuthRequest).user!.userId;
    const callerRole = (req as AuthRequest).user!.role;
    const { userId } = req.params;
    // Users can only see their own tickets; admins/support can see any
    if (callerUserIdStr !== userId && !['admin', 'super_admin', 'platform_admin', 'support'].includes(callerRole)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const where: any = { userId: Number(userId) }; // model expects number
    if (status) where.status = status;
    const { count, rows } = await SupportTicket.findAndCountAll({ where, order: [['createdAt', 'DESC']], limit: Number(limit), offset });
    res.json({ success: true, data: rows, pagination: { total: count, page: Number(page), totalPages: Math.ceil(count / Number(limit)) } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch tickets' });
  }
});

// Get ticket by number — auth required to prevent enumeration of ticket contents
router.get('/tickets/:ticketNumber', authenticate, async (req: Request, res: Response) => {
  try {
    const callerUserIdStr = (req as AuthRequest).user!.userId;
    const callerRole = (req as AuthRequest).user!.role;
    const ticket = await SupportTicket.findOne({
      where: { ticketNumber: req.params.ticketNumber },
      include: [{ model: TicketMessage, as: 'messages', where: { isInternal: false }, required: false, order: [['createdAt', 'ASC']] }]
    });
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
    // Only ticket owner or admin/support can view — compare number vs number
    if (ticket.userId !== Number(callerUserIdStr) && !['admin', 'super_admin', 'platform_admin', 'support'].includes(callerRole)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    res.json({ success: true, data: ticket });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch ticket' });
  }
});

// Add message to ticket — auth required; isInternal flag only settable by staff
router.post('/tickets/:ticketNumber/messages', authenticate, async (req: Request, res: Response) => {
  try {
    const callerUserIdStr = (req as AuthRequest).user!.userId;
    const callerRole = (req as AuthRequest).user!.role;
    const isStaff = ['admin', 'super_admin', 'platform_admin', 'support'].includes(callerRole);
    const ticket = await SupportTicket.findOne({ where: { ticketNumber: req.params.ticketNumber } });
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
    if (ticket.userId !== Number(callerUserIdStr) && !isStaff) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    const { message, attachments } = req.body;
    // isInternal can only be set by staff — users cannot post internal notes
    const isInternal = isStaff ? (req.body.isInternal || false) : false;
    const ticketMessage = await TicketMessage.create({
      ticketId: ticket.id,
      senderId: Number(callerUserIdStr),
      senderType: isStaff ? 'support' : 'user',   // enum: 'user'|'support'|'system' (not 'staff')
      message, attachments, isInternal
    });
    if (!isStaff && ticket.status === 'pending_user') {
      await ticket.update({ status: 'in_progress' });
    }
    res.status(201).json({ success: true, data: ticketMessage });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to add message' });
  }
});

// Update ticket status — admin/support only
router.patch('/tickets/:ticketNumber/status', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const ticket = await SupportTicket.findOne({ where: { ticketNumber: req.params.ticketNumber } });
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
    const { status, assignedTo } = req.body;
    const updates: any = { status };
    if (assignedTo) updates.assignedTo = assignedTo;
    if (status === 'resolved') updates.resolvedAt = new Date();
    if (status === 'closed') updates.closedAt = new Date();
    await ticket.update(updates);
    res.json({ success: true, message: 'Ticket status updated', data: ticket });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to update ticket' });
  }
});

// Submit satisfaction rating — auth required (only ticket owner)
router.post('/tickets/:ticketNumber/rating', authenticate, async (req: Request, res: Response) => {
  try {
    const callerUserIdStr = (req as AuthRequest).user!.userId;
    const ticket = await SupportTicket.findOne({ where: { ticketNumber: req.params.ticketNumber } });
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
    if (ticket.userId !== Number(callerUserIdStr)) return res.status(403).json({ success: false, message: 'Access denied' });
    await ticket.update({ satisfactionRating: req.body.rating, satisfactionFeedback: req.body.feedback });
    res.json({ success: true, message: 'Thank you for your feedback!' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to submit rating' });
  }
});

// =====================
// NEWSLETTER
// =====================

// Subscribe — public but rate-limited; deduplication prevents email bombing
router.post('/newsletter/subscribe', publicWriteLimiter, async (req: Request, res: Response) => {
  try {
    const { email, name, preferences, source } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Valid email required' });
    }
    const existing = await NewsletterSubscriber.findOne({ where: { email } });
    if (existing) {
      if (existing.isActive) return res.status(400).json({ success: false, message: 'Email already subscribed' });
      await existing.update({ isActive: true, subscribedAt: new Date(), unsubscribedAt: undefined, preferences });
      return res.json({ success: true, message: 'Welcome back! Subscription reactivated' });
    }
    await NewsletterSubscriber.create({ email, name, preferences, source });
    res.status(201).json({ success: true, message: 'Successfully subscribed to newsletter!' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to subscribe' });
  }
});

// Unsubscribe — public (must be accessible via email link without login)
router.post('/newsletter/unsubscribe', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const subscriber = await NewsletterSubscriber.findOne({ where: { email } });
    if (!subscriber) return res.status(404).json({ success: false, message: 'Email not found' });
    await subscriber.update({ isActive: false, unsubscribedAt: new Date() });
    res.json({ success: true, message: 'Successfully unsubscribed from newsletter' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to unsubscribe' });
  }
});

// Update preferences — auth required
router.patch('/newsletter/preferences', authenticate, async (req: Request, res: Response) => {
  try {
    const { email, preferences } = req.body;
    const subscriber = await NewsletterSubscriber.findOne({ where: { email } });
    if (!subscriber) return res.status(404).json({ success: false, message: 'Email not found' });
    await subscriber.update({ preferences });
    res.json({ success: true, message: 'Preferences updated' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to update preferences' });
  }
});

export default router;
