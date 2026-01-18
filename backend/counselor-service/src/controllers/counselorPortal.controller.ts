import { Request, Response } from 'express';
import CounselorProfile from '../models/CounselorProfile.model';
import Client from '../models/Client.model';
import Appointment from '../models/Appointment.model';
import Session from '../models/Session.model';
import CounselorSchedule from '../models/CounselorSchedule.model';
import CounselorEarning from '../models/CounselorEarning.model';
import CounselorResource from '../models/CounselorResource.model';
import CounselorMessage from '../models/CounselorMessage.model';
import CounselorReview from '../models/CounselorReview.model';
import ClientNote from '../models/ClientNote.model';
import { Op } from 'sequelize';

// Dashboard
export const getDashboard = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;

    const [
      profile,
      totalClients,
      activeClients,
      todayAppointments,
      weekAppointments,
      pendingAppointments,
      recentEarnings,
      totalEarnings,
      unreadMessages,
      recentReviews
    ] = await Promise.all([
      CounselorProfile.findOne({ where: { userId: counselorId } }),
      Client.count({ where: { counselorId } }),
      Client.count({ where: { counselorId, status: 'active' } }),
      Appointment.findAll({
        where: {
          counselorId,
          scheduledDate: new Date().toISOString().split('T')[0],
          status: { [Op.notIn]: ['cancelled', 'no_show'] }
        },
        order: [['startTime', 'ASC']],
        limit: 10
      }),
      Appointment.count({
        where: {
          counselorId,
          scheduledDate: {
            [Op.between]: [
              new Date(),
              new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            ]
          },
          status: { [Op.notIn]: ['cancelled', 'no_show', 'completed'] }
        }
      }),
      Appointment.count({
        where: {
          counselorId,
          status: 'scheduled'
        }
      }),
      CounselorEarning.findAll({
        where: { counselorId },
        order: [['createdAt', 'DESC']],
        limit: 5
      }),
      CounselorEarning.sum('netAmount', {
        where: {
          counselorId,
          status: 'completed'
        }
      }),
      CounselorMessage.count({
        where: {
          counselorId,
          receiverId: counselorId,
          status: { [Op.ne]: 'read' }
        }
      }),
      CounselorReview.findAll({
        where: { counselorId, status: 'approved' },
        order: [['createdAt', 'DESC']],
        limit: 3
      })
    ]);

    res.json({
      success: true,
      data: {
        profile,
        stats: {
          totalClients,
          activeClients,
          weekAppointments,
          pendingAppointments,
          totalEarnings: totalEarnings || 0,
          unreadMessages,
          rating: profile?.rating || 0,
          totalReviews: profile?.totalReviews || 0
        },
        todayAppointments,
        recentEarnings,
        recentReviews
      }
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ success: false, error: 'Failed to load dashboard' });
  }
};

// Profile Management
export const getProfile = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const profile = await CounselorProfile.findOne({ where: { userId: counselorId } });

    if (!profile) {
      return res.status(404).json({ success: false, error: 'Profile not found' });
    }

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch profile' });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const updates = req.body;

    let profile = await CounselorProfile.findOne({ where: { userId: counselorId } });

    if (profile) {
      await profile.update(updates);
    } else {
      profile = await CounselorProfile.create({
        ...updates,
        userId: counselorId
      });
    }

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, error: 'Failed to update profile' });
  }
};

// Client Management
export const getClients = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { status, search, page = 1, limit = 20 } = req.query;

    const where: any = { counselorId };
    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { firstName: { [Op.like]: `%${search}%` } },
        { lastName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    const { rows: clients, count } = await Client.findAndCountAll({
      where,
      order: [['lastSessionDate', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: clients,
      pagination: {
        total: count,
        page: Number(page),
        pages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch clients' });
  }
};

export const getClientById = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { id } = req.params;

    const client = await Client.findOne({
      where: { id, counselorId }
    });

    if (!client) {
      return res.status(404).json({ success: false, error: 'Client not found' });
    }

    const [appointments, notes, sessions] = await Promise.all([
      Appointment.findAll({
        where: { clientId: id },
        order: [['scheduledDate', 'DESC']],
        limit: 10
      }),
      ClientNote.findAll({
        where: { clientId: id },
        order: [['createdAt', 'DESC']],
        limit: 10
      }),
      Session.findAll({
        where: { clientId: id },
        order: [['startTime', 'DESC']],
        limit: 10
      })
    ]);

    res.json({
      success: true,
      data: {
        client,
        appointments,
        notes,
        sessions
      }
    });
  } catch (error) {
    console.error('Get client error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch client' });
  }
};

export const createClient = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const client = await Client.create({
      ...req.body,
      counselorId
    });

    res.status(201).json({ success: true, data: client });
  } catch (error) {
    console.error('Create client error:', error);
    res.status(500).json({ success: false, error: 'Failed to create client' });
  }
};

