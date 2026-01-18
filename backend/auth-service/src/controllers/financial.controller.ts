import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Transaction, Payout } from '../models';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';
import { sequelize } from '../config/database';

/**
 * Generate unique transaction ID
 */
const generateTransactionId = async (): Promise<string> => {
  const count = await Transaction.count();
  return `TXN-${Date.now()}-${String(count + 1).padStart(5, '0')}`;
};

/**
 * Generate unique payout ID
 */
const generatePayoutId = async (): Promise<string> => {
  const count = await Payout.count();
  return `PYT-${String(count + 1).padStart(6, '0')}`;
};

/**
 * Get All Transactions
 */
export const getAllTransactions = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 20,
      type,
      status,
      startDate,
      endDate,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (type) where.type = type;
    if (status) where.status = status;

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = new Date(startDate as string);
      if (endDate) where.createdAt[Op.lte] = new Date(endDate as string);
    }

    if (search) {
      where[Op.or] = [
        { transactionId: { [Op.iLike]: `%${search}%` } },
        { userEmail: { [Op.iLike]: `%${search}%` } },
        { userName: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows: transactions, count: total } = await Transaction.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[sortBy as string, sortOrder as string]],
    });

    res.json({
      success: true,
      data: {
        transactions,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Error fetching transactions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions',
    });
  }
};

/**
 * Get Transaction by ID
 */
export const getTransactionById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findByPk(id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    res.json({
      success: true,
      data: { transaction },
    });
  } catch (error) {
    logger.error('Error fetching transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction',
    });
  }
};

/**
 * Get Financial Statistics
 */
export const getFinancialStats = async (req: Request, res: Response) => {
  try {
    const { period = '30d' } = req.query;

    let daysBack = 30;
    if (period === '7d') daysBack = 7;
    else if (period === '90d') daysBack = 90;
    else if (period === '1y') daysBack = 365;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    // Total revenue
    const revenueResult = await Transaction.findAll({
      where: {
        type: 'payment',
        status: 'completed',
        createdAt: { [Op.gte]: startDate },
      },
      attributes: [[sequelize.fn('SUM', sequelize.col('amount')), 'totalRevenue']],
      raw: true,
    }) as unknown as { totalRevenue: number }[];

    const totalRevenue = Number(revenueResult[0]?.totalRevenue || 0);

    // Total refunds
    const refundResult = await Transaction.findAll({
      where: {
        type: 'refund',
        status: 'completed',
        createdAt: { [Op.gte]: startDate },
      },
      attributes: [[sequelize.fn('SUM', sequelize.col('amount')), 'totalRefunds']],
      raw: true,
    }) as unknown as { totalRefunds: number }[];

    const totalRefunds = Number(refundResult[0]?.totalRefunds || 0);

    // Pending payouts
    const pendingPayouts = await Payout.count({ where: { status: 'pending' } });
    
    const pendingPayoutAmount = await Payout.findAll({
      where: { status: 'pending' },
      attributes: [[sequelize.fn('SUM', sequelize.col('amount')), 'total']],
      raw: true,
    }) as unknown as { total: number }[];

    // Daily revenue
    const dailyRevenue = await Transaction.findAll({
      where: {
        type: 'payment',
        status: 'completed',
        createdAt: { [Op.gte]: startDate },
      },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
        [sequelize.fn('SUM', sequelize.col('amount')), 'revenue'],
      ],
      group: [sequelize.fn('DATE', sequelize.col('created_at'))],
      order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']],
      raw: true,
    });

    // Transaction counts
    const completedCount = await Transaction.count({
      where: { status: 'completed', createdAt: { [Op.gte]: startDate } },
    });

    const failedCount = await Transaction.count({
      where: { status: 'failed', createdAt: { [Op.gte]: startDate } },
    });

    res.json({
      success: true,
      data: {
        period,
        totalRevenue,
        totalRefunds,
        netRevenue: totalRevenue - totalRefunds,
        pendingPayouts,
        pendingPayoutAmount: Number(pendingPayoutAmount[0]?.total || 0),
        completedTransactions: completedCount,
        failedTransactions: failedCount,
        dailyRevenue,
      },
    });
  } catch (error) {
    logger.error('Error fetching financial stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch financial statistics',
    });
  }
};

/**
 * Get All Payouts
 */
export const getAllPayouts = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (status) where.status = status;

    if (search) {
      where[Op.or] = [
        { payoutId: { [Op.iLike]: `%${search}%` } },
        { counselorName: { [Op.iLike]: `%${search}%` } },
        { counselorEmail: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows: payouts, count: total } = await Payout.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[sortBy as string, sortOrder as string]],
    });

    res.json({
      success: true,
      data: {
        payouts,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Error fetching payouts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payouts',
    });
  }
};

/**
 * Process Payout
 */
export const processPayout = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const payout = await Payout.findByPk(id);

    if (!payout) {
      return res.status(404).json({
        success: false,
        message: 'Payout not found',
      });
    }

    payout.status = status;
    if (status === 'completed') {
      payout.processedAt = new Date();
    }

    await payout.save();

    res.json({
      success: true,
      message: 'Payout processed successfully',
      data: { payout },
    });
  } catch (error) {
    logger.error('Error processing payout:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process payout',
    });
  }
};
