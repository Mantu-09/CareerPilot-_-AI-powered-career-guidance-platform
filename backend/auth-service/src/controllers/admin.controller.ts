import { Request, Response } from 'express';
import { Op } from 'sequelize';
import bcrypt from 'bcryptjs';
import { User, Employee, AuditLog } from '../models';
import { AuthRequest } from '../middleware/auth.middleware';
import { UserRole, UserStatus, Permission, hasPermission, isAdminRole } from '../types';
import { AuditAction } from '../models/AuditLog.model';
import { logger } from '../utils/logger';
import { sequelize } from '../config/database';

/**
 * Get Dashboard Statistics
 */
export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    
    // Get user counts
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { status: UserStatus.ACTIVE } });
    const pendingUsers = await User.count({ where: { status: UserStatus.PENDING_VERIFICATION } });
    const suspendedUsers = await User.count({ where: { status: UserStatus.SUSPENDED } });
    
    // Get user counts by role
    const studentCount = await User.count({ where: { role: UserRole.STUDENT } });
    const parentCount = await User.count({ where: { role: UserRole.PARENT } });
    const counselorCount = await User.count({ where: { role: UserRole.COUNSELOR } });
    
    // Get employee counts
    const totalEmployees = await Employee.count();
    const activeEmployees = await Employee.count({ where: { status: 'active' } });
    
    // Get recent signups (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const recentSignups = await User.count({
      where: {
        createdAt: { [Op.gte]: weekAgo }
      }
    });
    
    // Get daily signups for chart (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const dailySignups = await User.findAll({
      attributes: [
        [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where: {
        createdAt: { [Op.gte]: thirtyDaysAgo }
      },
      group: [sequelize.fn('DATE', sequelize.col('created_at'))],
      order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']],
      raw: true
    });
    
    // Get recent audit logs
    const recentActivity = await AuditLog.findAll({
      limit: 10,
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'userEmail', 'action', 'resource', 'description', 'createdAt']
    });

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          activeUsers,
          pendingUsers,
          suspendedUsers,
          totalEmployees,
          activeEmployees,
          recentSignups
        },
        usersByRole: {
          students: studentCount,
          parents: parentCount,
          counselors: counselorCount
        },
        charts: {
          dailySignups
        },
        recentActivity
      }
    });
  } catch (error) {
    logger.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics'
    });
  }
};

/**
 * Get All Users (with pagination and filters)
 */
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      search, 
      role, 
      status,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (search) {
      where[Op.or] = [
        { email: { [Op.iLike]: `%${search}%` } },
        { phone: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (role) where.role = role;
    if (status) where.status = status;

    const { rows: users, count: total } = await User.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[sortBy as string, sortOrder as string]],
      attributes: { exclude: ['password'] }
    });

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
};

/**
 * Get User by ID
 */
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: ['profile']
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    logger.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user'
    });
  }
};

/**
 * Update User
 */
export const updateUser = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const { id } = req.params;
    const { role, status, emailVerified, phoneVerified } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const previousValue = user.toJSON();

    // SECURITY: Prevent role escalation
    const adminRoles = [
      UserRole.SUPER_ADMIN,
      UserRole.PLATFORM_ADMIN,
      UserRole.DEVELOPER,
      UserRole.SUPPORT,
      UserRole.CONTENT_MANAGER,
      UserRole.MODERATOR
    ];

    // Only super_admin can assign admin roles
    if (role !== undefined && adminRoles.includes(role as UserRole)) {
      if (authReq.user!.role !== UserRole.SUPER_ADMIN) {
        return res.status(403).json({
          success: false,
          message: 'Only Super Admin can assign admin roles'
        });
      }
    }

    // Prevent demoting super_admin
    if (user.role === UserRole.SUPER_ADMIN && role !== UserRole.SUPER_ADMIN) {
      return res.status(403).json({
        success: false,
        message: 'Cannot change Super Admin role'
      });
    }

    // Update fields
    if (role !== undefined) user.role = role as UserRole;
    if (status !== undefined) user.status = status;
    if (emailVerified !== undefined) user.emailVerified = emailVerified;
    if (phoneVerified !== undefined) user.phoneVerified = phoneVerified;

    await user.save();

    // Log audit
    await AuditLog.log({
      userId: authReq.user!.userId,
      userEmail: authReq.user!.role,
      userRole: authReq.user!.role,
      action: AuditAction.USER_UPDATE,
      resource: 'user',
      resourceId: id,
      description: `Updated user ${user.email}`,
      previousValue,
      newValue: user.toJSON(),
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user: user.toJSON() }
    });
  } catch (error) {
    logger.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user'
    });
  }
};