export const updateClient = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { id } = req.params;

    const client = await Client.findOne({ where: { id, counselorId } });
    if (!client) {
      return res.status(404).json({ success: false, error: 'Client not found' });
    }

    await client.update(req.body);
    res.json({ success: true, data: client });
  } catch (error) {
    console.error('Update client error:', error);
    res.status(500).json({ success: false, error: 'Failed to update client' });
  }
};

// Appointment Management
export const getAppointments = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { status, startDate, endDate, page = 1, limit = 20 } = req.query;

    const where: any = { counselorId };
    if (status) where.status = status;
    if (startDate && endDate) {
      where.scheduledDate = {
        [Op.between]: [startDate, endDate]
      };
    }

    const { rows: appointments, count } = await Appointment.findAndCountAll({
      where,
      order: [['scheduledDate', 'ASC'], ['startTime', 'ASC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: appointments,
      pagination: {
        total: count,
        page: Number(page),
        pages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch appointments' });
  }
};

export const getAppointmentById = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { id } = req.params;

    const appointment = await Appointment.findOne({
      where: { id, counselorId }
    });

    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    res.json({ success: true, data: appointment });
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch appointment' });
  }
};

export const createAppointment = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const appointment = await Appointment.create({
      ...req.body,
      counselorId
    });

    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ success: false, error: 'Failed to create appointment' });
  }
};

export const updateAppointment = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { id } = req.params;

    const appointment = await Appointment.findOne({ where: { id, counselorId } });
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    await appointment.update(req.body);
    res.json({ success: true, data: appointment });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ success: false, error: 'Failed to update appointment' });
  }
};

export const cancelAppointment = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { id } = req.params;
    const { reason } = req.body;

    const appointment = await Appointment.findOne({ where: { id, counselorId } });
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    await appointment.update({
      status: 'cancelled',
      cancelledAt: new Date(),
      cancelReason: reason,
      cancelledBy: 'counselor'
    });

    res.json({ success: true, data: appointment });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ success: false, error: 'Failed to cancel appointment' });
  }
};

// Schedule Management
export const getSchedule = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const schedules = await CounselorSchedule.findAll({
      where: { counselorId },
      order: [['dayOfWeek', 'ASC'], ['startTime', 'ASC']]
    });

    res.json({ success: true, data: schedules });
  } catch (error) {
    console.error('Get schedule error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch schedule' });
  }
};

export const updateSchedule = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { schedules } = req.body;

    // Delete existing schedules
    await CounselorSchedule.destroy({ where: { counselorId } });

    // Create new schedules
    const newSchedules = await CounselorSchedule.bulkCreate(
      schedules.map((s: any) => ({ ...s, counselorId }))
    );

    res.json({ success: true, data: newSchedules });
  } catch (error) {
    console.error('Update schedule error:', error);
    res.status(500).json({ success: false, error: 'Failed to update schedule' });
  }
};

export const blockTimeSlot = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { date, startTime, endTime, reason } = req.body;

    const blockedSlot = await CounselorSchedule.create({
      counselorId,
      dayOfWeek: new Date(date).getDay(),
      date,
      isRecurring: false,
      startTime,
      endTime,
      isAvailable: false,
      isBlocked: true,
      blockReason: reason,
      slotDuration: 60,
      breakBetweenSlots: 0,
      maxAppointments: 0,
      sessionTypes: [],
      timezone: 'UTC'
    });

    res.json({ success: true, data: blockedSlot });
  } catch (error) {
    console.error('Block time slot error:', error);
    res.status(500).json({ success: false, error: 'Failed to block time slot' });
  }
};

