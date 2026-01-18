import { Router, Request, Response } from 'express';
import { ContactSubmission, FAQ, SupportTicket, TicketMessage, NewsletterSubscriber } from '../models';
import { Op } from 'sequelize';

const router = Router();

// =====================
// CONTACT SUBMISSIONS
// =====================

// Submit contact form
router.post('/contact', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, subject, message, category, userId } = req.body;
    
    const submission = await ContactSubmission.create({
      name,
      email,
      phone,
      subject,
      message,
      category: category || 'general',
      userId
    });
    
    res.status(201).json({
      success: true,
      message: 'Contact form submitted successfully. We will get back to you soon!',
      data: submission
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to submit contact form', error: error.message });
  }
});

// Get all contact submissions (admin)
router.get('/contact', async (req: Request, res: Response) => {
  try {
    const { status, category, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    const where: any = {};
    if (status) where.status = status;
    if (category) where.category = category;
    
    const { count, rows } = await ContactSubmission.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset
    });
    
    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: Number(page),
        totalPages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch submissions', error: error.message });
  }
});

// Update contact submission status (admin)
router.patch('/contact/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, response, priority, assignedTo } = req.body;
    
    const submission = await ContactSubmission.findByPk(id);
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }
    
    const updates: any = {};
    if (status) updates.status = status;
    if (response) updates.response = response;
    if (priority) updates.priority = priority;
    if (assignedTo) updates.assignedTo = assignedTo;
    if (status === 'resolved') updates.resolvedAt = new Date();
    
    await submission.update(updates);
    
    res.json({ success: true, message: 'Submission updated', data: submission });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to update submission', error: error.message });
  }
});

// =====================
// FAQs
// =====================

// Get all FAQs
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
    
    const faqs = await FAQ.findAll({
      where,
      order: [['order', 'ASC'], ['createdAt', 'DESC']]
    });
    
    res.json({ success: true, data: faqs });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch FAQs', error: error.message });
  }
});

// Get FAQ categories
router.get('/faqs/categories', async (req: Request, res: Response) => {
  try {
    const faqs = await FAQ.findAll({
      where: { isActive: true },
      attributes: ['category'],
      group: ['category']
    });
    
    const categories = faqs.map(f => f.category);
    res.json({ success: true, data: categories });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch categories', error: error.message });
  }
});

// Mark FAQ as helpful/not helpful
router.post('/faqs/:id/feedback', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { helpful } = req.body;
    
    const faq = await FAQ.findByPk(id);
    if (!faq) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }
    
    if (helpful) {
      await faq.increment('helpfulCount');
    } else {
      await faq.increment('notHelpfulCount');
    }
    
    res.json({ success: true, message: 'Feedback recorded' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to record feedback', error: error.message });
  }
});

// Create FAQ (admin)
router.post('/faqs', async (req: Request, res: Response) => {
  try {
    const { question, answer, category, tags, order } = req.body;
    
    const faq = await FAQ.create({
      question,
      answer,
      category: category || 'general',
      tags,
      order: order || 0
    });
    
    res.status(201).json({ success: true, data: faq });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to create FAQ', error: error.message });
  }
});

// Update FAQ (admin)
router.put('/faqs/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const faq = await FAQ.findByPk(id);
    
    if (!faq) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }
    
    await faq.update(req.body);
    res.json({ success: true, data: faq });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to update FAQ', error: error.message });
  }
});

// Delete FAQ (admin)
router.delete('/faqs/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const faq = await FAQ.findByPk(id);
    
    if (!faq) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }
    
    await faq.destroy();
    res.json({ success: true, message: 'FAQ deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to delete FAQ', error: error.message });
  }
});

// =====================
// SUPPORT TICKETS
// =====================

// Create support ticket
router.post('/tickets', async (req: Request, res: Response) => {
  try {
    const { userId, subject, description, category, priority, attachments } = req.body;
    
    const ticket = await SupportTicket.create({
      ticketNumber: '', // Will be set by hook
      userId,
      subject,
      description,
      category: category || 'other',
      priority: priority || 'medium',
      attachments
    });
    
    // Create initial message
    await TicketMessage.create({
      ticketId: ticket.id,
      senderId: userId,
      senderType: 'user',
      message: description
    });
    
    res.status(201).json({
      success: true,
      message: `Support ticket created. Your ticket number is ${ticket.ticketNumber}`,
      data: ticket
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to create ticket', error: error.message });
  }
});

// Get user's tickets
router.get('/tickets/user/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    const where: any = { userId };
    if (status) where.status = status;
    
    const { count, rows } = await SupportTicket.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset
    });
    
    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: Number(page),
        totalPages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch tickets', error: error.message });
  }
});

