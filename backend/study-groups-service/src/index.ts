import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Server as SocketServer } from 'socket.io';
import { config } from './config/config';
import sequelize from './config/database';
import groupsRoutes from './routes/groups.routes';
import { setIo } from './controllers/groups.controller';
import StudyGroup from './models/StudyGroup.model';
import StudyGroupMember from './models/StudyGroupMember.model';

const app = express();
const httpServer = http.createServer(app);

// ── Socket.io ─────────────────────────────────────────────────────────────────
const io = new SocketServer(httpServer, {
  cors: {
    origin: config.corsOrigin.split(',').map(o => o.trim()),
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});
setIo(io);

io.on('connection', (socket) => {
  console.log(`[socket] client connected: ${socket.id}`);

  socket.on('join_group', (groupId: string) => {
    socket.join(`group_${groupId}`);
    console.log(`[socket] ${socket.id} joined room group_${groupId}`);
  });

  socket.on('leave_group', (groupId: string) => {
    socket.leave(`group_${groupId}`);
  });

  socket.on('chat_message', (data: { groupId: string; message: string; userName: string }) => {
    io.to(`group_${data.groupId}`).emit('chat_message', {
      userName: data.userName,
      message: data.message,
      timestamp: new Date().toISOString(),
    });
  });

  socket.on('disconnect', () => {
    console.log(`[socket] client disconnected: ${socket.id}`);
  });
});

// ── Middleware ─────────────────────────────────────────────────────────────────────────────────
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  frameguard: { action: 'deny' },
  noSniff: true,
  contentSecurityPolicy: config.nodeEnv === 'production' ? undefined : false,
}));
app.use(cors({
  origin: (origin, cb) => {
    const allowed = config.corsOrigin.split(',').map(o => o.trim());
    if (!origin || allowed.includes(origin) || config.nodeEnv !== 'production') cb(null, true);
    else cb(new Error('CORS'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/health',
}));

// ── Health check ───────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'healthy', service: 'study-groups-service', timestamp: new Date().toISOString() });
});

// ── Routes ─────────────────────────────────────────────────────────────────────
app.use('/api/groups', groupsRoutes);

// 404
app.use((_req, res) => res.status(404).json({ success: false, message: 'Not found' }));

// ── Start ──────────────────────────────────────────────────────────────────────
async function start() {
  try {
    await sequelize.authenticate();
    console.log('✅ DB connected');

    // Create tables if not exist
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS study_groups (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100),
        created_by UUID NOT NULL,
        paper_id UUID NOT NULL,
        invite_code VARCHAR(8) UNIQUE NOT NULL,
        language VARCHAR(2) DEFAULT 'en',
        scheduled_at TIMESTAMPTZ,
        duration_minutes INTEGER NOT NULL DEFAULT 60,
        status VARCHAR(20) DEFAULT 'waiting',
        max_members INTEGER DEFAULT 10,
        expires_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS study_group_members (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        group_id UUID NOT NULL REFERENCES study_groups(id) ON DELETE CASCADE,
        user_id UUID NOT NULL,
        user_name VARCHAR(100),
        attempt_id UUID,
        score FLOAT,
        rank INTEGER,
        status VARCHAR(20) DEFAULT 'joined',
        joined_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(group_id, user_id)
      );
    `);
    console.log('✅ Tables ensured');

    await sequelize.sync({ alter: false });

    httpServer.listen(config.port, '0.0.0.0', () => {
      console.log(`🚀 Study Groups Service running on port ${config.port}`);
      console.log(`🔌 Socket.io ready`);
    });
  } catch (err) {
    console.error('❌ Failed to start:', err);
    process.exit(1);
  }
}

start();

export { io };
