import { Request, Response } from 'express';
import { Op } from 'sequelize';
import sequelize from '../config/database';
import { parse } from 'csv-parse';
import { Readable } from 'stream';
import cloudinary from 'cloudinary';
import { Paper, PaperQuestion } from '../models';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

// Configure Cloudinary
cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/** Upload a buffer to Cloudinary and return secure_url */
function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: string,
  resourceType: 'raw' | 'image' | 'video' = 'raw'
): Promise<cloudinary.UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.v2.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (err, result) => {
        if (err) return reject(err);
        resolve(result!);
      }
    );
    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(stream);
  });
}

export class AdminPapersController {
  /** POST /admin/papers — Create a new paper */
  async createPaper(req: Request, res: Response) {
    try {
      const {
        title, categoryId, examTypeId, subjectId, year,
        languageEnUrl, boardId, slug, description, month,
        classLevel, stream, semester, course, specialization,
        examSession, paperSet, fileUrl, fileSize, fileType,
        hasSolution, solutionUrl, languageHiUrl, solutionEnUrl,
        solutionHiUrl, language, difficulty, duration, durationMinutes,
        totalMarks, tags, hasDigitalExam, isVerified, isFeatured,
      } = req.body;

      // Required field validation
      const missing: string[] = [];
      if (!title) missing.push('title');
      if (!categoryId) missing.push('categoryId');
      if (!examTypeId) missing.push('examTypeId');
      if (!subjectId) missing.push('subjectId');
      if (!year) missing.push('year');
      if (!languageEnUrl && !fileUrl) missing.push('languageEnUrl or fileUrl');

      if (missing.length) {
        return res.status(400).json({
          success: false,
          message: `Missing required fields: ${missing.join(', ')}`,
        });
      }

      const user = (req as any).user;
      const generatedSlug = slug || `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${year}-${uuidv4().slice(0, 6)}`;

      const paper = await Paper.create({
        id: uuidv4(),
        title,
        categoryId,
        examTypeId,
        subjectId,
        boardId,
        year: Number(year),
        slug: generatedSlug,
        description,
        month,
        classLevel,
        stream,
        semester: semester ? Number(semester) : undefined,
        course,
        specialization,
        examSession,
        paperSet,
        fileUrl: languageEnUrl || fileUrl,
        fileSize: fileSize ? Number(fileSize) : undefined,
        fileType: fileType || 'pdf',
        hasSolution: hasSolution === true || hasSolution === 'true',
        solutionUrl,
        languageEnUrl,
        languageHiUrl,
        solutionEnUrl,
        solutionHiUrl,
        language: language || 'English',
        difficulty,
        duration,
        durationMinutes: durationMinutes ? Number(durationMinutes) : undefined,
        totalMarks: totalMarks ? Number(totalMarks) : undefined,
        tags,
        hasDigitalExam: hasDigitalExam === true || hasDigitalExam === 'true',
        isVerified: isVerified === true || isVerified === 'true',
        isFeatured: isFeatured === true || isFeatured === 'true',
        isActive: true,
        createdBy: user?.userId,
      } as any);

      logger.info(`Paper created: ${paper.id} by ${user?.userId}`);
      return res.status(201).json({ success: true, data: paper });
    } catch (error: any) {
      logger.error('Error creating paper:', error);
      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({ success: false, message: 'A paper with this slug already exists' });
      }
      return res.status(500).json({ success: false, message: 'Failed to create paper' });
    }
  }

  /** PUT /admin/papers/:id — Update paper */
  async updatePaper(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const paper = await Paper.findByPk(id);
      if (!paper) {
        return res.status(404).json({ success: false, message: 'Paper not found' });
      }

      // Strip protected fields from update payload
      const { id: _id, createdAt: _ca, updatedAt: _ua, ...updates } = req.body;

      await paper.update(updates);
      logger.info(`Paper updated: ${id}`);
      return res.json({ success: true, data: paper });
    } catch (error) {
      logger.error('Error updating paper:', error);
      return res.status(500).json({ success: false, message: 'Failed to update paper' });
    }
  }

  /** DELETE /admin/papers/:id — Soft delete (isActive = false) */
  async deletePaper(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const paper = await Paper.findByPk(id);
      if (!paper) {
        return res.status(404).json({ success: false, message: 'Paper not found' });
      }
      await paper.update({ isActive: false });
      logger.info(`Paper soft-deleted: ${id}`);
      return res.status(204).send();
    } catch (error) {
      logger.error('Error deleting paper:', error);
      return res.status(500).json({ success: false, message: 'Failed to delete paper' });
    }
  }

  /** PUT /admin/papers/:id/toggle-status */
  async toggleStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const paper = await Paper.findByPk(id);
      if (!paper) {
        return res.status(404).json({ success: false, message: 'Paper not found' });
      }
      const newStatus = !paper.isActive;
      await paper.update({ isActive: newStatus });
      return res.json({ success: true, data: { isActive: newStatus } });
    } catch (error) {
      logger.error('Error toggling paper status:', error);
      return res.status(500).json({ success: false, message: 'Failed to toggle paper status' });
    }
  }

  /** POST /admin/papers/:id/questions — Add a single question */
  async addQuestion(req: Request, res: Response) {
    try {
      const { id: paperId } = req.params;

      const paper = await Paper.findByPk(paperId);
      if (!paper) {
        return res.status(404).json({ success: false, message: 'Paper not found' });
      }

      // Auto-increment questionNumber
      const maxQuestion = await PaperQuestion.max<number, PaperQuestion>('questionNumber', {
        where: { paperId },
      });
      const questionNumber = (maxQuestion || 0) + 1;

      const {
        questionTextEn, questionTextHi,
        optionAEn, optionBEn, optionCEn, optionDEn,
        optionAHi, optionBHi, optionCHi, optionDHi,
        correctOption, explanationEn, explanationHi,
        marks, negativeMarks, section,
      } = req.body;

      const required = ['questionTextEn', 'optionAEn', 'optionBEn', 'optionCEn', 'optionDEn', 'correctOption'];
      const missing = required.filter((f) => !req.body[f]);
      if (missing.length) {
        return res.status(400).json({ success: false, message: `Missing fields: ${missing.join(', ')}` });
      }

      if (!['A', 'B', 'C', 'D'].includes(correctOption)) {
        return res.status(400).json({ success: false, message: 'correctOption must be A, B, C, or D' });
      }

      const question = await PaperQuestion.create({
        id: uuidv4(),
        paperId,
        questionNumber,
        questionTextEn,
        questionTextHi,
        optionAEn,
        optionBEn,
        optionCEn,
        optionDEn,
        optionAHi,
        optionBHi,
        optionCHi,
        optionDHi,
        correctOption,
        explanationEn,
        explanationHi,
        marks: marks ? Number(marks) : 1,
        negativeMarks: negativeMarks ? Number(negativeMarks) : 0,
        section,
      });

      return res.status(201).json({ success: true, data: question });
    } catch (error) {
      logger.error('Error adding question:', error);
      return res.status(500).json({ success: false, message: 'Failed to add question' });
    }
  }

  /** PUT /admin/papers/:id/questions/:qId — Update a question */
  async updateQuestion(req: Request, res: Response) {
    try {
      const { qId } = req.params;
      const question = await PaperQuestion.findByPk(qId);
      if (!question) {
        return res.status(404).json({ success: false, message: 'Question not found' });
      }

      if (req.body.correctOption && !['A', 'B', 'C', 'D'].includes(req.body.correctOption)) {
        return res.status(400).json({ success: false, message: 'correctOption must be A, B, C, or D' });
      }

      const { id: _id, paperId: _pid, createdAt: _ca, updatedAt: _ua, ...updates } = req.body;
      await question.update(updates);

      return res.json({ success: true, data: question });
    } catch (error) {
      logger.error('Error updating question:', error);
      return res.status(500).json({ success: false, message: 'Failed to update question' });
    }
  }

  /** DELETE /admin/papers/:id/questions/:qId */
  async deleteQuestion(req: Request, res: Response) {
    try {
      const { qId } = req.params;
      const question = await PaperQuestion.findByPk(qId);
      if (!question) {
        return res.status(404).json({ success: false, message: 'Question not found' });
      }
      await question.destroy();
      return res.status(204).send();
    } catch (error) {
      logger.error('Error deleting question:', error);
      return res.status(500).json({ success: false, message: 'Failed to delete question' });
    }
  }

  /**
   * POST /admin/papers/:id/questions/bulk
   * Accepts CSV file. Strict: reject ALL on ANY error, with per-row error messages.
   */
  async bulkImportQuestions(req: Request, res: Response) {
    try {
      const { id: paperId } = req.params;

      const paper = await Paper.findByPk(paperId);
      if (!paper) {
        return res.status(404).json({ success: false, message: 'Paper not found' });
      }

      if (!req.file) {
        return res.status(400).json({ success: false, message: 'CSV file required' });
      }

      const csvBuffer = req.file.buffer;
      const csvString = csvBuffer.toString('utf-8');

      // Parse CSV
      const records: any[] = await new Promise((resolve, reject) => {
        parse(csvString, {
          columns: true,
          skip_empty_lines: true,
          trim: true,
        }, (err, data) => {
          if (err) return reject(err);
          resolve(data);
        });
      });

      if (records.length === 0) {
        return res.status(400).json({ success: false, message: 'CSV file is empty' });
      }

      // Validate all rows — strict reject-all on any error
      const REQUIRED_COLUMNS = [
        'question_number', 'question_text_en',
        'option_a_en', 'option_b_en', 'option_c_en', 'option_d_en',
        'correct_option',
      ];

      const errors: { row: number; field: string; message: string }[] = [];

      records.forEach((row, idx) => {
        const rowNum = idx + 2; // 1-indexed, accounting for header

        // Check required fields
        REQUIRED_COLUMNS.forEach((col) => {
          if (!row[col] || row[col].trim() === '') {
            errors.push({ row: rowNum, field: col, message: `${col} is required` });
          }
        });

        // Validate correct_option
        if (row.correct_option && !['A', 'B', 'C', 'D'].includes(row.correct_option.trim().toUpperCase())) {
          errors.push({
            row: rowNum,
            field: 'correct_option',
            message: `correct_option must be A, B, C, or D — got "${row.correct_option}"`,
          });
        }

        // Validate question_number is numeric
        if (row.question_number && isNaN(Number(row.question_number))) {
          errors.push({
            row: rowNum,
            field: 'question_number',
            message: `question_number must be a number — got "${row.question_number}"`,
          });
        }

        // Validate marks / negative_marks are numeric if provided
        if (row.marks && isNaN(Number(row.marks))) {
          errors.push({ row: rowNum, field: 'marks', message: `marks must be numeric` });
        }
        if (row.negative_marks && isNaN(Number(row.negative_marks))) {
          errors.push({ row: rowNum, field: 'negative_marks', message: `negative_marks must be numeric` });
        }
      });

      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          message: `CSV validation failed with ${errors.length} error(s). No questions were imported.`,
          errors,
        });
      }

      // Build question objects
      const questions = records.map((row) => ({
        id: uuidv4(),
        paperId,
        questionNumber: Number(row.question_number),
        questionTextEn: row.question_text_en.trim(),
        questionTextHi: row.question_text_hi?.trim() || null,
        optionAEn: row.option_a_en.trim(),
        optionBEn: row.option_b_en.trim(),
        optionCEn: row.option_c_en.trim(),
        optionDEn: row.option_d_en.trim(),
        optionAHi: row.option_a_hi?.trim() || null,
        optionBHi: row.option_b_hi?.trim() || null,
        optionCHi: row.option_c_hi?.trim() || null,
        optionDHi: row.option_d_hi?.trim() || null,
        correctOption: row.correct_option.trim().toUpperCase() as 'A' | 'B' | 'C' | 'D',
        explanationEn: row.explanation_en?.trim() || null,
        explanationHi: row.explanation_hi?.trim() || null,
        marks: row.marks ? Number(row.marks) : 1,
        negativeMarks: row.negative_marks ? Number(row.negative_marks) : 0,
        section: row.section?.trim() || null,
      }));

      // Import in transaction
      const transaction = await sequelize.transaction();
      try {
        await PaperQuestion.bulkCreate(questions, { transaction });
        await transaction.commit();
      } catch (txErr) {
        await transaction.rollback();
        throw txErr;
      }

      logger.info(`Bulk imported ${questions.length} questions for paper ${paperId}`);
      return res.status(201).json({
        success: true,
        message: `Successfully imported ${questions.length} questions`,
        data: { imported: questions.length },
      });
    } catch (error: any) {
      logger.error('Error bulk importing questions:', error);
      return res.status(500).json({ success: false, message: 'Failed to import questions' });
    }
  }

  /** POST /upload-pdf — Upload PDF to Cloudinary */
  async uploadPdf(req: Request, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'File is required' });
      }

      if (!process.env.CLOUDINARY_CLOUD_NAME) {
        return res.status(500).json({ success: false, message: 'Cloudinary not configured' });
      }

      const result = await uploadBufferToCloudinary(req.file.buffer, 'careerpilot/papers', 'raw');

      logger.info(`PDF uploaded to Cloudinary: ${result.secure_url}`);
      return res.json({
        success: true,
        data: {
          url: result.secure_url,
          publicId: result.public_id,
          size: result.bytes,
          format: result.format,
        },
      });
    } catch (error: any) {
      logger.error('Error uploading PDF:', error);
      return res.status(500).json({ success: false, message: 'Failed to upload file' });
    }
  }

  /** GET /admin/stats — Admin dashboard statistics */
  async getAdminStats(req: Request, res: Response) {
    try {
      const totalPapers = await Paper.count();
      const activePapers = await Paper.count({ where: { isActive: true } });
      const totalDownloads = (await Paper.sum('downloadCount')) || 0;
      const papersWithDigitalExam = await Paper.count({ where: { hasDigitalExam: true } as any });

      const recentPapers = await Paper.findAll({
        order: [['createdAt', 'DESC']],
        limit: 10,
        attributes: ['id', 'title', 'year', 'isActive', 'downloadCount', 'viewCount', 'createdAt'],
      });

      return res.json({
        success: true,
        data: {
          totalPapers,
          activePapers,
          totalDownloads,
          papersWithDigitalExam,
          recentPapers,
        },
      });
    } catch (error) {
      logger.error('Error fetching admin stats:', error);
      return res.status(500).json({ success: false, message: 'Failed to fetch admin stats' });
    }
  }
}

export default new AdminPapersController();
