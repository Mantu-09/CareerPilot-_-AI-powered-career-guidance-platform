/**
 * College Finder — AI Advisor & Personalised Recommendations Controller
 *
 * Implements Prompt 6:
 *   • Student preferences persistence (GET, PUT, DELETE /college-advisor/preferences)
 *   • Opt-in prefill from existing student profile/memory
 *   • Multi-stage recommendation pipeline:
 *       1. Crisis detection guard on career_goals
 *       2. Daily user recommendation limit enforcement
 *       3. Deterministic hard filtering (unknown never means fail)
 *       4. Multi-criteria weighted scoring (0-100) with weight renormalisation for unknowns
 *       5. Grounded LLM explanations with timeout, retry, and post-generation numerical audit
 *       6. Degraded fallback mode
 */

import { Request, Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { CfStudentPreferences } from '../../models/college-finder/CfStudentPreferences.model';
import { CfAiUsage } from '../../models/college-finder/CfAiUsage.model';
import { CfUserShortlist } from '../../models/college-finder/CfUserShortlist.model';
import { CfAdvisorConversation } from '../../models/college-finder/CfAdvisorConversation.model';
import { CfAdvisorMessage } from '../../models/college-finder/CfAdvisorMessage.model';
import { CfCounsellingProfile } from '../../models/college-finder/CfCounsellingProfile.model';
import { CfChoiceList } from '../../models/college-finder/CfChoiceList.model';
import { CfChoiceListItem } from '../../models/college-finder/CfChoiceListItem.model';
import { CfCounsellingAllotment } from '../../models/college-finder/CfCounsellingAllotment.model';
import { CfCounsellingAlertSubscription } from '../../models/college-finder/CfCounsellingAlertSubscription.model';
import UserProfile from '../../models/UserProfile.model';
import { selectRows } from '../../models/college-finder/db-helpers';
import { sequelize } from '../../config/database';
import {
  StudentProfile,
  CollegeCandidate,
  hardFilters,
  scoreCollege,
  ScoreResult,
} from '../../models/college-finder/advisor/scoring';
import { ADVISOR_CONFIG, DEFAULT_PRIORITY_WEIGHTS } from '../../models/college-finder/advisor/config';
import { checkCrisis } from '../../services/college-finder/crisisDetector';
import { generateAdvisorRecommendations } from '../../services/college-finder/advisorLlm.service';
import { generateQueryEmbedding, queryVectorStore } from '../../services/college-finder/vectorStore.service';
import { observability, getCostAndUsageSummary } from '../../services/college-finder/observability.service';
import { getLatestFreshnessReport } from '../../services/college-finder/freshnessJob';
import { cfScorecardService } from '../../services/college-finder/cfScorecardService';
import { logger } from '../../utils/logger';
import { Op } from 'sequelize';

/**
 * Helper to parse student budget from UserProfile's budgetForEducation string.
 */
function parseProfileBudget(budgetStr?: string | null): number | null {
  if (!budgetStr) return null;
  const cleaned = budgetStr.replace(/,/g, '').toLowerCase();
  const numMatch = cleaned.match(/\d+(?:\.\d+)?/);
  if (!numMatch) return null;
  const val = parseFloat(numMatch[0]);
  if (cleaned.includes('lakh') || cleaned.includes('lpa')) {
    return Math.round(val * 100000);
  }
  if (cleaned.includes('cr') || cleaned.includes('crore')) {
    return Math.round(val * 10000000);
  }
  return val > 1000 ? Math.round(val) : Math.round(val * 100000);
}

// ── 1. GET PREFERENCES ────────────────────────────────────────────────────────

export async function getStudentPreferences(req: AuthRequest, res: Response): Promise<Response> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const saved = await CfStudentPreferences.findOne({ where: { userId } });
    if (saved) {
      return res.json({
        success: true,
        saved: true,
        data: saved,
      });
    }

    // If no saved preferences, check if user opted for prefill or requested ?prefill=true
    const wantsPrefill = req.query.prefill === 'true' || req.query.prefill === '1';
    if (wantsPrefill) {
      const userProfile = await UserProfile.findOne({ where: { userId } });
      if (userProfile) {
        let entranceExam: string | null = null;
        let examRank: number | null = null;
        let examScore: number | null = null;

        if (userProfile.examsAppeared) {
          try {
            const parsedExams = JSON.parse(userProfile.examsAppeared);
            if (Array.isArray(parsedExams) && parsedExams.length > 0) {
              entranceExam = parsedExams[0].name || null;
              examRank = parsedExams[0].rank || null;
              examScore = parsedExams[0].score || null;
            }
          } catch {
            // Non-fatal if parsing exams fails
          }
        }

        const prefilledData = {
          userId,
          stream: userProfile.stream || null,
          course: null,
          entranceExam,
          examScore,
          examPercentile: null,
          examRank,
          category: userProfile.category ? userProfile.category.toLowerCase() : 'general',
          homeState: userProfile.state || null,
          preferredStates: [],
          maxBudgetInr: parseProfileBudget(userProfile.budgetForEducation),
          hostelNeeded: false,
          priorityWeights: DEFAULT_PRIORITY_WEIGHTS,
          careerGoals: userProfile.careerGoals || null,
        };

        return res.json({
          success: true,
          saved: false,
          prefilled: true,
          data: prefilledData,
        });
      }
    }

    // Default empty preferences
    return res.json({
      success: true,
      saved: false,
      prefilled: false,
      data: {
        userId,
        stream: null,
        course: null,
        entranceExam: null,
        examScore: null,
        examPercentile: null,
        examRank: null,
        category: 'general',
        homeState: null,
        preferredStates: [],
        maxBudgetInr: null,
        hostelNeeded: false,
        priorityWeights: DEFAULT_PRIORITY_WEIGHTS,
        careerGoals: null,
      },
    });
  } catch (err: any) {
    logger.error('[AdvisorController] getStudentPreferences error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve preferences' });
  }
}

