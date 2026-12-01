/**
 * Study Groups models and routes — embedded in auth-service.
 * Mount at: app.use('/api/groups', groupsRouter)
 */
import { Router, Request, Response, NextFunction } from 'express';
import { DataTypes, Model, Op } from 'sequelize';
import { sequelize } from '../config/database';
import jwt from 'jsonwebtoken';

// SECURITY: JWT_SECRET MUST be set via environment variable — no fallback.
// If this throws, set JWT_SECRET in your Render environment variables.
if (!process.env.JWT_SECRET) {
  console.error('[FATAL] JWT_SECRET environment variable is not set. Service cannot start securely.');
  process.exit(1);
}
const JWT_SECRET = process.env.JWT_SECRET;

// ─── Auth Middleware ───────────────────────────────────────────────────────────
const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ success: false, message: 'Authentication required' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    (req as any).user = { userId: decoded.userId || decoded.id || decoded.sub, role: decoded.role, email: decoded.email };
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

const optionalAuth = (req: Request, _res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      (req as any).user = { userId: decoded.userId || decoded.id || decoded.sub, role: decoded.role, email: decoded.email };
    } catch { /* optional */ }
  }
  next();
};

// ─── StudyGroup Model ─────────────────────────────────────────────────────────
class StudyGroup extends Model {
  declare id: string;
  declare name: string;
  declare description: string;
  declare paperId: string;
  declare creatorId: string;
  declare inviteCode: string;
  declare maxMembers: number;
  declare isActive: boolean;
  declare startedAt: Date;
  declare status: string;
}
StudyGroup.init({
  id:          { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name:        { type: DataTypes.STRING(200), allowNull: false },
  description: { type: DataTypes.TEXT },
  paperId:     { type: DataTypes.UUID },
  creatorId:   { type: DataTypes.UUID, allowNull: false },
  inviteCode:  { type: DataTypes.STRING(20), unique: true },
  maxMembers:  { type: DataTypes.INTEGER, defaultValue: 10 },
  isActive:    { type: DataTypes.BOOLEAN, defaultValue: true },
  startedAt:   { type: DataTypes.DATE },
  status:      { type: DataTypes.STRING(50), defaultValue: 'waiting' },
  createdAt:   { type: DataTypes.DATE, field: 'created_at' },
}, { sequelize, modelName: 'StudyGroup', tableName: 'study_groups', underscored: true, timestamps: false });

// ─── StudyGroupMember Model ───────────────────────────────────────────────────
class StudyGroupMember extends Model {
  declare id: string;
  declare groupId: string;
  declare userId: string;
  declare score: number;
  declare finishedAt: Date;
  declare role: string;
}
StudyGroupMember.init({
  id:         { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  groupId:    { type: DataTypes.UUID, allowNull: false },
  userId:     { type: DataTypes.UUID, allowNull: false },
  score:      { type: DataTypes.FLOAT, defaultValue: 0 },
  finishedAt: { type: DataTypes.DATE },
  role:       { type: DataTypes.STRING(50), defaultValue: 'member' },
}, { sequelize, modelName: 'StudyGroupMember', tableName: 'study_group_members', underscored: true, timestamps: false,
     indexes: [{ unique: true, fields: ['group_id', 'user_id'] }] });

// Associations
StudyGroup.hasMany(StudyGroupMember, { foreignKey: 'groupId', as: 'members' });
StudyGroupMember.belongsTo(StudyGroup, { foreignKey: 'groupId', as: 'group' });

// ─── Helper: generate invite code ─────────────────────────────────────────────
const generateCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isMissingGroupTableError(err: any): boolean {
  const code = err?.original?.code || err?.parent?.code || err?.code;
  return code === '42P01' || /does not exist|no such table/i.test(String(err?.message || ''));
}

// ─── Router ───────────────────────────────────────────────────────────────────
const router = Router();

// List active waiting public groups (prevents fall-through to /api/:id papers route)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const limitNum = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const groups = await StudyGroup.findAll({
      where: { isActive: true, status: 'waiting' },
      attributes: ['id', 'name', 'description', 'paperId', 'inviteCode', 'maxMembers', 'status', 'startedAt', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit: limitNum,
    });
    res.json({ success: true, data: groups });
  } catch (e: any) {
    if (isMissingGroupTableError(e)) {
      return res.json({ success: true, data: [] });
    }
    res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : e.message });
  }
});

