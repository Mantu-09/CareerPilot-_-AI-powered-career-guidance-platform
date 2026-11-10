/**
 * College Finder — Seed Counselling Events (Phase 5 Task 8)
 *
 * Seeds official counselling schedules for JoSAA 2026 and MCC NEET UG 2026.
 * Explicit Rule: Unknown future dates are stored as NULL (startsAt/endsAt null)
 * and designated as 'To be announced' (TBA), NEVER estimated or guessed.
 */
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import sequelize from '../../src/config/database';
import { assertAllowedDb, selectRows } from '../../src/models/college-finder/db-helpers';
import { CfCounsellingEvent, CfEventType } from '../../src/models/college-finder/CfCounsellingEvent.model';

interface EventDef {
  examCode: string;
  year: number;
  round: number | null;
  eventType: CfEventType;
  startsAt: string | null;
  endsAt: string | null;
  url: string | null;
  authorityRole: string;
}

export const OFFICIAL_COUNSELLING_EVENTS: EventDef[] = [
  // ── JoSAA 2026 (JEE Main & JEE Advanced) ──────────────────────────────────
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: null,
    eventType: 'registration',
    startsAt: '2026-06-10T10:00:00.000Z',
    endsAt: '2026-06-18T17:00:00.000Z',
    url: 'https://josaa.admissions.nic.in/applicant/seatmatrix/Schedule.aspx',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: null,
    eventType: 'choice_filling',
    startsAt: '2026-06-10T10:00:00.000Z',
    endsAt: '2026-06-18T20:00:00.000Z', // Choice locking
    url: 'https://josaa.admissions.nic.in/applicant/seatmatrix/Schedule.aspx',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: 1,
    eventType: 'allotment',
    startsAt: '2026-06-20T10:00:00.000Z',
    endsAt: '2026-06-20T10:00:00.000Z',
    url: 'https://josaa.admissions.nic.in',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: 1,
    eventType: 'reporting',
    startsAt: '2026-06-20T10:00:00.000Z',
    endsAt: '2026-06-24T17:00:00.000Z',
    url: 'https://josaa.admissions.nic.in',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: 2,
    eventType: 'allotment',
    startsAt: '2026-06-27T10:00:00.000Z',
    endsAt: '2026-06-27T10:00:00.000Z',
    url: 'https://josaa.admissions.nic.in',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: 2,
    eventType: 'reporting',
    startsAt: '2026-06-27T10:00:00.000Z',
    endsAt: '2026-07-01T17:00:00.000Z',
    url: 'https://josaa.admissions.nic.in',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: 3,
    eventType: 'allotment',
    startsAt: '2026-07-04T10:00:00.000Z',
    endsAt: '2026-07-04T10:00:00.000Z',
    url: 'https://josaa.admissions.nic.in',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: 3,
    eventType: 'reporting',
    startsAt: '2026-07-04T10:00:00.000Z',
    endsAt: '2026-07-08T17:00:00.000Z',
    url: 'https://josaa.admissions.nic.in',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: 4,
    eventType: 'allotment',
    startsAt: '2026-07-10T10:00:00.000Z',
    endsAt: '2026-07-10T10:00:00.000Z',
    url: 'https://josaa.admissions.nic.in',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: 4,
    eventType: 'reporting',
    startsAt: '2026-07-10T10:00:00.000Z',
    endsAt: '2026-07-15T17:00:00.000Z',
    url: 'https://josaa.admissions.nic.in',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: 5,
    eventType: 'allotment',
    startsAt: '2026-07-17T10:00:00.000Z',
    endsAt: '2026-07-17T10:00:00.000Z',
    url: 'https://josaa.admissions.nic.in',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: 5,
    eventType: 'reporting',
    startsAt: '2026-07-17T10:00:00.000Z',
    endsAt: '2026-07-22T17:00:00.000Z',
    url: 'https://josaa.admissions.nic.in',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Advanced',
    year: 2026,
    round: 5,
    eventType: 'last_date',
    startsAt: '2026-07-23T17:00:00.000Z',
    endsAt: '2026-07-23T17:00:00.000Z',
    url: 'https://josaa.admissions.nic.in',
    authorityRole: 'joint_seat_allocation',
  },
  // Future CSAB / Special rounds (Dates unknown - explicitly marked NULL/To be announced)
  {
    examCode: 'JEE-Main',
    year: 2026,
    round: 6, // CSAB Special Round 1 placeholder
    eventType: 'allotment',
    startsAt: null, // To be announced
    endsAt: null,
    url: 'https://csab.nic.in',
    authorityRole: 'joint_seat_allocation',
  },
  {
    examCode: 'JEE-Main',
    year: 2026,
    round: 7, // CSAB Special Round 2 placeholder
    eventType: 'allotment',
    startsAt: null, // To be announced
    endsAt: null,
    url: 'https://csab.nic.in',
    authorityRole: 'joint_seat_allocation',
  },

  // ── MCC NEET UG 2026 ──────────────────────────────────────────────────────
  {
    examCode: 'NEET-UG',
    year: 2026,
    round: 1,
    eventType: 'registration',
    startsAt: '2026-08-14T10:00:00.000Z',
    endsAt: '2026-08-21T12:00:00.000Z',
    url: 'https://mcc.nic.in/ug-medical-counselling/',
    authorityRole: 'medical_counselling',
  },
  {
    examCode: 'NEET-UG',
    year: 2026,
    round: 1,
    eventType: 'choice_filling',
    startsAt: '2026-08-16T10:00:00.000Z',
    endsAt: '2026-08-20T23:55:00.000Z',
    url: 'https://mcc.nic.in/ug-medical-counselling/',
    authorityRole: 'medical_counselling',
  },
  {
    examCode: 'NEET-UG',
    year: 2026,
    round: 1,
    eventType: 'allotment',
    startsAt: '2026-08-24T12:00:00.000Z', // Revised active allotment date
    endsAt: '2026-08-24T12:00:00.000Z',
    url: 'https://mcc.nic.in/ug-medical-counselling/',
    authorityRole: 'medical_counselling',
  },
  {
    examCode: 'NEET-UG',
    year: 2026,
    round: 1,
    eventType: 'reporting',
    startsAt: '2026-08-24T14:00:00.000Z',
    endsAt: '2026-08-29T17:00:00.000Z',
    url: 'https://mcc.nic.in/ug-medical-counselling/',
    authorityRole: 'medical_counselling',
  },
  {
    examCode: 'NEET-UG',
    year: 2026,
    round: 2,
    eventType: 'registration',
    startsAt: '2026-09-05T10:00:00.000Z',
    endsAt: '2026-09-10T12:00:00.000Z',
    url: 'https://mcc.nic.in/ug-medical-counselling/',
    authorityRole: 'medical_counselling',
  },
  {
    examCode: 'NEET-UG',
    year: 2026,
    round: 2,
    eventType: 'choice_filling',
    startsAt: '2026-09-06T10:00:00.000Z',
    endsAt: '2026-09-10T23:55:00.000Z',
    url: 'https://mcc.nic.in/ug-medical-counselling/',
    authorityRole: 'medical_counselling',
  },
  {
    examCode: 'NEET-UG',
    year: 2026,
    round: 2,
    eventType: 'allotment',
    startsAt: '2026-09-13T12:00:00.000Z',
    endsAt: '2026-09-13T12:00:00.000Z',
    url: 'https://mcc.nic.in/ug-medical-counselling/',
    authorityRole: 'medical_counselling',
  },
  {
    examCode: 'NEET-UG',
    year: 2026,
    round: 2,
    eventType: 'reporting',
    startsAt: '2026-09-14T10:00:00.000Z',
    endsAt: '2026-09-20T17:00:00.000Z',
    url: 'https://mcc.nic.in/ug-medical-counselling/',
    authorityRole: 'medical_counselling',
  },
  // MCC Round 3 & Stray Vacancy (Dates unknown - explicitly marked NULL/To be announced)
  {
    examCode: 'NEET-UG',
    year: 2026,
    round: 3,
    eventType: 'allotment',
    startsAt: null, // To be announced
    endsAt: null,
    url: 'https://mcc.nic.in/ug-medical-counselling/',
    authorityRole: 'medical_counselling',
  },
  {
    examCode: 'NEET-UG',
    year: 2026,
    round: 4, // Stray vacancy round placeholder
    eventType: 'allotment',
    startsAt: null, // To be announced
    endsAt: null,
    url: 'https://mcc.nic.in/ug-medical-counselling/',
    authorityRole: 'medical_counselling',
  },
];

