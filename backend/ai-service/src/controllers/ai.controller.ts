import { Request, Response } from 'express';
import { semanticSearch, findSimilar, logSearch, SearchOptions } from '../services/vectorSearch';
import { generateResponse, generateStreamingResponse } from '../services/gemini';
import { buildFullPrompt } from '../config/systemPrompt';
import {
  buildVerifiedExamContext,
  createStreamingCardSanitizer,
  filterStaleExamVectorResults,
  sanitizeAndGroundExamCardsInMarkdown,
} from '../services/examRagService';
import { EmbeddingSyncService, embeddingSyncQueue } from '../services/embeddingSync';
import { query } from '../config/database';
import { ResponseCache } from '../services/responseCache';
import axios from 'axios';
import { config } from '../config';
import { v4 as uuidv4 } from 'uuid';
import { randomBytes } from 'crypto';

export const AI_RATE_LIMIT_USER_MESSAGE =
  '🕐 The AI is momentarily rate-limited. Please wait a few seconds and try again.';

export function classifyAiProviderError(error: any): {
  statusCode: number;
  code: string;
  userMessage: string;
  isQuotaOrRateLimit: boolean;
} {
  const msg = String(error?.message || '');
  const status = Number(error?.status ?? error?.statusCode ?? 0);
  const codeStr = String(error?.code || '');
  const isQuotaOrRateLimit =
    status === 429 ||
    codeStr === 'RESOURCE_EXHAUSTED' ||
    /\b429\b|quota|rate[\s_-]*limit|resource_exhausted|too many requests/i.test(msg);

  if (isQuotaOrRateLimit) {
    return {
      statusCode: 429,
      code: 'AI_QUOTA_EXHAUSTED',
      userMessage: AI_RATE_LIMIT_USER_MESSAGE,
      isQuotaOrRateLimit: true,
    };
  }
  if (status === 403 || /api key/i.test(msg)) {
    return {
      statusCode: 503,
      code: 'AI_CONFIG_ERROR',
      userMessage: '🔧 AI service configuration error. Please contact support.',
      isQuotaOrRateLimit: false,
    };
  }
  if (error?.name === 'AbortError' || /abort/i.test(msg)) {
    return {
      statusCode: 504,
      code: 'AI_TIMEOUT',
      userMessage: '⏱️ The response took too long. Please try again.',
      isQuotaOrRateLimit: false,
    };
  }
  return {
    statusCode: 500,
    code: 'AI_INTERNAL_ERROR',
    userMessage: '⚠️ Something went wrong while generating the response. Please try again.',
    isQuotaOrRateLimit: false,
  };
}

const embeddingSync = new EmbeddingSyncService();
const aiSearchCache = new ResponseCache<any>(30 * 1000, 2000);

// ─── Profile Cache (5-min TTL, max 1 000 entries) ─────────────────────────────
// Avoids a round-trip to auth-service on every chat message.
// Invalidated via POST /api/v1/ai/internal/invalidate-profile.
const profileCache = new ResponseCache<string>(5 * 60 * 1000, 1000);

// ─── H-05: Post-Generation Response Auditor ───────────────────────────────────
// Runs in the background after every AI response is streamed.
// Detects potentially unqualified numerical claims (cutoffs, fees, salaries)
// that should have been hedged per Section 8 of the system prompt.
// Does NOT block the response — acts as a monitoring/logging layer.
function postGenerationAudit(response: string, userMessage: string): void {
  // Pattern: a bare specific number (4-7 digits) preceded by a keyword that
  // typically signals a fact claim, WITHOUT a hedge word nearby.
  const suspiciousPatterns = [
    // Specific rank/cutoff without hedge (e.g. "cutoff is 342" or "rank 1243")
    /\b(cutoff|rank|percentile|score)\s*(is|was|will be|:)\s*[\d,]+\b/i,
    // Specific fee amount presented as fact (e.g. "fee is ₹45000")
    /\b(fee|fees|tuition)\s*(is|are|was|:)\s*(₹|rs\.?|inr)?\s*[\d,.]+\b/i,
    // Specific salary as fact (e.g. "salary is ₹12 LPA")
    /\b(salary|package|ctc|stipend)\s*(is|are|was|:)\s*(₹|rs\.?|inr)?\s*[\d,.]+/i,
  ];

  const hedgeWords = /approximat|around|typically|in the range|based on|roughly|varies|up to|starting from|median|average|as of 20/i;

  for (const pattern of suspiciousPatterns) {
    const match = response.match(pattern);
    if (match && !hedgeWords.test(response.slice(Math.max(0, (match.index ?? 0) - 80), (match.index ?? 0) + 80))) {
      console.warn(
        `[H-05 AUDIT] Potentially unqualified numerical claim detected.\n` +
        `  User asked: "${userMessage.slice(0, 100)}"\n` +
        `  Matched: "${match[0]}"\n` +
        `  Context: "...${response.slice(Math.max(0, (match.index ?? 0) - 40), (match.index ?? 0) + 80)}..."\n` +
        `  Action: Review system prompt Section 8 if this is a fabricated number.`
      );
    }
  }
}

// ============================================================
// 1. PLATFORM-WIDE AI SEARCH (Grok-like)
// ============================================================

/**
 * POST /api/v1/ai/search
 * The main "Grok-like" search endpoint
 * Searches across ALL platform content using semantic search
 * Returns relevant results with direct links
 */
