import { Request, Response } from 'express';
import { semanticSearch, findSimilar, logSearch, SearchOptions } from '../services/vectorSearch';
import { generateResponse, generateStreamingResponse } from '../services/gemini';
import { buildFullPrompt } from '../config/systemPrompt';
import { EmbeddingSyncService } from '../services/embeddingSync';
import { query } from '../config/database';
import { ResponseCache } from '../services/responseCache';
import axios from 'axios';
import { config } from '../config';
import { v4 as uuidv4 } from 'uuid';

const embeddingSync = new EmbeddingSyncService();
const aiSearchCache = new ResponseCache<any>(30 * 1000, 2000);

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

    // Step 1: Semantic search across platform
    const searchOptions: SearchOptions = {
      entityTypes: entityTypes || undefined,
      metadataFilters: filters || undefined,
      limit: Math.min(limit, config.search.maxLimit),
    };

    const results = await semanticSearch(searchQuery, searchOptions);

    // Step 2: Generate AI response using search results as context
    let aiResponse: string | undefined;
    if (includeAIResponse && results.length > 0) {
      const ragContext = results
        .map((r, i) => `[${i + 1}] ${r.title}: ${r.summary}`)
        .join('\n\n');

      const searchSources = results.map(r => ({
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
        studentProfile: profileData,
        searchSources,
      });

      aiResponse = await generateResponse(fullPrompt, searchQuery);
    }

    // Step 3: Log search
    const responseTime = Date.now() - startTime;
    await logSearch(userId || null, searchQuery, entityTypes || [], results, responseTime);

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

    // Step 1: Semantic search for relevant context
    const results = await semanticSearch(message, { limit: 8 });

    const ragContext = results
      .map((r, i) => `[${i + 1}] ${r.title}: ${r.summary} (Link: ${r.urlPath})`)
      .join('\n\n');

    const searchSources = results.map(r => ({
      entityType: r.entityType,
      title: r.title,
      urlPath: r.urlPath,
      similarity: r.similarity,
    }));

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
      studentProfile: profileData,
      conversationHistory: historyText,
      searchSources,
    });

    const aiResponse = await generateResponse(fullPrompt, message, undefined, conversationHistory);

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
    console.error('AI chat error:', error);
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
  try {
    const { message, sessionId, conversationHistory = [], interviewMode, interviewConfig } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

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

    // Semantic search
    const results = await semanticSearch(message, { limit: 8 });
    const ragContext = results
      .map((r, i) => `[${i + 1}] ${r.title}: ${r.summary} (Link: ${r.urlPath})`)
      .join('\n\n');
    const searchSources = results.map(r => ({
      entityType: r.entityType,
      title: r.title,
      urlPath: r.urlPath,
      similarity: r.similarity,
    }));

    // Send sources first
    res.write(`data: ${JSON.stringify({ type: 'sources', sources: searchSources.slice(0, 5) })}\n\n`);

    // Fetch profile + memories (parallel, non-blocking if one fails)
    let profileData: string | undefined;
    let memoriesText: string | undefined;
    if (userId) {
      const [profile, memories] = await Promise.all([
        fetchUserProfile(userId, req.headers.authorization),
        fetchUserMemories(userId),
      ]);
      profileData = profile;
      memoriesText = memories;
    }

    const historyText = conversationHistory.length > 0
      ? conversationHistory.slice(-10).map((m: any) => `${m.role === 'user' ? 'Student' : 'AI'}: ${m.content}`).join('\n\n')
      : undefined;

    const fullPrompt = buildFullPrompt({
      ragContext,
      studentProfile: profileData,
      studentMemories: memoriesText,
      conversationHistory: historyText,
      searchSources,
    });

    // Stream the response
    const fullText = await generateStreamingResponse(
      fullPrompt,
      message,
      undefined,
      (chunk) => {
        res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunk })}\n\n`);
      },
      conversationHistory
    );

    // Store session
    if (userId) {
      await storeChatSession(userId, currentSessionId, message, fullText, searchSources);

      // Background: extract and save memory (non-blocking — never delays response)
      setImmediate(() => {
        extractAndSaveMemory(userId, message, fullText, currentSessionId).catch(() => {});
      });
    }

    res.write(`data: ${JSON.stringify({ type: 'done', sessionId: currentSessionId })}\n\n`);
    res.end();
  } catch (error: any) {
    console.error('AI stream error:', error);
    res.write(`data: ${JSON.stringify({ type: 'error', message: 'Stream failed' })}\n\n`);
    res.end();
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

    const response = await axios.get(`${config.services.auth}/api/v1/profile/ai-context`, {
      headers: { Authorization: authHeader },
      timeout: 5000,
    });

    if (response.data.success && response.data.data) {
      const p = response.data.data;
      return `
Name: ${p.fullName || p.firstName || 'Student'}
Education: ${p.educationLevel || 'Not specified'}
Location: ${p.city || ''}, ${p.state || ''}
Strong Subjects: ${p.strongSubjects?.join(', ') || 'Not specified'}
Career Goals: ${p.careerGoals || 'Exploring'}
Interests: ${p.hobbiesInterests?.join(', ') || 'Not specified'}
Holland Code: ${p.hollandCode || 'Not assessed'}
Budget Range: ${p.budgetRange || 'Not specified'}
Category: ${p.category || 'General'}
Assessment Completed: ${p.assessmentHistory?.length > 0 ? 'Yes' : 'No'}
      `.trim();
    }
  } catch {
    // Don't fail the request if profile fetch fails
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
      model: 'gemini-2.0-flash',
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
      model: 'gemini-2.0-flash',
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
