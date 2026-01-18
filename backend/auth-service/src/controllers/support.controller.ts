import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { SupportTicket, TicketMessage, User } from '../models';
import { AuthRequest } from '../middleware/auth.middleware';
import { AuditAction } from '../models/AuditLog.model';
import { logger } from '../utils/logger';

/**
 * Generate unique ticket number
 */
const generateTicketNumber = async (): Promise<string> => {
  const count = await SupportTicket.count();
  return `TKT-${String(count + 1).padStart(6, '0')}`;
};

/**
 * Get All Support Tickets
 */
export const getAllTickets = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      priority,
      category,
      assigneeId,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (category) where.category = category;
    if (assigneeId) where.assigneeId = assigneeId;

    if (search) {
      where[Op.or] = [
        { ticketNumber: { [Op.iLike]: `%${search}%` } },
        { subject: { [Op.iLike]: `%${search}%` } },
        { userEmail: { [Op.iLike]: `%${search}%` } },
        { userName: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows: tickets, count: total } = await SupportTicket.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[sortBy as string, sortOrder as string]],
      include: [
        {
          model: TicketMessage,
          as: 'messages',
          order: [['createdAt', 'ASC']],
        },
      ],
    });

    res.json({
      success: true,
      data: {
        tickets,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Error fetching tickets:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tickets',
    });
  }
};

/**
 * Get Ticket by ID
 */
export const getTicketById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const ticket = await SupportTicket.findByPk(id, {
      include: [
        {
          model: TicketMessage,
          as: 'messages',
          order: [['createdAt', 'ASC']],
        },
      ],
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    res.json({
      success: true,
      data: { ticket },
    });
  } catch (error) {
    logger.error('Error fetching ticket:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ticket',
    });
  }
};

/**
 * Create Support Ticket
 */
export const createTicket = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const { userId, userEmail, userName, subject, description, category, priority } = req.body;

    const ticketNumber = await generateTicketNumber();

    const ticket = await SupportTicket.create({
      ticketNumber,
      userId,
      userEmail,
      userName,
      subject,
      description,
      category,
      priority: priority || 'medium',
      status: 'open',
      tags: [],
    });

    res.status(201).json({
      success: true,
      message: 'Ticket created successfully',
      data: { ticket },
    });
  } catch (error) {
    logger.error('Error creating ticket:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create ticket',
    });
  }
};

/**
 * Update Ticket
 */
export const updateTicket = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const { id } = req.params;
    const { status, priority, assigneeId, assigneeName, tags } = req.body;

    const ticket = await SupportTicket.findByPk(id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    // Update fields
    if (status !== undefined) {
      ticket.status = status;
      if (status === 'resolved') ticket.resolvedAt = new Date();
      if (status === 'closed') ticket.closedAt = new Date();
    }
    if (priority !== undefined) ticket.priority = priority;
    if (assigneeId !== undefined) ticket.assigneeId = assigneeId;
    if (assigneeName !== undefined) ticket.assigneeName = assigneeName;
    if (tags !== undefined) ticket.tags = tags;

    await ticket.save();

    res.json({
      success: true,
      message: 'Ticket updated successfully',
      data: { ticket },
    });
  } catch (error) {
    logger.error('Error updating ticket:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update ticket',
    });
  }
};

/**
 * Add Message to Ticket
 */
export const addTicketMessage = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const { id } = req.params;
    const { content, attachments = [] } = req.body;

    const ticket = await SupportTicket.findByPk(id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    const message = await TicketMessage.create({
      ticketId: id,
      senderId: authReq.user!.userId,
      senderName: authReq.user!.email,
      senderType: 'support',
      content,
      attachments,
    });

    // Update ticket status if needed
    if (ticket.status === 'waiting_customer') {
      ticket.status = 'in_progress';
      await ticket.save();
    }

    res.status(201).json({
      success: true,
      message: 'Message added successfully',
      data: { message },
    });
  } catch (error) {
    logger.error('Error adding message:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add message',
    });
  }
};

/**
 * Get Ticket Statistics
 */
export const getTicketStats = async (req: Request, res: Response) => {
  try {
    const totalTickets = await SupportTicket.count();
    const openTickets = await SupportTicket.count({ where: { status: 'open' } });
    const inProgressTickets = await SupportTicket.count({ where: { status: 'in_progress' } });
    const resolvedTickets = await SupportTicket.count({ where: { status: 'resolved' } });
    const closedTickets = await SupportTicket.count({ where: { status: 'closed' } });

    // Average resolution time
    const resolvedWithTime = await SupportTicket.findAll({
      where: { status: 'resolved', resolvedAt: { [Op.ne]: null as any } },
      attributes: ['createdAt', 'resolvedAt'],
      raw: true,
    });

    let avgResolutionTime = 0;
    if (resolvedWithTime.length > 0) {
      const totalTime = resolvedWithTime.reduce((sum, ticket) => {
        const created = new Date(ticket.createdAt).getTime();
        const resolved = new Date(ticket.resolvedAt!).getTime();
        return sum + (resolved - created);
      }, 0);
      avgResolutionTime = Math.round(totalTime / resolvedWithTime.length / (1000 * 60 * 60)); // in hours
    }

    // Tickets by priority
    const highPriority = await SupportTicket.count({ where: { priority: 'high', status: { [Op.notIn]: ['resolved', 'closed'] } } });
    const urgentPriority = await SupportTicket.count({ where: { priority: 'urgent', status: { [Op.notIn]: ['resolved', 'closed'] } } });

    res.json({
      success: true,
      data: {
        totalTickets,
        openTickets,
        inProgressTickets,
        resolvedTickets,
        closedTickets,
        avgResolutionTimeHours: avgResolutionTime,
        highPriorityTickets: highPriority,
        urgentPriorityTickets: urgentPriority,
      },
    });
  } catch (error) {
    logger.error('Error fetching ticket stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ticket statistics',
    });
  }
};
