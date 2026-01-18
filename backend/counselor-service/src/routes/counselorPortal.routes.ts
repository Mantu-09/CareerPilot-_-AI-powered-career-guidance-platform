import { Router } from 'express';
import * as controller from '../controllers/counselorPortal.controller';

const router = Router();

// Dashboard
router.get('/dashboard', controller.getDashboard);

// Profile Management
router.get('/profile', controller.getProfile);
router.put('/profile', controller.updateProfile);

// Client Management
router.get('/clients', controller.getClients);
router.get('/clients/:id', controller.getClientById);
router.post('/clients', controller.createClient);
router.put('/clients/:id', controller.updateClient);

// Client Notes
router.get('/clients/:clientId/notes', controller.getClientNotes);
router.post('/notes', controller.createClientNote);
router.put('/notes/:id', controller.updateClientNote);

// Appointment Management
router.get('/appointments', controller.getAppointments);
router.get('/appointments/:id', controller.getAppointmentById);
router.post('/appointments', controller.createAppointment);
router.put('/appointments/:id', controller.updateAppointment);
router.post('/appointments/:id/cancel', controller.cancelAppointment);

// Schedule Management
router.get('/schedule', controller.getSchedule);
router.put('/schedule', controller.updateSchedule);
router.post('/schedule/block', controller.blockTimeSlot);

// Sessions Management
router.get('/sessions', controller.getSessions);
router.get('/sessions/:id', controller.getSessionById);
router.put('/sessions/:id', controller.updateSession);

// Earnings Management
router.get('/earnings', controller.getEarnings);
router.get('/earnings/summary', controller.getEarningsSummary);

// Analytics
router.get('/analytics', controller.getAnalytics);

// Resources Management
router.get('/resources', controller.getResources);
router.post('/resources', controller.createResource);
router.put('/resources/:id', controller.updateResource);
router.delete('/resources/:id', controller.deleteResource);

// Messages Management
router.get('/messages', controller.getMessages);
router.get('/conversations', controller.getConversations);
router.post('/messages', controller.sendMessage);
router.put('/messages/:id/read', controller.markMessageRead);

// Reviews Management
router.get('/reviews', controller.getReviews);
router.post('/reviews/:id/respond', controller.respondToReview);

export default router;