/**
 * Delete User
 */
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent deleting super admin
    if (user.role === UserRole.SUPER_ADMIN) {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete Super Admin account'
      });
    }

    const userData = user.toJSON();
    await user.destroy();

    // Log audit
    await AuditLog.log({
      userId: authReq.user!.userId,
      userEmail: authReq.user!.role,
      userRole: authReq.user!.role,
      action: AuditAction.USER_DELETE,
      resource: 'user',
      resourceId: id,
      description: `Deleted user ${userData.email}`,
      previousValue: userData,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
};

/**
 * Get All Employees
 */
export const getAllEmployees = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20, department, status, search } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (department) where.department = department;
    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { employeeId: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { rows: employees, count: total } = await Employee.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [['createdAt', 'DESC']],
      attributes: { exclude: ['salary'] }  // Exclude salary for non-super-admin
    });

    res.json({
      success: true,
      data: {
        employees,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching employees:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch employees'
    });
  }
};

/**
 * Create Employee (Hire new staff)
 */
export const createEmployee = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      role,
      department,
      position,
      hireDate,
      salary,
      reportingTo,
      permissions = [],
      notes
    } = req.body;

    // Validate role
    if (!isAdminRole(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid employee role'
      });
    }

    // Check if only super admin can create super admin
    if (role === UserRole.SUPER_ADMIN && authReq.user!.role !== UserRole.SUPER_ADMIN) {
      return res.status(403).json({
        success: false,
        message: 'Only Super Admin can create another Super Admin'
      });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Generate employee ID
    const lastEmployee = await Employee.findOne({
      order: [['employeeId', 'DESC']]
    });
    const lastId = lastEmployee ? parseInt(lastEmployee.employeeId.replace('EMP', '')) : 0;
    const employeeId = `EMP${String(lastId + 1).padStart(4, '0')}`;

    // Create user account
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      phone,
      password: hashedPassword,
      role,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      phoneVerified: false
    });

    // Create employee record
    const employee = await Employee.create({
      userId: user.id,
      employeeId,
      firstName,
      lastName,
      email,
      phone,
      role,
      department,
      position,
      hireDate: new Date(hireDate),
      salary,
      status: 'active',
      reportingTo,
      permissions,
      notes,
      createdBy: authReq.user!.userId
    });

    // Log audit
    await AuditLog.log({
      userId: authReq.user!.userId,
      userEmail: authReq.user!.role,
      userRole: authReq.user!.role,
      action: AuditAction.EMPLOYEE_CREATE,
      resource: 'employee',
      resourceId: employee.id,
      description: `Created employee ${firstName} ${lastName} (${employeeId})`,
      newValue: { employeeId, email, role, department, position },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: {
        employee: {
          ...employee.toJSON(),
          temporaryPassword: password  // Send back for admin to share
        }
      }
    });
  } catch (error) {
    logger.error('Error creating employee:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create employee'
    });
  }
};

/**
 * Update Employee
 */
export const updateEmployee = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const { id } = req.params;
    const updates = req.body;

    const employee = await Employee.findByPk(id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    const previousValue = employee.toJSON();

    // Update allowed fields
    const allowedFields = ['firstName', 'lastName', 'phone', 'department', 'position', 'salary', 'reportingTo', 'permissions', 'notes', 'status'];
    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        (employee as any)[field] = updates[field];
      }
    });

    employee.updatedBy = authReq.user!.userId;
    await employee.save();

    // Log audit
    await AuditLog.log({
      userId: authReq.user!.userId,
      userEmail: authReq.user!.role,
      userRole: authReq.user!.role,
      action: AuditAction.EMPLOYEE_UPDATE,
      resource: 'employee',
      resourceId: id,
      description: `Updated employee ${employee.firstName} ${employee.lastName}`,
      previousValue,
      newValue: employee.toJSON(),
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({
      success: true,
      message: 'Employee updated successfully',
      data: { employee }
    });
  } catch (error) {
    logger.error('Error updating employee:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update employee'
    });
  }
};

