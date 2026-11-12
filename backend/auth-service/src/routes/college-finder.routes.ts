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
import { CfCounsellingController } from '../controllers/college-finder/cfCounselling.controller';
import { CfChatController } from '../controllers/college-finder/cfChat.controller';
import { CfTrustReceiptController } from '../controllers/college-finder/cfTrustReceipt.controller';
import * as CfClaimController from '../controllers/college-finder/cfClaim.controller';
import { CfRecognitionController } from '../controllers/college-finder/cfRecognition.controller';
import * as CfRoiController from '../controllers/college-finder/cfRoi.controller';
import { CfManagementController } from '../controllers/college-finder/cfManagement.controller';
import { CfActionabilityController } from '../controllers/college-finder/cfActionability.controller';
import * as CfLaunchHardeningController from '../controllers/college-finder/cfLaunchHardening.controller';
import { cfCsvUpload } from '../middleware/cfUpload.middleware';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.middleware';
import { UserRole } from '../types';
import {
  cfPublicLimiter,
  cfSuggestLimiter,
  cfPublicApiLimiter,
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
  predictorScenarioSchema,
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

/**
 * Runtime feature-flag gate matching docs/college-finder/PROMOTE.md Stage 0-10.
 * When any flag is explicitly 'false', returns clean 503 JSON without touching DB.
 */
const requireCfFlag = (envVar: string, featureLabel: string) => {
  return (_req: Request, res: Response, next: NextFunction) => {
    if (process.env[envVar] === 'false') {
      return res.status(503).json({
        success: false,
        code: 'FEATURE_DISABLED',
        flag: envVar,
        message: `${featureLabel} is currently disabled by feature flag (${envVar}=false).`,
      });
    }
    return next();
  };
};

// Master College Finder kill switch (Stage 0)
router.use(requireCfFlag('CF_ENABLED', 'College Finder'));

// ==========================================
// Public Discovery, Autocomplete, Filters & Compare
// ==========================================

// 1. Rapid typeahead autocomplete suggestions (stricter rate limit: 60/min)
router.get(
  ['/search/suggest', '/suggest'],
  requireCfFlag('CF_CATALOG_ENABLED', 'College Finder catalog'),
  cfSuggestLimiter,
  validate({ query: suggestQuerySchema }),
  CollegeFinderController.suggestColleges,
);

// 2. Filter facet choices with counts (MUST precede :slugOrId to prevent shadowing)
router.get(
  ['/colleges/filters', '/facets'],
  requireCfFlag('CF_CATALOG_ENABLED', 'College Finder catalog'),
  cfPublicLimiter,
  CollegeFinderController.getFilterOptions,
);

// 2b. Phase 6: Specialisation 'Offers' Facets with live counts
router.get(
  ['/colleges/facets/offers', '/facets/offers'],
  requireCfFlag('CF_CATALOG_ENABLED', 'College Finder catalog'),
  cfPublicLimiter,
  CfClaimController.getOffersFacets,
);

// 3. Multi-college comparison matrix (MUST precede :slugOrId to prevent shadowing)
// Stricter rate limit: 30/min
router.get(
  ['/colleges/compare', '/compare'],
  requireCfFlag('CF_CATALOG_ENABLED', 'College Finder catalog'),
  cfCompareLimiter,
  validate({ query: compareQuerySchema }),
  CollegeFinderController.compareColleges,
);

router.post(
  ['/colleges/compare', '/compare'],
  requireCfFlag('CF_CATALOG_ENABLED', 'College Finder catalog'),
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

// 4b. Scorecard & Rank Card Multimodal Extraction (Phase 12 Task 8)
router.post(
  ['/colleges/scorecard/parse', '/scorecard/parse'],
  requireCfFlag('CF_AI_ENABLED', 'AI Advisor & Scorecard Parser'),
  cfAdvisorLimiter,
  optionalAuthenticate,
  CfAdvisorController.parseScorecard,
);

// 5. Tool-using, streaming College Advisor Chat (Prompt 9)
router.post(
  ['/colleges/college-advisor/chat', '/college-advisor/chat'],
  requireCfFlag('CF_AI_ENABLED', 'AI Advisor'),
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

// AI Model Health (Phase 0 Task B) — real live call to each configured model
router.get(
  ['/admin/health/ai', '/colleges/admin/health/ai'],
  cfAdminLimiter,
  authenticate,
  authorize(...superAdminRoles),
  CfAdvisorController.getAiModelHealth,
);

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


// ==========================================
// Phase 6: Claim-Your-College & AICTE Admin Endpoints
// ==========================================

// Public submitter claim endpoint (with institutional domain verification)
router.post(
  ['/colleges/:id/claim', '/:id/claim'],
  cfShortlistLimiter,
  CfClaimController.submitClaim,
);

// Admin review & approval endpoints
router.get(
  ['/admin/claims', '/colleges/admin/claims'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfClaimController.listClaims,
);

router.post(
  ['/admin/claims/:id/approve', '/colleges/admin/claims/:id/approve'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfClaimController.approveClaim,
);

router.post(
  ['/admin/claims/:id/reject', '/colleges/admin/claims/:id/reject'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfClaimController.rejectClaim,
);

// ==========================================
// Phase 7: Accreditation & Scam Shield Endpoints
// ==========================================

// Public Verification Endpoint (supports collegeId, name, or brochure text)
router.get(
  ['/verify', '/colleges/verify'],
  requireCfFlag('CF_ACCREDITATION_ENABLED', 'Accreditation and Scam Shield'),
  cfPublicLimiter,
  CfRecognitionController.verify,
);

router.post(
  ['/verify', '/colleges/verify'],
  requireCfFlag('CF_ACCREDITATION_ENABLED', 'Accreditation and Scam Shield'),
  cfPublicLimiter,
  CfRecognitionController.verify,
);

// Public College Accreditations Detail
router.get(
  ['/colleges/:id/accreditations', '/:id/accreditations'],
  requireCfFlag('CF_ACCREDITATION_ENABLED', 'Accreditation and Scam Shield'),
  cfPublicLimiter,
  CfRecognitionController.getCollegeAccreditations,
);

// Public Corrections Submission (48-hour response SLA)
router.post(
  ['/corrections', '/colleges/corrections'],
  requireCfFlag('CF_ACCREDITATION_ENABLED', 'Accreditation and Scam Shield'),
  cfPublicLimiter,
  CfRecognitionController.submitCorrection,
);

// Admin Corrections Queue
router.get(
  ['/admin/corrections', '/colleges/admin/corrections'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfRecognitionController.listCorrections,
);

// Admin Resolve Correction
router.post(
  ['/admin/corrections/:id/resolve', '/colleges/admin/corrections/:id/resolve'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfRecognitionController.resolveCorrection,
);

// ==========================================
// Phase 8: True Cost, Fees, Placements & ROI Endpoints
// ==========================================

// Public College Fees Detail
router.get(
  ['/colleges/:id/fees', '/:id/fees'],
  requireCfFlag('CF_ROI_ENABLED', 'College Fees and ROI'),
  cfPublicLimiter,
  CfRoiController.getCollegeFeesHandler,
);

// Public College Placements Detail
router.get(
  ['/colleges/:id/placements', '/:id/placements'],
  requireCfFlag('CF_ROI_ENABLED', 'College Placements and ROI'),
  cfPublicLimiter,
  CfRoiController.getCollegePlacementsHandler,
);

// Public College ROI Analysis & Loan Calculator
router.get(
  ['/colleges/:id/roi', '/:id/roi'],
  requireCfFlag('CF_ROI_ENABLED', 'College Fees and ROI'),
  cfPublicLimiter,
  CfRoiController.getCollegeRoiHandler,
);

// Admin Submit Fee Document for Review
router.post(
  ['/admin/fees/submit', '/colleges/admin/fees/submit'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfRoiController.submitFeeDocumentHandler,
);

// Admin List Pending Fee Submissions
router.get(
  ['/admin/fees/pending', '/colleges/admin/fees/pending'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfRoiController.listPendingFeesHandler,
);

// Admin Review Fee Submission (Approve / Reject)
router.post(
  ['/admin/fees/:id/review', '/colleges/admin/fees/:id/review'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfRoiController.reviewFeeHandler,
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
  requireCfFlag('CF_PREDICTOR_ENABLED', 'College Predictor'),
  cfPredictorLimiter,
  CfPredictorController.getAvailableExams,
);

// 2. Probability prediction & grounded choice-filling strategy
router.post(
  ['/colleges/predictor', '/predictor'],
  requireCfFlag('CF_PREDICTOR_ENABLED', 'College Predictor'),
  cfPredictorLimiter,
  validate({ body: predictorInputSchema }),
  CfPredictorController.predictColleges,
);

// 3. What-if Scenario Simulator (Predictor v2)
router.post(
  ['/colleges/predictor/scenarios', '/predictor/scenarios'],
  requireCfFlag('CF_PREDICTOR_ENABLED', 'College Predictor'),
  cfPredictorLimiter,
  validate({ body: predictorScenarioSchema }),
  CfPredictorController.simulateScenarios,
);

// ==========================================
// Management Profile-Fit Endpoints (Phase 10)
// ==========================================
router.get(
  ['/colleges/management/profiles', '/management/profiles'],
  requireCfFlag('CF_PREDICTOR_ENABLED', 'Management Profile Fit'),
  cfPublicLimiter,
  CfManagementController.getProfiles,
);
router.post(
  ['/colleges/management/profile-fit', '/management/profile-fit'],
  requireCfFlag('CF_PREDICTOR_ENABLED', 'Management Profile Fit'),
  cfPredictorLimiter,
  CfManagementController.evaluateProfileFit,
);

// ==========================================
// Phase 11: Actionability & Verified Voices Endpoints
// ==========================================

// 1. Official Links & Link Health
router.get(
  '/colleges/links/health',
  cfPublicLimiter,
  CfActionabilityController.getLinkHealth,
);
router.get(
  ['/colleges/:id/official-links', '/:id/official-links'],
  cfPublicLimiter,
  CfActionabilityController.getOfficialLinks,
);

// 2. Counselling Hubs
router.get(
  ['/colleges/counselling/hubs', '/counselling/hubs'],
  requireCfFlag('CF_HUBS_ENABLED', 'Counselling Hubs'),
  cfPublicLimiter,
  CfActionabilityController.listCounsellingHubs,
);
router.get(
  ['/colleges/counselling/hubs/:system', '/counselling/hubs/:system'],
  requireCfFlag('CF_HUBS_ENABLED', 'Counselling Hubs'),
  cfPublicLimiter,
  CfActionabilityController.getCounsellingHub,
);

// 3. Campus & Infrastructure
router.get(
  '/colleges/campus/stats',
  cfPublicLimiter,
  CfActionabilityController.getCampusStats,
);
router.get(
  ['/colleges/:id/campus', '/:id/campus'],
  cfPublicLimiter,
  CfActionabilityController.getCampusInfrastructure,
);
router.post(
  ['/colleges/:id/campus', '/:id/campus'],
  cfShortlistLimiter,
  authenticate,
  CfActionabilityController.recordCampusInfrastructure,
);

// 4. MentorConnect Read-Only Integration
router.get(
  '/colleges/mentors/coverage',
  cfPublicLimiter,
  CfActionabilityController.getMentorCoverage,
);
router.get(
  ['/colleges/:id/mentors', '/:id/mentors'],
  cfPublicLimiter,
  CfActionabilityController.getCollegeMentors,
);

// 5. Verified Student Insights
router.get(
  ['/colleges/:id/insights', '/:id/insights'],
  cfPublicLimiter,
  CfActionabilityController.getCollegeInsights,
);
router.post(
  ['/colleges/:id/insights', '/:id/insights'],
  cfShortlistLimiter,
  authenticate,
  CfActionabilityController.submitInsight,
);
router.post(
  '/colleges/insights/:insightId/report',
  cfPublicLimiter,
  CfActionabilityController.reportInsight,
);
router.patch(
  '/admin/colleges/insights/:insightId/moderate',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfActionabilityController.moderateInsight,
);
router.post(
  '/admin/colleges/insights/:insightId/takedown',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfActionabilityController.takedownInsight,
);
router.get(
  '/admin/colleges/insights/queue',
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfActionabilityController.getModerationQueue,
);

// 6. Application Deadlines
router.get(
  '/colleges/deadlines/upcoming',
  cfPublicLimiter,
  CfActionabilityController.listUpcomingDeadlines,
);
router.get(
  ['/colleges/:id/deadlines', '/:id/deadlines'],
  cfPublicLimiter,
  CfActionabilityController.getCollegeDeadlines,
);

// ==========================================
// Counselling Copilot Endpoints (Phase 5)
// ==========================================

// 1. Student Counselling Profile
router.get(
  ['/colleges/counselling/profile', '/counselling/profile'],
  cfShortlistLimiter,
  authenticate,
  CfCounsellingController.getProfile,
);
router.put(
  ['/colleges/counselling/profile', '/counselling/profile'],
  cfShortlistLimiter,
  authenticate,
  CfCounsellingController.updateProfile,
);

// 2. Choice List Optimizer
router.post(
  ['/colleges/counselling/optimize', '/counselling/optimize'],
  requireCfFlag('CF_COPILOT_ENABLED', 'Counselling Copilot'),
  cfPredictorLimiter,
  CfCounsellingController.optimizeChoices,
);

// 3. Saved Choice Lists Management
router.post(
  ['/colleges/counselling/choice-lists', '/counselling/choice-lists'],
  cfShortlistLimiter,
  authenticate,
  CfCounsellingController.saveChoiceList,
);
router.get(
  ['/colleges/counselling/choice-lists', '/counselling/choice-lists'],
  cfShortlistLimiter,
  authenticate,
  CfCounsellingController.listChoiceLists,
);
router.get(
  ['/colleges/counselling/choice-lists/:id', '/counselling/choice-lists/:id'],
  cfShortlistLimiter,
  authenticate,
  CfCounsellingController.getChoiceList,
);
router.delete(
  ['/colleges/counselling/choice-lists/:id', '/counselling/choice-lists/:id'],
  cfShortlistLimiter,
  authenticate,
  CfCounsellingController.deleteChoiceList,
);

// 4. Monte Carlo Outcome Simulation
router.post(
  ['/colleges/counselling/choice-lists/:id/simulate', '/counselling/choice-lists/:id/simulate'],
  cfPredictorLimiter,
  CfCounsellingController.simulateChoiceList,
);

// 5. Plain CSV & Printable Worksheet Export
router.get(
  ['/colleges/counselling/choice-lists/:id/export', '/counselling/choice-lists/:id/export'],
  cfPublicLimiter,
  CfCounsellingController.exportChoiceList,
);

// 6. Round Strategy Advisor (Freeze, Float, Slide)
router.post(
  ['/colleges/counselling/strategy', '/counselling/strategy'],
  cfPredictorLimiter,
  CfCounsellingController.adviseRoundStrategy,
);

// 7. Counselling Timeline Events & Calendar Export
router.get(
  ['/colleges/counselling/events', '/counselling/events'],
  requireCfFlag('CF_COPILOT_ENABLED', 'Counselling Copilot'),
  cfPublicLimiter,
  CfCounsellingController.listEvents,
);
router.get(
  ['/colleges/counselling/events/export-ics', '/counselling/events/export-ics'],
  requireCfFlag('CF_COPILOT_ENABLED', 'Counselling Copilot'),
  cfPublicLimiter,
  CfCounsellingController.exportIcsCalendar,
);

// 8. Deadline Alert Subscription (Email + Web Push with DPDP consent)
router.post(
  ['/colleges/counselling/alerts/subscribe', '/counselling/alerts/subscribe'],
  cfShortlistLimiter,
  authenticate,
  CfCounsellingController.subscribeAlerts,
);

// 9. Official Documents Checklist
router.get(
  ['/colleges/counselling/documents', '/counselling/documents'],
  cfPublicLimiter,
  CfCounsellingController.getDocuments,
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
  requireCfFlag('CF_CATALOG_ENABLED', 'College Finder catalog'),
  cfPublicLimiter,
  validate({ query: searchQuerySchema }),
  CollegeFinderController.searchColleges,
);

// ── Phase 1: Trust Receipt (public, rate-limited) ─────────────────────────
// GET /api/v1/cf/facts/:table/:id/receipt
router.get(
  '/facts/:table/:id/receipt',
  requireCfFlag('CF_ACCREDITATION_ENABLED', 'Accreditation and trust receipt'),
  cfPublicLimiter,
  CfTrustReceiptController.getFactReceipt,
);

// ── Phase 1: Freshness Dashboard (admin) ──────────────────────────────────
router.get(
  ['/admin/health/freshness', '/colleges/admin/health/freshness'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  async (req: Request, res: Response) => {
    try {
      const { selectRows } = await import('../models/college-finder/db-helpers');
      const seq = (await import('../config/database')).default;
      const sql = `SELECT college_id, college_name, domain, latest_retrieved_at, staleness_band, row_count
                   FROM cf_data_freshness
                   ORDER BY college_name, domain`;
      const rows = await selectRows(seq, sql, {});
      res.json({ freshness: rows, generatedAt: new Date().toISOString() });
    } catch (err: any) {
      res.status(500).json({ error: 'server_error', message: err.message });
    }
  },
);

// ── Phase 13: Transparency Report (public, rate-limited) ──────────────────
router.get(
  ['/colleges/transparency', '/transparency', '/data-and-methods'],
  cfPublicLimiter,
  CfLaunchHardeningController.getTransparencyReport,
);

// ── Phase 13: Dynamic XML Sitemap ─────────────────────────────────────────
router.get(
  ['/colleges/sitemap.xml', '/sitemap.xml'],
  cfPublicLimiter,
  CfLaunchHardeningController.getSitemapXml,
);

// ── Phase 13: Freshness Dashboard & Alerts (admin) ────────────────────────
router.get(
  ['/admin/freshness', '/colleges/admin/freshness'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfLaunchHardeningController.getAdminFreshnessDashboard,
);

router.post(
  ['/admin/freshness/check', '/colleges/admin/freshness/check'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfLaunchHardeningController.triggerAdminFreshnessCheck,
);

router.post(
  ['/admin/freshness/alerts/:id/resolve', '/colleges/admin/freshness/alerts/:id/resolve'],
  cfAdminLimiter,
  authenticate,
  authorize(...adminRoles),
  CfLaunchHardeningController.resolveAdminFreshnessAlert,
);

// ── Phase 13: Public Read-Only API for AI Assistants & Researchers ─────────
router.get(
  ['/public/v1/colleges', '/colleges/public/v1/colleges'],
  cfPublicApiLimiter,
  CfLaunchHardeningController.getPublicColleges,
);

router.get(
  ['/public/v1/colleges/:slugOrId', '/colleges/public/v1/colleges/:slugOrId'],
  cfPublicApiLimiter,
  CfLaunchHardeningController.getPublicCollegeDetail,
);

router.get(
  ['/public/v1/colleges/:slugOrId/cutoffs', '/colleges/public/v1/colleges/:slugOrId/cutoffs'],
  cfPublicApiLimiter,
  CfLaunchHardeningController.getPublicCollegeCutoffs,
);

router.get(
  ['/public/v1/sources', '/colleges/public/v1/sources'],
  cfPublicApiLimiter,
  CfLaunchHardeningController.getPublicSources,
);

// 5. Full college profile (lookup by slug, aisheCode, or UUID)
router.get(
  ['/colleges/:slugOrId', '/:slug'],
  requireCfFlag('CF_CATALOG_ENABLED', 'College Finder catalog'),
  cfPublicLimiter,
  validate({ params: detailParamSchema }),
  CollegeFinderController.getCollegeDetail,
);

export default router;
