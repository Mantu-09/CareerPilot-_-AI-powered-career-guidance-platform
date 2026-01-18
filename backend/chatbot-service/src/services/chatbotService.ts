import { ChatMessage, ChatContext, IntentResult, StudentProfile } from '../types';
import { RAGDocumentProcessor } from './rag/documentProcessor';
import { getSystemPromptWithContext } from '../config/systemPrompt';
import Redis from 'ioredis';

/**
 * Intent Detection Service
 * Analyzes user messages to determine intent and extract keywords
 */
export class IntentDetector {
  /**
   * Detect user intent from message
   */
  detectIntent(message: string): IntentResult {
    const keywords = message.toLowerCase();
    
    // Career-related keywords
    if (this.matchesKeywords(keywords, ['career', 'confused', 'what should i', 'future', 'profession'])) {
      return { 
        category: 'career', 
        keywords: ['career', 'guidance'],
        confidence: 0.85 
      };
    }
    
    // College-related keywords
    if (this.matchesKeywords(keywords, ['college', 'university', 'admission', 'cutoff', 'placement'])) {
      return { 
        category: 'college', 
        keywords: ['college', 'admission'],
        confidence: 0.9 
      };
    }
    
    // Exam preparation keywords
    if (this.matchesKeywords(keywords, ['exam', 'preparation', 'study', 'jee', 'neet', 'cat', 'gate'])) {
      return { 
        category: 'exam', 
        keywords: ['exam', 'preparation'],
        confidence: 0.85 
      };
    }
    
    // Coaching institute keywords
    if (this.matchesKeywords(keywords, ['coaching', 'institute', 'classes', 'tuition', 'teacher'])) {
      return { 
        category: 'coaching', 
        keywords: ['coaching', 'institute'],
        confidence: 0.8 
      };
    }
    
    // Stream selection keywords
    if (this.matchesKeywords(keywords, ['stream', 'science', 'commerce', 'arts', 'pcm', 'pcb', 'subject'])) {
      return { 
        category: 'stream', 
        keywords: ['stream', 'subject'],
        confidence: 0.85 
      };
    }
    
    // Financial/Scholarship keywords
    if (this.matchesKeywords(keywords, ['scholarship', 'loan', 'financial', 'fees', 'cost', 'expensive'])) {
      return { 
        category: 'financial', 
        keywords: ['scholarship', 'financial'],
        confidence: 0.8 
      };
    }
    
    // Internship/Job keywords
    if (this.matchesKeywords(keywords, ['internship', 'job', 'placement', 'work', 'employment'])) {
      return { 
        category: 'application', 
        keywords: ['internship', 'job'],
        confidence: 0.8 
      };
    }
    
    // Default to general
    return { 
      category: 'general', 
      keywords: [],
      confidence: 0.5 
    };
  }
  
  private matchesKeywords(text: string, keywords: string[]): boolean {
    return keywords.some(keyword => text.includes(keyword));
  }
}

/**
 * Career Pilot Chatbot Service
 * Main service that orchestrates RAG, LLM, and conversation management
 */
export class CareerPilotChatbot {
  private ragProcessor: RAGDocumentProcessor | null;
  private intentDetector: IntentDetector;
  private redis: Redis | null;
  
  constructor() {
    // Initialize RAG only if Pinecone API key is available
    try {
      this.ragProcessor = process.env.PINECONE_API_KEY ? new RAGDocumentProcessor() : null;
    } catch (error) {
      console.warn('⚠️ RAG processor initialization failed. Running without RAG.', error);
      this.ragProcessor = null;
    }
    
    this.intentDetector = new IntentDetector();
    
    // Initialize Redis only if available
    this.redis = null;
    /*
    try {
      this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
        maxRetriesPerRequest: 1,
        retryStrategy: (times) => {
          if (times > 3) {
            return null; // Stop retrying after 3 attempts
          }
          return Math.min(times * 50, 2000);
        }
      });
      
      this.redis.on('error', (err) => {
        if (this.redis) {
          console.warn('⚠️ Redis connection failed. Switching to in-memory storage.');
          this.redis.disconnect();
          this.redis = null;
        }
      });
    } catch (error) {
      console.warn('⚠️ Redis initialization failed. Using in-memory storage.', error);
      this.redis = null;
    }
    */
  }
  
