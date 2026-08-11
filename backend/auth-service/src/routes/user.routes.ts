import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * @route   GET /api/v1/users/:id
 * @desc    Get user by ID
 * @access  Private — authentication required
 */
router.get('/:id', authenticate, (req, res) => {
  res.json({
    success: true,
    message: 'Get user by ID - Coming soon',
  });
});

export default router;