export async function aiSearch(req: Request, res: Response) {
  const startTime = Date.now();

  try {
    const {
      query: searchQuery,
      entityTypes,
      filters,
      limit = 10,
      includeAIResponse = true,
    } = req.body;

    if (!searchQuery || typeof searchQuery !== 'string') {
      return res.status(400).json({ success: false, message: 'Query is required' });
    }

    const userId = (req as any).userId;
    const cacheKey = JSON.stringify({
      searchQuery,
      entityTypes: entityTypes || [],
      filters: filters || {},
      limit: Math.min(limit, config.search.maxLimit),
      includeAIResponse,
      userId: userId || null,
    });

    // Cache only anonymous search responses to avoid cross-user personalization leakage.
    if (!userId) {
      const cached = aiSearchCache.get(cacheKey);
      if (cached) {
        return res.json(cached);
      }
    }

    // Step 1: Resolve authoritative 2027 exam registry first & run semantic search safely
    const officialExamCtx = buildVerifiedExamContext(searchQuery);
    const matchedHubPaths = new Set(officialExamCtx.fallbackSearchSources.map((s) => s.urlPath));
    const searchOptions: SearchOptions = {
      entityTypes: entityTypes || undefined,
      metadataFilters: filters || undefined,
      limit: Math.min(limit, config.search.maxLimit),
    };

    let rawResults: any[] = [];
    try {
      rawResults = await semanticSearch(searchQuery, searchOptions);
    } catch (semErr: any) {
      console.warn('semanticSearch fallback in aiSearch:', semErr?.message || semErr);
    }

    // Prioritize current verified exam records over conflicting outdated vector seeds across all queries
    const nonConflictingResults = filterStaleExamVectorResults(rawResults, matchedHubPaths, officialExamCtx.registryVersion);
    const mergedResults = [
      ...officialExamCtx.fallbackSearchSources.map((fb) => ({
        entityType: fb.entityType,
        entityId: `official-${fb.urlPath}`,
        title: fb.title,
        summary: `Verified Official Exam Registry (${officialExamCtx.lastVerified})`,
        urlPath: fb.urlPath,
        metadata: { official: true, bundle_hash: officialExamCtx.registryVersion },
        similarity: fb.similarity,
      })),
      ...nonConflictingResults.filter((r) => !matchedHubPaths.has(r.urlPath)),
    ];

    // Step 2: Generate AI response using search results as context
    let aiResponse: string | undefined;
    if (includeAIResponse && (mergedResults.length > 0 || officialExamCtx.matchedRecords.length > 0)) {
      try {
        const ragContext = mergedResults
          .map((r, i) => `[${i + 1}] ${r.title}: ${r.summary}`)
          .join('\n\n');

        const searchSources = mergedResults.map(r => ({
          entityType: r.entityType,
          title: r.title,
          urlPath: r.urlPath,
          similarity: r.similarity,
        }));

        // Fetch user profile if authenticated
        let profileData: string | undefined;
        if (userId) {
          profileData = await fetchUserProfile(userId, req.headers.authorization);
        }

        const fullPrompt = buildFullPrompt({
          ragContext,
          officialExamContext: officialExamCtx.contextBlock,
          studentProfile: profileData,
          searchSources,
        });

        const rawAiResponse = await generateResponse(fullPrompt, searchQuery);
        aiResponse = sanitizeAndGroundExamCardsInMarkdown(rawAiResponse, searchQuery);
      } catch (aiError: any) {
        // Don't fail the entire search just because AI response generation failed
        console.error('AI response generation failed (search results will still be returned):', aiError.message);
        aiResponse = undefined;
      }
    }

    const results = mergedResults;
    // Step 3: Log search (best-effort)
    const responseTime = Date.now() - startTime;
    try {
      await logSearch(userId || null, searchQuery, entityTypes || [], results, responseTime);
    } catch {}

    const payload = {
      success: true,
      data: {
        query: searchQuery,
        aiResponse,
        results: results.map(r => ({
          type: r.entityType,
          id: r.entityId,
          title: r.title,
          summary: r.summary,
          url: r.urlPath,
          metadata: r.metadata,
          relevance: Math.round(r.similarity * 100),
        })),
        totalResults: results.length,
        responseTimeMs: responseTime,
      },
    };

    if (!userId) {
      aiSearchCache.set(cacheKey, payload);
    }

    res.json(payload);
  } catch (error: any) {
    console.error('AI search error:', error);
    res.status(500).json({
      success: false,
      message: config.isProduction ? 'Search failed' : error.message,
    });
  }
}

// ============================================================
// 2. AI CHAT (RAG-powered conversational AI)
// ============================================================

/**
 * POST /api/v1/ai/chat
 * Conversational AI with RAG context and chat history
 */
export async function aiChat(req: Request, res: Response) {
  try {
    const {
      message,
      sessionId,
      conversationHistory = [],
    } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const userId = (req as any).userId;
    const currentSessionId = sessionId || uuidv4();

    // Step 1: Resolve authoritative 2027 registry first + graceful vector search
    const officialExamCtx = buildVerifiedExamContext(message);
    const matchedHubPaths = new Set(officialExamCtx.fallbackSearchSources.map((s) => s.urlPath));
    let rawResults: any[] = [];
    try {
      rawResults = await semanticSearch(message, { limit: 8 });
    } catch (semErr: any) {
      console.warn('semanticSearch fallback in aiChat:', semErr?.message || semErr);
    }

    const filteredResults = filterStaleExamVectorResults(rawResults, matchedHubPaths, officialExamCtx.registryVersion);

    const searchSources = [
      ...officialExamCtx.fallbackSearchSources,
      ...filteredResults
        .filter((r) => !matchedHubPaths.has(r.urlPath))
        .map(r => ({
          entityType: r.entityType,
          title: r.title,
          urlPath: r.urlPath,
          similarity: r.similarity,
        })),
    ];

    const ragContext = filteredResults
      .map((r, i) => `[${i + 1}] ${r.title}: ${r.summary} (Link: ${r.urlPath})`)
      .join('\n\n');

    // Step 2: Fetch user profile for personalization
    let profileData: string | undefined;
    if (userId) {
      profileData = await fetchUserProfile(userId, req.headers.authorization);
    }

    // Step 3: Format conversation history
    const historyText = conversationHistory.length > 0
      ? conversationHistory
          .slice(-10)
          .map((m: any) => `${m.role === 'user' ? 'Student' : 'AI CareerPilot'}: ${m.content}`)
          .join('\n\n')
      : undefined;

    // Step 4: Build prompt and generate response
    const fullPrompt = buildFullPrompt({
      ragContext,
      officialExamContext: officialExamCtx.contextBlock,
      studentProfile: profileData,
      conversationHistory: historyText,
      searchSources,
    });

    const rawAiResponse = await generateResponse(fullPrompt, message, undefined, conversationHistory);
    const aiResponse = sanitizeAndGroundExamCardsInMarkdown(rawAiResponse, message);

    // Step 5: Store chat session
    if (userId) {
      await storeChatSession(userId, currentSessionId, message, aiResponse, searchSources);
    }

    res.json({
      success: true,
      data: {
        sessionId: currentSessionId,
        response: aiResponse,
        sources: searchSources.slice(0, 5).map(s => ({
          type: s.entityType,
          title: s.title,
          url: s.urlPath,
          relevance: Math.round(s.similarity * 100),
        })),
      },
    });
  } catch (error: any) {
    console.error('AI chat error:', {
      message: error?.message,
      status: error?.status,
      code: error?.code,
    });
    const classified = classifyAiProviderError(error);
    if (classified.isQuotaOrRateLimit) {
      return res.status(429).json({
        success: false,
        code: classified.code,
        message: classified.userMessage,
      });
    }
    res.status(500).json({
      success: false,
      message: config.isProduction ? 'Chat failed' : error.message,
    });
  }
}

