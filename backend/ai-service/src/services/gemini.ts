import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config';

let genAI: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (!genAI) {
    if (!config.gemini.apiKey) {
      throw new Error('GEMINI_API_KEY is required for AI features');
    }
    genAI = new GoogleGenerativeAI(config.gemini.apiKey);
  }
  return genAI;
}

/**
 * Generate embedding vector for a text string
 * Uses Google gemini-embedding-001 (768 dimensions via outputDimensionality, FREE tier)
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const client = getClient();
  const model = client.getGenerativeModel({ model: config.gemini.embeddingModel });

  // Truncate very long texts (embedding models have token limits)
  const truncated = text.length > 2000 ? text.substring(0, 2000) : text;

  const result = await model.embedContent({
    content: { role: 'user', parts: [{ text: truncated }] },
    outputDimensionality: config.gemini.embeddingDimensions,
  } as any);
  return result.embedding.values;
}

/**
 * Generate embeddings for multiple texts (batched)
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const client = getClient();
  const model = client.getGenerativeModel({ model: config.gemini.embeddingModel });

  const results: number[][] = [];

  // Process in batches to avoid rate limits
  const batchSize = config.search.embeddingBatchSize;
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);

    const batchResults = await Promise.all(
      batch.map(async (text) => {
        const truncated = text.length > 2000 ? text.substring(0, 2000) : text;
        const result = await model.embedContent({
          content: { role: 'user', parts: [{ text: truncated }] },
          outputDimensionality: config.gemini.embeddingDimensions,
        } as any);
        return result.embedding.values;
      })
    );

    results.push(...batchResults);

    // Rate limit: 1500 RPM for free tier, so ~25/s. Be conservative.
    if (i + batchSize < texts.length) {
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  }

  return results;
}

/**
 * Generate AI response using Gemini LLM
 */
export async function generateResponse(
  systemPrompt: string,
  userMessage: string,
  context?: string,
  conversationHistory?: Array<{ role: string; content: string }>
): Promise<string> {
  const client = getClient();
  const model = client.getGenerativeModel({
    model: config.gemini.model,
    generationConfig: {
      maxOutputTokens: config.gemini.maxOutputTokens,
      temperature: config.gemini.temperature,
    },
  });

  // Build the full prompt with context
  let fullPrompt = systemPrompt;

  if (context) {
    fullPrompt += `\n\n**RELEVANT KNOWLEDGE FROM DATABASE:**\n${context}`;
  }

  if (conversationHistory && conversationHistory.length > 0) {
    const historyText = conversationHistory
      .slice(-10) // Last 10 messages
      .map(m => `${m.role === 'user' ? 'Student' : 'AI CareerPilot'}: ${m.content}`)
      .join('\n\n');
    fullPrompt += `\n\n**CONVERSATION HISTORY:**\n${historyText}`;
  }

  fullPrompt += `\n\n**CURRENT USER MESSAGE:**\n${userMessage}`;

  try {
    const result = await model.generateContent(fullPrompt);
    const response = result.response;
    return response.text();
  } catch (error: any) {
    console.error('Gemini API error:', error.message);

    // Fallback to Groq if available
    if (config.groq.apiKey) {
      return generateGroqResponse(systemPrompt, userMessage, context, conversationHistory);
    }

    throw error;
  }
}

/**
 * Generate streaming AI response
 * Falls back to Groq (non-streaming, chunked) if Gemini streaming fails.
 */
export async function generateStreamingResponse(
  systemPrompt: string,
  userMessage: string,
  context: string | undefined,
  onChunk: (chunk: string) => void,
  conversationHistory?: Array<{ role: string; content: string }>
): Promise<string> {
  const client = getClient();
  const model = client.getGenerativeModel({
    model: config.gemini.model,
    generationConfig: {
      maxOutputTokens: config.gemini.maxOutputTokens,
      temperature: config.gemini.temperature,
    },
  });

  let fullPrompt = systemPrompt;
  if (context) {
    fullPrompt += `\n\n**RELEVANT KNOWLEDGE FROM DATABASE:**\n${context}`;
  }
  if (conversationHistory && conversationHistory.length > 0) {
    const historyText = conversationHistory
      .slice(-10)
      .map(m => `${m.role === 'user' ? 'Student' : 'AI CareerPilot'}: ${m.content}`)
      .join('\n\n');
    fullPrompt += `\n\n**CONVERSATION HISTORY:**\n${historyText}`;
  }
  fullPrompt += `\n\n**CURRENT USER MESSAGE:**\n${userMessage}`;

  try {
    // Manual timeout using AbortController (compatible with all Node versions)
    // AbortSignal.timeout() requires Node 17.3+ — Render free tier may run older versions.
    const abortController = new AbortController();
    const timeoutHandle = setTimeout(() => abortController.abort(), 90_000); // 90s

    let result: any;
    try {
      result = await model.generateContentStream({
        contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
      });
    } finally {
      clearTimeout(timeoutHandle);
    }

    let fullText = '';
    for await (const chunk of result.stream) {
      // Bail early if aborted
      if (abortController.signal.aborted) break;
      const text = chunk.text();
      if (text) {
        fullText += text;
        onChunk(text);
      }
    }

    return fullText;
  } catch (error: any) {
    console.error('Gemini streaming error:', {
      message: error.message,
      status: error.status,
      code: error.code,
      stack: error.stack?.slice(0, 400),
    });

    // Fallback to Groq if available — non-streaming, but chunk the output to simulate streaming
    if (config.groq?.apiKey) {
      try {
        const groqResponse = await generateGroqResponse(systemPrompt, userMessage, context, conversationHistory);
        // Simulate streaming by chunking the Groq response
        const chunkSize = 20;
        for (let i = 0; i < groqResponse.length; i += chunkSize) {
          const chunk = groqResponse.slice(i, i + chunkSize);
          onChunk(chunk);
        }
        return groqResponse;
      } catch (groqError: any) {
        console.error('Groq fallback also failed:', groqError.message);
      }
    }

    throw error;
  }
}

/**
 * Fallback: Groq API for fast inference
 */
async function generateGroqResponse(
  systemPrompt: string,
  userMessage: string,
  context?: string,
  conversationHistory?: Array<{ role: string; content: string }>
): Promise<string> {
  const { default: axios } = await import('axios');

  const messages: any[] = [{ role: 'system', content: systemPrompt }];

  if (context) {
    messages.push({ role: 'system', content: `RELEVANT KNOWLEDGE:\n${context}` });
  }

  if (conversationHistory) {
    for (const msg of conversationHistory.slice(-10)) {
      messages.push({ role: msg.role === 'user' ? 'user' : 'assistant', content: msg.content });
    }
  }

  messages.push({ role: 'user', content: userMessage });

  const response = await axios.post(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      model: config.groq.model,
      messages,
      max_tokens: config.gemini.maxOutputTokens,
      temperature: config.gemini.temperature,
    },
    {
      headers: {
        'Authorization': `Bearer ${config.groq.apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    }
  );

  return response.data.choices[0].message.content;
}
