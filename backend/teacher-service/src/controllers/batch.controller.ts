import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Batch, BatchStudent } from '../models';
import { logger } from '../utils/logger';

// ==================== BATCH CRUD ====================

/**
 * GET /:teacherId/batches
 * List all batches for a teacher, with student count & fee summary
 */
export const getBatches = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId } = req.params;
    const { status, year } = req.query;

    const where: any = { teacherId };
    if (status) where.status = status;
    if (year) where.year = Number(year);

    const batches = await Batch.findAll({
      where,
      include: [
        {
          model: BatchStudent,
          as: 'students',
          attributes: ['id', 'totalFee', 'paidFee', 'remainingFee', 'paymentStatus', 'status'],
        },
      ],
      order: [['year', 'DESC'], ['createdAt', 'DESC']],
    });

    // Compute summary for each batch
    const result = batches.map((batch) => {
      const b = batch.toJSON() as any;
      const students = b.students || [];
      const activeStudents = students.filter((s: any) => s.status === 'active');
      const totalFeeSum = students.reduce((sum: number, s: any) => sum + Number(s.totalFee || 0), 0);
      const paidFeeSum = students.reduce((sum: number, s: any) => sum + Number(s.paidFee || 0), 0);
      const remainingFeeSum = students.reduce((sum: number, s: any) => sum + Number(s.remainingFee || 0), 0);
      const overdueCount = students.filter((s: any) => s.paymentStatus === 'overdue').length;

      return {
        ...b,
        studentCount: students.length,
        activeStudentCount: activeStudents.length,
        feeSummary: {
          totalFee: totalFeeSum,
          paidFee: paidFeeSum,
          remainingFee: remainingFeeSum,
          overdueCount,
        },
        students: undefined, // don't send full student list in batch listing
      };
    });

    res.json({ success: true, data: result });
  } catch (error) {
    logger.error('Error fetching batches:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch batches' });
  }
};

/**
 * GET /:teacherId/batches/:batchId
 * Get a single batch with all its students
 */
export const getBatchById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, batchId } = req.params;

    const batch = await Batch.findOne({
      where: { id: batchId, teacherId },
      include: [
        {
          model: BatchStudent,
          as: 'students',
          order: [['studentName', 'ASC']],
        },
      ],
    });

    if (!batch) {
      res.status(404).json({ success: false, message: 'Batch not found' });
      return;
    }

    const b = batch.toJSON() as any;
    const students = b.students || [];
    const totalFeeSum = students.reduce((sum: number, s: any) => sum + Number(s.totalFee || 0), 0);
    const paidFeeSum = students.reduce((sum: number, s: any) => sum + Number(s.paidFee || 0), 0);
    const remainingFeeSum = students.reduce((sum: number, s: any) => sum + Number(s.remainingFee || 0), 0);

    res.json({
      success: true,
      data: {
        ...b,
        feeSummary: {
          totalFee: totalFeeSum,
          paidFee: paidFeeSum,
          remainingFee: remainingFeeSum,
          paidCount: students.filter((s: any) => s.paymentStatus === 'paid').length,
          partialCount: students.filter((s: any) => s.paymentStatus === 'partial').length,
          pendingCount: students.filter((s: any) => s.paymentStatus === 'pending').length,
          overdueCount: students.filter((s: any) => s.paymentStatus === 'overdue').length,
        },
      },
    });
  } catch (error) {
    logger.error('Error fetching batch:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch batch' });
  }
};

/**
 * POST /:teacherId/batches
 * Create a new batch
 */
export const createBatch = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId } = req.params;
    const { batchName, year, subject, description, maxStudents } = req.body;

    if (!batchName || !year) {
      res.status(400).json({ success: false, message: 'Batch name and year are required' });
      return;
    }

    const batch = await Batch.create({
      teacherId,
      batchName,
      year: Number(year),
      subject: subject || null,
      description: description || null,
      maxStudents: maxStudents ? Number(maxStudents) : undefined,
    });

    res.status(201).json({ success: true, data: batch });
  } catch (error) {
    logger.error('Error creating batch:', error);
    res.status(500).json({ success: false, message: 'Failed to create batch' });
  }
};

/**
 * PUT /:teacherId/batches/:batchId
 * Update a batch
 */
