import { Router } from 'express';

const router = Router();

/**
 * @route   GET /api/v1/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get('/:id', (req, res) => {
  res.json({
    success: true,
    message: 'Get user by ID - Coming soon',
  });
});

export default router;
