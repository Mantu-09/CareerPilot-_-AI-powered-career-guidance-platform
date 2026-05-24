import { Request, Response } from 'express';
import PDFDocument from 'pdfkit';
import { Op } from 'sequelize';
import { Paper, PaperQuestion, ExamAttempt, PaperCategory, Subject } from '../models';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';
import { sendResultEmail } from '../services/email.service';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getGrade(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 50) return 'D';
  return 'F';
}

function getMotivationalMessage(percentage: number): string {
  if (percentage >= 90) return '🌟 Outstanding! You are exam-ready!';
  if (percentage >= 70) return '💪 Great work! Keep practicing!';
  if (percentage >= 50) return '📚 Good effort! Focus on weak areas.';
  return '🎯 Keep going! Every attempt makes you stronger.';
}

function formatSeconds(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

/** Strip answer-revealing fields from questions during active exam */
function sanitizeQuestion(q: PaperQuestion) {
  const data = q.toJSON() as any;
  delete data.correctOption;
  delete data.explanationEn;
  delete data.explanationHi;
  return data;
}

/** Generate a PDF result card and return as a Buffer (for email attachment). */
async function generatePdfBuffer(
  attempt: ExamAttempt,
  paper: any,
  user: any,
  percentage: number,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const grade = getGrade(percentage);
    const W = 595.28;
    const L = 50;
    const CW = W - 100;

    doc.rect(0, 0, W, 110).fill('#1e293b');
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(26)
      .text('CareerPilot', L, 28, { width: CW, align: 'center' });
    doc.fillColor('#94a3b8').font('Helvetica').fontSize(12)
      .text('Practice Exam Result Card', L, 60, { width: CW, align: 'center' });
    doc.fillColor('#64748b').fontSize(10)
      .text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, L, 82, { width: CW, align: 'center' });

    const bT = 126;
    doc.rect(L, bT, CW, 60).fill('#f8fafc');
    doc.fillColor('#1e293b').font('Helvetica-Bold').fontSize(10).text('Student', L + 14, bT + 10);
    doc.fillColor('#475569').font('Helvetica').fontSize(10)
      .text(`Email: ${user?.email || 'N/A'}`, L + 14, bT + 24)
      .text(`Paper: ${paper?.title || 'N/A'} (${paper?.year || ''})`, L + 14, bT + 38);

    const sT = bT + 76;
    doc.rect(L, sT, CW, 80).fill('#1e293b');
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(32)
      .text(`${attempt.score}`, L + 16, sT + 16);
    doc.fillColor('#94a3b8').font('Helvetica').fontSize(14)
      .text(`/ ${attempt.totalMarks}`, L + 80, sT + 28);
    doc.fillColor('#f1f5f9').font('Helvetica-Bold').fontSize(20)
      .text(`${percentage}% — Grade ${grade}`, L + 140, sT + 24, { width: CW - 140, align: 'right' });

    const stT = sT + 96;
    const sW = CW / 4;
    [
      { label: 'Correct', val: String(attempt.correctCount), color: '#22c55e' },
      { label: 'Wrong', val: String(attempt.wrongCount), color: '#ef4444' },
      { label: 'Unattempted', val: String(attempt.unattemptedCount), color: '#94a3b8' },
      { label: 'Time', val: attempt.totalTimeSeconds ? formatSeconds(attempt.totalTimeSeconds) : 'N/A', color: '#3b82f6' },
    ].forEach((s, i) => {
      const x = L + i * sW;
      doc.rect(x, stT, sW - 4, 56).fill('#f8fafc');
      doc.fillColor(s.color).font('Helvetica-Bold').fontSize(18)
        .text(s.val, x + 4, stT + 8, { width: sW - 12, align: 'center' });
      doc.fillColor('#64748b').font('Helvetica').fontSize(9)
        .text(s.label, x + 4, stT + 34, { width: sW - 12, align: 'center' });
    });

    doc.fillColor('#94a3b8').font('Helvetica').fontSize(9)
      .text(`Attempt ID: ${attempt.id}`, L, 780, { width: CW, align: 'center' });

    doc.end();
  });
}

// ─── Controller ───────────────────────────────────────────────────────────────

