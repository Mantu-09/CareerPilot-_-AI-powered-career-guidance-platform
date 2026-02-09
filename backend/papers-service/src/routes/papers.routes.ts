import { Router } from 'express';
import papersController from '../controllers/papers.controller';

const router = Router();

// ============ Categories & Metadata ============
// Get all categories with paper counts
router.get('/categories', papersController.getCategories.bind(papersController));

// Get exam types (optionally filtered by category)
router.get('/exam-types', papersController.getExamTypes.bind(papersController));
router.get('/exam-types/:categorySlug', papersController.getExamTypes.bind(papersController));

// Get all boards
router.get('/boards', papersController.getBoards.bind(papersController));

// Get all subjects
router.get('/subjects', papersController.getSubjects.bind(papersController));

// Get available years for filtering
router.get('/years', papersController.getAvailableYears.bind(papersController));

// ============ Paper Statistics ============
router.get('/stats', papersController.getStats.bind(papersController));

// ============ Paper Listings ============
// Search papers with filters
router.get('/search', papersController.searchPapers.bind(papersController));

// Get featured papers
router.get('/featured', papersController.getFeaturedPapers.bind(papersController));

// Get popular papers
router.get('/popular', papersController.getPopularPapers.bind(papersController));

// Get recent papers
router.get('/recent', papersController.getRecentPapers.bind(papersController));

// ============ User Actions ============
// Get user's saved papers
router.get('/saved', papersController.getSavedPapers.bind(papersController));

// ============ Single Paper ============
// Get paper by ID or slug
router.get('/:id', papersController.getPaper.bind(papersController));

// Download paper (tracks download)
router.post('/:id/download', papersController.downloadPaper.bind(papersController));

// Save/unsave paper
router.post('/:id/save', papersController.savePaper.bind(papersController));

// Rate paper
router.post('/:id/rate', papersController.ratePaper.bind(papersController));

export default router;
