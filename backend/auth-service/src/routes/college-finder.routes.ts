/**
 * College Finder — Routes (Phase 3 Hardened)
 *
 * Public discovery, faceted search, detail profiles, side-by-side comparison,
 * student shortlists, and protected admin endpoints.
 *
 * Enforces:
 *   • Route ordering: /colleges/filters and /colleges/compare precede /colleges/:slugOrId
 *   • Tailored rate limiters per route category
 *   • Strict Joi input validation for queries, params, and bodies
 *   • Role-based access control on admin routes
 */

import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import * as CollegeFinderController from '../controllers/college-finder/collegeFinder.controller';
import * as CfAdminImportController from '../controllers/college-finder/cfAdminImport.controller';
import * as CfAdminCrudController from '../controllers/college-finder/cfAdminCrud.controller';
import * as CfAdvisorController from '../controllers/college-finder/cfAdvisor.controller';
import * as CfSmartSearchController from '../controllers/college-finder/cfSmartSearch.controller';
import { CfPredictorController } from '../controllers/college-finder/cfPredictor.controller';
import { CfChatController } from '../controllers/college-finder/cfChat.controller';
import { cfCsvUpload } from '../middleware/cfUpload.middleware';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.middleware';
import { UserRole } from '../types';
import {
  cfPublicLimiter,
  cfSuggestLimiter,
  cfCompareLimiter,
  cfShortlistLimiter,
  cfAdminLimiter,
  cfAdvisorLimiter,
  cfSmartSearchLimiter,
  cfPredictorLimiter,
  cfChatLimiter,
} from '../middleware/collegeFinderRateLimiters';
import {
  validate,
  suggestQuerySchema,
  searchQuerySchema,
  compareQuerySchema,
  compareBodySchema,
  detailParamSchema,
  shortlistParamSchema,
  shortlistBodySchema,
  studentProfileSchema,
  advisorPreferencesSchema,
  smartSearchQuerySchema,
  predictorInputSchema,
  advisorChatSchema,
  conversationParamSchema,
  adminCreateCollegeSchema,
  adminUpdateCollegeSchema,
  importTypeParamSchema,
  confirmImportBodySchema,
  candidateApproveBodySchema,
  singleFeeCreateSchema,
  singleFeeUpdateSchema,
  singlePlacementCreateSchema,
  singlePlacementUpdateSchema,
  singleCutoffCreateSchema,
  singleCutoffUpdateSchema,
  singleProgramCreateSchema,
  singleProgramUpdateSchema,
} from '../validators/collegeFinder.validator';

const router = Router();

// ==========================================
// Public Discovery, Autocomplete, Filters & Compare
// ==========================================

// 1. Rapid typeahead autocomplete suggestions (stricter rate limit: 60/min)
router.get(
  ['/search/suggest', '/suggest'],
  cfSuggestLimiter,
  validate({ query: suggestQuerySchema }),
  CollegeFinderController.suggestColleges,
);

// 2. Filter facet choices with counts (MUST precede :slugOrId to prevent shadowing)
router.get(
  ['/colleges/filters', '/facets'],
  cfPublicLimiter,
  CollegeFinderController.getFilterOptions,
);

// 3. Multi-college comparison matrix (MUST precede :slugOrId to prevent shadowing)
// Stricter rate limit: 30/min
router.get(
  ['/colleges/compare', '/compare'],
  cfCompareLimiter,
  validate({ query: compareQuerySchema }),
  CollegeFinderController.compareColleges,
);

router.post(
  ['/colleges/compare', '/compare'],
  cfCompareLimiter,
  validate({ body: compareBodySchema }),
  CollegeFinderController.compareColleges,
);

// ==========================================
// Authenticated Student Shortlists
// ==========================================

router.get(
  ['/shortlists', '/shortlist'],
  cfShortlistLimiter,
  authenticate,
  CollegeFinderController.getUserShortlists,
);

router.post(
  '/shortlist',
  cfShortlistLimiter,
  authenticate,
  validate({ body: shortlistBodySchema }),
  CollegeFinderController.addBookmark,
);

router.post(
  ['/shortlists/:collegeId', '/shortlist/:collegeId'],
  cfShortlistLimiter,
  authenticate,
  validate({ params: shortlistParamSchema, body: shortlistBodySchema }),
  CollegeFinderController.addBookmark,
);

router.delete(
  ['/shortlists/:collegeId', '/shortlist/:collegeId'],
  cfShortlistLimiter,
  authenticate,
  validate({ params: shortlistParamSchema }),
  CollegeFinderController.removeBookmark,
);

// ==========================================
// AI Advisor & Personalized Recommendations (Prompt 6)
// ==========================================