  /**
   * Main chat method - processes user message and generates response
   * Note: This is a simplified version that uses OpenAI API directly
   * For production, integrate with LangChain for better memory management
   */
  async chat(
    userMessage: string,
    context: ChatContext,
    streamCallback?: (chunk: string) => void
  ): Promise<string> {
    try {
      console.log(`💬 Processing message from user ${context.userId}`);
      
      // Step 1: Detect user intent
      const intent = this.intentDetector.detectIntent(userMessage);
      console.log(`🎯 Detected intent: ${intent.category} (confidence: ${intent.confidence})`);
      
      // Step 2: Retrieve relevant context from RAG
      let ragContext: string[] = [];
      if (this.ragProcessor) {
        try {
          ragContext = await this.ragProcessor.retrieveContext(
            userMessage,
            {
              category: intent.category,
              region: this.getRegionFromState(context.studentProfile?.state),
            },
            5
          );
          console.log(`📚 Retrieved ${ragContext.length} knowledge chunks`);
        } catch (error) {
          console.warn('⚠️ RAG retrieval failed, continuing without context', error);
        }
      }
      
      // Step 3: Format student profile data
      const profileData = this.formatProfileData(context.studentProfile);
      
      // Step 4: Build conversation history
      const conversationHistory = this.formatConversationHistory(context.conversationHistory);
      
      // Step 5: Construct enhanced prompt
      const systemPrompt = getSystemPromptWithContext({
        conversationHistory,
        profileData,
        ragContext: ragContext.join('\n\n---\n\n'),
        userType: context.userType,
      });
      
      // Step 6: Call OpenAI API
      const response = await this.generateResponse(
        systemPrompt,
        userMessage,
        streamCallback
      );
      
      // Step 7: Post-process response
      const processedResponse = this.postProcessResponse(response, context);
      
      // Step 8: Store conversation in Redis
      await this.storeMessage(context.sessionId, {
        id: this.generateMessageId(),
        role: 'user',
        content: userMessage,
        timestamp: new Date(),
      });
      
      await this.storeMessage(context.sessionId, {
        id: this.generateMessageId(),
        role: 'assistant',
        content: processedResponse,
        timestamp: new Date(),
        metadata: {
          intent: intent.category,
          ragChunksUsed: ragContext.length,
          confidence: intent.confidence,
        },
      });
      
      return processedResponse;
      
    } catch (error) {
      console.error('❌ Chatbot error:', error);
      return this.generateErrorResponse();
    }
  }
  