export class ExamController {
  /**
   * POST /exam/:paperId/start
   * Start a new exam attempt. Requires auth.
   */
  async startExam(req: Request, res: Response) {
    try {
      const { paperId } = req.params;
      const { language = 'en' } = req.body;
      const userId = (req as any).user?.userId;

      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
      }

      // Rate limit: max 5 attempts in the last hour
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recentAttempts = await ExamAttempt.count({
        where: {
          userId,
          paperId,
          createdAt: { [Op.gte]: oneHourAgo },
        },
      });

      if (recentAttempts >= 5) {
        return res.status(429).json({
          success: false,
          message: 'Rate limit exceeded: maximum 5 attempts per paper per hour',
        });
      }

      // Validate paper
      const paper = await Paper.findOne({
        where: { id: paperId, isActive: true },
        include: [
          { model: PaperCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
          { model: Subject, as: 'subject', attributes: ['id', 'name', 'slug', 'color'] },
        ],
      });

      if (!paper) {
        return res.status(404).json({ success: false, message: 'Paper not found' });
      }

      if (!(paper as any).hasDigitalExam) {
        return res.status(400).json({ success: false, message: 'This paper does not support digital exam mode' });
      }

      // Fetch questions (without correct answers)
      const allQuestions = await PaperQuestion.findAll({
        where: { paperId },
        order: [['questionNumber', 'ASC']],
      });

      if (allQuestions.length === 0) {
        return res.status(400).json({ success: false, message: 'This paper has no questions yet' });
      }

      // Calculate total marks from questions
      const totalMarks = allQuestions.reduce((sum, q) => sum + q.marks, 0);

      // Create attempt record
      const attempt = await ExamAttempt.create({
        id: uuidv4(),
        userId,
        paperId,
        language: language as 'en' | 'hi',
        startedAt: new Date(),
        totalMarks,
        answers: {},
        correctCount: 0,
        wrongCount: 0,
        unattemptedCount: allQuestions.length,
        isCompleted: false,
      });

      return res.status(201).json({
        success: true,
        data: {
          attemptId: attempt.id,
          paper: paper.toJSON(),
          questions: allQuestions.map(sanitizeQuestion),
          totalMarks,
          language: attempt.language,
          startedAt: attempt.startedAt,
          durationMinutes: (paper as any).durationMinutes || null,
        },
      });
    } catch (error) {
      logger.error('Error starting exam:', error);
      return res.status(500).json({ success: false, message: 'Failed to start exam' });
    }
  }

  /**
   * GET /exam/attempt/:attemptId
   * Get exam state (without answers revealed).
   */
  async getAttempt(req: Request, res: Response) {
    try {
      const { attemptId } = req.params;
      const userId = (req as any).user?.userId;

      const attempt = await ExamAttempt.findByPk(attemptId, {
        include: [
          {
            model: Paper,
            as: 'paper',
            include: [
              { model: PaperQuestion, as: 'questions', order: [['questionNumber', 'ASC']] as any },
            ],
          },
        ],
      });

      if (!attempt) {
        return res.status(404).json({ success: false, message: 'Attempt not found' });
      }

      if (attempt.userId !== userId) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      const paper = (attempt as any).paper;
      const questions: PaperQuestion[] = paper?.questions || [];

      return res.json({
        success: true,
        data: {
          attempt: {
            id: attempt.id,
            paperId: attempt.paperId,
            language: attempt.language,
            startedAt: attempt.startedAt,
            isCompleted: attempt.isCompleted,
            totalMarks: attempt.totalMarks,
            savedAnswers: attempt.answers,
            durationMinutes: paper?.durationMinutes || null,
          },
          paper: {
            id: paper.id,
            title: paper.title,
            year: paper.year,
            duration: paper.duration,
            totalMarks: paper.totalMarks,
          },
          // Questions WITHOUT correct answers
          questions: attempt.isCompleted
            ? questions.map((q) => q.toJSON())  // reveal after completion
            : questions.map(sanitizeQuestion),
        },
      });
    } catch (error) {
      logger.error('Error getting attempt:', error);
      return res.status(500).json({ success: false, message: 'Failed to get attempt' });
    }
  }