const optionalAuthenticate = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.substring(7);
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) return next();
  try {
    const decoded = jwt.verify(token, jwtSecret) as any;
    (req as any).user = {
      userId: decoded.userId,
      role: decoded.role,
      email: decoded.email,
    };
  } catch {
    // Ignore invalid token for optional auth
  }
  next();
};

// 1. Get student preferences (persisted or prefilled via ?prefill=true)
router.get(
  ['/college-advisor/preferences', '/advisor/preferences'],
  cfShortlistLimiter,
  authenticate,
  CfAdvisorController.getStudentPreferences,
);

// 2. Persist student preferences
router.put(
  ['/college-advisor/preferences', '/advisor/preferences'],
  cfShortlistLimiter,
  authenticate,
  validate({ body: advisorPreferencesSchema }),
  CfAdvisorController.updateStudentPreferences,
);

// 3. Clear student preferences
router.delete(
  ['/college-advisor/preferences', '/advisor/preferences'],
  cfShortlistLimiter,
  authenticate,
  CfAdvisorController.deleteStudentPreferences,
);

// 4. Multi-criteria recommendation engine (deterministic scoring + grounded LLM explanations)
router.post(
  ['/college-advisor/recommend', '/advisor/recommend', '/recommend'],
  cfAdvisorLimiter,
  optionalAuthenticate,
  validate({ body: studentProfileSchema }),
  CfAdvisorController.getRecommendations,
);

// 5. Tool-using, streaming College Advisor Chat (Prompt 9)
router.post(
  ['/colleges/college-advisor/chat', '/college-advisor/chat'],
  authenticate,
  cfChatLimiter,
  validate({ body: advisorChatSchema }),
  CfChatController.chat,
);

// 6. Advisor Conversation Management & DPDP Erasure
router.get(
  ['/colleges/college-advisor/conversations', '/college-advisor/conversations'],
  authenticate,
  cfPublicLimiter,
  CfChatController.listConversations,
);

router.get(
  ['/colleges/college-advisor/conversations/:id', '/college-advisor/conversations/:id'],
  authenticate,
  cfPublicLimiter,
  validate({ params: conversationParamSchema }),
  CfChatController.getConversation,
);

router.delete(
  ['/colleges/college-advisor/conversations/:id', '/college-advisor/conversations/:id'],
  authenticate,
  cfPublicLimiter,
  validate({ params: conversationParamSchema }),
  CfChatController.deleteConversation,
);

router.delete(
  ['/colleges/college-advisor/conversations', '/college-advisor/conversations'],
  authenticate,
  cfPublicLimiter,
  CfChatController.clearAllConversations,
);

// 7. DPDP Right to Erasure (Prompt 13 Requirement 7)
router.delete(
  ['/colleges/user/data', '/user/data'],
  cfShortlistLimiter,
  authenticate,
  CfAdvisorController.eraseUserData,
);

// 8. Service Health & Kill Switch Status (Prompt 13 Requirement 4 & 5)
router.get(
  ['/colleges/health', '/health'],
  cfPublicLimiter,
  CfAdvisorController.getCollegeFinderHealth,
);


// ==========================================
// Protected Admin Management Endpoints
// ==========================================

const adminRoles = [UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER];
const superAdminRoles = [UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN];

// Admin Observability & Cost Metrics (Prompt 13 Requirement 4)
router.get(
  ['/admin/observability', '/colleges/admin/observability'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfAdvisorController.getObservabilityDashboard,
);

router.post(
  '/admin/colleges',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ body: adminCreateCollegeSchema }),
  CollegeFinderController.createCollege,
);

router.put(
  '/admin/colleges/:id',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ body: adminUpdateCollegeSchema }),
  CollegeFinderController.updateCollege,
);

router.delete(
  '/admin/colleges/:id',
  cfAdminLimiter,
  authenticate,
  authorize(...superAdminRoles),
  CollegeFinderController.deleteCollege,
);

// ── Bulk CSV Import Endpoints ─────────────────────────────────────────────────

// Downloadable templates (fees, placements, cutoffs, programmes)
router.get(
  '/admin/import/:type/template',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ params: importTypeParamSchema }),
  CfAdminImportController.downloadTemplate,
);

// CSV Upload & Validation Preview (multipart/form-data)
router.post(
  '/admin/import/:type/preview',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ params: importTypeParamSchema }),
  cfCsvUpload,
  CfAdminImportController.previewImport,
);

// Confirm & Commit Import in ONE transaction
router.post(
  '/admin/import/:type/confirm',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ params: importTypeParamSchema, body: confirmImportBodySchema }),
  CfAdminImportController.confirmImport,
);