  /**
   * Generate response using simulated AI logic (Rule-based + Contextual)
   */
  private async generateResponse(
    systemPrompt: string,
    userMessage: string,
    streamCallback?: (chunk: string) => void
  ): Promise<string> {
    // Simulate "thinking" delay
    await this.delay(300);

    let responseText = "";
    const lowerMsg = userMessage.toLowerCase();

    // 1. Handle Greetings & Personal Identity
    if (lowerMsg.match(/^(hi|hello|hey|greetings)/)) {
      if (lowerMsg.includes("mantu")) {
        responseText = "Hello Mantu! It's great to see you again. I'm ready to help you navigate your career path. What's on your mind today? Are you looking for college information or career advice?";
      } else {
        responseText = "Hello! I'm your AI Career Pilot. I'm here to help you make the best career decisions. To get started, could you tell me what class you are currently studying in?";
      }
    } 
    // 2. Handle Self-Identification
    else if (lowerMsg.includes("i am") || lowerMsg.includes("my name is")) {
        const nameMatch = userMessage.match(/(?:i am|my name is)\s+([a-zA-Z]+)/i);
        const name = nameMatch ? nameMatch[1] : "there";
        responseText = `Nice to meet you, ${name}! I'm excited to help you. What are you most interested in? For example, do you like Science, Arts, or maybe coding?`;
    }
    // 3. Handle Career/Stream Guidance
    else if (lowerMsg.includes("career") || lowerMsg.includes("future") || lowerMsg.includes("stream")) {
        responseText = "Choosing a career path is a big decision! To give you the best advice, I need to know a bit more about you. What subjects do you enjoy studying the most in school?";
    }
    // 4. Handle Subject Interests
    else if (lowerMsg.includes("science") || lowerMsg.includes("math") || lowerMsg.includes("physics")) {
        responseText = "That's fantastic! Students who love Science and Math often do well in Engineering, Research, or Architecture. Have you considered preparing for exams like JEE, or are you looking for other options?";
    }
    else if (lowerMsg.includes("biology") || lowerMsg.includes("doctor") || lowerMsg.includes("medical")) {
        responseText = "The medical field is noble and rewarding! Besides becoming a doctor (MBBS), there are great options like Biotechnology, Pharmacy, or Psychology. Are you planning to take the NEET exam?";
    }
    else if (lowerMsg.includes("coding") || lowerMsg.includes("computer") || lowerMsg.includes("programming")) {
        responseText = "Coding is a skill of the future! You might enjoy Computer Science Engineering (CSE) or a BCA degree. Have you tried building any apps or websites, or are you just getting started?";
    }
    else if (lowerMsg.includes("arts") || lowerMsg.includes("history") || lowerMsg.includes("literature")) {
        responseText = "Arts and Humanities open doors to creative careers like Journalism, Law, Design, and Civil Services. Do any of these sound interesting to you?";
    }
    else if (lowerMsg.includes("commerce") || lowerMsg.includes("business") || lowerMsg.includes("account")) {
        responseText = "Commerce is the backbone of the economy! You could look into CA, CS, BBA, or Economics. Are you interested in running your own business someday?";
    }
    // 5. Handle College Queries
    else if (lowerMsg.includes("college") || lowerMsg.includes("university") || lowerMsg.includes("admission")) {
        responseText = "I can definitely help you find the right college. What is your preferred location? For example, are you looking for colleges in Delhi, Mumbai, or Bangalore?";
    }
    // 6. Handle Location Responses
    else if (lowerMsg.includes("delhi") || lowerMsg.includes("mumbai") || lowerMsg.includes("bangalore") || lowerMsg.includes("pune")) {
        responseText = `Great choice! ${userMessage} has some excellent educational hubs. What is your budget range for fees? This will help me narrow down the best options for you.`;
    }
    // 7. Handle Exam Queries
    else if (lowerMsg.includes("exam") || lowerMsg.includes("jee") || lowerMsg.includes("neet") || lowerMsg.includes("cat")) {
        responseText = "Competitive exams require focused preparation. We have resources to help you with that! Would you like to take a quick mock test or see the syllabus for this exam?";
    }
    // 8. Handle "How are you" / Small Talk
    else if (lowerMsg.includes("how are you")) {
        responseText = "I'm functioning perfectly and ready to help you! How are you feeling about your studies today? Stressed, excited, or just exploring?";
    }
    // 9. Default / Fallback with Proactive Questioning
    else {
        responseText = "I understand. That's an interesting point. To help you better, could you tell me more about your specific goals? For instance, are you looking for a job immediately after college, or do you plan to study further?";
    }

    // Simulated streaming
    if (streamCallback) {
      const words = responseText.split(' ');
      
      let response = '';
      for (const word of words) {
        response += word + ' ';
        streamCallback(word + ' ');
        await this.delay(50); // Typing effect
      }
      
      return response.trim();
    }
    
    return responseText;
  }
  