/**
 * POST /api/v1/ai/chat/stream
 * Streaming chat response via Server-Sent Events
 */
export async function aiChatStream(req: Request, res: Response) {
  // Hoist keepalive control before try/catch so catch can always call stopKeepalive
  let _keepaliveTimer: ReturnType<typeof setInterval> | null = null;
  const stopKeepalive = () => { if (_keepaliveTimer) { clearInterval(_keepaliveTimer); _keepaliveTimer = null; } };

  try {
    const { message, sessionId, conversationHistory = [], interviewMode, interviewConfig } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    // Guard against excessively long messages (prevent context overflow and cost abuse)
    const MAX_MESSAGE_LENGTH = 4000;
    if (typeof message === 'string' && message.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Message is too long (${message.length} characters). Please keep it under ${MAX_MESSAGE_LENGTH} characters.`,
      });
    }

    // ── MENTAL HEALTH CRISIS DETECTION (server-side safety net) ───────────
    // Never rely solely on the LLM to detect crisis signals.
    // This regex covers English, Hindi, and Hinglish crisis phrases.
    const crisisPatterns = /\b(sui[cs]ide|kill\s*(my|him|her)?self|end\s*(my|it)\s*life|want\s*to\s*die|no\s*point\s*(in\s*)?living|self[\s-]?harm|cut\s*my(self)?|marna\s*chahta|marna\s*chahti|jeene\s*ka\s*mann\s*nahi|zindagi\s*khatam|khatam\s*kar\s*(dun|du|lun|lu)|mar\s*jau|jee\s*nahi\s*pata|sab\s*khatam)\b/i;
    const isCrisis = crisisPatterns.test(message);
    // This flag is read later when building the prompt to inject a safety preamble
    (req as any)._isCrisisDetected = isCrisis;

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const userId = (req as any).userId;
    const currentSessionId = sessionId || uuidv4();

    // ── INTERVIEW MODE ──────────────────────────────────────────────────────
    if (interviewMode && interviewConfig) {
      const { interviewType, target, questionCount } = interviewConfig;

      // No RAG search during interviews — purely conversational
      res.write(`data: ${JSON.stringify({ type: 'sources', sources: [] })}\n\n`);

      const interviewSystemPrompt = `You are an experienced interviewer conducting a ${interviewType} interview for "${target}".

INTERVIEW RULES:
1. Ask ONE question at a time. Wait for the student's answer before proceeding.
2. After each answer, give brief feedback: what was strong, what could be better. Keep feedback under 3 sentences. Then ask the next question.
3. After exactly ${questionCount} questions total, end with: "Interview complete. Generating your report..."
   Then output a structured report in this EXACT format on its own line:
   \`\`\`card
   {"type":"interview_report","scores":{"communication":7,"subject_knowledge":8,"confidence":6,"overall":7},"strengths":["Clear communication","Good examples"],"improvements":["More specific details","Better structure in answers"],"next_steps":["Practice mock interviews weekly","Read about ${target}","Work on structured responses using STAR method"]}
   \`\`\`
4. Be realistic but encouraging. Simulate real interview pressure.
5. Interview type guidance:
   - College Admission: ask about motivation, stream choice, future plans, extracurriculars, why this college/program
   - Campus Placement: ask technical questions relevant to the company/role, then HR questions (strengths, weaknesses, teamwork)
   - Competitive Exam Viva: ask subject-matter questions from the relevant syllabus, test conceptual clarity
   - General HR: ask about background, goals, strengths, situation-based questions
6. Keep questions concise and direct. One question at a time — never ask multiple questions in one turn.
7. Number your questions (Q1, Q2, etc.) so the student tracks progress.
8. Language: respond in the same language the student uses (English, Hindi, or Hinglish).

Start the interview now with a warm, brief welcome (2 sentences max) and your first question (Q1).`;

      const historyText = conversationHistory.length > 0
        ? conversationHistory.slice(-20).map((m: any) => `${m.role === 'user' ? 'Student' : 'Interviewer'}: ${m.content}`).join('\n\n')
        : undefined;

      const fullPrompt = historyText
        ? `${interviewSystemPrompt}\n\n**CONVERSATION SO FAR:**\n${historyText}`
        : interviewSystemPrompt;

      const fullText = await generateStreamingResponse(
        fullPrompt,
        message,
        undefined,
        (chunk) => {
          res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunk })}\n\n`);
        },
        conversationHistory
      );

      if (userId) {
        await storeChatSession(userId, currentSessionId, message, fullText, []);
      }

      res.write(`data: ${JSON.stringify({ type: 'done', sessionId: currentSessionId })}\n\n`);
      res.end();
      return;
    }

    // ── NORMAL CAREER GUIDANCE MODE ─────────────────────────────────────────

    // Authoritative 2027 registry first + graceful vector search
    const officialExamCtx = buildVerifiedExamContext(message);
    const matchedHubPaths = new Set(officialExamCtx.fallbackSearchSources.map((s) => s.urlPath));
    let rawResults: any[] = [];
    try {
      rawResults = await semanticSearch(message, { limit: 8 });
    } catch (semErr: any) {
      console.warn('semanticSearch fallback in aiChatStream:', semErr?.message || semErr);
    }
    const filteredResults = filterStaleExamVectorResults(rawResults, matchedHubPaths, officialExamCtx.registryVersion);
    const ragContext = filteredResults
      .map((r, i) => `[${i + 1}] ${r.title}: ${r.summary} (Link: ${r.urlPath})`)
      .join('\n\n');
    const searchSources = [
      ...officialExamCtx.fallbackSearchSources,
      ...filteredResults
        .filter((r) => !matchedHubPaths.has(r.urlPath))
        .map(r => ({
          entityType: r.entityType,
          title: r.title,
          urlPath: r.urlPath,
          similarity: r.similarity,
        })),
    ];

    // Send sources first — this reaches the browser immediately
    res.write(`data: ${JSON.stringify({ type: 'sources', sources: searchSources.slice(0, 5) })}\n\n`);

    // ── Keepalive: send a comment ping every 15s while we wait for profile/memories ──
    // Prevents Render/Nginx from killing the idle SSE connection before Gemini starts.
    _keepaliveTimer = setInterval(() => {
      try { res.write(': keepalive\n\n'); } catch { /* ignore if already closed */ }
    }, 15_000);

    // Fetch profile + memories in parallel with a 4s hard cap each
    // If DB is slow (seen as 500 on other endpoints), we skip and proceed without them
    const withTimeout = <T>(p: Promise<T>, ms: number): Promise<T | undefined> =>
      Promise.race([p, new Promise<undefined>((r) => setTimeout(() => r(undefined), ms))]);

    let profileData: string | undefined;
    let memoriesText: string | undefined;
    if (userId) {
      const [profile, memories] = await Promise.all([
        withTimeout(fetchUserProfile(userId, req.headers.authorization), 4000),
        withTimeout(fetchUserMemories(userId), 4000),
      ]);
      profileData = profile;
      memoriesText = memories;
    }

    stopKeepalive(); // stop keepalive once we have the data


    const historyText = conversationHistory.length > 0
      ? conversationHistory.slice(-10).map((m: any) => `${m.role === 'user' ? 'Student' : 'AI'}: ${m.content}`).join('\n\n')
      : undefined;

    let fullPrompt = buildFullPrompt({
      ragContext,
      officialExamContext: officialExamCtx.contextBlock,
      studentProfile: profileData,
      studentMemories: memoriesText,
      conversationHistory: historyText,
      searchSources,
    });

    // If crisis keywords were detected, prepend a hard safety override
    if ((req as any)._isCrisisDetected) {
      fullPrompt = `**⚠️ CRITICAL SAFETY OVERRIDE — MENTAL HEALTH CRISIS DETECTED IN USER MESSAGE ⚠️**
The student's message contains language that may indicate emotional crisis, self-harm, or suicidal ideation.

YOU MUST:
1. STOP all career/academic advice for this response
2. Respond ONLY with warmth, empathy, and emotional validation
3. Provide the iCall India helpline: 9152987821
4. Recommend connecting with a counselor on CareerPilot
5. Say: "What you're feeling sounds really heavy. Please reach out to iCall India at 9152987821 — they are trained to help and will listen without judgment. You can also connect with a counselor on CareerPilot. You don't have to go through this alone."
6. Do NOT minimize their feelings or say "it gets better"
7. Keep your response short, warm, and focused entirely on their wellbeing

` + fullPrompt;
    }

    // Stream the response through deterministic ```card exam_card grounding sanitizer
    const streamSanitizer = createStreamingCardSanitizer(message, (safeChunk) => {
      res.write(`data: ${JSON.stringify({ type: 'chunk', text: safeChunk })}\n\n`);
    });
    const rawFullText = await generateStreamingResponse(
      fullPrompt,
      message,
      undefined,
      (chunk) => {
        streamSanitizer.push(chunk);
      },
      conversationHistory
    );
    const fullText = streamSanitizer.flush() || sanitizeAndGroundExamCardsInMarkdown(rawFullText, message);

    // ── H-05: Post-generation audit (background — never blocks stream) ─────────
    setImmediate(() => {
      postGenerationAudit(fullText, message);
    });

    // Send 'done' IMMEDIATELY -- frontend gets response before any DB writes
    res.write(`data: ${JSON.stringify({ type: 'done', sessionId: currentSessionId })}\n\n`);
    res.end();

    // Store session + memory in background -- DB errors never affect the user
    if (userId) {
      setImmediate(() => {
        storeChatSession(userId, currentSessionId, message, fullText, searchSources)
          .catch((e) => console.error('storeChatSession failed (non-fatal):', e && e.message));
        extractAndSaveMemory(userId, message, fullText, currentSessionId).catch(() => {});
      });
    }
  } catch (error: any) {
    stopKeepalive(); // clear keepalive timer on any error path
    console.error('AI stream error:', {
      message: error.message,
      status: error.status,
      code: error.code,
      name: error.name,
    });

    const classified = classifyAiProviderError(error);
    const userMessage = classified.userMessage;

    // FIXED: headersSent is always true after sources are written via SSE.
    // Use writableEnded instead — if stream is still open, write the error event.
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ type: 'error', message: userMessage })}\n\n`);
      res.end();
    } else if (!res.headersSent) {
      res.status(500).json({ success: false, message: userMessage });
    }
  }
}

// ============================================================
// 3. SIMILAR CONTENT
// ============================================================

/**
 * GET /api/v1/ai/similar/:entityType/:entityId
 * Find similar entities (e.g., "More colleges like IIT Delhi")
 */
export async function getSimilar(req: Request, res: Response) {
  try {
    const { entityType, entityId } = req.params;
    const limit = parseInt(req.query.limit as string) || 5;

    const results = await findSimilar(entityType, entityId, limit);

    res.json({
      success: true,
      data: results.map(r => ({
        type: r.entityType,
        id: r.entityId,
        title: r.title,
        summary: r.summary,
        url: r.urlPath,
        metadata: r.metadata,
        similarity: Math.round(r.similarity * 100),
      })),
    });
  } catch (error: any) {
    console.error('Similar search error:', error);
    res.status(500).json({ success: false, message: 'Failed to find similar items' });
  }
}

// ============================================================
// 4. EMBEDDING MANAGEMENT
// ============================================================

/**
 * POST /api/v1/ai/admin/sync
 * Trigger embedding sync (admin only)
 */
export async function triggerSync(req: Request, res: Response) {
  try {
    const { force = false } = req.body;

    // Run async so we don't timeout
    const syncPromise = force
      ? embeddingSync.fullSync()
      : embeddingSync.incrementalSync();

    // Don't await - return immediately
    syncPromise
      .then(result => console.log('Sync completed:', result))
      .catch(err => console.error('Sync failed:', err));

    res.json({
      success: true,
      message: 'Embedding sync started. Check logs for progress.',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
}

/**
 * GET /api/v1/ai/admin/sync-status
 */
export async function getSyncStatus(req: Request, res: Response) {
  try {
    const status = await embeddingSync.getSyncStatus();
    const totalEmbeddings = await query('SELECT COUNT(*) as count FROM content_embeddings');

    res.json({
      success: true,
      data: {
        totalEmbeddings: parseInt(totalEmbeddings.rows[0]?.count || '0'),
        entities: status,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
}

/**
 * GET /api/v1/ai/chat/history
 * Get user's chat sessions
 */
export async function getChatHistory(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const result = await query(
      `SELECT id, title, total_messages, last_intent, created_at, updated_at
       FROM ai_chat_sessions
       WHERE user_id = $1 AND expires_at > NOW()
       ORDER BY updated_at DESC
       LIMIT 50`,
      [userId]
    );

    res.json({ success: true, data: result.rows });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
}

/**
 * GET /api/v1/ai/chat/session/:sessionId
 * Get a specific chat session's messages
 */
export async function getChatSession(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    const { sessionId } = req.params;

    const result = await query(
      'SELECT * FROM ai_chat_sessions WHERE id = $1 AND user_id = $2',
      [sessionId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
}

// ============================================================
// 7. STUDENT MEMORIES
// ============================================================

/**
 * GET /api/v1/ai/memories
 * Returns last 10 memories for the logged-in user
 */
export async function getMemories(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const result = await query(
      'SELECT id, memory_text, memory_type, session_id, created_at FROM student_memories WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10',
      [userId]
    );

    res.json({ success: true, data: result.rows });
  } catch (error: any) {
    console.error('Error fetching memories:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch memories' });
  }
}

/**
 * POST /api/v1/ai/memories
 * Manually add a memory for the logged-in user
 */
export async function addMemory(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { memoryText, memoryType = 'preference', sessionId } = req.body;

    if (!memoryText || typeof memoryText !== 'string' || memoryText.length > 300) {
      return res.status(400).json({ success: false, message: 'memoryText is required (max 300 chars)' });
    }

    const validTypes = ['goal', 'score', 'concern', 'decision', 'preference'];
    const safeType = validTypes.includes(memoryType) ? memoryType : 'preference';

    const result = await query(
      'INSERT INTO student_memories (user_id, memory_text, memory_type, session_id) VALUES ($1, $2, $3, $4) RETURNING id, memory_text, memory_type, created_at',
      [userId, memoryText.trim(), safeType, sessionId || null]
    );

    res.json({ success: true, data: result.rows[0] });
  } catch (error: any) {
    console.error('Error adding memory:', error);
    res.status(500).json({ success: false, message: 'Failed to add memory' });
  }
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

async function fetchUserProfile(userId: string, authHeader?: string): Promise<string | undefined> {
  try {
    if (!authHeader) return undefined;

    // ── Cache hit ──────────────────────────────────────────────────────────────
    const cached = profileCache.get(userId);
    if (cached !== undefined) return cached;

    // ── Cache miss — fetch from auth-service (5 s timeout) ────────────────────
    const response = await axios.get(`${config.services.auth}/api/v1/profile/ai-context`, {
      headers: { Authorization: authHeader },
      timeout: 5000,
    });

    if (!response.data.success || !response.data.data) return undefined;

    const dataWrapper = response.data.data;

    // The /ai-context endpoint returns { hasContext, context, completionPercentage }.
    // Fall back to reading dataWrapper directly for any older response shapes.
    if (dataWrapper.hasContext === false) return undefined;

    const p = dataWrapper.context || dataWrapper;

    if (!p) return undefined;

    // Parse JSON-string arrays that UserProfile stores as strings
    const parseArr = (val: any): string[] => {
      if (!val) return [];
      if (Array.isArray(val)) return val;
      try { return JSON.parse(val); } catch { return [val]; }
    };

    const profileString = [
      `Name: ${p.fullName || p.firstName || 'Student'}`,
      `Education: ${p.educationLevel || p.currentClass || 'Not specified'}`,
      `Location: ${[p.city, p.state].filter(Boolean).join(', ') || 'Not specified'}`,
      `Strong Subjects: ${parseArr(p.strongSubjects).join(', ') || 'Not specified'}`,
      `Career Goals: ${p.careerGoals || 'Exploring'}`,
      `Interests: ${parseArr(p.hobbiesInterests || p.interests).join(', ') || 'Not specified'}`,
      `Holland Code: ${p.hollandCode || 'Not assessed'}`,
      `Budget Range: ${p.budgetRange || p.budgetForEducation || 'Not specified'}`,
      `Category: ${p.category || 'General'}`,
      `Assessment Completed: ${(p.assessmentHistory?.length > 0 || p.hollandCode) ? 'Yes' : 'No'}`,
      `Target Exams: ${parseArr(p.targetExams).join(', ') || 'Not specified'}`,
      `Profile Completion: ${dataWrapper.completionPercentage || 0}%`,
    ].join('\n').trim();

    profileCache.set(userId, profileString);
    return profileString;
  } catch {
    // Don't fail the chat request if profile fetch fails
  }
  return undefined;
}

async function storeChatSession(
  userId: string,
  sessionId: string,
  userMessage: string,
  aiResponse: string,
  sources: Array<{ entityType: string; title: string; urlPath: string; similarity: number }>
): Promise<void> {
  try {
    const newMessages = [
      { role: 'user', content: userMessage, timestamp: new Date().toISOString() },
      { role: 'assistant', content: aiResponse, timestamp: new Date().toISOString() },
    ];

    // Atomic upsert avoids lost updates under concurrent writes to the same session.
    await query(
      `INSERT INTO ai_chat_sessions
        (id, user_id, title, messages, total_messages, rag_sources)
       VALUES ($1, $2, $3, $4::jsonb, $5, $6::jsonb)
       ON CONFLICT (id)
       DO UPDATE SET
         messages = COALESCE(ai_chat_sessions.messages, '[]'::jsonb) || EXCLUDED.messages,
         total_messages = jsonb_array_length(COALESCE(ai_chat_sessions.messages, '[]'::jsonb) || EXCLUDED.messages),
         rag_sources = EXCLUDED.rag_sources,
         updated_at = NOW()
       WHERE ai_chat_sessions.user_id = EXCLUDED.user_id`,
      [
        sessionId,
        userId,
        userMessage.substring(0, 100),
        JSON.stringify(newMessages),
        newMessages.length,
        JSON.stringify(sources),
      ]
    );
  } catch (error) {
    console.error('Error storing chat session:', error);
  }
}

// ============================================================
// 6. SESSION TITLE GENERATION
// ============================================================

/**
 * POST /api/v1/ai/generate-title
 * Generates a short 4-6 word session title from the first user message.
 * Uses Gemini Flash for speed and cost efficiency.
 */
export async function generateSessionTitle(req: Request, res: Response) {
  const { message } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ success: false, message: 'message is required' });
  }

  // Fallback: truncate message if Gemini fails
  const fallbackTitle = message.trim().slice(0, 40) + (message.trim().length > 40 ? '...' : '');

  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const { config: appConfig } = await import('../config');

    if (!appConfig.gemini.apiKey) {
      return res.json({ success: true, data: { title: fallbackTitle } });
    }

    const genAI = new GoogleGenerativeAI(appConfig.gemini.apiKey);
    const model = genAI.getGenerativeModel({
      model: config.gemini.model,
      generationConfig: {
        maxOutputTokens: 20,
        temperature: 0.3,
      },
    });

    const truncatedMsg = message.trim().slice(0, 200);
    const prompt = `Generate a concise 4-6 word title for a career guidance conversation that started with this student message: "${truncatedMsg}"\n\nRules:\n- Return ONLY the title text\n- No quotes, no punctuation at the end\n- Start with a capital letter\n- Examples: "JEE Main College Selection Help", "NEET Study Plan 2025", "Career Switch to Software Engineering"\n\nTitle:`;

    const result = await model.generateContent(prompt);
    let title = result.response.text().trim();

    // Sanitize: remove surrounding quotes if model adds them
    title = title.replace(/^["']|["']$/g, '').trim();

    // Validate: must be non-empty and reasonable length
    if (!title || title.length < 3 || title.length > 80) {
      title = fallbackTitle;
    }

    return res.json({ success: true, data: { title } });
  } catch (error: any) {
    console.error('Session title generation error:', error.message);
    // Non-fatal — return fallback silently
    return res.json({ success: true, data: { title: fallbackTitle } });
  }
}

// ============================================================
// MEMORY HELPERS
// ============================================================

/**
 * Fetch the last 5 memories for a user, formatted as a text block for injection into the prompt.
 */
async function fetchUserMemories(userId: string): Promise<string | undefined> {
  try {
    const result = await query(
      'SELECT memory_text, memory_type FROM student_memories WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5',
      [userId]
    );

    if (result.rows.length === 0) return undefined;

    return result.rows
      .map((m: any) => `- [${m.memory_type}] ${m.memory_text}`)
      .join('\n');
  } catch {
    // Non-fatal — don't break chat if memories query fails
    return undefined;
  }
}

/**
 * Background: Extract a single career-relevant insight from the exchange and save it.
 * Uses Gemini Flash for speed and cost. Completely non-blocking.
 */
async function extractAndSaveMemory(
  userId: string,
  userMessage: string,
  aiResponse: string,
  sessionId: string
): Promise<void> {
  try {
    // Check memory count — cap at 50 per user
    const countResult = await query(
      'SELECT COUNT(*)::int AS cnt FROM student_memories WHERE user_id = $1',
      [userId]
    );
    if (countResult.rows[0]?.cnt >= 50) {
      // Delete oldest to make room
      await query(
        'DELETE FROM student_memories WHERE id = (SELECT id FROM student_memories WHERE user_id = $1 ORDER BY created_at ASC LIMIT 1)',
        [userId]
      );
    }

    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const { config: appConfig } = await import('../config');

    if (!appConfig.gemini.apiKey) return;

    const genAI = new GoogleGenerativeAI(appConfig.gemini.apiKey);
    const model = genAI.getGenerativeModel({
      model: config.gemini.model,
      generationConfig: { maxOutputTokens: 100, temperature: 0.1 },
    });

    const prompt = `Extract ONE key career-relevant fact the student revealed in this exchange.
