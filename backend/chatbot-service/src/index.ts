import express, { Request, Response } from 'express';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { CareerPilotChatbot } from './services/chatbotService';
import { getSuggestedPrompts, getPromptById, fillPromptTemplate } from './data/promptTemplates';
import { ChatContext } from './types';
import rateLimit from 'express-rate-limit';

// Load environment variables
dotenv.config();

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
    
    if (!message || !userId || !sessionId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: message, userId, sessionId',
      });
    }
    
    // TODO: Fetch student profile from database
    const studentProfile = undefined;
    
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
  }) => {
    try {
      console.log(`📨 Received message from ${data.userId}: ${data.message.substring(0, 50)}...`);
      
      // TODO: Fetch student profile from database
      const studentProfile = undefined;
      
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
      
      // TODO: Fetch user data to fill template
      const userData = {
        student_class: '10',
        interests: 'Science, Technology',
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
