import { Router, Request, Response } from 'express';
import { StudyGoal, Milestone, Task, StudySession, StudyTemplate } from '../models';
import { Op } from 'sequelize';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';

const router = Router();

// ============================================================
// ALL routes require authentication.
// user_id is ALWAYS read from the JWT token (req.user.userId),
// never from query params or request body — prevents IDOR.
// ============================================================
router.use(authenticate);

// Helper to get caller's userId from token
const getUser = (req: Request) => (req as AuthRequest).user!;

// ============================================
// STUDY TEMPLATES (read-only — no user data)
// ============================================

router.get('/templates', async (req: Request, res: Response) => {
  try {
    const templates = await StudyTemplate.findAll({
      where: { is_active: true },
      order: [['category', 'ASC'], ['name', 'ASC']],
    });
    res.json({ success: true, data: templates });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch templates' });
  }
});

router.get('/templates/:id', async (req: Request, res: Response) => {
  try {
    const template = await StudyTemplate.findByPk(req.params.id);
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    res.json({ success: true, data: template });
  } catch (error) {
    console.error('Error fetching template:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch template' });
  }
});

// ============================================
// STUDY GOALS — scoped to authenticated user
// ============================================

router.get('/goals', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    const { status } = req.query;
    const where: any = { user_id: userId };
    if (status) where.status = status;

    const goals = await StudyGoal.findAll({
      where,
      include: [
        { model: StudyTemplate, as: 'template', required: false },
        { model: Milestone, as: 'milestones', order: [['order_index', 'ASC']] },
        { model: Task, as: 'tasks', where: { completed: false }, required: false, limit: 5 },
      ],
      order: [['created_at', 'DESC']],
    });
    res.json({ success: true, data: goals });
  } catch (error) {
    console.error('Error fetching goals:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch goals' });
  }
});

router.post('/goals', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    // Destructure only known safe fields — prevents mass assignment
    const {
      title, description, target_date, category, priority,
      template_id, color, icon,
    } = req.body;

    const goal = await StudyGoal.create({
      user_id: userId, // always from JWT, never from body
      title, description, target_date, category, priority,
      template_id, color, icon,
    });

    // If template_id provided, create milestones from template
    if (template_id) {
      const template = await StudyTemplate.findByPk(template_id);
      if (template) {
        const milestonesTemplate = template.getMilestonesTemplate();
        for (let i = 0; i < milestonesTemplate.length; i++) {
          await Milestone.create({
            goal_id: goal.id,
            title: milestonesTemplate[i].title || milestonesTemplate[i],
            description: milestonesTemplate[i].description,
            order_index: i,
          });
        }
      }
    }

    const fullGoal = await StudyGoal.findByPk(goal.id, {
      include: [{ model: Milestone, as: 'milestones' }],
    });
    res.status(201).json({ success: true, message: 'Goal created successfully', data: fullGoal });
  } catch (error) {
    console.error('Error creating goal:', error);
    res.status(500).json({ success: false, message: 'Failed to create goal' });
  }
});

router.put('/goals/:id', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    const goal = await StudyGoal.findOne({ where: { id: req.params.id, user_id: userId } });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    // Destructure only known safe fields — prevents mass assignment of user_id etc.
    const {
      title, description, target_date, category, priority,
      status, progress, color, icon,
    } = req.body;

    await goal.update({ title, description, target_date, category, priority, status, progress, color, icon });
    res.json({ success: true, message: 'Goal updated successfully', data: goal });
  } catch (error) {
    console.error('Error updating goal:', error);
    res.status(500).json({ success: false, message: 'Failed to update goal' });
  }
});

router.delete('/goals/:id', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    // Only delete if the goal belongs to this user
    const deleted = await StudyGoal.destroy({ where: { id: req.params.id, user_id: userId } });
    if (!deleted) return res.status(404).json({ success: false, message: 'Goal not found' });
    res.json({ success: true, message: 'Goal deleted successfully' });
  } catch (error) {
    console.error('Error deleting goal:', error);
    res.status(500).json({ success: false, message: 'Failed to delete goal' });
  }
});

// ============================================
// MILESTONES — scoped to goals owned by caller
// ============================================

router.post('/milestones', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    const { goal_id, title, description, order_index, due_date } = req.body;

    // Verify the goal belongs to this user before adding milestones
    const goal = await StudyGoal.findOne({ where: { id: goal_id, user_id: userId } });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    const milestone = await Milestone.create({ goal_id, title, description, order_index, due_date });
    res.status(201).json({ success: true, message: 'Milestone created successfully', data: milestone });
  } catch (error) {
    console.error('Error creating milestone:', error);
    res.status(500).json({ success: false, message: 'Failed to create milestone' });
  }
});

router.put('/milestones/:id', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    const milestone = await Milestone.findByPk(req.params.id);
    if (!milestone) return res.status(404).json({ success: false, message: 'Milestone not found' });

    // Verify ownership via parent goal
    const goal = await StudyGoal.findOne({ where: { id: milestone.goal_id, user_id: userId } });
    if (!goal) return res.status(403).json({ success: false, message: 'Access denied' });

    const { title, description, completed, order_index, due_date } = req.body;
    const updateData: any = { title, description, order_index, due_date };
    if (completed !== undefined) {
      updateData.completed = completed;
      if (completed && !milestone.completed) updateData.completed_at = new Date();
    }
    await milestone.update(updateData);

    // Update goal progress
    if (milestone.goal_id) {
      const allMilestones = await Milestone.findAll({ where: { goal_id: milestone.goal_id } });
      const completedCount = allMilestones.filter(m => m.completed).length;
      const progress = Math.round((completedCount / allMilestones.length) * 100);
      await StudyGoal.update(
        { progress, status: progress === 100 ? 'completed' : 'active' },
        { where: { id: milestone.goal_id, user_id: userId } }
      );
    }
    res.json({ success: true, message: 'Milestone updated successfully', data: milestone });
  } catch (error) {
    console.error('Error updating milestone:', error);
    res.status(500).json({ success: false, message: 'Failed to update milestone' });
  }
});

