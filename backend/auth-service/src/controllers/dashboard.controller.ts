import { Request, Response } from 'express';
import { Op, QueryTypes } from 'sequelize';
import sequelize from '../config/database';
import StudyStreak from '../models/StudyStreak.model';
import DailyActivityLog from '../models/DailyActivityLog.model';
import SubjectPerformance from '../models/SubjectPerformance.model';

// Upcoming Indian exams (static reference data)
const UPCOMING_EXAMS = [
  { name: 'JEE Main Session 2', date: '2025-04-02', category: 'engineering' },
  { name: 'NEET UG 2025', date: '2025-05-04', category: 'medical' },
  { name: 'CUET UG 2025', date: '2025-05-15', category: 'university' },
  { name: 'JEE Advanced 2025', date: '2025-05-18', category: 'engineering' },
  { name: 'GATE 2026', date: '2026-02-01', category: 'postgraduate' },
  { name: 'CAT 2025', date: '2025-11-30', category: 'management' },
  { name: 'UPSC CSE Prelims 2025', date: '2025-05-25', category: 'civil-services' },
  { name: 'SSC CGL 2025', date: '2025-09-01', category: 'government' },
];

function daysUntil(dateStr: string): number {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

// ── Controller ─────────────────────────────────────────────────────────────────

export class DashboardController {

  /** GET /api/v1/dashboard/summary — all stats in one response */
  async getSummary(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const user = (req as any).user;

      if (!userId) return res.status(401).json({ success: false, message: 'Authentication required' });

      // Parallel fetch
      const [streak, subjects, activityCount, examStats] = await Promise.all([
        StudyStreak.findOne({ where: { userId } }),
        SubjectPerformance.findAll({ where: { userId }, order: [['averageScore', 'DESC']] }),
        DailyActivityLog.count({ where: { userId } }),
        sequelize.query<any>(`
          SELECT
            COUNT(*) FILTER (WHERE is_completed = true) AS "completedExams",
            COUNT(*) AS "totalAttempts",
            AVG(score::float / NULLIF(total_marks, 0) * 100) FILTER (WHERE is_completed = true AND total_marks > 0) AS "averageScore",
            MAX(score::float / NULLIF(total_marks, 0) * 100) FILTER (WHERE is_completed = true AND total_marks > 0) AS "bestScore",
            COUNT(*) FILTER (WHERE is_completed = true AND created_at > NOW() - INTERVAL '7 days') AS "examsThisWeek"
          FROM exam_attempts
          WHERE user_id = :userId
        `, { replacements: { userId }, type: QueryTypes.SELECT }),
      ]);

      const stats = examStats[0] || {};
      const weakest = [...subjects].sort((a, b) => a.averageScore - b.averageScore).slice(0, 2).map(s => s.subject);
      const strongest = [...subjects].sort((a, b) => b.averageScore - a.averageScore).slice(0, 2).map(s => s.subject);

      // Recent activity
      const recentActivity = await DailyActivityLog.findAll({
        where: { userId },
        order: [['createdAt', 'DESC']],
        limit: 10,
      });

      // Paper download count
      const [dlStats] = await sequelize.query<any>(`
        SELECT COUNT(*) AS "totalDownloads" FROM paper_downloads WHERE user_id = :userId
      `, { replacements: { userId }, type: QueryTypes.SELECT }).catch(() => [{ totalDownloads: 0 }]);

      const upcomingExams = UPCOMING_EXAMS
        .map(e => ({ ...e, daysLeft: daysUntil(e.date) }))
        .filter(e => e.daysLeft > 0)
        .sort((a, b) => a.daysLeft - b.daysLeft)
        .slice(0, 4);

      const profileCompletion = [
        user?.email,
        user?.firstName,
        user?.lastName,
        user?.phone,
      ].filter(Boolean).length * 25;

      return res.json({
        success: true,
        data: {
          student: {
            id: userId,
            name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.email?.split('@')[0] || 'Student',
            email: user?.email,
            role: user?.role,
            memberSince: user?.createdAt,
            profileCompletion,
          },
          streak: {
            current: streak?.currentStreak || 0,
            longest: streak?.longestStreak || 0,
            totalActiveDays: streak?.totalActiveDays || 0,
            lastActiveDate: streak?.lastActiveDate || null,
          },
          papers: {
            totalDownloaded: parseInt(dlStats?.totalDownloads || '0'),
            totalPracticed: parseInt(stats.completedExams || '0'),
            averageScorePercent: stats.averageScore ? Math.round(parseFloat(stats.averageScore) * 100) / 100 : 0,
            bestScorePercent: stats.bestScore ? Math.round(parseFloat(stats.bestScore) * 100) / 100 : 0,
            examsThisWeek: parseInt(stats.examsThisWeek || '0'),
          },
          subjects: subjects.map(s => ({
            subject: s.subject,
            accuracy: s.totalAttempts > 0
              ? Math.round((s.totalCorrect / (s.totalCorrect + s.totalWrong + s.totalUnattempted || 1)) * 100)
              : 0,
            attempts: s.totalAttempts,
            averageScore: Math.round(s.averageScore * 100) / 100,
            bestScore: Math.round(s.bestScore * 100) / 100,
          })),
          weakestSubjects: weakest,
          strongestSubjects: strongest,
          upcomingExams,
          recentActivity: recentActivity.map(a => ({
            type: a.activityType,
            date: a.activityDate,
            metadata: a.metadata,
            createdAt: a.createdAt,
          })),
          totalActivityDays: activityCount,
        },
      });
    } catch (err: any) {
      console.error('[dashboard] getSummary error:', err.message);
      return res.status(500).json({ success: false, message: 'Failed to load dashboard' });
    }
  }

  /** GET /api/v1/dashboard/streak */
  async getStreak(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const streak = await StudyStreak.findOne({ where: { userId } });
      return res.json({
        success: true,
        data: streak || { currentStreak: 0, longestStreak: 0, totalActiveDays: 0, lastActiveDate: null },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to get streak' });
    }
  }

  /** GET /api/v1/dashboard/activity/heatmap — 52 weeks grid */
  async getActivityHeatmap(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const since = new Date();
      since.setDate(since.getDate() - 364);

      const logs = await DailyActivityLog.findAll({
        where: { userId, activityDate: { [Op.gte]: since.toISOString().slice(0, 10) } },
        attributes: ['activityDate', 'activityType'],
      });

      // Build date → count map
      const countMap: Record<string, number> = {};
      for (const log of logs) {
        countMap[log.activityDate] = (countMap[log.activityDate] || 0) + 1;
      }

      // Build 52-week grid (Sun → Sat)
      const grid: { date: string; count: number; level: number }[] = [];
      const today = new Date();
      const startDate = new Date(today);
      startDate.setDate(today.getDate() - 363);
      // Align to Sunday
      startDate.setDate(startDate.getDate() - startDate.getDay());

      let d = new Date(startDate);
      while (d <= today) {
        const key = d.toISOString().slice(0, 10);
        const count = countMap[key] || 0;
        const level = count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
        grid.push({ date: key, count, level });
        d.setDate(d.getDate() + 1);
      }

      return res.json({ success: true, data: { grid, totalActiveDays: Object.keys(countMap).length } });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to get heatmap' });
    }
  }

  /** GET /api/v1/dashboard/subjects */
  async getSubjectPerformance(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const subjects = await SubjectPerformance.findAll({
        where: { userId },
        order: [['averageScore', 'DESC']],
      });
      return res.json({ success: true, data: subjects });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to get subject performance' });
    }
  }

  /** GET /api/v1/dashboard/recommendations */
  async getRecommendations(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      // Find weakest subjects
      const subjects = await SubjectPerformance.findAll({
        where: { userId, totalAttempts: { [Op.gt]: 0 } },
        order: [['averageScore', 'ASC']],
        limit: 2,
      });

      const weakSubjectNames = subjects.map(s => s.subject.toLowerCase());

      let papers: any[] = [];
      if (weakSubjectNames.length > 0) {
        papers = await sequelize.query<any>(`
          SELECT p.id, p.title, p.year, p.difficulty, p.has_digital_exam AS "hasDigitalExam",
                 s.name AS "subjectName", c.name AS "categoryName"
          FROM papers p
          LEFT JOIN subjects s ON p."subjectId" = s.id
          LEFT JOIN paper_categories c ON p."categoryId" = c.id
          WHERE p."isActive" = true
            AND (LOWER(s.name) = ANY(:subjects) OR LOWER(p.title) LIKE ANY(:likeSubjects))
          ORDER BY p.download_count DESC
          LIMIT 6
        `, {
          replacements: {
            subjects: weakSubjectNames,
            likeSubjects: weakSubjectNames.map(s => `%${s}%`),
          },
          type: QueryTypes.SELECT,
        });
      }

      // Fallback: trending papers
      if (papers.length === 0) {
        papers = await sequelize.query<any>(`
          SELECT p.id, p.title, p.year, p.difficulty, p.has_digital_exam AS "hasDigitalExam",
                 s.name AS "subjectName", c.name AS "categoryName"
          FROM papers p
          LEFT JOIN subjects s ON p."subjectId" = s.id
          LEFT JOIN paper_categories c ON p."categoryId" = c.id
          WHERE p."isActive" = true
          ORDER BY p.download_count DESC
          LIMIT 6
        `, { type: QueryTypes.SELECT });
      }

      return res.json({
        success: true,
        data: {
          recommendations: papers.slice(0, 3),
          basedOn: weakSubjectNames.length > 0 ? weakSubjectNames : ['trending'],
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to get recommendations' });
    }
  }

  /** GET /api/v1/dashboard/score-trend — last 10 completed attempts */
  async getScoreTrend(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const attempts = await sequelize.query<any>(`
        SELECT ea.id, ea.score, ea.total_marks AS "totalMarks",
               ROUND(ea.score::numeric / NULLIF(ea.total_marks, 0) * 100, 1) AS "percentage",
               ea.submitted_at AS "submittedAt",
               p.title AS "paperTitle", s.name AS "subject"
        FROM exam_attempts ea
        LEFT JOIN papers p ON ea."paperId" = p.id
        LEFT JOIN subjects s ON p."subjectId" = s.id
        WHERE ea.user_id = :userId AND ea.is_completed = true
        ORDER BY ea.submitted_at DESC
        LIMIT 10
      `, { replacements: { userId }, type: QueryTypes.SELECT });

      return res.json({ success: true, data: attempts.reverse() });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to get score trend' });
    }
  }

  /** POST /api/v1/dashboard/activity — log an activity + update streak */
  async logActivity(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const { activityType, activityRefId, metadata } = req.body;

      if (!activityType) {
        return res.status(400).json({ success: false, message: 'activityType is required' });
      }

      const today = new Date().toISOString().slice(0, 10);

      // Upsert activity log
      await DailyActivityLog.findOrCreate({
        where: { userId, activityDate: today, activityType, activityRefId: activityRefId || null },
        defaults: { userId, activityDate: today, activityType, activityRefId: activityRefId || null, metadata: metadata || null },
      });

      // Update streak
      const [streak, created] = await StudyStreak.findOrCreate({
        where: { userId },
        defaults: { userId, currentStreak: 1, longestStreak: 1, lastActiveDate: today, totalActiveDays: 1 },
      });

      if (!created) {
        const last = streak.lastActiveDate;
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yStr = yesterday.toISOString().slice(0, 10);

        if (last === today) {
          // Already active today — no change
        } else if (last === yStr) {
          // Consecutive day
          const newStreak = streak.currentStreak + 1;
          await streak.update({
            currentStreak: newStreak,
            longestStreak: Math.max(newStreak, streak.longestStreak),
            lastActiveDate: today,
            totalActiveDays: streak.totalActiveDays + 1,
          });
        } else {
          // Streak broken
          await streak.update({
            currentStreak: 1,
            lastActiveDate: today,
            totalActiveDays: streak.totalActiveDays + 1,
          });
        }
      }

      return res.json({ success: true, data: { logged: true, date: today } });
    } catch (err: any) {
      console.error('[dashboard] logActivity error:', err.message);
      return res.status(500).json({ success: false, message: 'Failed to log activity' });
    }
  }

  /** POST /api/v1/dashboard/subjects/update — upsert subject performance (called after exam submit) */
  async updateSubjectPerformance(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const { subject, correct, wrong, unattempted, scorePercent } = req.body;

      if (!subject) return res.status(400).json({ success: false, message: 'subject required' });

      const [perf, created] = await SubjectPerformance.findOrCreate({
        where: { userId, subject },
        defaults: {
          userId, subject,
          totalAttempts: 1,
          totalCorrect: correct || 0,
          totalWrong: wrong || 0,
          totalUnattempted: unattempted || 0,
          averageScore: scorePercent || 0,
          bestScore: scorePercent || 0,
          lastAttemptedAt: new Date(),
        },
      });

      if (!created) {
        const total = perf.totalAttempts + 1;
        const newAvg = ((perf.averageScore * perf.totalAttempts) + (scorePercent || 0)) / total;
        await perf.update({
          totalAttempts: total,
          totalCorrect: perf.totalCorrect + (correct || 0),
          totalWrong: perf.totalWrong + (wrong || 0),
          totalUnattempted: perf.totalUnattempted + (unattempted || 0),
          averageScore: Math.round(newAvg * 100) / 100,
          bestScore: Math.max(perf.bestScore, scorePercent || 0),
          lastAttemptedAt: new Date(),
        });
      }

      return res.json({ success: true, data: { updated: true } });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to update subject performance' });
    }
  }
}

export default new DashboardController();