export const updateBatch = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, batchId } = req.params;
    const { batchName, year, subject, description, maxStudents, status } = req.body;

    const batch = await Batch.findOne({ where: { id: batchId, teacherId } });
    if (!batch) {
      res.status(404).json({ success: false, message: 'Batch not found' });
      return;
    }

    await batch.update({
      ...(batchName !== undefined && { batchName }),
      ...(year !== undefined && { year: Number(year) }),
      ...(subject !== undefined && { subject }),
      ...(description !== undefined && { description }),
      ...(maxStudents !== undefined && { maxStudents: maxStudents ? Number(maxStudents) : undefined }),
      ...(status !== undefined && { status }),
    });

    res.json({ success: true, data: batch });
  } catch (error) {
    logger.error('Error updating batch:', error);
    res.status(500).json({ success: false, message: 'Failed to update batch' });
  }
};

/**
 * DELETE /:teacherId/batches/:batchId
 * Delete a batch and all its students
 */
export const deleteBatch = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, batchId } = req.params;

    const batch = await Batch.findOne({ where: { id: batchId, teacherId } });
    if (!batch) {
      res.status(404).json({ success: false, message: 'Batch not found' });
      return;
    }

    // Delete all students in this batch first
    await BatchStudent.destroy({ where: { batchId } });
    await batch.destroy();

    res.json({ success: true, message: 'Batch deleted successfully' });
  } catch (error) {
    logger.error('Error deleting batch:', error);
    res.status(500).json({ success: false, message: 'Failed to delete batch' });
  }
};

// ==================== BATCH STUDENT CRUD ====================

/**
 * GET /:teacherId/batches/:batchId/students
 * List students in a batch
 */
export const getBatchStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, batchId } = req.params;
    const { status, paymentStatus } = req.query;

    // Verify batch belongs to teacher
    const batch = await Batch.findOne({ where: { id: batchId, teacherId } });
    if (!batch) {
      res.status(404).json({ success: false, message: 'Batch not found' });
      return;
    }

    const where: any = { batchId, teacherId };
    if (status) where.status = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;

    const students = await BatchStudent.findAll({
      where,
      order: [['studentName', 'ASC']],
    });

    res.json({ success: true, data: students });
  } catch (error) {
    logger.error('Error fetching batch students:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch students' });
  }
};

/**
 * POST /:teacherId/batches/:batchId/students
 * Add a student to a batch
 */
export const addBatchStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, batchId } = req.params;
    const {
      studentName, studentEmail, studentPhone,
      parentName, parentPhone, rollNumber,
      totalFee, paidFee, joinedDate, notes,
    } = req.body;

    // Verify batch belongs to teacher
    const batch = await Batch.findOne({ where: { id: batchId, teacherId } });
    if (!batch) {
      res.status(404).json({ success: false, message: 'Batch not found' });
      return;
    }

    if (!studentName) {
      res.status(400).json({ success: false, message: 'Student name is required' });
      return;
    }

    const total = Number(totalFee) || 0;
    const paid = Number(paidFee) || 0;
    const remaining = total - paid;

    let paymentStatus = 'pending';
    if (paid >= total && total > 0) paymentStatus = 'paid';
    else if (paid > 0) paymentStatus = 'partial';

    const student = await BatchStudent.create({
      batchId,
      teacherId,
      studentName,
      studentEmail: studentEmail || null,
      studentPhone: studentPhone || null,
      parentName: parentName || null,
      parentPhone: parentPhone || null,
      rollNumber: rollNumber || null,
      totalFee: total,
      paidFee: paid,
      remainingFee: remaining,
      paymentStatus,
      joinedDate: joinedDate || new Date(),
      notes: notes || null,
    });

    res.status(201).json({ success: true, data: student });
  } catch (error) {
    logger.error('Error adding batch student:', error);
    res.status(500).json({ success: false, message: 'Failed to add student' });
  }
};

/**
 * PUT /:teacherId/batches/:batchId/students/:studentId
 * Update a student in a batch
 */