/**
 * Terminate Employee
 */
export const terminateEmployee = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const { id } = req.params;
    const { reason } = req.body;

    const employee = await Employee.findByPk(id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Update employee status
    employee.status = 'terminated';
    employee.notes = `${employee.notes || ''}\n[TERMINATED] ${new Date().toISOString()}: ${reason}`;
    employee.updatedBy = authReq.user!.userId;
    await employee.save();

    // Suspend user account
    const user = await User.findByPk(employee.userId);
    if (user) {
      user.status = UserStatus.TERMINATED;
      await user.save();
    }

    // Log audit
    await AuditLog.log({
      userId: authReq.user!.userId,
      userEmail: authReq.user!.role,
      userRole: authReq.user!.role,
      action: AuditAction.EMPLOYEE_TERMINATE,
      resource: 'employee',
      resourceId: id,
      description: `Terminated employee ${employee.firstName} ${employee.lastName}. Reason: ${reason}`,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({
      success: true,
      message: 'Employee terminated successfully'
    });
  } catch (error) {
    logger.error('Error terminating employee:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to terminate employee'
    });
  }
};

/**
 * Get Audit Logs
 */
export const getAuditLogs = async (req: Request, res: Response) => {
  try {
    const { 
      page = 1, 
      limit = 50, 
      action, 
      resource, 
      userId,
      startDate,
      endDate 
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    const where: any = {};

    if (action) where.action = action;
    if (resource) where.resource = resource;
    if (userId) where.userId = userId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = new Date(startDate as string);
      if (endDate) where.createdAt[Op.lte] = new Date(endDate as string);
    }

    const { rows: logs, count: total } = await AuditLog.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching audit logs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch audit logs'
    });
  }
};

/**
 * Get System Health
 */
export const getSystemHealth = async (req: Request, res: Response) => {
  try {
    // Check database connection
    let dbStatus = 'healthy';
    try {
      await sequelize.authenticate();
    } catch {
      dbStatus = 'unhealthy';
    }

    // Get system info
    const systemInfo = {
      nodeVersion: process.version,
      platform: process.platform,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      cpuUsage: process.cpuUsage()
    };

    // Service status (would be enhanced with actual service checks)
    const services = [
      { name: 'Auth Service', port: 3001, status: 'running' },
      { name: 'Teacher Service', port: 3003, status: 'unknown' },
      { name: 'Chatbot Service', port: 3006, status: 'unknown' }
    ];

    res.json({
      success: true,
      data: {
        status: dbStatus === 'healthy' ? 'healthy' : 'degraded',
        database: dbStatus,
        services,
        system: systemInfo,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Error fetching system health:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch system health'
    });
  }
};

/**
 * Get Platform Analytics
 */
export const getAnalytics = async (req: Request, res: Response) => {
  try {
    const { period = '30d' } = req.query;
    
    let daysBack = 30;
    if (period === '7d') daysBack = 7;
    else if (period === '90d') daysBack = 90;
    else if (period === '1y') daysBack = 365;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    // User growth
    const userGrowth = await User.findAll({
      attributes: [
        [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'newUsers']
      ],
      where: {
        createdAt: { [Op.gte]: startDate }
      },
      group: [sequelize.fn('DATE', sequelize.col('created_at'))],
      order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']],
      raw: true
    });

    // User distribution by role
    const usersByRole = await User.findAll({
      attributes: [
        'role',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['role'],
      raw: true
    });

    // Active vs Inactive users
    const usersByStatus = await User.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    res.json({
      success: true,
      data: {
        period,
        userGrowth,
        usersByRole,
        usersByStatus
      }
    });
  } catch (error) {
    logger.error('Error fetching analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics'
    });
  }
};
