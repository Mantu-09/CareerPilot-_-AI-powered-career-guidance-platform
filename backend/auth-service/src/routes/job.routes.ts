/**
 * Job Routes
 * 
 * API routes for job and internship management
 */

import { Router } from 'express';
import * as JobController from '../controllers/job.controller';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.middleware';
import { UserRole } from '../types';

const router = Router();

// ========================
// Public Routes
// ========================

// Get active jobs list
router.get('/public', optionalAuth, JobController.getActiveJobs);

// Get featured jobs
router.get('/featured', JobController.getFeaturedJobs);

// Get job categories
router.get('/categories', JobController.getJobCategories);

// Get job details
router.get('/public/:id', optionalAuth, JobController.getJobDetails);

// ========================
// Authenticated User Routes
// ========================

// Apply for a job
router.post('/:id/apply', authenticate, JobController.applyForJob);

// Get user's applications
router.get('/my-applications', authenticate, JobController.getMyApplications);

// Withdraw application (backward compat)
router.patch('/applications/:applicationId/withdraw', authenticate, JobController.withdrawApplication);

// Remove application from tracking
router.delete('/applications/:applicationId/remove', authenticate, JobController.removeApplicationTracking);

// ========================
// Admin Routes
// ========================

// Get all jobs (admin)
router.get('/admin/all', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), JobController.getAllJobs);

// Get job statistics (admin)
router.get('/admin/stats', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), JobController.getJobStats);

// Get all applications (admin)
router.get('/admin/applications', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), JobController.getAllApplications);

// Get job by ID (admin)
router.get('/admin/:id', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), JobController.getJobById);

// Create new job (admin)
router.post('/admin', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), JobController.createJob);

// Update job (admin)
router.put('/admin/:id', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), JobController.updateJob);

// Delete job (admin)
router.delete('/admin/:id', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN), JobController.deleteJob);

// Get applications for a specific job (admin)
router.get('/admin/:jobId/applications', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), JobController.getJobApplications);

// Update application status (admin)
router.patch('/admin/applications/:applicationId/status', authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER), JobController.updateApplicationStatus);

export default router;
