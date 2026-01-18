import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { 
  User, 
  Employee, 
  SupportTicket, 
  Booking, 
  TeacherApplication, 
  Transaction,
  AuditLog 
} from '../models';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';
import { sequelize } from '../config/database';

/**
 * Generate Comprehensive Report Data
 */
export const generateReport = async (req: Request, res: Response) => {
  try {
    const { 
      reportType, 
      startDate, 
      endDate, 
      format = 'json' 
    } = req.query;

    const start = startDate ? new Date(startDate as string) : new Date(new Date().setDate(new Date().getDate() - 30));
    const end = endDate ? new Date(endDate as string) : new Date();

    let reportData: any = {};

    switch (reportType) {
      case 'users':
        reportData = await generateUsersReport(start, end);
        break;
      case 'bookings':
        reportData = await generateBookingsReport(start, end);
        break;
      case 'financial':
        reportData = await generateFinancialReport(start, end);
        break;
      case 'support':
        reportData = await generateSupportReport(start, end);
        break;
      case 'teachers':
        reportData = await generateTeachersReport(start, end);
        break;
      case 'comprehensive':
        reportData = await generateComprehensiveReport(start, end);
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid report type. Available types: users, bookings, financial, support, teachers, comprehensive',
        });
    }

    res.json({
      success: true,
      data: {
        reportType,
        period: { startDate: start, endDate: end },
        generatedAt: new Date(),
        ...reportData,
      },
    });
  } catch (error) {
    logger.error('Error generating report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate report',
    });
  }
};

/**
 * Users Report
 */
const generateUsersReport = async (startDate: Date, endDate: Date) => {
  const users = await User.findAll({
    where: {
      createdAt: { [Op.between]: [startDate, endDate] },
    },
    attributes: ['id', 'email', 'firstName', 'lastName', 'role', 'status', 'createdAt'],
    order: [['createdAt', 'DESC']],
  });

  const totalUsers = await User.count({
    where: { createdAt: { [Op.between]: [startDate, endDate] } },
  });

  const byRole = await User.findAll({
    where: { createdAt: { [Op.between]: [startDate, endDate] } },
    attributes: [
      'role',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
    ],
    group: ['role'],
    raw: true,
  });

  const byStatus = await User.findAll({
    where: { createdAt: { [Op.between]: [startDate, endDate] } },
    attributes: [
      'status',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
    ],
    group: ['status'],
    raw: true,
  });

  return {
    summary: {
      totalUsers,
      byRole,
      byStatus,
    },
    users: users.map(u => u.toJSON()),
  };
};

/**
 * Bookings Report
 */
const generateBookingsReport = async (startDate: Date, endDate: Date) => {
  const bookings = await Booking.findAll({
    where: {
      createdAt: { [Op.between]: [startDate, endDate] },
    },
    order: [['createdAt', 'DESC']],
  });

  const totalBookings = bookings.length;
  const totalRevenue = bookings
    .filter(b => b.status === 'completed')
    .reduce((sum, b) => sum + Number(b.amount), 0);

  const byStatus = await Booking.findAll({
    where: { createdAt: { [Op.between]: [startDate, endDate] } },
    attributes: [
      'status',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      [sequelize.fn('SUM', sequelize.col('amount')), 'totalAmount'],
    ],
    group: ['status'],
    raw: true,
  });

  const bySessionType = await Booking.findAll({
    where: { createdAt: { [Op.between]: [startDate, endDate] } },
    attributes: [
      'session_type',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
    ],
    group: ['session_type'],
    raw: true,
  });

  return {
    summary: {
      totalBookings,
      totalRevenue,
      byStatus,
      bySessionType,
    },
    bookings: bookings.map(b => b.toJSON()),
  };
};

/**
 * Financial Report
 */
const generateFinancialReport = async (startDate: Date, endDate: Date) => {
  const transactions = await Transaction.findAll({
    where: {
      createdAt: { [Op.between]: [startDate, endDate] },
    },
    order: [['createdAt', 'DESC']],
  });

  const totalTransactions = transactions.length;
  const totalRevenue = transactions
    .filter(t => t.type === 'payment' && t.status === 'completed')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalRefunds = transactions
    .filter(t => t.type === 'refund' && t.status === 'completed')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const byType = await Transaction.findAll({
    where: { createdAt: { [Op.between]: [startDate, endDate] } },
    attributes: [
      'type',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      [sequelize.fn('SUM', sequelize.col('amount')), 'totalAmount'],
    ],
    group: ['type'],
    raw: true,
  });

  const byStatus = await Transaction.findAll({
    where: { createdAt: { [Op.between]: [startDate, endDate] } },
    attributes: [
      'status',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      [sequelize.fn('SUM', sequelize.col('amount')), 'totalAmount'],
    ],
    group: ['status'],
    raw: true,
  });

  return {
    summary: {
      totalTransactions,
      totalRevenue,
      totalRefunds,
      netRevenue: totalRevenue - totalRefunds,
      byType,
      byStatus,
    },
    transactions: transactions.map(t => t.toJSON()),
  };
};

/**
 * Support Tickets Report
 */