// ── 2. UPDATE PREFERENCES ─────────────────────────────────────────────────────

export async function updateStudentPreferences(req: AuthRequest, res: Response): Promise<Response> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const b = req.body;
    const normCategory = (b.category || 'general').toLowerCase();

    // Check crisis in career_goals
    const crisisCheck = checkCrisis(b.career_goals);
    if (crisisCheck.isCrisis) {
      return res.status(200).json({
        crisis: true,
        message: crisisCheck.message,
        helpline: crisisCheck.helpline,
      });
    }

    const payload = {
      userId,
      stream: b.stream || null,
      course: b.course || null,
      entranceExam: b.entrance_exam || null,
      examScore: b.exam_score !== undefined ? b.exam_score : null,
      examPercentile: b.exam_percentile !== undefined ? b.exam_percentile : null,
      examRank: b.exam_rank !== undefined ? b.exam_rank : null,
      category: ['general', 'obc', 'sc', 'st', 'ews'].includes(normCategory)
        ? normCategory
        : 'general',
      homeState: b.home_state || null,
      preferredStates: Array.isArray(b.preferred_states) ? b.preferred_states : [],
      maxBudgetInr: b.max_budget_inr !== undefined ? b.max_budget_inr : null,
      hostelNeeded: Boolean(b.hostel_needed),
      priorityWeights: b.priority_weights || DEFAULT_PRIORITY_WEIGHTS,
      careerGoals: b.career_goals || null,
    };

    let record = await CfStudentPreferences.findOne({ where: { userId } });
    if (record) {
      await record.update(payload);
    } else {
      record = await CfStudentPreferences.create(payload);
    }

    return res.json({
      success: true,
      message: 'Preferences saved successfully',
      data: record,
    });
  } catch (err: any) {
    logger.error('[AdvisorController] updateStudentPreferences error:', err);
    return res.status(500).json({ success: false, message: 'Failed to save preferences' });
  }
}

// ── 3. DELETE PREFERENCES ─────────────────────────────────────────────────────

export async function deleteStudentPreferences(req: AuthRequest, res: Response): Promise<Response> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    await CfStudentPreferences.destroy({ where: { userId } });
    return res.json({
      success: true,
      message: 'Preferences cleared successfully',
    });
  } catch (err: any) {
    logger.error('[AdvisorController] deleteStudentPreferences error:', err);
    return res.status(500).json({ success: false, message: 'Failed to clear preferences' });
  }
}

// ── 4. RECOMMENDATIONS PIPELINE ───────────────────────────────────────────────

/**
 * Candidate pool SQL query fetching active colleges enriched with latest rankings,
 * fees, and placements for recommendation ranking.
 */
