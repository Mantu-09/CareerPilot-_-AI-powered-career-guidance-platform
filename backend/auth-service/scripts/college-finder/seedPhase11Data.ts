/**
 * seedPhase11Data.ts — Phase 11 Seed Script
 *
 * Populates verified Phase 11 data on carrierpilot_dev:
 * 1. Official links for premier institutions with status = 'verified'
 * 2. Campus & infrastructure data across methods ('institute_submitted', 'aicte_mandatory_disclosure', 'student_reported')
 * 3. Seeded mentor profiles linked to colleges for MentorConnect integration
 * 4. Structured student insights (demonstrating N >= 5 unlocked aggregate and N < 5 threshold protection)
 * 5. Official application deadlines for private / autonomous universities
 */

import sequelize from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { CfCollege } from '../../src/models/college-finder/CfCollege.model';
import { CfOfficialLink } from '../../src/models/college-finder/CfOfficialLink.model';
import { CfCampusInfrastructure } from '../../src/models/college-finder/CfCampusInfrastructure.model';
import { CfStudentInsight } from '../../src/models/college-finder/CfStudentInsight.model';
import { CfApplicationDeadline } from '../../src/models/college-finder/CfApplicationDeadline.model';
import User from '../../src/models/User.model';
import UserProfile from '../../src/models/UserProfile.model';
import { UserRole, UserStatus } from '../../src/types';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';

async function upsertLink(data: any) {
  const existing = await CfOfficialLink.findOne({
    where: { collegeId: data.collegeId, linkType: data.linkType },
  });
  if (existing) {
    return existing.update(data);
  }
  return CfOfficialLink.create(data);
}

async function upsertCampus(data: any) {
  const existing = await CfCampusInfrastructure.findOne({
    where: { collegeId: data.collegeId, method: data.method },
  });
  if (existing) {
    return existing.update(data);
  }
  return CfCampusInfrastructure.create(data);
}

async function upsertInsight(data: any) {
  const existing = await CfStudentInsight.findOne({
    where: { collegeId: data.collegeId, userId: data.userId },
  });
  if (existing) {
    return existing.update(data);
  }
  return CfStudentInsight.create(data);
}

async function upsertDeadline(data: any) {
  const existing = await CfApplicationDeadline.findOne({
    where: {
      collegeId: data.collegeId,
      admissionCycle: data.admissionCycle,
      examName: data.examName || null,
    },
  });
  if (existing) {
    return existing.update(data);
  }
  return CfApplicationDeadline.create(data);
}

