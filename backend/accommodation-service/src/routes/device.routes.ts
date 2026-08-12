import { Router } from 'express';
import { Request, Response } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { AuthRequest } from '../middleware/auth.middleware';
import { UserDevice } from '../models';

const router = Router();

// All device registration endpoints require auth
router.use(authenticate);

/**
 * POST /devices/register
 * Register or update a device FCM token for the current user.
 * Called by the frontend on every app start after login.
 * If the token already exists for another user, re-assign it.
 * If it already belongs to this user, just update last_used_at.
 */
router.post('/register', async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { fcm_token, device_type = 'web', device_name } = req.body;

    if (!fcm_token || typeof fcm_token !== 'string' || fcm_token.length < 10) {
      res.status(400).json({ success: false, message: 'Valid fcm_token is required' });
      return;
    }

    // Upsert: token is unique — update user_id in case the same device
    // now belongs to a different logged-in user (e.g. shared device)
    const [device, created] = await UserDevice.findOrCreate({
      where: { fcm_token },
      defaults: {
        user_id: userId,
        fcm_token,
        device_type: ['web', 'android', 'ios'].includes(device_type) ? device_type : 'web',
        device_name: device_name?.substring(0, 200),
        is_active: true,
        last_used_at: new Date(),
      },
    });

    if (!created) {
      // Token already exists — update user_id and last_used_at
      await device.update({
        user_id: userId,
        is_active: true,
        last_used_at: new Date(),
        device_name: device_name?.substring(0, 200) || device.device_name,
      });
    }

    res.json({ success: true, message: created ? 'Device registered' : 'Device updated' });
  } catch (error: any) {
    console.error('Device registration error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to register device' });
  }
});

/**
 * DELETE /devices/unregister
 * Remove a device token (on logout or permission revoke).
 */
router.delete('/unregister', async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user!.userId;
    const { fcm_token } = req.body;

    if (!fcm_token) {
      res.status(400).json({ success: false, message: 'fcm_token is required' });
      return;
    }

    await UserDevice.update(
      { is_active: false },
      { where: { user_id: userId, fcm_token } }
    );

    res.json({ success: true, message: 'Device unregistered' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to unregister device' });
  }
});

export default router;