const CANDIDATE_POOL_SQL = `
  SELECT 
    c.id,
    c.name,
    c.slug,
    c.state,
    c.district,
    c.city,
    c.college_type,
    c.management,
    c.institution_category,
    c.streams,
    c.latest_nirf_rank,
    c.nirf_category,
    c.nirf_rank_band,
    c.nirf_score,
    c.aicte_approved,
    c.completeness_score,
    f.annual_fee,
    f.fee_source,
    f.fee_year,
    f.fee_verified,
    p.median_salary,
    p.placement_source,
    p.placement_year,
    p.placement_verified
  FROM cf_colleges c
  LEFT JOIN LATERAL (
    SELECT 
      amount as annual_fee,
      'State Fee Authority' as fee_source,
      academic_year as fee_year,
      verified_status as fee_verified
    FROM cf_fees
    WHERE college_id = c.id AND fee_type IN ('tuition', 'total_course')
    ORDER BY academic_year DESC, created_at DESC
    LIMIT 1
  ) f ON true
  LEFT JOIN LATERAL (
    SELECT 
      median_salary,
      source_name as placement_source,
      academic_year as placement_year,
      verified_status as placement_verified
    FROM cf_placements
    WHERE college_id = c.id
    ORDER BY academic_year DESC, created_at DESC
    LIMIT 1
  ) p ON true
  WHERE c.status = 'active'
  ORDER BY 
    c.latest_nirf_rank ASC NULLS LAST,
    c.completeness_score DESC
  LIMIT 250;
`;

export async function getRecommendations(req: AuthRequest, res: Response): Promise<Response> {
  try {
    const userId = req.user?.userId || null;
    const profile: StudentProfile = req.body || {};

    // ── 1. Mental Health Crisis Guard ─────────────────────────
    const crisisCheck = checkCrisis(profile.career_goals);
    if (crisisCheck.isCrisis) {
      return res.status(200).json({
        crisis: true,
        message: crisisCheck.message,
        helpline: crisisCheck.helpline,
        recommendations: [],
      });
    }

    // ── 2. Abuse & Daily Cap Check ────────────────────────────
    if (userId) {
      try {
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const usageCount = await CfAiUsage.count({
          where: {
            userId,
            endpoint: { [Op.like]: '%recommend%' },
            createdAt: { [Op.gte]: oneDayAgo },
          },
        });

        if (usageCount >= ADVISOR_CONFIG.dailyUserCap) {
          return res.status(429).json({
            success: false,
            message: 'Daily recommendation limit reached. Please try again tomorrow.',
          });
        }
      } catch (countErr: any) {
        logger.warn('[AdvisorController] Daily usage check non-fatal error:', countErr.message);
      }
    }

    // ── 3. Prefill opt-in from existing profile if requested ──
    if (profile.prefill_opt_in && userId) {
      try {
        const userProfile = await UserProfile.findOne({ where: { userId } });
        if (userProfile) {
          if (!profile.stream) profile.stream = userProfile.stream || undefined;
          if (!profile.home_state) profile.home_state = userProfile.state || undefined;
          if (!profile.category && userProfile.category) {
            profile.category = userProfile.category.toLowerCase();
          }
          if (!profile.max_budget_inr) {
            const parsedBudget = parseProfileBudget(userProfile.budgetForEducation);
            if (parsedBudget) profile.max_budget_inr = parsedBudget;
          }
          if (!profile.career_goals) profile.career_goals = userProfile.careerGoals || undefined;
        }
      } catch {
        // Non-fatal prefill
      }
    }

    // ── 4. Candidate Pool Retrieval ───────────────────────────
    let candidatePool: CollegeCandidate[] = [];
    try {
      candidatePool = await selectRows<CollegeCandidate>(sequelize, CANDIDATE_POOL_SQL, {});

      // ── Semantic candidate enhancement (Prompt 7 Step 7) ────
      if (process.env.CF_SEMANTIC_ENABLED !== 'false' && profile.career_goals && process.env.NODE_ENV !== 'test') {
        try {
          const queryVector = await generateQueryEmbedding(profile.career_goals);
          const vectorResults = await queryVectorStore({
            queryVector,
            limit: 30,
            filters: { state: profile.home_state || null },
          });

          const existingIds = new Set(candidatePool.map((c) => c.id));
          const newSemanticIds = vectorResults
            .map((vr) => vr.college_id)
            .filter((id) => !existingIds.has(id));

          if (newSemanticIds.length > 0) {
            const semanticSql = `
              SELECT 
                c.id, c.name, c.slug, c.state, c.district, c.city, c.college_type, c.management,
                c.institution_category, c.streams, c.latest_nirf_rank, c.nirf_category,
                c.nirf_rank_band, c.nirf_score, c.aicte_approved, c.completeness_score,
                f.annual_fee, p.median_salary
              FROM cf_colleges c
              LEFT JOIN LATERAL (
                SELECT amount as annual_fee FROM cf_fees
                WHERE college_id = c.id AND fee_type IN ('tuition', 'total_course')
                ORDER BY academic_year DESC LIMIT 1
              ) f ON true
              LEFT JOIN LATERAL (
                SELECT median_salary FROM cf_placements
                WHERE college_id = c.id ORDER BY academic_year DESC LIMIT 1
              ) p ON true
              WHERE c.id = ANY(ARRAY[:newSemanticIds]::uuid[]) AND c.status = 'active';
            `;
            const semanticColleges = await selectRows<CollegeCandidate>(sequelize, semanticSql, {
              newSemanticIds,
            });
            candidatePool.push(...semanticColleges);
          }
        } catch (semErr: any) {
          logger.warn('[AdvisorController] Semantic enhancement non-fatal error:', semErr.message);
        }
      }
    } catch (dbErr: any) {
      logger.warn('[AdvisorController] Candidate pool DB query error:', dbErr.message);
      // Fallback empty pool in degraded / mock situations
      candidatePool = [];
    }

    // ── 5. Deterministic Hard Filtering ───────────────────────
    // Semantic candidates feed the scoring step; they never bypass hard filters.
    const { passed: filteredCandidates } = hardFilters(candidatePool, profile);

    // ── 6. Deterministic Scoring & Top 12 Selection ───────────
    const scoredList: Array<{ college: CollegeCandidate; scoreResult: ScoreResult }> = [];
    for (const college of filteredCandidates) {
      const scoreResult = scoreCollege(college, profile, ADVISOR_CONFIG);
      scoredList.push({ college, scoreResult });
    }

    // Sort by finalScore descending
    scoredList.sort((a, b) => b.scoreResult.final_score - a.scoreResult.final_score);

    // Pick top 12
    const top12 = scoredList.slice(0, ADVISOR_CONFIG.maxRecommendations);

    // ── 7. LLM Explanation & Hallucination Audit ──────────────
    const advisorResult = await generateAdvisorRecommendations({
      profile,
      topColleges: top12,
      userId,
      endpoint: req.originalUrl,
    });

    // Observability metrics recording
    observability.increment('advisor_calls_total');
    if (advisorResult.ai_mode === 'fallback') {
      observability.increment('fallback_total');
    }
    if (advisorResult.hallucinations_neutralized > 0) {
      observability.increment('hallucination_rejections_total', advisorResult.hallucinations_neutralized);
    }
    observability.recordLatency(advisorResult.latency_ms);

    return res.json({
      success: true,
      ai_mode: advisorResult.ai_mode,
      count: advisorResult.recommendations.length,
      latency_ms: advisorResult.latency_ms,
      hallucinations_neutralized: advisorResult.hallucinations_neutralized,
      recommendations: advisorResult.recommendations,
    });
  } catch (err: any) {
    observability.increment('llm_errors_total');
    logger.error('[AdvisorController] getRecommendations error:', err);
    return res.status(500).json({ success: false, message: 'Recommendation engine error' });
  }
}