  /**
   * PUT /exam/attempt/:attemptId/answer
   * Save or update a single answer without scoring.
   */
  async saveAnswer(req: Request, res: Response) {
    try {
      const { attemptId } = req.params;
      const { questionId, answer } = req.body;
      const userId = (req as any).user?.userId;

      if (!questionId) {
        return res.status(400).json({ success: false, message: 'questionId is required' });
      }

      if (answer !== null && !['A', 'B', 'C', 'D'].includes(answer)) {
        return res.status(400).json({ success: false, message: 'answer must be A, B, C, D, or null' });
      }

      const attempt = await ExamAttempt.findByPk(attemptId);
      if (!attempt) {
        return res.status(404).json({ success: false, message: 'Attempt not found' });
      }

      if (attempt.userId !== userId) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      if (attempt.isCompleted) {
        return res.status(400).json({ success: false, message: 'Exam has already been submitted' });
      }

      // Merge single answer into JSONB without replacing all
      const updatedAnswers = { ...attempt.answers, [questionId]: answer };
      await attempt.update({ answers: updatedAnswers });

      return res.json({ success: true, data: { saved: true } });
    } catch (error) {
      logger.error('Error saving answer:', error);
      return res.status(500).json({ success: false, message: 'Failed to save answer' });
    }
  }

  /**
   * POST /exam/attempt/:attemptId/submit
   * Submit exam and calculate score (server-side only).
   */
  async submitExam(req: Request, res: Response) {
    try {
      const { attemptId } = req.params;
      const userId = (req as any).user?.userId;

      const attempt = await ExamAttempt.findByPk(attemptId);
      if (!attempt) {
        return res.status(404).json({ success: false, message: 'Attempt not found' });
      }

      if (attempt.userId !== userId) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      if (attempt.isCompleted) {
        return res.status(400).json({ success: false, message: 'Exam already submitted' });
      }

      // Load all questions with answers for scoring
      const questions = await PaperQuestion.findAll({
        where: { paperId: attempt.paperId },
        order: [['questionNumber', 'ASC']],
      });

      const submittedAt = new Date();
      const totalTimeSeconds = Math.round((submittedAt.getTime() - attempt.startedAt.getTime()) / 1000);

      let score = 0;
      let correctCount = 0;
      let wrongCount = 0;
      let unattemptedCount = 0;
      const sectionScores: Record<string, { score: number; total: number; correct: number; wrong: number; unattempted: number }> = {};

      for (const q of questions) {
        const userAnswer = attempt.answers[q.id] ?? null;
        const section = q.section || 'General';

        if (!sectionScores[section]) {
          sectionScores[section] = { score: 0, total: 0, correct: 0, wrong: 0, unattempted: 0 };
        }
        sectionScores[section].total += q.marks;

        if (userAnswer === null || userAnswer === undefined) {
          unattemptedCount++;
          sectionScores[section].unattempted++;
        } else if (userAnswer === q.correctOption) {
          score += q.marks;
          correctCount++;
          sectionScores[section].score += q.marks;
          sectionScores[section].correct++;
        } else {
          score -= q.negativeMarks;
          wrongCount++;
          sectionScores[section].score -= q.negativeMarks;
          sectionScores[section].wrong++;
        }
      }

      // Update attempt record
      await attempt.update({
        isCompleted: true,
        submittedAt,
        totalTimeSeconds,
        score,
        correctCount,
        wrongCount,
        unattemptedCount,
        sectionScores,
      });

      const percentage = attempt.totalMarks > 0 ? (score / attempt.totalMarks) * 100 : 0;

      // ── Fire-and-forget email (non-blocking) ──────────────────────────────
      const userForEmail = (req as any).user;
      setImmediate(async () => {
        try {
          const paperForEmail = await Paper.findByPk(attempt.paperId, {
            include: [
              { model: PaperCategory, as: 'category', attributes: ['name'] },
            ],
          });
          const pdfBuf = await generatePdfBuffer(attempt, paperForEmail, userForEmail, Math.round(percentage * 100) / 100);
          const sent = await sendResultEmail({
            to: userForEmail?.email || '',
            studentName: userForEmail?.name || userForEmail?.email?.split('@')[0] || 'Student',
            paperTitle: (paperForEmail as any)?.title || 'Practice Exam',
            paperYear: (paperForEmail as any)?.year || new Date().getFullYear(),
            score,
            totalMarks: attempt.totalMarks,
            percentage: Math.round(percentage * 100) / 100,
            timeTaken: formatSeconds(totalTimeSeconds),
            correctCount,
            wrongCount,
            unattemptedCount,
            attemptId: attempt.id,
            pdfBuffer: pdfBuf,
            sectionScores,
          });
          if (sent) {
            await attempt.update({ emailSent: true } as any);
          }
        } catch (emailErr) {
          logger.error('[email] Error in background email send:', emailErr);
        }
      });

      return res.json({
        success: true,
        data: {
          attemptId: attempt.id,
          score,
          totalMarks: attempt.totalMarks,
          percentage: Math.round(percentage * 100) / 100,
          grade: getGrade(percentage),
          correctCount,
          wrongCount,
          unattemptedCount,
          totalTimeSeconds,
          formattedTime: formatSeconds(totalTimeSeconds),
          sectionScores,
          message: 'Exam submitted successfully. View detailed results at /result endpoint.',
        },
      });
    } catch (error) {
      logger.error('Error submitting exam:', error);
      return res.status(500).json({ success: false, message: 'Failed to submit exam' });
    }
  }