const generateSupportReport = async (startDate: Date, endDate: Date) => {
  const tickets = await SupportTicket.findAll({
    where: {
      createdAt: { [Op.between]: [startDate, endDate] },
    },
    order: [['createdAt', 'DESC']],
  });

  const totalTickets = tickets.length;
  const resolved = tickets.filter(t => t.status === 'resolved').length;
  const closed = tickets.filter(t => t.status === 'closed').length;
  const resolutionRate = totalTickets > 0 ? ((resolved + closed) / totalTickets) * 100 : 0;

  const byStatus = await SupportTicket.findAll({
    where: { createdAt: { [Op.between]: [startDate, endDate] } },
    attributes: [
      'status',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
    ],
    group: ['status'],
    raw: true,
  });

  const byPriority = await SupportTicket.findAll({
    where: { createdAt: { [Op.between]: [startDate, endDate] } },
    attributes: [
      'priority',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
    ],
    group: ['priority'],
    raw: true,
  });

  const byCategory = await SupportTicket.findAll({
    where: { createdAt: { [Op.between]: [startDate, endDate] } },
    attributes: [
      'category',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
    ],
    group: ['category'],
    raw: true,
  });

  return {
    summary: {
      totalTickets,
      resolved,
      closed,
      resolutionRate: resolutionRate.toFixed(2) + '%',
      byStatus,
      byPriority,
      byCategory,
    },
    tickets: tickets.map(t => t.toJSON()),
  };
};

/**
 * Teachers Report
 */
const generateTeachersReport = async (startDate: Date, endDate: Date) => {
  const applications = await TeacherApplication.findAll({
    where: {
      createdAt: { [Op.between]: [startDate, endDate] },
    },
    order: [['createdAt', 'DESC']],
  });

  const totalApplications = applications.length;
  const approved = applications.filter(a => a.status === 'approved').length;
  const rejected = applications.filter(a => a.status === 'rejected').length;
  const approvalRate = totalApplications > 0 ? (approved / totalApplications) * 100 : 0;

  const byStatus = await TeacherApplication.findAll({
    where: { createdAt: { [Op.between]: [startDate, endDate] } },
    attributes: [
      'status',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
    ],
    group: ['status'],
    raw: true,
  });

  return {
    summary: {
      totalApplications,
      approved,
      rejected,
      pending: totalApplications - approved - rejected,
      approvalRate: approvalRate.toFixed(2) + '%',
      byStatus,
    },
    applications: applications.map(a => a.toJSON()),
  };
};

/**
 * Comprehensive Report
 */
const generateComprehensiveReport = async (startDate: Date, endDate: Date) => {
  const [users, bookings, financial, support, teachers] = await Promise.all([
    generateUsersReport(startDate, endDate),
    generateBookingsReport(startDate, endDate),
    generateFinancialReport(startDate, endDate),
    generateSupportReport(startDate, endDate),
    generateTeachersReport(startDate, endDate),
  ]);

  return {
    users,
    bookings,
    financial,
    support,
    teachers,
  };
};

/**
 * Export Report as CSV
 */
export const exportReportCSV = async (req: Request, res: Response) => {
  try {
    const { reportType, startDate, endDate } = req.query;

    // Generate report data
    const start = startDate ? new Date(startDate as string) : new Date(new Date().setDate(new Date().getDate() - 30));
    const end = endDate ? new Date(endDate as string) : new Date();

    let data: any = {};
    switch (reportType) {
      case 'users':
        data = await generateUsersReport(start, end);
        break;
      case 'bookings':
        data = await generateBookingsReport(start, end);
        break;
      case 'financial':
        data = await generateFinancialReport(start, end);
        break;
      case 'support':
        data = await generateSupportReport(start, end);
        break;
      case 'teachers':
        data = await generateTeachersReport(start, end);
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid report type' });
    }

    // Convert to CSV (simple implementation)
    // In production, use a library like 'papaparse' or 'csv-writer'
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${reportType}-report-${Date.now()}.csv"`);
    
    res.json({
      success: true,
      message: 'CSV export functionality - use a CSV library in production',
      data,
    });
  } catch (error) {
    logger.error('Error exporting report:', error);
    res.status(500).json({ success: false, message: 'Failed to export report' });
  }
};

/**
 * Get Audit Log Report
 */
export const getAuditLogReport = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, action, resource, userId } = req.query;

    const start = startDate ? new Date(startDate as string) : new Date(new Date().setDate(new Date().getDate() - 30));
    const end = endDate ? new Date(endDate as string) : new Date();

    const where: any = {
      createdAt: { [Op.between]: [start, end] },
    };

    if (action) where.action = action;
    if (resource) where.resource = resource;
    if (userId) where.userId = userId;

    const logs = await AuditLog.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: 1000,
    });

    const byAction = await AuditLog.findAll({
      where,
      attributes: [
        'action',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['action'],
      raw: true,
    });

    const byResource = await AuditLog.findAll({
      where,
      attributes: [
        'resource',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['resource'],
      raw: true,
    });

    res.json({
      success: true,
      data: {
        period: { startDate: start, endDate: end },
        summary: {
          totalLogs: logs.length,
          byAction,
          byResource,
        },
        logs: logs.map(l => l.toJSON()),
      },
    });
  } catch (error) {
    logger.error('Error generating audit log report:', error);
    res.status(500).json({ success: false, message: 'Failed to generate audit log report' });
  }
};