// Earnings Management
export const getEarnings = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { startDate, endDate, status, page = 1, limit = 20 } = req.query;

    const where: any = { counselorId };
    if (status) where.status = status;
    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [startDate, endDate]
      };
    }

    const { rows: earnings, count } = await CounselorEarning.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    const totals = await CounselorEarning.findAll({
      where: { counselorId },
      attributes: [
        [CounselorEarning.sequelize!.fn('SUM', CounselorEarning.sequelize!.col('grossAmount')), 'totalGross'],
        [CounselorEarning.sequelize!.fn('SUM', CounselorEarning.sequelize!.col('netAmount')), 'totalNet'],
        [CounselorEarning.sequelize!.fn('SUM', CounselorEarning.sequelize!.col('platformFee')), 'totalFees']
      ]
    });

    res.json({
      success: true,
      data: earnings,
      totals: totals[0] || { totalGross: 0, totalNet: 0, totalFees: 0 },
      pagination: {
        total: count,
        page: Number(page),
        pages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get earnings error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch earnings' });
  }
};

export const getEarningsSummary = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { period = 'month' } = req.query;

    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const earnings = await CounselorEarning.findAll({
      where: {
        counselorId,
        createdAt: { [Op.gte]: startDate }
      }
    });

    const summary = {
      totalGross: earnings.reduce((sum, e) => sum + Number(e.grossAmount), 0),
      totalNet: earnings.reduce((sum, e) => sum + Number(e.netAmount), 0),
      totalFees: earnings.reduce((sum, e) => sum + Number(e.platformFee) + Number(e.processingFee), 0),
      sessionCount: earnings.filter(e => e.type === 'session').length,
      pendingAmount: earnings.filter(e => e.status === 'pending').reduce((sum, e) => sum + Number(e.netAmount), 0)
    };

    res.json({ success: true, data: summary });
  } catch (error) {
    console.error('Get earnings summary error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch earnings summary' });
  }
};

// Analytics
export const getAnalytics = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { period = 'month' } = req.query;

    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const [
      totalClients,
      newClients,
      totalSessions,
      completedSessions,
      cancelledSessions,
      earnings,
      reviews
    ] = await Promise.all([
      Client.count({ where: { counselorId } }),
      Client.count({
        where: {
          counselorId,
          createdAt: { [Op.gte]: startDate }
        }
      }),
      Appointment.count({
        where: {
          counselorId,
          createdAt: { [Op.gte]: startDate }
        }
      }),
      Appointment.count({
        where: {
          counselorId,
          status: 'completed',
          createdAt: { [Op.gte]: startDate }
        }
      }),
      Appointment.count({
        where: {
          counselorId,
          status: { [Op.in]: ['cancelled', 'no_show'] },
          createdAt: { [Op.gte]: startDate }
        }
      }),
      CounselorEarning.findAll({
        where: {
          counselorId,
          createdAt: { [Op.gte]: startDate }
        }
      }),
      CounselorReview.findAll({
        where: {
          counselorId,
          status: 'approved',
          createdAt: { [Op.gte]: startDate }
        }
      })
    ]);

    const totalEarnings = earnings.reduce((sum, e) => sum + Number(e.netAmount), 0);
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    res.json({
      success: true,
      data: {
        clients: {
          total: totalClients,
          new: newClients
        },
        sessions: {
          total: totalSessions,
          completed: completedSessions,
          cancelled: cancelledSessions,
          completionRate: totalSessions > 0 ? (completedSessions / totalSessions * 100).toFixed(1) : 0
        },
        earnings: {
          total: totalEarnings,
          average: totalSessions > 0 ? (totalEarnings / completedSessions).toFixed(2) : 0
        },
        reviews: {
          total: reviews.length,
          averageRating: avgRating.toFixed(1)
        }
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch analytics' });
  }
};

// Resources Management
export const getResources = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { type, category, status, page = 1, limit = 20 } = req.query;

    const where: any = { counselorId };
    if (type) where.type = type;
    if (category) where.category = category;
    if (status) where.status = status;

    const { rows: resources, count } = await CounselorResource.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: resources,
      pagination: {
        total: count,
        page: Number(page),
        pages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get resources error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch resources' });
  }
};

export const createResource = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const resource = await CounselorResource.create({
      ...req.body,
      counselorId
    });

    res.status(201).json({ success: true, data: resource });
  } catch (error) {
    console.error('Create resource error:', error);
    res.status(500).json({ success: false, error: 'Failed to create resource' });
  }
};

export const updateResource = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { id } = req.params;

    const resource = await CounselorResource.findOne({ where: { id, counselorId } });
    if (!resource) {
      return res.status(404).json({ success: false, error: 'Resource not found' });
    }

    await resource.update(req.body);
    res.json({ success: true, data: resource });
  } catch (error) {
    console.error('Update resource error:', error);
    res.status(500).json({ success: false, error: 'Failed to update resource' });
  }
};

export const deleteResource = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { id } = req.params;

    const resource = await CounselorResource.findOne({ where: { id, counselorId } });
    if (!resource) {
      return res.status(404).json({ success: false, error: 'Resource not found' });
    }

    await resource.destroy();
    res.json({ success: true, message: 'Resource deleted successfully' });
  } catch (error) {
    console.error('Delete resource error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete resource' });
  }
};

