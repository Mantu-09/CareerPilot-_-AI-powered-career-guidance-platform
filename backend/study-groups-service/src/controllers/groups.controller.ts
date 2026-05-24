import { Request, Response } from 'express';
import { Server as SocketServer } from 'socket.io';
import StudyGroup from '../models/StudyGroup.model';
import StudyGroupMember from '../models/StudyGroupMember.model';

// Singleton io reference so controller can emit
let _io: SocketServer;
export function setIo(io: SocketServer) { _io = io; }

// Generate short unique invite code e.g. "JEE2024X"
function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export class GroupsController {

  /** POST /api/groups/create */
  async create(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;
      const userName = (req as any).user?.name || (req as any).user?.email?.split('@')[0] || 'Host';
      const { paperId, name, language = 'en', durationMinutes = 60, scheduledAt } = req.body;

      if (!paperId) return res.status(400).json({ success: false, message: 'paperId is required' });
      if (!durationMinutes || durationMinutes < 5) {
        return res.status(400).json({ success: false, message: 'durationMinutes must be >= 5' });
      }

      // Generate unique invite code
      let inviteCode = generateInviteCode();
      let attempts = 0;
      while (attempts < 10) {
        const exists = await StudyGroup.findOne({ where: { inviteCode } });
        if (!exists) break;
        inviteCode = generateInviteCode();
        attempts++;
      }

      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24); // auto-expire after 24h if nobody joins

      const group = await StudyGroup.create({
        name: name || `Study Group ${inviteCode}`,
        createdBy: userId,
        paperId,
        inviteCode,
        language,
        durationMinutes,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        status: 'waiting',
        maxMembers: 10,
        expiresAt,
      });

      // Auto-add creator as first member
      await StudyGroupMember.create({
        groupId: group.id,
        userId,
        userName,
        status: 'joined',
      });

      return res.status(201).json({
        success: true,
        data: {
          group,
          inviteCode,
          joinUrl: `https://careerpilot.software/join/${inviteCode}`,
          shareMessage: `Join my practice challenge on CareerPilot! Code: ${inviteCode} 🎯\nhttps://careerpilot.software/join/${inviteCode}`,
        },
      });
    } catch (err: any) {
      console.error('[groups] create error:', err.message);
      return res.status(500).json({ success: false, message: 'Failed to create group' });
    }
  }

  /** POST /api/groups/join */
  async join(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;
      const userName = (req as any).user?.name || (req as any).user?.email?.split('@')[0] || 'Student';
      const { inviteCode } = req.body;

      if (!inviteCode) return res.status(400).json({ success: false, message: 'inviteCode is required' });

      const group = await StudyGroup.findOne({
        where: { inviteCode: inviteCode.toUpperCase() },
        include: [{ model: StudyGroupMember, as: 'members' }],
      });

      if (!group) return res.status(404).json({ success: false, message: 'Group not found. Check the invite code.' });
      if (group.status === 'completed') return res.status(400).json({ success: false, message: 'This challenge has already ended.' });
      if (group.status === 'active') return res.status(400).json({ success: false, message: 'This challenge is already in progress.' });

      const members = (group as any).members as StudyGroupMember[];
      if (members.length >= group.maxMembers) {
        return res.status(400).json({ success: false, message: `Group is full (max ${group.maxMembers} members).` });
      }

      // Idempotent — if already a member, just return group
      const existing = members.find(m => m.userId === userId);
      if (existing) {
        return res.json({ success: true, data: { group, alreadyMember: true } });
      }

      await StudyGroupMember.create({ groupId: group.id, userId, userName, status: 'joined' });

      // Notify others in the group room
      if (_io) {
        _io.to(`group_${group.id}`).emit('member_joined', { userId, name: userName, membersCount: members.length + 1 });
      }

      return res.json({ success: true, data: { group, alreadyMember: false } });
    } catch (err: any) {
      console.error('[groups] join error:', err.message);
      return res.status(500).json({ success: false, message: 'Failed to join group' });
    }
  }

  /** GET /api/groups/my */
  async myGroups(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;
      const memberships = await StudyGroupMember.findAll({
        where: { userId },
        include: [{ model: StudyGroup, as: 'group' }],
        order: [['joinedAt', 'DESC']],
        limit: 20,
      });
      return res.json({ success: true, data: memberships.map(m => (m as any).group) });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to get groups' });
    }
  }

  /** GET /api/groups/:id */
  async getGroup(req: Request, res: Response) {
    try {
      const group = await StudyGroup.findByPk(req.params.id, {
        include: [{ model: StudyGroupMember, as: 'members', order: [['joinedAt', 'ASC']] }],
      });
      if (!group) return res.status(404).json({ success: false, message: 'Group not found' });
      return res.json({ success: true, data: group });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to get group' });
    }
  }

  /** GET /api/groups/invite/:code — public, no auth needed */
  async getByInviteCode(req: Request, res: Response) {
    try {
      const group = await StudyGroup.findOne({
        where: { inviteCode: req.params.code.toUpperCase() },
        include: [{ model: StudyGroupMember, as: 'members' }],
      });
      if (!group) return res.status(404).json({ success: false, message: 'Invalid invite code' });

      // Return safe subset (no DB IDs leaked to public)
      const members = (group as any).members as StudyGroupMember[];
      return res.json({
        success: true,
        data: {
          id: group.id,
          name: group.name,
          inviteCode: group.inviteCode,
          language: group.language,
          durationMinutes: group.durationMinutes,
          status: group.status,
          memberCount: members.length,
          maxMembers: group.maxMembers,
          paperId: group.paperId,
          scheduledAt: group.scheduledAt,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to get group info' });
    }
  }

  /** POST /api/groups/:id/start — creator starts the exam */
  async start(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;
      const group = await StudyGroup.findByPk(req.params.id, {
        include: [{ model: StudyGroupMember, as: 'members' }],
      });

      if (!group) return res.status(404).json({ success: false, message: 'Group not found' });
      if (group.createdBy !== userId) return res.status(403).json({ success: false, message: 'Only the group creator can start the exam' });
      if (group.status !== 'waiting') return res.status(400).json({ success: false, message: `Group is already ${group.status}` });

      const members = (group as any).members as StudyGroupMember[];
      if (members.length < 1) return res.status(400).json({ success: false, message: 'At least 1 member needed to start' });

      await group.update({ status: 'active' });

      if (_io) {
        _io.to(`group_${group.id}`).emit('exam_started', {
          groupId: group.id,
          paperId: group.paperId,
          language: group.language,
          durationMinutes: group.durationMinutes,
          startedAt: new Date().toISOString(),
        });
      }

      return res.json({ success: true, data: { started: true, group } });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to start group exam' });
    }
  }

  /** POST /api/groups/:id/submit — member submits score */
  async submitScore(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;
      const { score, totalMarks, attemptId } = req.body;

      const member = await StudyGroupMember.findOne({ where: { groupId: req.params.id, userId } });
      if (!member) return res.status(404).json({ success: false, message: 'Not a member of this group' });

      const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100 * 100) / 100 : 0;
      await member.update({ score: percentage, status: 'submitted', attemptId: attemptId || null });

      // Rebuild leaderboard
      const allMembers = await StudyGroupMember.findAll({
        where: { groupId: req.params.id, status: 'submitted' },
        order: [['score', 'DESC']],
      });

      // Assign ranks
      for (let i = 0; i < allMembers.length; i++) {
        await allMembers[i].update({ rank: i + 1 });
      }

      const myRank = allMembers.findIndex(m => m.userId === userId) + 1;
      const userName = (req as any).user?.name || 'Student';

      if (_io) {
        _io.to(`group_${req.params.id}`).emit('member_submitted', {
          userId,
          name: userName,
          score: percentage,
          rank: myRank,
          submittedAt: new Date().toISOString(),
        });

        // Push full leaderboard
        _io.to(`group_${req.params.id}`).emit('leaderboard_update', allMembers.map((m, i) => ({
          userId: m.userId,
          name: m.userName,
          score: m.score,
          rank: i + 1,
          status: m.status,
        })));
      }

      return res.json({ success: true, data: { rank: myRank, score: percentage } });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to submit score' });
    }
  }

  /** GET /api/groups/:id/leaderboard */
  async leaderboard(req: Request, res: Response) {
    try {
      const members = await StudyGroupMember.findAll({
        where: { groupId: req.params.id },
        order: [['score', 'DESC'], ['joinedAt', 'ASC']],
      });

      const group = await StudyGroup.findByPk(req.params.id);
      if (!group) return res.status(404).json({ success: false, message: 'Group not found' });

      // Check if all submitted → mark completed
      const submittedCount = members.filter(m => m.status === 'submitted').length;
      if (submittedCount === members.length && members.length > 0 && group.status === 'active') {
        await group.update({ status: 'completed' });
      }

      return res.json({
        success: true,
        data: {
          group,
          leaderboard: members.map((m, i) => ({
            userId: m.userId,
            name: m.userName,
            score: m.score,
            rank: m.status === 'submitted' ? (i + 1) : null,
            status: m.status,
            joinedAt: m.joinedAt,
          })),
          submittedCount,
          totalMembers: members.length,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: 'Failed to get leaderboard' });
    }
  }
}

export default new GroupsController();