// ── 5. DPDP RIGHT TO ERASURE (Prompt 13 Requirement 7) ────────────────────────

/**
 * DELETE /api/v1/colleges/user/data
 * Permanently erases all student preferences, shortlists, advisor conversations,
 * and associated usage records for the authenticated user.
 */
export async function eraseUserData(req: AuthRequest, res: Response): Promise<Response> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    logger.info(`[DPDP] Initiating complete data erasure for userId: ${userId}`);

    // Find all choice lists owned by this user to delete items
    const userChoiceLists = await CfChoiceList.findAll({
      where: { userId },
      attributes: ['id'],
    });
    const choiceListIds = userChoiceLists.map(l => l.id);

    let choiceItemCount = 0;
    if (choiceListIds.length > 0) {
      choiceItemCount = await CfChoiceListItem.destroy({
        where: { choiceListId: choiceListIds },
      });
    }

    // Execute in parallel clean-up
    const [
      prefCount,
      shortCount,
      convCount,
      usageCount,
      alertSubCount,
      allotmentCount,
      choiceListCount,
      counsellingProfileCount,
    ] = await Promise.all([
      CfStudentPreferences.destroy({ where: { userId } }),
      CfUserShortlist.destroy({ where: { userId } }),
      CfAdvisorConversation.destroy({ where: { userId } }),
      CfAiUsage.destroy({ where: { userId } }),
      CfCounsellingAlertSubscription.destroy({ where: { userId } }),
      CfCounsellingAllotment.destroy({ where: { userId } }),
      CfChoiceList.destroy({ where: { userId } }),
      CfCounsellingProfile.destroy({ where: { userId } }),
    ]);

    logger.info(
      `[DPDP] Complete erasure finished for ${userId}: ${prefCount} prefs, ${shortCount} shortlists, ${convCount} convs, ${usageCount} usage rows, ${counsellingProfileCount} counselling profiles, ${choiceListCount} choice lists, ${choiceItemCount} choice items, ${allotmentCount} allotments, ${alertSubCount} alerts.`
    );

    return res.json({
      success: true,
      message: 'All personal data under DPDP Right to Erasure has been permanently deleted.',
      erased: {
        preferences: prefCount,
        shortlists: shortCount,
        conversations: convCount,
        ai_usage: usageCount,
        counselling_profiles: counsellingProfileCount,
        choice_lists: choiceListCount,
        choice_items: choiceItemCount,
        allotments: allotmentCount,
        alert_subscriptions: alertSubCount,
      },
    });
  } catch (err: any) {
    logger.error('[DPDP] eraseUserData error:', err);
    return res.status(500).json({ success: false, message: 'Failed to erase user data' });
  }
}