// Create group
router.post('/create', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    let inviteCode = generateCode();
    // Ensure uniqueness
    while (await StudyGroup.findOne({ where: { inviteCode } })) { inviteCode = generateCode(); }
    const group = await StudyGroup.create({ ...req.body, creatorId: userId, inviteCode, status: 'waiting' });
    await StudyGroupMember.create({ groupId: (group as any).id, userId, role: 'host' });
    res.status(201).json({ success: true, data: { ...(group as any).toJSON(), inviteCode } });
  } catch (e: any) { res.status(400).json({ success: false, message: e.message }); }
});

// Join by invite code
router.post('/join', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { inviteCode } = req.body;
    if (!inviteCode) return res.status(400).json({ success: false, message: 'inviteCode required' });
    const group = await StudyGroup.findOne({ where: { inviteCode, isActive: true }, include: [{ model: StudyGroupMember, as: 'members' }] });
    if (!group) return res.status(404).json({ success: false, message: 'Group not found or inactive' });
    const members = (group as any).members || [];
    if (members.length >= (group as any).maxMembers) return res.status(400).json({ success: false, message: 'Group is full' });
    const [member] = await StudyGroupMember.findOrCreate({ where: { groupId: (group as any).id, userId }, defaults: { groupId: (group as any).id, userId, role: 'member' } });
    res.json({ success: true, data: { group, member } });
  } catch (e: any) { res.status(400).json({ success: false, message: e.message }); }
});

// My groups
router.get('/my', authenticate, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const memberships = await StudyGroupMember.findAll({ where: { userId } });
    const groupIds = memberships.map((m: any) => m.groupId);
    if (!groupIds.length) return res.json({ success: true, data: [] });
    const groups = await StudyGroup.findAll({
      where: { id: groupIds, isActive: true },
      include: [{ model: StudyGroupMember, as: 'members' }],
      order: [['createdAt','DESC']],
    });
    res.json({ success: true, data: groups });
  } catch (e: any) { res.status(500).json({ success: false, message: e.message }); }
});

// Get by invite code (public)
router.get('/invite/:code', optionalAuth, async (req, res) => {
  try {
    const group = await StudyGroup.findOne({
      where: { inviteCode: req.params.code, isActive: true },
      include: [{ model: StudyGroupMember, as: 'members' }],
    });
    if (!group) return res.status(404).json({ success: false, message: 'Group not found' });
    res.json({ success: true, data: group });
  } catch (e: any) { res.status(500).json({ success: false, message: e.message }); }
});

// Get group by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    if (!UUID_RE.test(String(req.params.id || ''))) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }
    const group = await StudyGroup.findOne({
      where: { id: req.params.id, isActive: true },
      include: [{ model: StudyGroupMember, as: 'members' }],
    });
    if (!group) return res.status(404).json({ success: false, message: 'Group not found' });
    res.json({ success: true, data: group });
  } catch (e: any) { res.status(500).json({ success: false, message: e.message }); }
});

// Start exam (host only)
router.post('/:id/start', authenticate, async (req, res) => {
  try {
    if (!UUID_RE.test(String(req.params.id || ''))) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }
    const userId = (req as any).user.userId;
    const group = await StudyGroup.findOne({ where: { id: req.params.id, creatorId: userId } });
    if (!group) return res.status(403).json({ success: false, message: 'Not the group host' });
    await group.update({ status: 'in_progress', startedAt: new Date() });
    res.json({ success: true, data: group });
  } catch (e: any) { res.status(500).json({ success: false, message: e.message }); }
});

// Submit score
router.post('/:id/submit', authenticate, async (req, res) => {
  try {
    if (!UUID_RE.test(String(req.params.id || ''))) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }
    const userId = (req as any).user.userId;
    const member = await StudyGroupMember.findOne({ where: { groupId: req.params.id, userId } });
    if (!member) return res.status(404).json({ success: false, message: 'Not a member' });
    await member.update({ score: req.body.score || 0, finishedAt: new Date() });
    res.json({ success: true, data: member });
  } catch (e: any) { res.status(500).json({ success: false, message: e.message }); }
});

// Leaderboard
router.get('/:id/leaderboard', authenticate, async (req, res) => {
  try {
    if (!UUID_RE.test(String(req.params.id || ''))) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }
    const members = await StudyGroupMember.findAll({
      where: { groupId: req.params.id },
      order: [['score','DESC'],['finishedAt','ASC']],
    });
    res.json({ success: true, data: members });
  } catch (e: any) { res.status(500).json({ success: false, message: e.message }); }
});

// Prevent unmatched /api/groups/* paths from falling through to /api/:id in papersRouter
router.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Group route not found' });
});

export { StudyGroup, StudyGroupMember };
export default router;
