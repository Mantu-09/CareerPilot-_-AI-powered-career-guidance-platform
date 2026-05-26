import express, { Request, Response } from 'express';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import path from 'path';
import rateLimit from 'express-rate-limit';
import { CareerPilotChatbot } from './services/chatbotService';
import { getSuggestedPrompts, getPromptById, fillPromptTemplate } from './data/promptTemplates';
import { ChatContext, StudentProfile } from './types';
import axios from 'axios';

// Load env from backend root
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
const ALLOWED_ORIGINS = isProduction
  ? (process.env.CORS_ORIGIN?.split(',').map(o => o.trim()) || [])
  : ['http://localhost:3000', 'http://localhost:5173'];

// Auth service URL for fetching student profiles
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';

/**
 * Fetch student profile from auth service for RAG context
 */
async function fetchStudentProfile(userId: string, authToken?: string): Promise<StudentProfile | undefined> {
  try {
    if (!authToken) {
      console.log('No auth token provided, skipping profile fetch');
      return undefined;
    }

    const response = await axios.get(`${AUTH_SERVICE_URL}/api/v1/profile/ai-context`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      timeout: 5000
    });

    if (response.data.success && response.data.data) {
      const profileData = response.data.data;
      
      // Map the profile data to StudentProfile interface
      const studentProfile: StudentProfile = {
        id: userId,
        name: profileData.fullName || profileData.firstName || 'Student',
        email: profileData.email || '',
        phone: profileData.phone,
        currentClass: mapEducationLevel(profileData.educationLevel),
        academicPercentage: profileData.percentage12th || profileData.percentageGraduation,
        strongSubjects: profileData.strongSubjects || [],
        favoriteSubjects: profileData.strongSubjects || [],
        careerGoals: profileData.careerGoals,
        interests: profileData.hobbiesInterests || [],
        personalityTraits: profileData.personalityType ? [profileData.personalityType] : [],
        assessmentCompleted: profileData.assessmentHistory?.length > 0,
        hollandCode: profileData.hollandCode,
        bigFiveScores: profileData.bigFiveScores,
        aptitudeScores: profileData.aptitudeScores,
        city: profileData.city || '',
        state: profileData.state || '',
        pincode: profileData.pincode,
        category: profileData.category,
        budgetRange: profileData.budgetForEducation,
        financialCategory: mapFinancialCategory(profileData.budgetForEducation),
        recentSearches: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      console.log(`✅ Fetched student profile for RAG context: ${studentProfile.name}`);
      return studentProfile;
    }

    return undefined;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('Error fetching student profile:', error.message);
    } else {
      console.error('Error fetching student profile:', error);
    }
    return undefined;
  }
}

/**
 * Map education level string to the expected format
 */
function mapEducationLevel(level?: string): '10' | '11' | '12' | 'graduation' | 'postgraduation' {
  if (!level) return '10';
  const levelLower = level.toLowerCase();
  if (levelLower.includes('10')) return '10';
  if (levelLower.includes('11')) return '11';
  if (levelLower.includes('12')) return '12';
  if (levelLower.includes('grad') || levelLower.includes('ug')) return 'graduation';
  if (levelLower.includes('post') || levelLower.includes('pg') || levelLower.includes('master')) return 'postgraduation';
  return '10';
}

/**
 * Map budget to financial category
 */
function mapFinancialCategory(budget?: string): 'low' | 'medium' | 'high' {
  if (!budget) return 'medium';
  const budgetLower = budget.toLowerCase();
  if (budgetLower.includes('less') || budgetLower.includes('low') || budgetLower.includes('<')) return 'low';
  if (budgetLower.includes('high') || budgetLower.includes('>10') || budgetLower.includes('unlimited')) return 'high';
  return 'medium';
}

const app = express();
const httpServer = createServer(app);

// Socket.io setup with strict CORS
const io = new SocketServer(httpServer, {
  cors: {
    origin: isProduction ? ALLOWED_ORIGINS : true,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

// ─── Production Security ──────────────────────────────────────────────────────
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  frameguard: { action: 'deny' },
  contentSecurityPolicy: isProduction ? undefined : false,
}));
app.use(cors({
  origin: isProduction ? ALLOWED_ORIGINS : true,
  credentials: true,
  maxAge: 86400,
}));
app.use(compression({ level: 6, threshold: 1024 }));
app.use(express.json({ limit: '1mb' }));

// Security attack detection + auth failure logging (covers XSS, SQLi, path traversal, etc.)
// Must be imported directly since chatbot-service doesn't use applySecurityMiddleware
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { securityLogger } = require('../../shared/src/middleware/securityLogger');
  app.use(securityLogger);
} catch {
  console.warn('[chatbot-service] securityLogger not available — skipping');
}


const chatRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many chat requests. Please try again later.' },
  skip: (req) => req.path === '/health',
});

// Initialize chatbot service
const chatbot = new CareerPilotChatbot();

// AI Service URL for proxying
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:3013';