  /**
   * GET /exam/attempt/:attemptId/result
   * Full result with correct answers (only after exam is completed).
   */
  async getResult(req: Request, res: Response) {
    try {
      const { attemptId } = req.params;
      const userId = (req as any).user?.userId;

      const attempt = await ExamAttempt.findByPk(attemptId, {
        include: [
          {
            model: Paper,
            as: 'paper',
            include: [
              { model: PaperCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
              { model: Subject, as: 'subject', attributes: ['id', 'name', 'slug', 'color'] },
              { model: PaperQuestion, as: 'questions', order: [['questionNumber', 'ASC']] as any },
            ],
          },
        ],
      });

      if (!attempt) {
        return res.status(404).json({ success: false, message: 'Attempt not found' });
      }

      if (attempt.userId !== userId) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      if (!attempt.isCompleted) {
        return res.status(400).json({ success: false, message: 'Exam has not been submitted yet' });
      }

      const paper = (attempt as any).paper;
      const percentage = attempt.totalMarks > 0
        ? Math.round((attempt.score! / attempt.totalMarks) * 10000) / 100
        : 0;

      // Build per-question analysis
      const questions: PaperQuestion[] = paper?.questions || [];
      const questionAnalysis = questions.map((q) => {
        const userAnswer = attempt.answers[q.id] ?? null;
        const isCorrect = userAnswer === q.correctOption;
        const isUnattempted = userAnswer === null || userAnswer === undefined;
        const marksObtained = isUnattempted ? 0 : isCorrect ? q.marks : -q.negativeMarks;
        return {
          ...q.toJSON(),  // includes correctOption and explanations
          userAnswer,
          isCorrect,
          isUnattempted,
          marksObtained,
        };
      });

      return res.json({
        success: true,
        data: {
          attempt: {
            id: attempt.id,
            paperId: attempt.paperId,
            userId: attempt.userId,
            language: attempt.language,
            startedAt: attempt.startedAt,
            submittedAt: attempt.submittedAt,
            totalTimeSeconds: attempt.totalTimeSeconds,
            formattedTime: attempt.totalTimeSeconds ? formatSeconds(attempt.totalTimeSeconds) : null,
            score: attempt.score,
            totalMarks: attempt.totalMarks,
            percentage,
            grade: getGrade(percentage),
            correctCount: attempt.correctCount,
            wrongCount: attempt.wrongCount,
            unattemptedCount: attempt.unattemptedCount,
            sectionScores: attempt.sectionScores,
            motivation: getMotivationalMessage(percentage),
          },
          paper: {
            id: paper.id,
            title: paper.title,
            year: paper.year,
            category: paper.category,
            subject: paper.subject,
          },
          questions: questionAnalysis,
        },
      });
    } catch (error) {
      logger.error('Error getting result:', error);
      return res.status(500).json({ success: false, message: 'Failed to get result' });
    }
  }

  /**
   * GET /exam/attempt/:attemptId/result/card
   * Generate a PDF result card.
   */
  async generateResultCard(req: Request, res: Response) {
    try {
      const { attemptId } = req.params;
      const userId = (req as any).user?.userId;
      const user = (req as any).user;

      const attempt = await ExamAttempt.findByPk(attemptId, {
        include: [
          {
            model: Paper,
            as: 'paper',
            include: [
              { model: PaperCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
              { model: Subject, as: 'subject', attributes: ['id', 'name', 'slug'] },
            ],
          },
        ],
      });

      if (!attempt) {
        return res.status(404).json({ success: false, message: 'Attempt not found' });
      }

      if (attempt.userId !== userId) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }

      if (!attempt.isCompleted) {
        return res.status(400).json({ success: false, message: 'Exam has not been submitted yet' });
      }

      const paper = (attempt as any).paper;
      const percentage = attempt.totalMarks > 0
        ? Math.round((attempt.score! / attempt.totalMarks) * 10000) / 100
        : 0;
      const grade = getGrade(percentage);
      const motivation = getMotivationalMessage(percentage);

      // Grade colors (RGB)
      const gradeColors: Record<string, [number, number, number]> = {
        'A+': [34, 197, 94],
        'A':  [59, 130, 246],
        'B':  [168, 85, 247],
        'C':  [234, 179, 8],
        'D':  [249, 115, 22],
        'F':  [239, 68, 68],
      };
      const gradeColor = gradeColors[grade] || [107, 114, 128];

      // Build PDF
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="result-${attemptId}.pdf"`);
      doc.pipe(res);

      const W = 595.28; // A4 width in points
      const pageLeft = 50;
      const contentWidth = W - 100;

      // ── Header gradient band ──────────────────────────────────────────────
      doc.rect(0, 0, W, 110).fill('#1e293b');

      doc
        .fillColor('#ffffff')
        .font('Helvetica-Bold')
        .fontSize(28)
        .text('CareerPilot', pageLeft, 28, { width: contentWidth, align: 'center' });

      doc
        .fillColor('#94a3b8')
        .font('Helvetica')
        .fontSize(13)
        .text('Practice Exam Result Card', pageLeft, 62, { width: contentWidth, align: 'center' });

      // Date
      doc
        .fillColor('#64748b')
        .fontSize(10)
        .text(`Generated on: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`, pageLeft, 85, { width: contentWidth, align: 'center' });

      // ── Student info box ──────────────────────────────────────────────────
      const boxTop = 128;
      doc.rect(pageLeft, boxTop, contentWidth, 72).fill('#f8fafc');
      doc.rect(pageLeft, boxTop, contentWidth, 72).stroke('#e2e8f0');

      doc.fillColor('#1e293b').font('Helvetica-Bold').fontSize(11).text('Student', pageLeft + 16, boxTop + 12);
      doc.fillColor('#475569').font('Helvetica').fontSize(10)
        .text(`Name: ${user?.name || user?.email?.split('@')[0] || 'Student'}`, pageLeft + 16, boxTop + 28)
        .text(`Email: ${user?.email || 'N/A'}`, pageLeft + 16, boxTop + 42)
        .text(`Date: ${attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleString('en-IN') : 'N/A'}`, pageLeft + 240, boxTop + 28);

      // ── Paper info ────────────────────────────────────────────────────────
      const paperTop = boxTop + 90;
      doc.fillColor('#1e293b').font('Helvetica-Bold').fontSize(11).text('Exam Paper', pageLeft, paperTop);
      doc.fillColor('#475569').font('Helvetica').fontSize(10)
        .text(`Title: ${paper?.title || 'N/A'}`, pageLeft, paperTop + 16)
        .text(`Year: ${paper?.year || 'N/A'}   |   Language: ${attempt.language === 'hi' ? 'Hindi' : 'English'}   |   Category: ${paper?.category?.name || 'N/A'}`, pageLeft, paperTop + 30);

      // ── Score box ─────────────────────────────────────────────────────────
      const scoreTop = paperTop + 60;
      doc.rect(pageLeft, scoreTop, contentWidth, 90).fill('#1e293b');

      // Grade circle
      doc.circle(pageLeft + 65, scoreTop + 45, 38)
        .fillAndStroke(`rgb(${gradeColor[0]},${gradeColor[1]},${gradeColor[2]})`, '#ffffff');
      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(28)
        .text(grade, pageLeft + 45, scoreTop + 32, { width: 40, align: 'center' });

      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(36)
        .text(`${attempt.score}`, pageLeft + 130, scoreTop + 14, { align: 'left' });
      doc.fillColor('#94a3b8').font('Helvetica').fontSize(14)
        .text(`/ ${attempt.totalMarks}`, pageLeft + 200, scoreTop + 28, { align: 'left' });

      doc.fillColor('#f1f5f9').font('Helvetica-Bold').fontSize(22)
        .text(`${percentage}%`, pageLeft + 340, scoreTop + 20, { width: contentWidth - 340, align: 'right' });
      doc.fillColor('#94a3b8').font('Helvetica').fontSize(11)
        .text(`Grade ${grade}`, pageLeft + 340, scoreTop + 52, { width: contentWidth - 340, align: 'right' });

      // ── Stats row ─────────────────────────────────────────────────────────
      const statsTop = scoreTop + 106;
      const statW = contentWidth / 4;
      const stats = [
        { label: 'Correct', value: String(attempt.correctCount), color: '#22c55e' },
        { label: 'Wrong', value: String(attempt.wrongCount), color: '#ef4444' },
        { label: 'Unattempted', value: String(attempt.unattemptedCount), color: '#94a3b8' },
        { label: 'Time', value: attempt.totalTimeSeconds ? formatSeconds(attempt.totalTimeSeconds) : 'N/A', color: '#3b82f6' },
      ];

      stats.forEach((stat, i) => {
        const x = pageLeft + i * statW;
        doc.rect(x, statsTop, statW - 4, 66).fill('#f8fafc');
        doc.rect(x, statsTop, statW - 4, 66).stroke('#e2e8f0');

        doc.fillColor(stat.color).font('Helvetica-Bold').fontSize(22)
          .text(stat.value, x + 4, statsTop + 12, { width: statW - 12, align: 'center' });
        doc.fillColor('#64748b').font('Helvetica').fontSize(10)
          .text(stat.label, x + 4, statsTop + 40, { width: statW - 12, align: 'center' });
      });

      // ── Section scores table ──────────────────────────────────────────────
      const sectionScores = attempt.sectionScores;
      if (sectionScores && Object.keys(sectionScores).length > 1) {
        const secTop = statsTop + 84;
        doc.fillColor('#1e293b').font('Helvetica-Bold').fontSize(12).text('Section Breakdown', pageLeft, secTop);

        // Table header
        const tTop = secTop + 18;
        doc.rect(pageLeft, tTop, contentWidth, 22).fill('#1e293b');
        doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9);
        const headers = ['Section', 'Score', 'Total', 'Correct', 'Wrong', 'Unattempted'];
        const colWidths = [contentWidth * 0.35, contentWidth * 0.13, contentWidth * 0.13, contentWidth * 0.13, contentWidth * 0.13, contentWidth * 0.13];
        let cx = pageLeft;
        headers.forEach((h, i) => {
          doc.text(h, cx + 4, tTop + 6, { width: colWidths[i] - 8, align: i === 0 ? 'left' : 'center' });
          cx += colWidths[i];
        });

        let rowTop = tTop + 22;
        Object.entries(sectionScores).forEach(([section, data]: [string, any], ri) => {
          const bg = ri % 2 === 0 ? '#f8fafc' : '#ffffff';
          doc.rect(pageLeft, rowTop, contentWidth, 20).fill(bg);
          doc.fillColor('#374151').font('Helvetica').fontSize(9);
          const cells = [
            section,
            String(Math.round(data.score * 100) / 100),
            String(data.total),
            String(data.correct),
            String(data.wrong),
            String(data.unattempted),
          ];
          cx = pageLeft;
          cells.forEach((cell, i) => {
            doc.text(cell, cx + 4, rowTop + 5, { width: colWidths[i] - 8, align: i === 0 ? 'left' : 'center' });
            cx += colWidths[i];
          });
          rowTop += 20;
        });
      }

      // ── Motivational quote ────────────────────────────────────────────────
      const quoteTop = doc.y + 24;
      doc.rect(pageLeft, quoteTop, contentWidth, 40).fill('#eff6ff');
      doc.fillColor('#1d4ed8').font('Helvetica-Bold').fontSize(13)
        .text(motivation, pageLeft + 10, quoteTop + 11, { width: contentWidth - 20, align: 'center' });

      // ── Footer ────────────────────────────────────────────────────────────
      const footerY = 780;
      doc.moveTo(pageLeft, footerY).lineTo(W - pageLeft, footerY).stroke('#e2e8f0');
      doc.fillColor('#94a3b8').font('Helvetica').fontSize(9)
        .text(`Generated by CareerPilot  |  Attempt ID: ${attemptId}`, pageLeft, footerY + 6, {
          width: contentWidth,
          align: 'center',
        });

      doc.end();
    } catch (error) {
      logger.error('Error generating result card:', error);
      if (!res.headersSent) {
        return res.status(500).json({ success: false, message: 'Failed to generate result card' });
      }
    }
  }

  /**
   * GET /exam/history
   * Get user's exam history (paginated).
   */
  async getUserHistory(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;
      const { page = 1, limit = 20 } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const { rows: attempts, count: total } = await ExamAttempt.findAndCountAll({
        where: { userId },
        include: [
          {
            model: Paper,
            as: 'paper',
            attributes: ['id', 'title', 'year', 'difficulty', 'duration', 'totalMarks'],
            include: [
              { model: PaperCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
              { model: Subject, as: 'subject', attributes: ['id', 'name', 'slug', 'color'] },
            ],
          },
        ],
        order: [['createdAt', 'DESC']],
        limit: Number(limit),
        offset,
        distinct: true,
      });

      const attemptsWithPercentage = attempts.map((a) => {
        const pct = a.totalMarks > 0 && a.score !== null
          ? Math.round((a.score! / a.totalMarks) * 10000) / 100
          : null;
        return {
          ...a.toJSON(),
          percentage: pct,
          grade: pct !== null ? getGrade(pct) : null,
        };
      });

      return res.json({
        success: true,
        data: {
          attempts: attemptsWithPercentage,
          pagination: {
            total,
            page: Number(page),
            limit: Number(limit),
            totalPages: Math.ceil(total / Number(limit)),
          },
        },
      });
    } catch (error) {
      logger.error('Error getting user history:', error);
      return res.status(500).json({ success: false, message: 'Failed to get exam history' });
    }
  }

  /**
   * GET /exam/stats
   * Aggregate stats for the authenticated user.
   */
  async getUserStats(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;

      const allAttempts = await ExamAttempt.findAll({
        where: { userId },
        include: [
          {
            model: Paper,
            as: 'paper',
            attributes: ['id', 'title', 'year', 'totalMarks', 'subjectId'],
            include: [
              { model: Subject, as: 'subject', attributes: ['id', 'name', 'slug', 'color'] },
            ],
          },
        ],
        order: [['createdAt', 'DESC']],
      });

      const totalAttempts = allAttempts.length;
      const completedAttempts = allAttempts.filter((a) => a.isCompleted);

      const scores = completedAttempts
        .filter((a) => a.score !== null && a.totalMarks > 0)
        .map((a) => (a.score! / a.totalMarks) * 100);

      const averageScore = scores.length > 0
        ? Math.round((scores.reduce((s, v) => s + v, 0) / scores.length) * 100) / 100
        : null;

      const bestScore = scores.length > 0 ? Math.round(Math.max(...scores) * 100) / 100 : null;

      // Subject-wise breakdown
      const subjectMap: Record<string, { name: string; color: string; scores: number[]; attempts: number }> = {};

      completedAttempts.forEach((a) => {
        const paper = (a as any).paper;
        const subject = paper?.subject;
        if (!subject) return;

        const pct = a.totalMarks > 0 && a.score !== null
          ? (a.score! / a.totalMarks) * 100
          : null;

        if (!subjectMap[subject.id]) {
          subjectMap[subject.id] = { name: subject.name, color: subject.color, scores: [], attempts: 0 };
        }
        subjectMap[subject.id].attempts++;
        if (pct !== null) subjectMap[subject.id].scores.push(pct);
      });

      const subjectWise = Object.entries(subjectMap).map(([id, data]) => ({
        subjectId: id,
        subjectName: data.name,
        color: data.color,
        totalAttempts: data.attempts,
        averageScore: data.scores.length > 0
          ? Math.round((data.scores.reduce((s, v) => s + v, 0) / data.scores.length) * 100) / 100
          : null,
        bestScore: data.scores.length > 0 ? Math.round(Math.max(...data.scores) * 100) / 100 : null,
      }));

      const recentAttempts = allAttempts.slice(0, 5).map((a) => ({
        ...a.toJSON(),
        percentage: a.totalMarks > 0 && a.score !== null
          ? Math.round((a.score! / a.totalMarks) * 10000) / 100
          : null,
      }));

      return res.json({
        success: true,
        data: {
          totalAttempts,
          completedAttempts: completedAttempts.length,
          averageScore,
          bestScore,
          subjectWise,
          recentAttempts,
        },
      });
    } catch (error) {
      logger.error('Error getting user stats:', error);
      return res.status(500).json({ success: false, message: 'Failed to get user stats' });
    }
  }
}

export default new ExamController();