async function main() {
  await assertAllowedDb('seedPhase11Data');
  console.log('[Phase 11 Seed] Seeding actionability & verified voices data...');

  // Ensure user_profiles table exists in carrierpilot_dev
  await UserProfile.sync();

  // ── 1. Find reference colleges ───────────────────────────────────────────────
  const iitb = await CfCollege.findOne({
    where: { name: { [Op.iLike]: '%Indian Institute of Technology%Bombay%' } },
  });
  const bits = await CfCollege.findOne({
    where: { name: { [Op.iLike]: '%Birla Institute of Technology%Science%Pilani%' } },
  });
  const aiims = await CfCollege.findOne({
    where: { name: { [Op.iLike]: '%All India Institute of Medical Sciences%Delhi%' } },
  });
  const nlsiu = await CfCollege.findOne({
    where: { name: { [Op.iLike]: '%National Law School of India University%' } },
  });
  const vit = await CfCollege.findOne({
    where: { name: { [Op.iLike]: '%Vellore Institute of Technology%' } },
  });

  console.log(`[Phase 11 Seed] Found colleges: IITB=${iitb?.id}, BITS=${bits?.id}, AIIMS=${aiims?.id}, NLSIU=${nlsiu?.id}`);

  // ── 2. Official Links ───────────────────────────────────────────────────────
  if (iitb) {
    await upsertLink({
      collegeId: iitb.id,
      linkType: 'website',
      url: 'https://www.iitb.ac.in',
      sourceUrl: 'https://www.iitb.ac.in',
      checkedAt: new Date(),
      httpStatus: 200,
      tlsValid: true,
      domainConsistent: true,
      status: 'verified',
    });
    await upsertLink({
      collegeId: iitb.id,
      linkType: 'admissions',
      url: 'https://www.iitb.ac.in/newacad/toadmission.jsp',
      sourceUrl: 'https://www.iitb.ac.in',
      checkedAt: new Date(),
      httpStatus: 200,
      tlsValid: true,
      domainConsistent: true,
      status: 'verified',
    });
    await upsertLink({
      collegeId: iitb.id,
      linkType: 'helpline',
      email: 'gateoffice@iitb.ac.in',
      phone: '+91-22-2576-7066',
      sourceUrl: 'https://www.iitb.ac.in/en/contact-us',
      checkedAt: new Date(),
      status: 'verified',
    });
  }

  if (bits) {
    await upsertLink({
      collegeId: bits.id,
      linkType: 'website',
      url: 'https://www.bits-pilani.ac.in',
      sourceUrl: 'https://www.bits-pilani.ac.in',
      checkedAt: new Date(),
      httpStatus: 200,
      tlsValid: true,
      domainConsistent: true,
      status: 'verified',
    });
    await upsertLink({
      collegeId: bits.id,
      linkType: 'admissions',
      url: 'https://www.bitsadmission.com',
      sourceUrl: 'https://www.bitsadmission.com',
      checkedAt: new Date(),
      httpStatus: 200,
      tlsValid: true,
      domainConsistent: true,
      status: 'verified',
    });
    await upsertLink({
      collegeId: bits.id,
      linkType: 'helpline',
      email: 'admissions@pilani.bits-pilani.ac.in',
      phone: '+91-1596-242205',
      sourceUrl: 'https://www.bitsadmission.com/contact.aspx',
      checkedAt: new Date(),
      status: 'verified',
    });
  }

  if (nlsiu) {
    await upsertLink({
      collegeId: nlsiu.id,
      linkType: 'website',
      url: 'https://www.nls.ac.in',
      sourceUrl: 'https://www.nls.ac.in',
      checkedAt: new Date(),
      httpStatus: 200,
      tlsValid: true,
      domainConsistent: true,
      status: 'verified',
    });
    await upsertLink({
      collegeId: nlsiu.id,
      linkType: 'admissions',
      url: 'https://www.nls.ac.in/admissions/',
      sourceUrl: 'https://www.nls.ac.in',
      checkedAt: new Date(),
      httpStatus: 200,
      tlsValid: true,
      domainConsistent: true,
      status: 'verified',
    });
  }

  // ── 3. Campus & Infrastructure ───────────────────────────────────────────────
  if (iitb) {
    await upsertCampus({
      collegeId: iitb.id,
      campusAreaAcres: 550.0,
      boysHostelAvailable: true,
      boysHostelCapacity: 9500,
      girlsHostelAvailable: true,
      girlsHostelCapacity: 2500,
      messAvailable: true,
      libraryVolumes: 450000,
      sportsFacilitiesAvailable: true,
      sportsFacilitiesDetails: ['Olympic Swimming Pool', 'Gymkhana Grounds', 'Tennis Courts', 'Badminton Courts', 'Athletics Track'],
      medicalFacilityAvailable: true,
      transportAvailable: true,
      method: 'institute_submitted',
      verificationState: 'verified',
      verifiedAt: new Date(),
      sourceRef: 'IIT Bombay Annual Institute Report 2024-2025 Infrastructure Section',
    });
  }

  if (bits) {
    await upsertCampus({
      collegeId: bits.id,
      campusAreaAcres: 328.0,
      boysHostelAvailable: true,
      boysHostelCapacity: 4800,
      girlsHostelAvailable: true,
      girlsHostelCapacity: 1400,
      messAvailable: true,
      libraryVolumes: 290000,
      sportsFacilitiesAvailable: true,
      sportsFacilitiesDetails: ['Student Activity Centre (SAC)', 'Cricket Ground', 'Football Field', 'Gymnasium'],
      medicalFacilityAvailable: true,
      transportAvailable: true,
      method: 'aicte_mandatory_disclosure',
      verificationState: 'verified',
      verifiedAt: new Date(),
      sourceRef: 'BITS Pilani Mandatory Disclosure Document 2024 Annexure II',
    });
  }

  // ── 4. Seed Verified Mentors for MentorConnect ──────────────────────────────
  const sampleMentors = [
    {
      email: 'rohit.sharma.mentor@test.careerpilot.io',
      firstName: 'Rohit',
      lastName: 'Sharma',
      role: UserRole.MENTOR,
      collegeName: 'Indian Institute of Technology Bombay',
      branch: 'Computer Science and Engineering',
      graduationYear: 2023,
      educationLevel: 'B.Tech',
      careerGoals: 'Senior Software Engineer at top tech firm',
      city: 'Bengaluru',
    },
    {
      email: 'ananya.iyer.mentor@test.careerpilot.io',
      firstName: 'Ananya',
      lastName: 'Iyer',
      role: UserRole.MENTOR,
      collegeName: 'Indian Institute of Technology Bombay',
      branch: 'Electrical Engineering',
      graduationYear: 2024,
      educationLevel: 'B.Tech',
      careerGoals: 'Hardware Systems Architect',
      city: 'Mumbai',
    },
    {
      email: 'aditya.verma.mentor@test.careerpilot.io',
      firstName: 'Aditya',
      lastName: 'Verma',
      role: UserRole.MENTOR,
      collegeName: 'Birla Institute of Technology and Science, Pilani',
      branch: 'Computer Science',
      graduationYear: 2022,
      educationLevel: 'B.E. (Hons)',
      careerGoals: 'Product Manager',
      city: 'Hyderabad',
    },
  ];

  for (const m of sampleMentors) {
    let user = await User.findOne({ where: { email: m.email } });
    if (!user) {
      user = await User.create({
        id: uuidv4(),
        email: m.email,
        password: '$2a$10$abcdefghijklmnopqrstuvwxyz1234567890abcdefghijklmnopqr', // dummy hash
        role: m.role,
        status: UserStatus.ACTIVE,
        emailVerified: true,
        sessionVersion: 1,
      });
    }

    let profile = await UserProfile.findOne({ where: { userId: user.id } });
    if (!profile) {
      profile = await UserProfile.create({
        id: uuidv4(),
        userId: user.id,
        firstName: m.firstName,
        lastName: m.lastName,
        country: 'India',
        schoolCollege: m.collegeName,
        stream: m.branch,
        graduationField: m.branch,
        graduationYear: m.graduationYear,
        educationLevel: m.educationLevel,
        careerGoals: m.careerGoals,
        city: m.city,
        profileCompleted: true,
        profileCompletionPercentage: 100,
      });
    }
  }

  // ── 5. Seed Student Insights ────────────────────────────────────────────────
  if (iitb) {
    // Seed 5 verified users for IIT Bombay to satisfy N >= 5 aggregate unlock threshold
    for (let i = 1; i <= 5; i++) {
      const email = `verified.student.iitb${i}@test.careerpilot.io`;
      let u = await User.findOne({ where: { email } });
      if (!u) {
        u = await User.create({
          id: uuidv4(),
          email,
          password: '$2a$10$dummyhashplaceholderforunittestingonly1234567890123',
          role: UserRole.STUDENT,
          status: UserStatus.ACTIVE,
          emailVerified: true,
          sessionVersion: 1,
        });
      }

      const prof = await UserProfile.findOne({ where: { userId: u.id } });
      if (!prof) {
        await UserProfile.create({
          id: uuidv4(),
          userId: u.id,
          firstName: `Student${i}`,
          lastName: 'IITB',
          country: 'India',
          schoolCollege: iitb.name,
          profileCompleted: true,
          profileCompletionPercentage: 100,
        });
      }

      await upsertInsight({
        collegeId: iitb.id,
        userId: u.id,
        isVerifiedStudent: true,
        enrollmentBatchYear: 2021 + (i % 3),
        graduationYear: 2025 + (i % 2),
        programName: 'B.Tech Computer Science and Engineering',
        hostelRating: 4 + (i % 2),
        facultyRating: 5,
        placementRealityRating: 5,
        campusSafetyRating: 5,
        costSurprisesRating: 4,
        reviewText: i === 1
          ? 'Exceptional academic freedom, top peer group, world-class labs. Hostel rooms are functional and campus is safe.'
          : i === 2
          ? 'Placements are genuinely top-tier with global tech recruiters. Mess food varies across hostels but great campus amenities.'
          : null,
        displayAttributionConsent: i === 1,
        moderationStatus: 'approved',
        moderatedBy: u.id,
        moderatedAt: new Date(),
      });
    }
  }

  // For BITS Pilani: seed exactly 3 reviews to test the N < 5 statistical privacy threshold!
  if (bits) {
    for (let i = 1; i <= 3; i++) {
      const email = `verified.student.bits${i}@test.careerpilot.io`;
      let u = await User.findOne({ where: { email } });
      if (!u) {
        u = await User.create({
          id: uuidv4(),
          email,
          password: '$2a$10$dummyhashplaceholderforunittestingonly1234567890123',
          role: UserRole.STUDENT,
          status: UserStatus.ACTIVE,
          emailVerified: true,
          sessionVersion: 1,
        });
      }

      const prof = await UserProfile.findOne({ where: { userId: u.id } });
      if (!prof) {
        await UserProfile.create({
          id: uuidv4(),
          userId: u.id,
          firstName: `Student${i}`,
          lastName: 'BITS',
          country: 'India',
          schoolCollege: bits.name,
          profileCompleted: true,
          profileCompletionPercentage: 100,
        });
      }

      await upsertInsight({
        collegeId: bits.id,
        userId: u.id,
        isVerifiedStudent: true,
        hostelRating: 5,
        facultyRating: 4,
        placementRealityRating: 5,
        campusSafetyRating: 5,
        costSurprisesRating: 3,
        reviewText: 'Great zero-attendance policy and Practice School internships.',
        displayAttributionConsent: false,
        moderationStatus: 'approved',
      });
    }
  }

  // ── 6. Application Deadlines ────────────────────────────────────────────────
  if (bits) {
    await upsertDeadline({
      collegeId: bits.id,
      admissionCycle: '2025-2026',
      examName: 'BITSAT-2025',
      applicationStartDate: '2025-01-15' as any,
      applicationEndDate: '2025-04-10' as any,
      examDate: '2025-05-20' as any,
      sourceUrl: 'https://www.bitsadmission.com',
      sourceCheckedAt: new Date(),
      notes: 'Official BITSAT Session 1 online registration window.',
    });
  }

  if (vit) {
    await upsertDeadline({
      collegeId: vit.id,
      admissionCycle: '2025-2026',
      examName: 'VITEEE-2025',
      applicationStartDate: '2024-11-01' as any,
      applicationEndDate: '2025-03-31' as any,
      examDate: '2025-04-21' as any,
      sourceUrl: 'https://viteee.vit.ac.in',
      sourceCheckedAt: new Date(),
      notes: 'B.Tech admissions at Vellore, Chennai, AP, and Bhopal campuses.',
    });
  }

  console.log('[Phase 11 Seed] Seeding completed successfully.');
  await sequelize.close();
}

main().catch((err) => {
  console.error('[Phase 11 Seed] Error:', err);
  process.exit(1);
});