// ── 6. OBSERVABILITY DASHBOARD & HEALTH (Prompt 13 Requirement 4 & 5) ──────────

/**
 * GET /api/v1/colleges/admin/observability
 * Admin-visible dashboard metrics, real-time counters, latency stats, freshness, and token cost.
 */
export async function getObservabilityDashboard(req: Request, res: Response): Promise<Response> {
  try {
    const snapshot = observability.getSnapshot();
    const costSummary = await getCostAndUsageSummary();
    const freshnessReport = getLatestFreshnessReport();

    return res.json({
      success: true,
      data: {
        system: snapshot,
        usage_and_costs: costSummary,
        freshness: freshnessReport,
      },
    });
  } catch (err: any) {
    logger.error('[Observability] getObservabilityDashboard error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve observability metrics' });
  }
}

/**
 * GET /api/v1/colleges/health
 * Public, lightweight service health and kill-switch status.
 */
export async function getCollegeFinderHealth(req: Request, res: Response): Promise<Response> {
  const snapshot = observability.getSnapshot();
  return res.json({
    success: true,
    status: snapshot.status,
    uptime_seconds: snapshot.uptime_seconds,
    kill_switches: snapshot.kill_switches,
    timestamp: new Date().toISOString(),
  });
}

// ━━━━ 7. AI MODEL HEALTH (Phase 0 Task B) ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/**
 * GET /api/v1/cf/admin/health/ai
 * Makes one real tiny call to each configured model and reports latency + pass/fail.
 * Fallback order: Gemini → Groq (llama-3.3-70b-versatile) → degraded mode.
 * Requires SUPER_ADMIN or PLATFORM_ADMIN role.
 */