// Messages Management
export const getMessages = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { clientId, status, page = 1, limit = 50 } = req.query;

    const where: any = { counselorId };
    if (clientId) {
      where[Op.or] = [
        { senderId: clientId },
        { receiverId: clientId }
      ];
    }
    if (status) where.status = status;

    const { rows: messages, count } = await CounselorMessage.findAndCountAll({
      where,
      order: [['sentAt', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: messages,
      pagination: {
        total: count,
        page: Number(page),
        pages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch messages' });
  }
};

export const getConversations = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;

    const conversations = await CounselorMessage.findAll({
      where: { counselorId },
      attributes: [
        'conversationId',
        [CounselorMessage.sequelize!.fn('MAX', CounselorMessage.sequelize!.col('sentAt')), 'lastMessageAt'],
        [CounselorMessage.sequelize!.fn('COUNT', CounselorMessage.sequelize!.col('id')), 'messageCount']
      ],
      group: ['conversationId'],
      order: [[CounselorMessage.sequelize!.fn('MAX', CounselorMessage.sequelize!.col('sentAt')), 'DESC']]
    });

    res.json({ success: true, data: conversations });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch conversations' });
  }
};

export const sendMessage = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const message = await CounselorMessage.create({
      ...req.body,
      counselorId,
      senderId: counselorId,
      senderType: 'counselor',
      sentAt: new Date()
    });

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ success: false, error: 'Failed to send message' });
  }
};

export const markMessageRead = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { id } = req.params;

    const message = await CounselorMessage.findOne({
      where: { id, receiverId: counselorId }
    });

    if (!message) {
      return res.status(404).json({ success: false, error: 'Message not found' });
    }

    await message.update({
      status: 'read',
      readAt: new Date()
    });

    res.json({ success: true, data: message });
  } catch (error) {
    console.error('Mark message read error:', error);
    res.status(500).json({ success: false, error: 'Failed to mark message as read' });
  }
};

// Reviews Management
export const getReviews = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { status, rating, page = 1, limit = 20 } = req.query;

    const where: any = { counselorId };
    if (status) where.status = status;
    if (rating) where.rating = rating;

    const { rows: reviews, count } = await CounselorReview.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: reviews,
      pagination: {
        total: count,
        page: Number(page),
        pages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch reviews' });
  }
};

export const respondToReview = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { id } = req.params;
    const { response } = req.body;

    const review = await CounselorReview.findOne({ where: { id, counselorId } });
    if (!review) {
      return res.status(404).json({ success: false, error: 'Review not found' });
    }

    await review.update({
      response,
      respondedAt: new Date()
    });

    res.json({ success: true, data: review });
  } catch (error) {
    console.error('Respond to review error:', error);
    res.status(500).json({ success: false, error: 'Failed to respond to review' });
  }
};

// Client Notes Management
export const getClientNotes = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { clientId } = req.params;
    const { type, page = 1, limit = 20 } = req.query;

    const where: any = { counselorId, clientId };
    if (type) where.type = type;

    const { rows: notes, count } = await ClientNote.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: notes,
      pagination: {
        total: count,
        page: Number(page),
        pages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get client notes error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch client notes' });
  }
};

export const createClientNote = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const note = await ClientNote.create({
      ...req.body,
      counselorId
    });

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    console.error('Create client note error:', error);
    res.status(500).json({ success: false, error: 'Failed to create client note' });
  }
};

export const updateClientNote = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { id } = req.params;

    const note = await ClientNote.findOne({ where: { id, counselorId } });
    if (!note) {
      return res.status(404).json({ success: false, error: 'Note not found' });
    }

    if (note.isLocked) {
      return res.status(403).json({ success: false, error: 'Note is locked and cannot be edited' });
    }

    await note.update(req.body);
    res.json({ success: true, data: note });
  } catch (error) {
    console.error('Update client note error:', error);
    res.status(500).json({ success: false, error: 'Failed to update client note' });
  }
};

// Sessions Management
export const getSessions = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { clientId, status, page = 1, limit = 20 } = req.query;

    const where: any = { counselorId };
    if (clientId) where.clientId = clientId;
    if (status) where.status = status;

    const { rows: sessions, count } = await Session.findAndCountAll({
      where,
      order: [['startTime', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      success: true,
      data: sessions,
      pagination: {
        total: count,
        page: Number(page),
        pages: Math.ceil(count / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch sessions' });
  }
};

export const getSessionById = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { id } = req.params;

    const session = await Session.findOne({ where: { id, counselorId } });
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }

    res.json({ success: true, data: session });
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch session' });
  }
};

export const updateSession = async (req: Request, res: Response) => {
  try {
    const counselorId = (req as any).user?.id;
    const { id } = req.params;

    const session = await Session.findOne({ where: { id, counselorId } });
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }

    await session.update(req.body);
    res.json({ success: true, data: session });
  } catch (error) {
    console.error('Update session error:', error);
    res.status(500).json({ success: false, error: 'Failed to update session' });
  }
};