  /**
   * Format student profile for context injection
   */
  private formatProfileData(profile?: StudentProfile): string {
    if (!profile) return 'No student profile available yet. Please complete your profile for personalized guidance.';
    
    return `
Student Profile:
- Name: ${profile.name}
- Class/Year: ${profile.currentClass}
- Location: ${profile.city}, ${profile.state}
- Academic Performance: ${profile.academicPercentage || 'Not specified'}%
- Strong Subjects: ${profile.strongSubjects?.join(', ') || 'Not specified'}
- Interests: ${profile.interests?.join(', ') || 'Not specified'}
- Career Goals: ${profile.careerGoals || 'Exploring options'}
- Budget Range: ${profile.budgetRange || 'Not specified'}
- Category: ${profile.category || 'General'}
- Assessment Completed: ${profile.assessmentCompleted ? 'Yes' : 'No'}
    `.trim();
  }
  
  /**
   * Format conversation history
   */
  private formatConversationHistory(history: ChatMessage[]): string {
    if (!history || history.length === 0) {
      return 'This is the start of the conversation.';
    }
    
    // Get last 10 messages
    const recentHistory = history.slice(-10);
    
    return recentHistory
      .map(msg => {
        const role = msg.role === 'user' ? 'Student' : 'AI Career Pilot';
        return `${role}: ${msg.content}`;
      })
      .join('\n\n');
  }
  
  /**
   * Post-process AI response to inject action buttons
   */
  private postProcessResponse(response: string, context: ChatContext): string {
    let processed = response;
    
    // Replace action syntax with HTML buttons
    processed = processed.replace(
      /\[([^\]]+)\]\(action:([^\)]+)\)/g,
      (match, text, action) => {
        return `<button class="action-btn" data-action="${action}">${text}</button>`;
      }
    );
    
    return processed;
  }
  
  /**
   * Get region from state name
   */
  private getRegionFromState(state?: string): string | undefined {
    if (!state) return undefined;
    
    const northStates = ['delhi', 'punjab', 'haryana', 'uttar pradesh', 'himachal pradesh', 'jammu', 'uttarakhand'];
    const southStates = ['karnataka', 'kerala', 'tamil nadu', 'andhra pradesh', 'telangana'];
    const eastStates = ['west bengal', 'odisha', 'bihar', 'jharkhand'];
    const westStates = ['maharashtra', 'gujarat', 'rajasthan', 'goa'];
    
    const stateLower = state.toLowerCase();
    
    if (northStates.some(s => stateLower.includes(s))) return 'north';
    if (southStates.some(s => stateLower.includes(s))) return 'south';
    if (eastStates.some(s => stateLower.includes(s))) return 'east';
    if (westStates.some(s => stateLower.includes(s))) return 'west';
    
    return 'all';
  }
  
  /**
   * Store message in Redis
   */
  private async storeMessage(sessionId: string, message: ChatMessage): Promise<void> {
    if (!this.redis) return;
    
    try {
      const key = `chat:${sessionId}`;
      await this.redis.rpush(key, JSON.stringify(message));
      await this.redis.expire(key, 86400); // 24 hour expiry
    } catch (error) {
      console.warn('⚠️ Failed to store message in Redis', error);
    }
  }
  
  /**
   * Get conversation history from Redis
   */
  async getConversationHistory(sessionId: string): Promise<ChatMessage[]> {
    if (!this.redis) return [];
    
    try {
      const key = `chat:${sessionId}`;
      const messages = await this.redis.lrange(key, 0, -1);
      return messages.map(msg => JSON.parse(msg));
    } catch (error) {
      console.warn('⚠️ Failed to retrieve conversation history', error);
      return [];
    }
  }
  
  /**
   * Generate unique message ID
   */
  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  /**
   * Generate error response
   */
  private generateErrorResponse(): string {
    return `I apologize, but I'm having trouble processing your request right now. This might be a temporary issue. Please try again, or if the problem persists, let me connect you with our support team.\n\n[Talk to Expert](action:connect-counselor)`;
  }
  
  /**
   * Utility: delay function
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