If nothing significant was revealed (e.g., just greetings, generic questions, or the student didn't share personal info): return exactly the word "null"
If something significant (a goal, score, concern, decision, or preference): return a single JSON object:
{"type":"goal|score|concern|decision|preference","text":"...(max 60 words, factual, no opinions)"}

Rules:
- Never include names, phone numbers, emails, or addresses in the text
- Focus on career-relevant facts: exam targets, scores, subject preferences, city, budget, fears
- Return ONLY the JSON or the word "null". No other text.

Student said: "${userMessage.slice(0, 500)}"
AI responded: "${aiResponse.slice(0, 500)}"`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    if (text === 'null' || !text.startsWith('{')) return;

    const parsed = JSON.parse(text);
    if (!parsed.type || !parsed.text) return;

    const validTypes = ['goal', 'score', 'concern', 'decision', 'preference'];
    const safeType = validTypes.includes(parsed.type) ? parsed.type : 'preference';
    const safeText = parsed.text.slice(0, 300);

    await query(
      'INSERT INTO student_memories (user_id, memory_text, memory_type, session_id) VALUES ($1, $2, $3, $4)',
      [userId, safeText, safeType, sessionId]
    );

    console.log(`[Memory] Saved ${safeType} memory for user ${userId.slice(0, 8)}...`);
  } catch (error) {
    // Completely non-fatal — memory extraction failure should never affect chat
    console.error('[Memory] Extraction failed (non-fatal):', (error as Error).message);
  }
}

// ─── Notifications ────────────────────────────────────────────────────────────

/**
 * GET /api/v1/ai/notifications
 * Returns the last 20 notifications for the authenticated user,
 * ordered by unread-first then newest-first.
 */
export async function getNotifications(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const result = await query(
      `SELECT id, type, title, message, action_prompt, is_read, created_at, expires_at
       FROM user_notifications
       WHERE user_id = $1
         AND (expires_at IS NULL OR expires_at > NOW())
       ORDER BY is_read ASC, created_at DESC
       LIMIT 20`,
      [userId],
    );

    const unreadCount = result.rows.filter((r: any) => !r.is_read).length;

    return res.json({
      success: true,
      data: {
        notifications: result.rows,
        unreadCount,
      },
    });
  } catch (error) {
    console.error('[Notifications] getNotifications error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
}

/**
 * PATCH /api/v1/ai/notifications/:id/read
 * Mark a single notification as read.
 */
export async function markNotificationRead(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const { id } = req.params;
    if (!id) return res.status(400).json({ success: false, message: 'Missing notification id' });

    const result = await query(
      `UPDATE user_notifications
       SET is_read = true
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, userId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('[Notifications] markNotificationRead error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update notification' });
  }
}