// Get ticket by ticket number
router.get('/tickets/:ticketNumber', async (req: Request, res: Response) => {
  try {
    const { ticketNumber } = req.params;
    
    const ticket = await SupportTicket.findOne({
      where: { ticketNumber },
      include: [{
        model: TicketMessage,
        as: 'messages',
        where: { isInternal: false },
        required: false,
        order: [['createdAt', 'ASC']]
      }]
    });
    
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }
    
    res.json({ success: true, data: ticket });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch ticket', error: error.message });
  }
});

// Add message to ticket
router.post('/tickets/:ticketNumber/messages', async (req: Request, res: Response) => {
  try {
    const { ticketNumber } = req.params;
    const { senderId, senderType, message, attachments, isInternal } = req.body;
    
    const ticket = await SupportTicket.findOne({ where: { ticketNumber } });
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }
    
    const ticketMessage = await TicketMessage.create({
      ticketId: ticket.id,
      senderId,
      senderType: senderType || 'user',
      message,
      attachments,
      isInternal: isInternal || false
    });
    
    // Update ticket status if user replied
    if (senderType === 'user' && ticket.status === 'pending_user') {
      await ticket.update({ status: 'in_progress' });
    }
    
    res.status(201).json({ success: true, data: ticketMessage });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to add message', error: error.message });
  }
});

// Update ticket status
router.patch('/tickets/:ticketNumber/status', async (req: Request, res: Response) => {
  try {
    const { ticketNumber } = req.params;
    const { status, assignedTo } = req.body;
    
    const ticket = await SupportTicket.findOne({ where: { ticketNumber } });
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }
    
    const updates: any = { status };
    if (assignedTo) updates.assignedTo = assignedTo;
    if (status === 'resolved') updates.resolvedAt = new Date();
    if (status === 'closed') updates.closedAt = new Date();
    
    await ticket.update(updates);
    
    res.json({ success: true, message: 'Ticket status updated', data: ticket });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to update ticket', error: error.message });
  }
});

// Submit ticket satisfaction rating
router.post('/tickets/:ticketNumber/rating', async (req: Request, res: Response) => {
  try {
    const { ticketNumber } = req.params;
    const { rating, feedback } = req.body;
    
    const ticket = await SupportTicket.findOne({ where: { ticketNumber } });
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }
    
    await ticket.update({
      satisfactionRating: rating,
      satisfactionFeedback: feedback
    });
    
    res.json({ success: true, message: 'Thank you for your feedback!' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to submit rating', error: error.message });
  }
});

// =====================
// NEWSLETTER
// =====================

// Subscribe to newsletter
router.post('/newsletter/subscribe', async (req: Request, res: Response) => {
  try {
    const { email, name, preferences, source } = req.body;
    
    // Check if already subscribed
    const existing = await NewsletterSubscriber.findOne({ where: { email } });
    if (existing) {
      if (existing.isActive) {
        return res.status(400).json({ success: false, message: 'Email already subscribed' });
      }
      // Reactivate subscription
      await existing.update({
        isActive: true,
        subscribedAt: new Date(),
        unsubscribedAt: undefined,
        preferences
      });
      return res.json({ success: true, message: 'Welcome back! Subscription reactivated' });
    }
    
    await NewsletterSubscriber.create({
      email,
      name,
      preferences,
      source
    });
    
    res.status(201).json({ success: true, message: 'Successfully subscribed to newsletter!' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to subscribe', error: error.message });
  }
});

// Unsubscribe from newsletter
router.post('/newsletter/unsubscribe', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    
    const subscriber = await NewsletterSubscriber.findOne({ where: { email } });
    if (!subscriber) {
      return res.status(404).json({ success: false, message: 'Email not found' });
    }
    
    await subscriber.update({
      isActive: false,
      unsubscribedAt: new Date()
    });
    
    res.json({ success: true, message: 'Successfully unsubscribed from newsletter' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to unsubscribe', error: error.message });
  }
});

// Update newsletter preferences
router.patch('/newsletter/preferences', async (req: Request, res: Response) => {
  try {
    const { email, preferences } = req.body;
    
    const subscriber = await NewsletterSubscriber.findOne({ where: { email } });
    if (!subscriber) {
      return res.status(404).json({ success: false, message: 'Email not found' });
    }
    
    await subscriber.update({ preferences });
    
    res.json({ success: true, message: 'Preferences updated' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to update preferences', error: error.message });
  }
});

export default router;
