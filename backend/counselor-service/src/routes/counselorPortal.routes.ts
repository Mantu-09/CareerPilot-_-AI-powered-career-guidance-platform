import { Router, Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import * as controller from '../controllers/counselorPortal.controller';

const router = Router();

// ─── Authentication Middleware ────────────────────────────────────────────────
// Verifies the Bearer JWT and validates the session against the auth service.
// Attaches req.user = { id: userId } for all downstream controller functions.
const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Authentication required' });
    return;
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ success: false, message: 'Server configuration error' });
    return;
  }

  try {
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, secret) as JwtPayload & { userId?: string; id?: string };
    const userId = decoded.userId || decoded.id;

    if (!userId) {
      res.status(401).json({ success: false, message: 'Invalid token payload' });
      return;
    }

    // Validate active session against auth service (prevents use of tokens after logout)
    const authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
    try {
      const sessionRes = await fetch(`${authServiceUrl}/api/v1/auth/session-status`, {
        headers: { Authorization: authHeader },
        signal: AbortSignal.timeout(5000),
      });
      if (!sessionRes.ok) {
        res.status(401).json({ success: false, message: 'Session is no longer valid. Please log in again.' });
        return;
      }
    } catch {
      // Auth service unreachable — fail closed (deny access)
      res.status(503).json({ success: false, message: 'Authentication service unavailable' });
      return;
    }

    (req as any).user = { id: userId, role: decoded.role, email: decoded.email };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

// Apply authentication to ALL routes in this router
router.use(authenticate);

// ─── Dashboard ────────────────────────────────────────────────────────────────
router.get('/dashboard', controller.getDashboard);

// ─── Profile Management ───────────────────────────────────────────────────────
router.get('/profile', controller.getProfile);
router.put('/profile', controller.updateProfile);

// ─── Client Management ────────────────────────────────────────────────────────
router.get('/clients', controller.getClients);
router.get('/clients/:id', controller.getClientById);
router.post('/clients', controller.createClient);
router.put('/clients/:id', controller.updateClient);

// ─── Client Notes ─────────────────────────────────────────────────────────────
router.get('/clients/:clientId/notes', controller.getClientNotes);
router.post('/notes', controller.createClientNote);
router.put('/notes/:id', controller.updateClientNote);

// ─── Appointment Management ───────────────────────────────────────────────────
router.get('/appointments', controller.getAppointments);
router.get('/appointments/:id', controller.getAppointmentById);
router.post('/appointments', controller.createAppointment);
router.put('/appointments/:id', controller.updateAppointment);
router.post('/appointments/:id/cancel', controller.cancelAppointment);

// ─── Schedule Management ──────────────────────────────────────────────────────
router.get('/schedule', controller.getSchedule);
router.put('/schedule', controller.updateSchedule);
router.post('/schedule/block', controller.blockTimeSlot);

// ─── Sessions Management ──────────────────────────────────────────────────────
router.get('/sessions', controller.getSessions);
router.get('/sessions/:id', controller.getSessionById);
router.put('/sessions/:id', controller.updateSession);

// ─── Earnings Management ──────────────────────────────────────────────────────
router.get('/earnings', controller.getEarnings);
router.get('/earnings/summary', controller.getEarningsSummary);

// ─── Analytics ────────────────────────────────────────────────────────────────
router.get('/analytics', controller.getAnalytics);

// ─── Resources Management ─────────────────────────────────────────────────────
router.get('/resources', controller.getResources);
router.post('/resources', controller.createResource);
router.put('/resources/:id', controller.updateResource);
router.delete('/resources/:id', controller.deleteResource);

// ─── Messages Management ──────────────────────────────────────────────────────
router.get('/messages', controller.getMessages);
router.get('/conversations', controller.getConversations);
router.post('/messages', controller.sendMessage);
router.put('/messages/:id/read', controller.markMessageRead);

// ─── Reviews Management ───────────────────────────────────────────────────────
router.get('/reviews', controller.getReviews);
router.post('/reviews/:id/respond', controller.respondToReview);

export default router;