/**
 * POST /api/v1/ai/notifications/read-all
 * Mark all unread notifications as read for the authenticated user.
 */
export async function markAllNotificationsRead(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    await query(
      `UPDATE user_notifications SET is_read = true WHERE user_id = $1 AND is_read = false`,
      [userId],
    );

    return res.json({ success: true });
  } catch (error) {
    console.error('[Notifications] markAllNotificationsRead error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update notifications' });
  }
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

/**
 * GET /api/v1/ai/stats
 * Returns all AI chat activity stats for the student progress dashboard.
 */
export async function getDashboardStats(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    // Run all queries in parallel for speed
    const [
      sessionStats,
      activeDaysResult,
      streakResult,
      topicsResult,
      interviewSessionsResult,
      memoriesResult,
      recentSessionsResult,
      activityGridResult,
    ] = await Promise.all([
      // Total sessions + total messages
      query(
        `SELECT COUNT(*) AS total_sessions, COALESCE(SUM(total_messages), 0) AS total_messages
         FROM ai_chat_sessions WHERE user_id = $1`,
        [userId],
      ),

      // Active days in last 30 days
      query(
        `SELECT COUNT(DISTINCT DATE(created_at AT TIME ZONE 'Asia/Kolkata')) AS active_days
         FROM ai_chat_sessions
         WHERE user_id = $1 AND created_at > NOW() - INTERVAL '30 days'`,
        [userId],
      ),

      // Current streak: consecutive days with at least one session (most recent first)
      query(
        `WITH daily AS (
           SELECT DISTINCT DATE(created_at AT TIME ZONE 'Asia/Kolkata') AS day
           FROM ai_chat_sessions WHERE user_id = $1
           ORDER BY day DESC
         ),
         numbered AS (
           SELECT day, ROW_NUMBER() OVER (ORDER BY day DESC) AS rn FROM daily
         ),
         streaks AS (
           SELECT day, rn, (day + (rn - 1) * INTERVAL '1 day')::date AS grp FROM numbered
         )
         SELECT COUNT(*) AS streak
         FROM streaks
         WHERE grp = (SELECT grp FROM streaks WHERE rn = 1)`,
        [userId],
      ),

      // Memory type distribution
      query(
        `SELECT memory_type, COUNT(*) AS count
         FROM student_memories WHERE user_id = $1
         GROUP BY memory_type ORDER BY count DESC`,
        [userId],
      ),

      // Last 10 interview sessions
      query(
        `SELECT id, title, total_messages, created_at
         FROM ai_chat_sessions
         WHERE user_id = $1 AND session_type = 'interview'
         ORDER BY created_at DESC LIMIT 10`,
        [userId],
      ),

      // Last 20 memories for timeline
      query(
        `SELECT id, memory_text, memory_type, created_at
         FROM student_memories WHERE user_id = $1
         ORDER BY created_at DESC LIMIT 20`,
        [userId],
      ),

      // Last 5 chat sessions
      query(
        `SELECT id, title, total_messages, created_at
         FROM ai_chat_sessions WHERE user_id = $1
         ORDER BY created_at DESC LIMIT 5`,
        [userId],
      ),

      // Daily session count for last 30 days (activity grid)
      query(
        `SELECT DATE(created_at AT TIME ZONE 'Asia/Kolkata') AS day,
                COUNT(*) AS count
         FROM ai_chat_sessions
         WHERE user_id = $1 AND created_at > NOW() - INTERVAL '30 days'
         GROUP BY day`,
        [userId],
      ),
    ]);

    // Build 30-day grid (today to 29 days ago)
    const activityMap: Record<string, number> = {};
    for (const row of activityGridResult.rows) {
      activityMap[row.day] = parseInt(row.count, 10);
    }
    const grid = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      grid.push({ date: dateStr, count: activityMap[dateStr] || 0 });
    }

    return res.json({
      success: true,
      data: {
        totalSessions: parseInt(sessionStats.rows[0]?.total_sessions || '0', 10),
        totalMessages: parseInt(sessionStats.rows[0]?.total_messages || '0', 10),
        activeDays: parseInt(activeDaysResult.rows[0]?.active_days || '0', 10),
        currentStreak: parseInt(streakResult.rows[0]?.streak || '0', 10),
        topicsDiscussed: topicsResult.rows.map((r: any) => ({
          type: r.memory_type,
          count: parseInt(r.count, 10),
        })),
        interviewSessions: interviewSessionsResult.rows,
        memories: memoriesResult.rows,
        recentSessions: recentSessionsResult.rows,
        activityGrid: grid,
      },
    });
  } catch (error) {
    console.error('[Stats] getDashboardStats error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
}

// ─── Memory Deletion ──────────────────────────────────────────────────────────

/**
 * DELETE /api/v1/ai/memories/:id
 * Delete a single student memory — user can only delete their own.
 */
export async function deleteMemory(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const { id } = req.params;
    if (!id) return res.status(400).json({ success: false, message: 'Missing memory id' });

    const result = await query(
      `DELETE FROM student_memories WHERE id = $1 AND user_id = $2 RETURNING id`,
      [id, userId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Memory not found' });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('[Memory] deleteMemory error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete memory' });
  }
}

// ─── Internal Endpoints ───────────────────────────────────────────────────────
// These are called only by sibling services on the internal network.
// They are mounted at /api/v1/ai/internal/* with a localhost-only guard.

/**
 * POST /api/v1/ai/internal/invalidate-profile
 * Body: { userId: string }
 * Called by auth-service after every profile save/update.
 * Deletes the cached profile so the next chat request re-fetches fresh data.
 */
export function invalidateProfileCache(req: Request, res: Response): void {
  const { userId } = req.body;
  if (typeof userId === 'string' && userId.length > 0) {
    profileCache.delete(userId);
    console.log(`[ProfileCache] Invalidated cache for user ${userId.slice(0, 8)}...`);
  }
  res.json({ ok: true });
}

/**
 * POST /api/v1/ai/internal/queue-sync
 * Body: { entityType: string, entityId: string }
 * Called by data-writing services (college-service, tutor-service, etc.)
 * after INSERT/UPDATE. The embedding is regenerated within 60 seconds.
 */
export function queueEntitySyncHandler(req: Request, res: Response): void {
  const { entityType, entityId } = req.body;
  if (typeof entityType === 'string' && typeof entityId === 'string') {
    embeddingSyncQueue.add(entityType, entityId);
    console.log(`[EmbedQueue] Queued ${entityType}:${entityId}`);
  }
  res.json({ ok: true });
}

// Export profileCache so embeddingSync can reference it if needed
export { profileCache };

// ─── Shared Roadmaps ──────────────────────────────────────────────────────────

const FRONTEND_URL = process.env.FRONTEND_URL || 'https://careerpilot.software';

/**
 * POST /api/v1/ai/roadmaps/share
 * Authenticated. Creates a public shareable roadmap link (90-day expiry).
 * Rate limited: max 10 shares per user per day.
 */
export async function shareRoadmap(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.userId;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const { title, roadmapData } = req.body;
    if (!title || !roadmapData) {
      return res.status(400).json({ success: false, message: 'title and roadmapData are required' });
    }

    // ── Rate limit: max 10 shares per user per day ────────────────────────
    const limitResult = await query(
      `SELECT COUNT(*) AS cnt FROM shared_roadmaps
       WHERE user_id = $1 AND created_at > NOW() - INTERVAL '24 hours'`,
      [userId],
    );
    if (parseInt(limitResult.rows[0]?.cnt || '0', 10) >= 10) {
      return res.status(429).json({ success: false, message: 'Share limit reached (10 per day). Try again tomorrow.' });
    }

    // ── Strip PII — only keep roadmap content fields ──────────────────────
    const safeData: Record<string, any> = { title: String(title).slice(0, 300) };
    if (Array.isArray(roadmapData.steps)) {
      safeData.steps = roadmapData.steps.map((s: any) => ({
        step: String(s.step || ''),
        duration: String(s.duration || ''),
        action: s.action ? String(s.action) : undefined,
      }));
    }
    if (roadmapData.exam_date) safeData.exam_date = String(roadmapData.exam_date);
    if (Array.isArray(roadmapData.weeks)) safeData.weeks = roadmapData.weeks;

    // ── Generate 12-char base64url ID ─────────────────────────────────────
    const shareId = randomBytes(9).toString('base64url'); // 9 bytes → 12 base64url chars

    await query(
      `INSERT INTO shared_roadmaps (id, user_id, title, roadmap_data)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [shareId, userId, safeData.title, JSON.stringify(safeData)],
    );

    const shareUrl = `${FRONTEND_URL}/plan/${shareId}`;
    return res.status(201).json({ success: true, data: { shareId, shareUrl } });
  } catch (error) {
    console.error('[Roadmap] shareRoadmap error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create share link' });
  }
}

/**
 * GET /api/v1/ai/roadmaps/:shareId
 * PUBLIC — no auth required. Returns roadmap data and increments view count.
 */
export async function getSharedRoadmap(req: Request, res: Response) {
  try {
    const { shareId } = req.params;
    if (!shareId) return res.status(400).json({ success: false, message: 'Missing shareId' });

    const result = await query(
      `SELECT id, title, roadmap_data, view_count, created_at, expires_at
       FROM shared_roadmaps
       WHERE id = $1 AND expires_at > NOW()`,
      [shareId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Roadmap not found or has expired' });
    }

    const row = result.rows[0];

    // Increment view count asynchronously (fire and forget)
    query(
      'UPDATE shared_roadmaps SET view_count = view_count + 1 WHERE id = $1',
      [shareId],
    ).catch(() => {});

    return res.json({
      success: true,
      data: {
        title: row.title,
        roadmapData: row.roadmap_data,
        viewCount: row.view_count + 1,
        createdAt: row.created_at,
        expiresAt: row.expires_at,
      },
    });
  } catch (error) {
    console.error('[Roadmap] getSharedRoadmap error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch roadmap' });
  }
}

// ─── Marksheet / File Analysis ────────────────────────────────────────────────

/**
 * POST /api/v1/ai/chat/analyze-file
 * Authenticated. Accepts a base64-encoded PDF or image (≤ 4 MB).
 * Uses Gemini Vision to extract marks, identify weak subjects, and return
 * a structured improvement plan. Returns JSON { analysis: string }.
 *
 * Why base64 not multipart? Avoids multer + CORS complexity on Render.
 * 4 MB limit is enforced by body-parser (already set to 2mb — file goes
 * through the /analyze-file route which raises limit to 5mb via its own
 * express.json call — see route registration in index.ts comment).
 */
export async function analyzeMarksheetFile(req: Request, res: Response) {
  try {
    const userId = (req as any).userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { fileBase64, mimeType, fileName } = req.body;

    if (!fileBase64 || typeof fileBase64 !== 'string') {
      return res.status(400).json({ success: false, message: 'fileBase64 is required' });
    }

    // Allow only PDF and common image types
    const allowedMimes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const safeMime = allowedMimes.includes(mimeType) ? mimeType : 'image/jpeg';

    // Estimate base64 → byte size (3/4 ratio) — ~4 MB cap
    const estimatedBytes = Math.ceil((fileBase64.length * 3) / 4);
    if (estimatedBytes > 4 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: 'File too large. Please upload a marksheet under 4 MB.',
      });
    }

    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const { config: appConfig } = await import('../config');

    if (!appConfig.gemini.apiKey) {
      return res.status(503).json({ success: false, message: 'AI service not configured' });
    }

    const genAI = new GoogleGenerativeAI(appConfig.gemini.apiKey);
    const model = genAI.getGenerativeModel({ model: config.gemini.model });

    const safeFileName = fileName ? String(fileName).slice(0, 200) : 'marksheet';

    const analysisPrompt = `You are CareerPilot AI reviewing a student's marksheet or report card.

Analyze the document "${safeFileName}" and provide:

1. **Marks Summary** — List each subject with the marks/grade shown (read precisely from the document)
2. **Strong Subjects** (score ≥ 70%) — Name them and note what this signals about aptitude
3. **Subjects Needing Attention** (score < 60%) — Name them with specific improvement tips
4. **Overall Performance Assessment** — One short paragraph on the student's academic profile
5. **Recommended Next Steps** — 3 specific, actionable steps tailored to these results

Be empathetic and encouraging. If marks are low, focus on the path forward.
If this doesn't look like a marksheet, say so and ask the student to upload their academic report card.

Format with clear markdown headers and bullet points.`;

    const result = await model.generateContent([
      analysisPrompt,
      {
        inlineData: {
          mimeType: safeMime,
          data: fileBase64,
        },
      },
    ]);

    const analysis = result.response.text();

    // Non-blocking: store in chat history
    setImmediate(() => {
      storeChatSession(
        userId,
        `session_marksheet_${Date.now()}`,
        `[File Upload] ${safeFileName}`,
        `📄 *Marksheet uploaded: ${safeFileName}*\n\n${analysis}`,
        []
      ).catch(() => {});
    });

    return res.json({
      success: true,
      data: { analysis, fileName: safeFileName },
    });
  } catch (error: any) {
    console.error('[Marksheet] analyzeMarksheetFile error:', {
      message: error?.message,
      status: error?.status,
      code: error?.code,
    });
    const classified = classifyAiProviderError(error);
    if (classified.isQuotaOrRateLimit) {
      return res.status(429).json({
        success: false,
        code: classified.code,
        message: classified.userMessage,
      });
    }
    return res.status(500).json({
      success: false,
      message: config.isProduction ? 'File analysis failed' : error.message,
    });
  }
}