// ── Match Review Queue Endpoints ──────────────────────────────────────────────

router.get(
  '/admin/candidates',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfAdminCrudController.getCandidates,
);

router.post(
  '/admin/candidates/:id/approve',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ body: candidateApproveBodySchema }),
  CfAdminCrudController.approveCandidate,
);

router.post(
  '/admin/candidates/:id/reject',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfAdminCrudController.rejectCandidate,
);

// ── Data Health Dashboard Endpoint ────────────────────────────────────────────

router.get(
  '/admin/dashboard',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfAdminCrudController.getDashboard,
);

// ── Single-Record CRUD Endpoints ──────────────────────────────────────────────

// Fees CRUD
router.post(
  '/admin/fees',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ body: singleFeeCreateSchema }),
  CfAdminCrudController.createFee,
);

router.put(
  '/admin/fees/:id',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ body: singleFeeUpdateSchema }),
  CfAdminCrudController.updateFee,
);

router.delete(
  '/admin/fees/:id',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfAdminCrudController.deleteFee,
);

// Placements CRUD
router.post(
  '/admin/placements',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ body: singlePlacementCreateSchema }),
  CfAdminCrudController.createPlacement,
);

router.put(
  '/admin/placements/:id',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ body: singlePlacementUpdateSchema }),
  CfAdminCrudController.updatePlacement,
);

router.delete(
  '/admin/placements/:id',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfAdminCrudController.deletePlacement,
);

// Cutoffs CRUD
router.post(
  '/admin/cutoffs',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ body: singleCutoffCreateSchema }),
  CfAdminCrudController.createCutoff,
);

router.put(
  '/admin/cutoffs/:id',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ body: singleCutoffUpdateSchema }),
  CfAdminCrudController.updateCutoff,
);

router.delete(
  '/admin/cutoffs/:id',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfAdminCrudController.deleteCutoff,
);

// Programmes CRUD
router.post(
  ['/admin/programmes', '/admin/programs'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ body: singleProgramCreateSchema }),
  CfAdminCrudController.createProgramme,
);

router.put(
  ['/admin/programmes/:id', '/admin/programs/:id'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  validate({ body: singleProgramUpdateSchema }),
  CfAdminCrudController.updateProgramme,
);

router.delete(
  ['/admin/programmes/:id', '/admin/programs/:id'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfAdminCrudController.deleteProgramme,
);

// ==========================================
// Natural Language Smart Search (Prompt 7)
// ==========================================

// Natural-language query parsing and hybrid retrieval (precedes :slugOrId catch-all)
router.get(
  ['/colleges/smart-search', '/smart-search'],
  cfSmartSearchLimiter,
  validate({ query: smartSearchQuerySchema }),
  CfSmartSearchController.smartSearchColleges,
);

// ==========================================
// College Predictor (Prompt 8)
// ==========================================

// 1. Available exams, counselling bodies, and years present in cf_cutoffs
router.get(
  ['/colleges/predictor/exams', '/predictor/exams'],
  cfPredictorLimiter,
  CfPredictorController.getAvailableExams,
);

// 2. Probability prediction & grounded choice-filling strategy
router.post(
  ['/colleges/predictor', '/predictor'],
  cfPredictorLimiter,
  validate({ body: predictorInputSchema }),
  CfPredictorController.predictColleges,
);

// ==========================================
// Sitemaps (Prompt 12)
// ==========================================

// Sitemap Index XML (references chunk files)
router.get(
  ['/colleges/sitemap/index.xml', '/sitemap/index.xml', '/sitemap-colleges.xml'],
  cfPublicLimiter,
  CollegeFinderController.getSitemapIndex,
);

// Chunked Sitemap XML (max 5,000 URLs per chunk)
router.get(
  ['/colleges/sitemap/chunk-:chunkIndex.xml', '/sitemap/chunk-:chunkIndex.xml', '/sitemaps/colleges-:chunkIndex.xml'],
  cfPublicLimiter,
  CollegeFinderController.getSitemapChunk,
);

// ==========================================
// Paginated Search & Detail Profile (Catch-Alls)
// ==========================================

// 4. Paginated faceted search across all 71,024 institutions
router.get(
  ['/colleges', '/'],
  cfPublicLimiter,
  validate({ query: searchQuerySchema }),
  CollegeFinderController.searchColleges,
);

// 5. Full college profile (lookup by slug, aisheCode, or UUID)
router.get(
  ['/colleges/:slugOrId', '/:slug'],
  cfPublicLimiter,
  validate({ params: detailParamSchema }),
  CollegeFinderController.getCollegeDetail,
);

export default router;
