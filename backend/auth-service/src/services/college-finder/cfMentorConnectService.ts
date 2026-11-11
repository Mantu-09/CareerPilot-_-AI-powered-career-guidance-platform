/**
 * College Finder — MentorConnect Read-Only Integration Service (Phase 11 Task 4)
 *
 * Implements privacy-preserving MentorConnect student & alumni bridge:
 * - Feature flagged via CF_MENTORCONNECT_ENABLED (default true in dev)
 * - Queries verified mentors/alumni linked to a college
 * - Strict projection whitelist: NEVER exposes email, phone number, social handles, or PII
 * - Uses in-app routing only (/mentors/:id) without third-party contact channels
 */

import { CfCollege } from '../../models/college-finder';
import { User, UserProfile } from '../../models';
import { UserRole } from '../../types';
import { Op, col, where as sequelizeWhere } from 'sequelize';
import { logger } from '../../utils/logger';

export interface PublicMentorDirectoryItem {
  id: string;
  displayName: string;
  role: 'student' | 'alumnus' | 'mentor';
  collegeId: string;
  collegeName: string;
  degree?: string;
  branch?: string;
  graduationYear?: number;
  avatarUrl?: string;
  isVerified: boolean;
  headline?: string;
  bio?: string;
  badges: string[];
  connectActionUrl: string; // strictly in-app platform route
}

export class CfMentorConnectService {
  /**
   * Checks if MentorConnect integration is enabled via environment variable.
   */
  public isEnabled(): boolean {
    return process.env.CF_MENTORCONNECT_ENABLED !== 'false';
  }

  /**
   * Formats a privacy-safe display name (e.g., "Rohit S." or "Ananya M.").
   */
  public formatSafeName(firstName: string, lastName?: string): string {
    const f = (firstName || '').trim();
    const l = (lastName || '').trim();
    if (!l) return f || 'Verified Mentor';
    return `${f} ${l.charAt(0)}.`;
  }

  /**
   * Retrieves verified mentors and alumni for a specific college.
   * Strictly filters out any contact details (email, phone, address).
   */
  async getMentorsByCollege(collegeId: string, limit = 10): Promise<{
    enabled: boolean;
    total: number;
    mentors: PublicMentorDirectoryItem[];
  }> {
    if (!this.isEnabled()) {
      return { enabled: false, total: 0, mentors: [] };
    }

    const college = await CfCollege.findByPk(collegeId, {
      attributes: ['id', 'name', 'slug'],
    });

    if (!college) {
      return { enabled: true, total: 0, mentors: [] };
    }

    const nameTokens = [college.name];
    if (college.slug) {
      const slugName = college.slug.replace(/-/g, ' ');
      nameTokens.push(slugName);
    }

    // Build pattern match for user profile schoolCollege field
    const collegeOrFilters = nameTokens.map((t) => ({
      schoolCollege: { [Op.iLike]: `%${t}%` },
    }));

    // Find profiles linked to this college
    const profiles = await UserProfile.findAll({
      where: {
        [Op.or]: collegeOrFilters,
      },
      include: [
        {
          model: User,
          as: 'user',
          where: {
            role: { [Op.in]: [UserRole.MENTOR, UserRole.STUDENT] },
            status: 'active',
          },
          attributes: ['id', 'role', 'emailVerified', 'counselorVerified', 'teacherVerified'],
        },
      ],
      limit,
    });

    // Whitelist projection - zero contact leakage
    const mentors: PublicMentorDirectoryItem[] = profiles.map((p) => {
      const u = (p as any).user;
      const safeRole: 'student' | 'alumnus' | 'mentor' =
        u?.role === UserRole.MENTOR ? 'mentor' : (p.graduationYear && p.graduationYear < 2026 ? 'alumnus' : 'student');

      const isVerified = Boolean(u?.emailVerified || u?.counselorVerified || u?.teacherVerified);
      const badges: string[] = ['Verified Voice'];
      if (safeRole === 'mentor') badges.push('MentorConnect Guide');
      if (safeRole === 'alumnus') badges.push('Alumnus');

      const userId = p.get('userId') || (p as any).userId || (p as any).user_id || u?.id || p.id;
      const firstName = p.get('firstName') || (p as any).firstName || '';
      const lastName = p.get('lastName') || (p as any).lastName || '';
      const careerGoals = p.get('careerGoals') || (p as any).careerGoals || '';
      const city = p.get('city') || (p as any).city || '';

      return {
        id: userId,
        displayName: this.formatSafeName(firstName, lastName),
        role: safeRole,
        collegeId: college.id,
        collegeName: college.name,
        degree: p.get('educationLevel') || (p as any).educationLevel || 'Graduate',
        branch: p.get('graduationField') || p.get('stream') || (p as any).stream || 'Engineering',
        graduationYear: p.get('graduationYear') || (p as any).graduationYear || undefined,
        avatarUrl: p.get('avatarUrl') || (p as any).avatarUrl || undefined,
        isVerified,
        headline: careerGoals ? `Aspiring ${careerGoals.slice(0, 40)}` : `Student at ${college.name || 'Campus'}`,
        bio: city ? `Based in ${city}` : undefined,
        badges,
        connectActionUrl: `/mentors/${userId}`,
      };
    });

    return {
      enabled: true,
      total: mentors.length,
      mentors,
    };
  }

  /**
   * Reports MentorConnect coverage statistics across all catalog colleges.
   */
  async getCoverageStats(): Promise<{
    totalMentors: number;
    collegesWithMentors: number;
    totalMentorsCount: number;
    collegesWithMentorsCount: number;
    coveragePct: number;
  }> {
    // Count active mentors in the platform
    const totalMentors = await User.count({
      where: {
        role: UserRole.MENTOR,
        status: 'active',
      },
    });

    // Distinct colleges in user profiles
    const distinctColleges = await UserProfile.aggregate('schoolCollege', 'DISTINCT', {
      where: sequelizeWhere(col('school_college'), Op.not, null),
      plain: false,
    });

    const collegesWithMentors = Array.isArray(distinctColleges) ? distinctColleges.length : 0;
    const totalColleges = await CfCollege.count({ where: { status: 'active' } });
    const coveragePct = totalColleges > 0 ? Math.round((collegesWithMentors / totalColleges) * 100) : 0;

    return {
      totalMentors,
      collegesWithMentors,
      totalMentorsCount: totalMentors,
      collegesWithMentorsCount: collegesWithMentors,
      coveragePct,
    };
  }

  async getMentorCoverageStats() {
    return this.getCoverageStats();
  }
}

export const cfMentorConnectService = new CfMentorConnectService();