export const updateBatchStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, batchId, studentId } = req.params;
    const {
      studentName, studentEmail, studentPhone,
      parentName, parentPhone, rollNumber,
      totalFee, paidFee, status, notes,
    } = req.body;

    const student = await BatchStudent.findOne({
      where: { id: studentId, batchId, teacherId },
    });

    if (!student) {
      res.status(404).json({ success: false, message: 'Student not found' });
      return;
    }

    // Compute fee fields if fee data provided
    const total = totalFee !== undefined ? Number(totalFee) : Number(student.totalFee);
    const paid = paidFee !== undefined ? Number(paidFee) : Number(student.paidFee);
    const remaining = total - paid;

    let paymentStatus = student.paymentStatus;
    if (totalFee !== undefined || paidFee !== undefined) {
      if (paid >= total && total > 0) paymentStatus = 'paid';
      else if (paid > 0) paymentStatus = 'partial';
      else paymentStatus = 'pending';
    }

    await student.update({
      ...(studentName !== undefined && { studentName }),
      ...(studentEmail !== undefined && { studentEmail: studentEmail || null }),
      ...(studentPhone !== undefined && { studentPhone: studentPhone || null }),
      ...(parentName !== undefined && { parentName: parentName || null }),
      ...(parentPhone !== undefined && { parentPhone: parentPhone || null }),
      ...(rollNumber !== undefined && { rollNumber: rollNumber || null }),
      totalFee: total,
      paidFee: paid,
      remainingFee: remaining,
      paymentStatus,
      ...(status !== undefined && { status }),
      ...(notes !== undefined && { notes: notes || null }),
    });

    res.json({ success: true, data: student });
  } catch (error) {
    logger.error('Error updating batch student:', error);
    res.status(500).json({ success: false, message: 'Failed to update student' });
  }
};

/**
 * DELETE /:teacherId/batches/:batchId/students/:studentId
 * Remove a student from a batch
 */
export const deleteBatchStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, batchId, studentId } = req.params;

    const student = await BatchStudent.findOne({
      where: { id: studentId, batchId, teacherId },
    });

    if (!student) {
      res.status(404).json({ success: false, message: 'Student not found' });
      return;
    }

    await student.destroy();
    res.json({ success: true, message: 'Student removed successfully' });
  } catch (error) {
    logger.error('Error deleting batch student:', error);
    res.status(500).json({ success: false, message: 'Failed to remove student' });
  }
};

/**
 * PATCH /:teacherId/batches/:batchId/students/:studentId/fee
 * Record a fee payment (increments paidFee, auto-computes remaining)
 */
export const recordFeePayment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, batchId, studentId } = req.params;
    const { amount } = req.body;

    if (!amount || Number(amount) <= 0) {
      res.status(400).json({ success: false, message: 'Valid payment amount is required' });
      return;
    }

    const student = await BatchStudent.findOne({
      where: { id: studentId, batchId, teacherId },
    });

    if (!student) {
      res.status(404).json({ success: false, message: 'Student not found' });
      return;
    }

    const newPaid = Number(student.paidFee) + Number(amount);
    const total = Number(student.totalFee);
    const remaining = total - newPaid;

    let paymentStatus = 'partial';
    if (newPaid >= total && total > 0) paymentStatus = 'paid';
    else if (newPaid <= 0) paymentStatus = 'pending';

    await student.update({
      paidFee: newPaid,
      remainingFee: Math.max(0, remaining),
      paymentStatus,
    });

    res.json({
      success: true,
      data: student,
      message: `Payment of ₹${amount} recorded. Remaining: ₹${Math.max(0, remaining)}`,
    });
  } catch (error) {
    logger.error('Error recording fee payment:', error);
    res.status(500).json({ success: false, message: 'Failed to record payment' });
  }
};

/**
 * GET /:teacherId/batches/stats
 * Overall batch statistics for dashboard
 */
export const getBatchStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId } = req.params;

    const batches = await Batch.findAll({
      where: { teacherId },
      include: [
        {
          model: BatchStudent,
          as: 'students',
          attributes: ['totalFee', 'paidFee', 'remainingFee', 'paymentStatus', 'status'],
        },
      ],
    });

    let totalBatches = batches.length;
    let activeBatches = 0;
    let totalStudents = 0;
    let activeStudents = 0;
    let totalFeeAll = 0;
    let paidFeeAll = 0;
    let remainingFeeAll = 0;
    let overdueStudents = 0;

    batches.forEach((batch) => {
      const b = batch.toJSON() as any;
      if (b.status === 'active') activeBatches++;
      const students = b.students || [];
      totalStudents += students.length;
      students.forEach((s: any) => {
        if (s.status === 'active') activeStudents++;
        totalFeeAll += Number(s.totalFee || 0);
        paidFeeAll += Number(s.paidFee || 0);
        remainingFeeAll += Number(s.remainingFee || 0);
        if (s.paymentStatus === 'overdue') overdueStudents++;
      });
    });

    res.json({
      success: true,
      data: {
        totalBatches,
        activeBatches,
        totalStudents,
        activeStudents,
        totalFee: totalFeeAll,
        paidFee: paidFeeAll,
        remainingFee: remainingFeeAll,
        overdueStudents,
        collectionRate: totalFeeAll > 0 ? Math.round((paidFeeAll / totalFeeAll) * 100) : 0,
      },
    });
  } catch (error) {
    logger.error('Error fetching batch stats:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch batch stats' });
  }
};