// ============================================
// TASKS — scoped to authenticated user
// ============================================

router.get('/tasks', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    const { date, completed } = req.query;
    const where: any = { user_id: userId }; // always from JWT
    if (date) where.scheduled_date = date;
    if (completed !== undefined) where.completed = completed === 'true';

    const tasks = await Task.findAll({
      where,
      include: [{ model: StudyGoal, as: 'goal', required: false }],
      order: [['scheduled_date', 'ASC'], ['priority', 'DESC']],
    });
    res.json({ success: true, data: tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch tasks' });
  }
});

router.post('/tasks', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    const { goal_id, title, description, scheduled_date, duration_minutes, priority, subject } = req.body;

    // If goal_id provided, verify ownership
    if (goal_id) {
      const goal = await StudyGoal.findOne({ where: { id: goal_id, user_id: userId } });
      if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
    }

    const task = await Task.create({
      user_id: userId, // always from JWT
      goal_id, title, description, scheduled_date, duration_minutes, priority, subject,
    });
    res.status(201).json({ success: true, message: 'Task created successfully', data: task });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ success: false, message: 'Failed to create task' });
  }
});

router.put('/tasks/:id', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    const task = await Task.findOne({ where: { id: req.params.id, user_id: userId } });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const { title, description, scheduled_date, duration_minutes, priority, subject, completed } = req.body;
    const updateData: any = { title, description, scheduled_date, duration_minutes, priority, subject };
    if (completed !== undefined) {
      updateData.completed = completed;
      if (completed && !task.completed) updateData.completed_at = new Date();
    }
    await task.update(updateData);
    res.json({ success: true, message: 'Task updated successfully', data: task });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ success: false, message: 'Failed to update task' });
  }
});

router.delete('/tasks/:id', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    const deleted = await Task.destroy({ where: { id: req.params.id, user_id: userId } });
    if (!deleted) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ success: false, message: 'Failed to delete task' });
  }
});

// ============================================
// STUDY SESSIONS — scoped to authenticated user
// ============================================

router.get('/sessions', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    const { goal_id, start_date, end_date } = req.query;
    const where: any = { user_id: userId };
    if (goal_id) where.goal_id = goal_id;
    if (start_date && end_date) {
      where.start_time = {
        [Op.between]: [new Date(start_date as string), new Date(end_date as string)],
      };
    }
    const sessions = await StudySession.findAll({
      where,
      include: [{ model: StudyGoal, as: 'goal', required: false }],
      order: [['start_time', 'DESC']],
    });
    res.json({ success: true, data: sessions });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch sessions' });
  }
});

router.post('/sessions', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    const { goal_id, start_time, subject, notes } = req.body;

    // If goal_id provided, verify ownership
    if (goal_id) {
      const goal = await StudyGoal.findOne({ where: { id: goal_id, user_id: userId } });
      if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
    }

    const session = await StudySession.create({
      user_id: userId, // always from JWT
      goal_id, start_time, subject, notes,
    });
    res.status(201).json({ success: true, message: 'Session started successfully', data: session });
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({ success: false, message: 'Failed to create session' });
  }
});

router.put('/sessions/:id', async (req: Request, res: Response) => {
  try {
    const { userId } = getUser(req);
    const session = await StudySession.findOne({ where: { id: req.params.id, user_id: userId } });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

    const { end_time, notes, subject } = req.body;
    const updateData: any = { notes, subject };
    if (end_time) {
      updateData.end_time = end_time;
      if (!session.duration_seconds) {
        const endTime = new Date(end_time);
        const startTime = new Date(session.start_time);
        updateData.duration_seconds = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
      }
    }
    await session.update(updateData);
    res.json({ success: true, message: 'Session updated successfully', data: session });
  } catch (error) {
    console.error('Error updating session:', error);
    res.status(500).json({ success: false, message: 'Failed to update session' });
  }
});

// ============================================
// STATS — scoped to authenticated user only
// ============================================

router.get('/stats/:userId', async (req: Request, res: Response) => {
  try {
    const { userId: callerUserId, role } = getUser(req);
    const { userId } = req.params;

    // Users can only view their own stats; admins can view any
    if (callerUserId !== userId && !['admin', 'super_admin', 'platform_admin'].includes(role)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - Number(days));

    const sessions = await StudySession.findAll({
      where: { user_id: userId, start_time: { [Op.gte]: startDate }, duration_seconds: { [Op.gt]: 0 } },
    });

    const totalSeconds = sessions.reduce((acc, s) => acc + (s.duration_seconds || 0), 0);
    const totalHours = Math.round(totalSeconds / 3600 * 10) / 10;

    const [activeGoals, completedGoals] = await Promise.all([
      StudyGoal.count({ where: { user_id: userId, status: 'active' } }),
      StudyGoal.count({ where: { user_id: userId, status: 'completed' } }),
    ]);

    const [pendingTasks, completedTasks] = await Promise.all([
      Task.count({ where: { user_id: userId, completed: false } }),
      Task.count({ where: { user_id: userId, completed: true, completed_at: { [Op.gte]: startDate } } }),
    ]);

    res.json({
      success: true,
      data: {
        totalStudyHours: totalHours,
        totalSessions: sessions.length,
        activeGoals, completedGoals, pendingTasks, completedTasks,
        averageSessionMinutes: sessions.length > 0 ? Math.round(totalSeconds / sessions.length / 60) : 0,
      },
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
});

export default router;
