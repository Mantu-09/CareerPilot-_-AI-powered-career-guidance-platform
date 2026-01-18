import { Router, Request, Response } from 'express';
import { StudyGoal, Milestone, Task, StudySession, StudyTemplate } from '../models';
import { Op } from 'sequelize';

const router = Router();

// ============================================
// STUDY TEMPLATES
// ============================================

/**
 * GET /api/v1/study-planner/templates
 * Get all study templates
 */
router.get('/templates', async (req: Request, res: Response) => {
  try {
    const templates = await StudyTemplate.findAll({
      where: { is_active: true },
      order: [['category', 'ASC'], ['name', 'ASC']],
    });

    res.json({
      success: true,
      data: templates,
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch templates',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/v1/study-planner/templates/:id
 * Get template by ID
 */
router.get('/templates/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const template = await StudyTemplate.findByPk(id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found',
      });
    }

    res.json({
      success: true,
      data: template,
    });
  } catch (error) {
    console.error('Error fetching template:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch template',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// ============================================
// STUDY GOALS
// ============================================

/**
 * GET /api/v1/study-planner/goals
 * Get all goals for a user
 */
router.get('/goals', async (req: Request, res: Response) => {
  try {
    const { user_id, status } = req.query;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: 'user_id is required',
      });
    }

    const where: any = { user_id };
    if (status) {
      where.status = status;
    }

    const goals = await StudyGoal.findAll({
      where,
      include: [
        {
          model: StudyTemplate,
          as: 'template',
          required: false,
        },
        {
          model: Milestone,
          as: 'milestones',
          order: [['order_index', 'ASC']],
        },
        {
          model: Task,
          as: 'tasks',
          where: { completed: false },
          required: false,
          limit: 5,
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json({
      success: true,
      data: goals,
    });
  } catch (error) {
    console.error('Error fetching goals:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch goals',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * POST /api/v1/study-planner/goals
 * Create a new goal
 */
router.post('/goals', async (req: Request, res: Response) => {
  try {
    const goalData = req.body;

    const goal = await StudyGoal.create(goalData);

    // If template_id is provided, create milestones from template
    if (goalData.template_id) {
      const template = await StudyTemplate.findByPk(goalData.template_id);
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

    // Reload with associations
    const fullGoal = await StudyGoal.findByPk(goal.id, {
      include: [
        { model: Milestone, as: 'milestones' },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Goal created successfully',
      data: fullGoal,
    });
  } catch (error) {
    console.error('Error creating goal:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create goal',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * PUT /api/v1/study-planner/goals/:id
 * Update a goal
 */
router.put('/goals/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const goal = await StudyGoal.findByPk(id);

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found',
      });
    }

    await goal.update(updateData);

    res.json({
      success: true,
      message: 'Goal updated successfully',
      data: goal,
    });
  } catch (error) {
    console.error('Error updating goal:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update goal',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * DELETE /api/v1/study-planner/goals/:id
 * Delete a goal
 */
router.delete('/goals/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const deleted = await StudyGoal.destroy({ where: { id } });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found',
      });
    }

    res.json({
      success: true,
      message: 'Goal deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting goal:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete goal',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// ============================================
// MILESTONES
// ============================================

/**
 * POST /api/v1/study-planner/milestones
 * Create a new milestone
 */
router.post('/milestones', async (req: Request, res: Response) => {
  try {
    const milestoneData = req.body;
    const milestone = await Milestone.create(milestoneData);

    res.status(201).json({
      success: true,
      message: 'Milestone created successfully',
      data: milestone,
    });
  } catch (error) {
    console.error('Error creating milestone:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create milestone',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * PUT /api/v1/study-planner/milestones/:id
 * Update a milestone
 */
router.put('/milestones/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const milestone = await Milestone.findByPk(id);

    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found',
      });
    }

    // Set completed_at if completing
    if (updateData.completed && !milestone.completed) {
      updateData.completed_at = new Date();
    }

    await milestone.update(updateData);

    // Update goal progress
    if (milestone.goal_id) {
      const allMilestones = await Milestone.findAll({
        where: { goal_id: milestone.goal_id },
      });
      const completedCount = allMilestones.filter(m => m.completed).length;
      const progress = Math.round((completedCount / allMilestones.length) * 100);
      
      await StudyGoal.update(
        { progress, status: progress === 100 ? 'completed' : 'active' },
        { where: { id: milestone.goal_id } }
      );
    }

    res.json({
      success: true,
      message: 'Milestone updated successfully',
      data: milestone,
    });
  } catch (error) {
    console.error('Error updating milestone:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update milestone',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// ============================================
// TASKS
// ============================================

/**
 * GET /api/v1/study-planner/tasks
 * Get tasks for a user
 */
router.get('/tasks', async (req: Request, res: Response) => {
  try {
    const { user_id, date, completed } = req.query;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: 'user_id is required',
      });
    }

    const where: any = { user_id };
    
    if (date) {
      where.scheduled_date = date;
    }
    
    if (completed !== undefined) {
      where.completed = completed === 'true';
    }

    const tasks = await Task.findAll({
      where,
      include: [
        {
          model: StudyGoal,
          as: 'goal',
          required: false,
        },
      ],
      order: [['scheduled_date', 'ASC'], ['priority', 'DESC']],
    });

    res.json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tasks',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * POST /api/v1/study-planner/tasks
 * Create a new task
 */
router.post('/tasks', async (req: Request, res: Response) => {
  try {
    const taskData = req.body;
    const task = await Task.create(taskData);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create task',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * PUT /api/v1/study-planner/tasks/:id
 * Update a task
 */
router.put('/tasks/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const task = await Task.findByPk(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Set completed_at if completing
    if (updateData.completed && !task.completed) {
      updateData.completed_at = new Date();
    }

    await task.update(updateData);

    res.json({
      success: true,
      message: 'Task updated successfully',
      data: task,
    });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update task',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * DELETE /api/v1/study-planner/tasks/:id
 * Delete a task
 */
router.delete('/tasks/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const deleted = await Task.destroy({ where: { id } });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    res.json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete task',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// ============================================
// STUDY SESSIONS
// ============================================

/**
 * GET /api/v1/study-planner/sessions
 * Get study sessions for a user
 */
router.get('/sessions', async (req: Request, res: Response) => {
  try {
    const { user_id, goal_id, start_date, end_date } = req.query;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        message: 'user_id is required',
      });
    }

    const where: any = { user_id };
    
    if (goal_id) {
      where.goal_id = goal_id;
    }

    if (start_date && end_date) {
      where.start_time = {
        [Op.between]: [new Date(start_date as string), new Date(end_date as string)],
      };
    }

    const sessions = await StudySession.findAll({
      where,
      include: [
        {
          model: StudyGoal,
          as: 'goal',
          required: false,
        },
      ],
      order: [['start_time', 'DESC']],
    });

    res.json({
      success: true,
      data: sessions,
    });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sessions',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * POST /api/v1/study-planner/sessions
 * Start or log a study session
 */
router.post('/sessions', async (req: Request, res: Response) => {
  try {
    const sessionData = req.body;
    const session = await StudySession.create(sessionData);

    res.status(201).json({
      success: true,
      message: 'Session started successfully',
      data: session,
    });
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create session',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * PUT /api/v1/study-planner/sessions/:id
 * End or update a study session
 */
router.put('/sessions/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const session = await StudySession.findByPk(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Calculate duration if ending session
    if (updateData.end_time && !session.duration_seconds) {
      const endTime = new Date(updateData.end_time);
      const startTime = new Date(session.start_time);
      updateData.duration_seconds = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
    }

    await session.update(updateData);

    res.json({
      success: true,
      message: 'Session updated successfully',
      data: session,
    });
  } catch (error) {
    console.error('Error updating session:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update session',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/v1/study-planner/stats/:userId
 * Get study statistics for a user
 */
router.get('/stats/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { days = 7 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - Number(days));

    // Get total study time
    const sessions = await StudySession.findAll({
      where: {
        user_id: userId,
        start_time: { [Op.gte]: startDate },
        duration_seconds: { [Op.ne]: null },
      },
    });

    const totalSeconds = sessions.reduce((acc, s) => acc + (s.duration_seconds || 0), 0);
    const totalHours = Math.round(totalSeconds / 3600 * 10) / 10;

    // Get goals stats
    const [activeGoals, completedGoals] = await Promise.all([
      StudyGoal.count({ where: { user_id: userId, status: 'active' } }),
      StudyGoal.count({ where: { user_id: userId, status: 'completed' } }),
    ]);

    // Get tasks stats
    const [pendingTasks, completedTasks] = await Promise.all([
      Task.count({ where: { user_id: userId, completed: false } }),
      Task.count({ 
        where: { 
          user_id: userId, 
          completed: true,
          completed_at: { [Op.gte]: startDate },
        } 
      }),
    ]);

    res.json({
      success: true,
      data: {
        totalStudyHours: totalHours,
        totalSessions: sessions.length,
        activeGoals,
        completedGoals,
        pendingTasks,
        completedTasks,
        averageSessionMinutes: sessions.length > 0 
          ? Math.round(totalSeconds / sessions.length / 60) 
          : 0,
      },
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch stats',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