export async function getAiModelHealth(req: Request, res: Response): Promise<Response> {
  const geminiApiKey = process.env.GEMINI_API_KEY;
  const groqApiKey   = process.env.GROQ_API_KEY;
  const llmModel     = process.env.CF_LLM_MODEL      || 'gemini-3.6-flash';
  const fastModel    = process.env.CF_LLM_FAST_MODEL || 'gemini-3.5-flash-lite';
  const embedModel   = process.env.CF_EMBED_MODEL    || process.env.CF_EMBEDDING_MODEL || 'gemini-embedding-2';
  const embedDim     = parseInt(process.env.CF_EMBED_DIM || '768', 10);

  const { default: axios } = await import('axios');

  const results: Record<string, { model: string; latency_ms: number | null; status: 'pass' | 'fail'; error?: string }> = {};

  // --- 1. Primary chat model (Gemini) ---
  if (geminiApiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${llmModel}:generateContent?key=${geminiApiKey}`;
    const t0 = Date.now();
    try {
      await axios.post(url, {
        contents: [{ role: 'user', parts: [{ text: 'Reply with one word: OK' }] }],
        generationConfig: { maxOutputTokens: 5 },
      }, { timeout: 10000 });
      results.chat_primary = { model: llmModel, latency_ms: Date.now() - t0, status: 'pass' };
    } catch (err: any) {
      results.chat_primary = { model: llmModel, latency_ms: Date.now() - t0, status: 'fail', error: err.message };
    }

    // --- 2. Fast / NLQ model ---
    const urlFast = `https://generativelanguage.googleapis.com/v1beta/models/${fastModel}:generateContent?key=${geminiApiKey}`;
    const t1 = Date.now();
    try {
      await axios.post(urlFast, {
        contents: [{ role: 'user', parts: [{ text: 'Reply with one word: OK' }] }],
        generationConfig: { maxOutputTokens: 5 },
      }, { timeout: 10000 });
      results.chat_fast = { model: fastModel, latency_ms: Date.now() - t1, status: 'pass' };
    } catch (err: any) {
      results.chat_fast = { model: fastModel, latency_ms: Date.now() - t1, status: 'fail', error: err.message };
    }

    // --- 3. Embedding model ---
    const urlEmbed = `https://generativelanguage.googleapis.com/v1beta/models/${embedModel}:embedContent?key=${geminiApiKey}`;
    const t2 = Date.now();
    try {
      const r = await axios.post(urlEmbed, {
        model: `models/${embedModel}`,
        content: { role: 'user', parts: [{ text: 'health check' }] },
        outputDimensionality: embedDim,
      }, { timeout: 10000 });
      const dim = r.data?.embedding?.values?.length ?? 0;
      results.embedding = {
        model: embedModel,
        latency_ms: Date.now() - t2,
        status: dim > 0 ? 'pass' : 'fail',
        ...(dim === 0 ? { error: 'empty vector returned' } : {}),
      } as any;
      if (dim > 0) {
        (results.embedding as any).returned_dim = dim;
        (results.embedding as any).configured_dim = embedDim;
      }
    } catch (err: any) {
      results.embedding = { model: embedModel, latency_ms: Date.now() - t2, status: 'fail', error: err.message };
    }
  } else {
    results.chat_primary = { model: llmModel,   latency_ms: null, status: 'fail', error: 'GEMINI_API_KEY not set' };
    results.chat_fast    = { model: fastModel,   latency_ms: null, status: 'fail', error: 'GEMINI_API_KEY not set' };
    results.embedding    = { model: embedModel,  latency_ms: null, status: 'fail', error: 'GEMINI_API_KEY not set' };
  }

  // --- 4. Groq fallback ---
  if (groqApiKey) {
    const t3 = Date.now();
    try {
      await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        { model: 'llama-3.3-70b-versatile', messages: [{ role: 'user', content: 'Reply with one word: OK' }], max_tokens: 5 },
        { headers: { Authorization: `Bearer ${groqApiKey}`, 'Content-Type': 'application/json' }, timeout: 10000 },
      );
      results.groq_fallback = { model: 'llama-3.3-70b-versatile', latency_ms: Date.now() - t3, status: 'pass' };
    } catch (err: any) {
      results.groq_fallback = { model: 'llama-3.3-70b-versatile', latency_ms: Date.now() - t3, status: 'fail', error: err.message };
    }
  } else {
    results.groq_fallback = { model: 'llama-3.3-70b-versatile', latency_ms: null, status: 'fail', error: 'GROQ_API_KEY not set' };
  }

  const allPass = Object.values(results).every(r => r.status === 'pass');
  const anyPass = Object.values(results).some(r => r.status === 'pass');

  return res.status(allPass ? 200 : anyPass ? 206 : 503).json({
    success: allPass || anyPass,
    overall: allPass ? 'healthy' : anyPass ? 'degraded' : 'down',
    fallback_order: ['gemini (chat_primary)', 'gemini (chat_fast)', 'groq (llama-3.3-70b-versatile)', 'deterministic_fallback'],
    models: results,
    timestamp: new Date().toISOString(),
  });
}

// ── 7. SCORECARD MULTIMODAL EXTRACTION (Phase 12 Task 8) ──────────────────────
export async function parseScorecard(req: AuthRequest, res: Response): Promise<Response> {
  try {
    const { fileBuffer, mimeType, fileName, storeConsent } = req.body;
    if (!fileBuffer || !mimeType) {
      return res.status(400).json({
        success: false,
        message: 'fileBuffer (base64) and mimeType are required for scorecard extraction.',
      });
    }

    const parsed = await cfScorecardService.parseScorecard({
      fileBuffer,
      mimeType,
      fileName,
      storeConsent: Boolean(storeConsent),
    });

    return res.json({
      success: true,
      message: 'Scorecard credentials extracted successfully. Please review and confirm.',
      scorecard: parsed,
    });
  } catch (err: any) {
    logger.error('[AdvisorController] parseScorecard error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to extract scorecard credentials.',
    });
  }
}
