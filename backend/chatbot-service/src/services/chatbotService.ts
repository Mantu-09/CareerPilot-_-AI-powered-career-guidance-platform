import { ChatMessage, ChatContext, IntentResult, StudentProfile } from '../types';
import axios from 'axios';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * DEPRECATION NOTICE
 * ─────────────────────────────────────────────────────────────────────────────
 * This chatbot-service is now a thin proxy to the ai-service (port 3013).
 * The ai-service provides Gemini 2.0 Flash + pgvector RAG-powered responses.
 *
 * The frontend AIChatPage already calls ai-service directly.
 * This proxy layer exists only for backward compatibility with:
 *   - Socket.io clients
 *   - Legacy HTTP endpoints on port 3011
 *
 * For new integrations, use the ai-service directly:
 *   POST /api/v1/ai/chat      (non-streaming)
 *   POST /api/v1/ai/chat/stream (SSE streaming)
 *   POST /api/v1/ai/search    (semantic search)
 * ─────────────────────────────────────────────────────────────────────────────
 */

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:3013';

/**
 * Intent Detection Service
 * Analyzes user messages to determine intent and extract keywords
 */
export class IntentDetector {
  detectIntent(message: string): IntentResult {
    const keywords = message.toLowerCase();
    
    if (this.matchesKeywords(keywords, ['career', 'confused', 'what should i', 'future', 'profession'])) {
      return { category: 'career', keywords: ['career', 'guidance'], confidence: 0.85 };
    }
    if (this.matchesKeywords(keywords, ['college', 'university', 'admission', 'cutoff', 'placement'])) {
      return { category: 'college', keywords: ['college', 'admission'], confidence: 0.9 };
    }
    if (this.matchesKeywords(keywords, ['exam', 'preparation', 'study', 'jee', 'neet', 'cat', 'gate'])) {
      return { category: 'exam', keywords: ['exam', 'preparation'], confidence: 0.85 };
    }
    if (this.matchesKeywords(keywords, ['coaching', 'institute', 'classes', 'tuition', 'teacher'])) {
      return { category: 'coaching', keywords: ['coaching', 'institute'], confidence: 0.8 };
    }
    if (this.matchesKeywords(keywords, ['stream', 'science', 'commerce', 'arts', 'pcm', 'pcb', 'subject'])) {
      return { category: 'stream', keywords: ['stream', 'subject'], confidence: 0.85 };
    }
    if (this.matchesKeywords(keywords, ['scholarship', 'loan', 'financial', 'fees', 'cost', 'expensive'])) {
      return { category: 'financial', keywords: ['scholarship', 'financial'], confidence: 0.8 };
    }
    if (this.matchesKeywords(keywords, ['internship', 'job', 'placement', 'work', 'employment'])) {
      return { category: 'application', keywords: ['internship', 'job'], confidence: 0.8 };
    }
    
    return { category: 'general', keywords: [], confidence: 0.5 };
  }
  
  private matchesKeywords(text: string, keywords: string[]): boolean {
    return keywords.some(keyword => text.includes(keyword));
  }
}

/**
 * Career Pilot Chatbot Service
 * Now delegates to ai-service (Gemini 2.0 Flash + pgvector RAG) for all responses.
 * Falls back to a basic error message if ai-service is unreachable.
 */
export class CareerPilotChatbot {
  private intentDetector: IntentDetector;
  
  constructor() {
    this.intentDetector = new IntentDetector();
    console.log(`🔗 Chatbot service proxying to ai-service at ${AI_SERVICE_URL}`);
  }
  
  /**
   * Main chat method - proxies to ai-service for Gemini + RAG responses
   */
  async chat(
    userMessage: string,
    context: ChatContext,
    streamCallback?: (chunk: string) => void
  ): Promise<string> {
    try {
      console.log(`💬 Proxying message from user ${context.userId} to ai-service`);
      
      // Detect intent locally (lightweight, useful for logging)
      const intent = this.intentDetector.detectIntent(userMessage);
      console.log(`🎯 Intent: ${intent.category} (confidence: ${intent.confidence})`);
      
      // Build conversation history for ai-service
      const history = (context.conversationHistory || []).slice(-10).map(msg => ({
        role: msg.role,
        content: msg.content,
      }));
      
      // Proxy to ai-service
      const response = await this.proxyToAIService(userMessage, context, history, streamCallback);
      
      return response;
      
    } catch (error) {
      console.error('❌ Chatbot proxy error:', error);
      return this.generateErrorResponse();
    }
  }
  
  /**
   * Proxy request to the ai-service (Gemini + RAG)
   */
  private async proxyToAIService(
    message: string,
    context: ChatContext,
    history: Array<{ role: string; content: string }>,
    streamCallback?: (chunk: string) => void
  ): Promise<string> {
    // Build auth header if available
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    // If streaming is requested, use SSE endpoint
    if (streamCallback) {
      return this.proxyStreamingResponse(message, context.sessionId, history, headers, streamCallback);
    }
    
    // Non-streaming: POST /api/v1/ai/chat
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/api/v1/ai/chat`, {
        message,
        sessionId: context.sessionId,
        history,
      }, {
        headers,
        timeout: 30000,
      });
      
      if (response.data.success) {
        return response.data.response || response.data.message || 'I processed your request.';
      }
      
      return this.generateErrorResponse();
    } catch (error) {
      if (axios.isAxiosError(error) && error.code === 'ECONNREFUSED') {
        console.error('❌ ai-service is not reachable. Ensure it is running on', AI_SERVICE_URL);
      }
      throw error;
    }
  }
  
  /**
   * Proxy streaming response via SSE from ai-service
   */
  private async proxyStreamingResponse(
    message: string,
    sessionId: string,
    history: Array<{ role: string; content: string }>,
    headers: Record<string, string>,
    streamCallback: (chunk: string) => void
  ): Promise<string> {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/api/v1/ai/chat/stream`, {
        message,
        sessionId,
        history,
      }, {
        headers,
        timeout: 60000,
        responseType: 'stream',
      });
      
      let fullResponse = '';
      
      return new Promise((resolve, reject) => {
        response.data.on('data', (chunk: Buffer) => {
          const lines = chunk.toString().split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;
              
              try {
                const parsed = JSON.parse(data);
                if (parsed.type === 'chunk' && parsed.content) {
                  fullResponse += parsed.content;
                  streamCallback(parsed.content);
                }
              } catch {
                // Skip unparseable lines
              }
            }
          }
        });
        
        response.data.on('end', () => {
          resolve(fullResponse || 'I processed your request.');
        });
        
        response.data.on('error', (err: Error) => {
          reject(err);
        });
      });
    } catch (error) {
      if (axios.isAxiosError(error) && error.code === 'ECONNREFUSED') {
        console.error('❌ ai-service streaming endpoint not reachable');
      }
      throw error;
    }
  }
  
  /**
   * Get conversation history (now returns empty - ai-service manages its own sessions)
   */
  async getConversationHistory(sessionId: string): Promise<ChatMessage[]> {
    // ai-service stores chat sessions in PostgreSQL via ai_chat_sessions table
    // This method is kept for interface compatibility
    return [];
  }
  
  /**
   * Generate error response when ai-service is unreachable
   */
  private generateErrorResponse(): string {
    return `I apologize, but I'm having trouble connecting to the AI service right now. Please try using the [AI Chat](/ai-chat) page directly, or try again in a moment.\n\n[Open AI Chat](/ai-chat)`;
  }
}