// Health check endpoint
app.get('/health', async (req: Request, res: Response) => {
  let aiServiceStatus = 'unknown';
  try {
    const aiHealth = await axios.get(`${AI_SERVICE_URL}/health`, { timeout: 3000 });
    aiServiceStatus = aiHealth.data?.status || 'ok';
  } catch {
    aiServiceStatus = 'unreachable';
  }
  
  res.json({
    status: 'ok',
    service: 'careerpilot-chatbot',
    mode: 'proxy-to-ai-service',
    aiService: { url: AI_SERVICE_URL, status: aiServiceStatus },
    deprecation: 'This service now proxies to ai-service (port 3013). Use ai-service directly for new integrations.',
    timestamp: new Date().toISOString(),
  });
});

// Get suggested prompts endpoint
app.get('/api/v1/chat/suggested-prompts', async (req: Request, res: Response) => {
  try {
    const { userId, userType, studentClass, hasCompletedAssessment } = req.query;
    
    const prompts = getSuggestedPrompts({
      userType: (userType as 'student' | 'parent') || 'student',
      studentClass: studentClass as string,
      hasCompletedAssessment: hasCompletedAssessment === 'true',
      recentSearches: [],
    });
    
    res.json({
      success: true,
      prompts: prompts.map(p => ({
        id: p.id,
        displayText: p.displayText,
        category: p.category,
        tags: p.tags,
      })),
    });
  } catch (error) {
    console.error('Error fetching prompts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch suggested prompts',
    });
  }
});

// HTTP endpoint for non-streaming chat (optional)
app.post('/api/v1/chat/message', chatRateLimiter, async (req: Request, res: Response) => {
  try {
    const { message, userId, sessionId, userType } = req.body;
    const authToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (!message || !userId || !sessionId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: message, userId, sessionId',
      });
    }
    
    // Fetch student profile for personalized RAG context
    const studentProfile = await fetchStudentProfile(userId, authToken);
    
    const context: ChatContext = {
      userId,
      sessionId,
      userType: userType || 'student',
      studentProfile,
      conversationHistory: await chatbot.getConversationHistory(sessionId),
    };
    
    const response = await chatbot.chat(message, context);
    
    res.json({
      success: true,
      response,
      sessionId,
      timestamp: new Date(),
    });
    
  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process chat message',
    });
  }
});

// Socket.io connection handler
io.on('connection', (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);
  
  // Handle chat message
  socket.on('chat:message', async (data: {
    message: string;
    userId: string;
    sessionId: string;
    userType: 'student' | 'parent';
    authToken?: string;
  }) => {
    try {
      console.log(`📨 Received message from ${data.userId}: ${data.message.substring(0, 50)}...`);
      
      // Fetch student profile for personalized RAG context
      const studentProfile = await fetchStudentProfile(data.userId, data.authToken);
      
      // Build chat context
      const context: ChatContext = {
        userId: data.userId,
        sessionId: data.sessionId,
        userType: data.userType,
        studentProfile,
        conversationHistory: await chatbot.getConversationHistory(data.sessionId),
      };
      
      // Generate response with streaming
      let responseText = '';
      
      await chatbot.chat(
        data.message,
        context,
        (chunk: string) => {
          // Stream each chunk back to client
          responseText += chunk;
          socket.emit('chat:stream', { 
            chunk, 
            sessionId: data.sessionId 
          });
        }
      );
      
      // Send complete response signal
      socket.emit('chat:response', {
        message: responseText,
        sessionId: data.sessionId,
        timestamp: new Date(),
      });
      
    } catch (error) {
      console.error('❌ Chat error:', error);
      socket.emit('chat:error', {
        error: 'Failed to process message',
        sessionId: data.sessionId,
      });
    }
  });
  
  // Handle predefined prompt selection
  socket.on('chat:prompt-selected', async (data: {
    promptId: string;
    userId: string;
    sessionId: string;
    authToken?: string;
  }) => {
    try {
      const prompt = getPromptById(data.promptId);
      
      if (!prompt) {
        socket.emit('chat:error', {
          error: 'Prompt not found',
          sessionId: data.sessionId,
        });
        return;
      }
      
      // Fetch student profile to fill template with personalized data
      const studentProfile = await fetchStudentProfile(data.userId, data.authToken);
      
      const userData = {
        student_class: studentProfile?.currentClass || '10',
        interests: studentProfile?.interests?.join(', ') || 'Science, Technology',
        career_goals: studentProfile?.careerGoals || '',
        strong_subjects: studentProfile?.strongSubjects?.join(', ') || '',
        name: studentProfile?.name || 'Student',
        city: studentProfile?.city || '',
        state: studentProfile?.state || '',
        // Add more fields as needed
      };
      
      const filledPrompt = fillPromptTemplate(prompt, userData);
      
      // Trigger chat message with filled prompt
      socket.emit('chat:prompt-filled', {
        message: filledPrompt,
        sessionId: data.sessionId,
      });
      
    } catch (error) {
      console.error('❌ Prompt selection error:', error);
      socket.emit('chat:error', {
        error: 'Failed to process prompt',
        sessionId: data.sessionId,
      });
    }
  });
  
  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// Start server
const PORT = Number(process.env.CHATBOT_SERVICE_PORT || process.env.PORT) || 3011;

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Chatbot Service running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
});

// Graceful shutdown
const shutdown = (signal: string) => {
  console.log(`${signal} received. Shutting down...`);
  io.close();
  httpServer.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000);
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('uncaughtException', (err) => { console.error('UNCAUGHT:', err); process.exit(1); });
process.on('unhandledRejection', (reason) => { console.error('UNHANDLED:', reason); process.exit(1); });
