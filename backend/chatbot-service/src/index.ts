import express, { Request, Response } from 'express';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { CareerPilotChatbot } from './services/chatbotService';
import { getSuggestedPrompts, getPromptById, fillPromptTemplate } from './data/promptTemplates';
import { ChatContext, StudentProfile } from './types';
import rateLimit from 'express-rate-limit';
import axios from 'axios';

// Load environment variables
dotenv.config();

const app = express();
const httpServer = createServer(app);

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

// Socket.io setup with CORS
const io = new SocketServer(httpServer, {
  cors: {
    origin: '*', // Allow all origins for development
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: '*', // Allow all origins for development
  credentials: true,
}));
app.use(express.json());

// Rate limiting
const chatRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // 50 requests per window
  message: 'Too many chat requests. Please try again later.',
});

// Initialize chatbot service
const chatbot = new CareerPilotChatbot();

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'careerpilot-chatbot',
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
const PORT = Number(process.env.PORT) || 3006;

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log('🚀 CareerPilot Chatbot Service Started!');
  console.log(`📍 Port: ${PORT}`);
  console.log(`🌐 HTTP API: http://localhost:${PORT}`);
  console.log(`⚡ WebSocket: ws://localhost:${PORT}`);
  console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🎯 Frontend CORS: ${process.env.FRONTEND_URL || 'http://localhost:3001'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, closing server...');
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