export async function seedCounsellingEvents(): Promise<{ inserted: number; updated: number; total: number }> {
  await assertAllowedDb('seedCounsellingEvents', sequelize);

  // Find source IDs from cf_sources
  const sources = await selectRows<{ id: string; authority_role: string }>(
    sequelize,
    `SELECT id, authority_role FROM cf_sources WHERE authority_role IN ('joint_seat_allocation', 'medical_counselling')`
  );
  const josaaSource = sources.find(s => s.authority_role === 'joint_seat_allocation');
  const mccSource = sources.find(s => s.authority_role === 'medical_counselling');

  let inserted = 0;
  let updated = 0;

  for (const ev of OFFICIAL_COUNSELLING_EVENTS) {
    const sourceId = ev.authorityRole === 'joint_seat_allocation' ? josaaSource?.id ?? null : mccSource?.id ?? null;

    const existing = await CfCounsellingEvent.findOne({
      where: {
        examCode: ev.examCode,
        year: ev.year,
        round: ev.round,
        eventType: ev.eventType,
      },
    });

    if (existing) {
      await existing.update({
        startsAt: ev.startsAt ? new Date(ev.startsAt) : null,
        endsAt: ev.endsAt ? new Date(ev.endsAt) : null,
        sourceId,
        url: ev.url,
      });
      updated++;
    } else {
      await CfCounsellingEvent.create({
        examCode: ev.examCode,
        year: ev.year,
        round: ev.round,
        eventType: ev.eventType,
        startsAt: ev.startsAt ? new Date(ev.startsAt) : null,
        endsAt: ev.endsAt ? new Date(ev.endsAt) : null,
        sourceId,
        url: ev.url,
      });
      inserted++;
    }
  }

  const total = await CfCounsellingEvent.count();
  return { inserted, updated, total };
}

if (require.main === module) {
  seedCounsellingEvents()
    .then(res => {
      console.log(`✅ Seeded counselling events: ${res.inserted} inserted, ${res.updated} updated. Total: ${res.total}`);
      process.exit(0);
    })
    .catch(err => {
      console.error('❌ Failed to seed counselling events:', err);
      process.exit(1);
    });
}
