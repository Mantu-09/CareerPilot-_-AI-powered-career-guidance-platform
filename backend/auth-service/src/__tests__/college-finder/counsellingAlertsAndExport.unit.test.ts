/**
 * College Finder — Alert Scheduler (Fake Clock), Export & Documents Tests (Phase 5)
 *
 * Verifies:
 *   1. Alert Scheduler with Fake Clock: Triggers at exactly 3 days, 1 day, and 3 hours before deadline.
 *   2. Export formats: Clean CSV with portal-ready format, printable HTML worksheet, and RFC 5545 ICS.
 *   3. Documents checklist: Validity rules, April 1 certificate date, and 'last year' bulletin label.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  calculateAlertTimestamps,
  filterDueAlerts,
  simulateTimelineAlerts,
  AlertOffset,
} from '../../models/college-finder/counselling/counsellingAlertService';
import {
  generateChoiceListCsv,
  generatePrintableWorksheetHtml,
  generateCounsellingEventsIcs,
  ExportChoiceItem,
  ChoiceListMeta,
  CalendarEvent,
} from '../../models/college-finder/counselling/exportService';
import {
  getCounsellingDocumentsChecklist,
} from '../../models/college-finder/counselling/documentsChecklistService';

describe('Alert Scheduler with Fake Clock (Phase 5 Task 6)', () => {
  const deadline = new Date('2026-06-18T20:00:00.000Z'); // e.g. JoSAA choice locking deadline

  it('1. Calculates precise alert offsets at 3 days, 1 day, and 3 hours prior', () => {
    const calcs = calculateAlertTimestamps(deadline);

    assert.strictEqual(calcs.length, 3);
    assert.strictEqual(calcs[0].offset, '3_days');
    assert.strictEqual(calcs[1].offset, '1_day');
    assert.strictEqual(calcs[2].offset, '3_hours');

    // Expected timestamps:
    // 3 days prior: June 15 20:00:00 UTC
    // 1 day prior: June 17 20:00:00 UTC
    // 3 hours prior: June 18 17:00:00 UTC
    assert.strictEqual(calcs[0].scheduledFor.toISOString(), '2026-06-15T20:00:00.000Z');
    assert.strictEqual(calcs[1].scheduledFor.toISOString(), '2026-06-17T20:00:00.000Z');
    assert.strictEqual(calcs[2].scheduledFor.toISOString(), '2026-06-18T17:00:00.000Z');
  });

  it('2. Simulates passage of time with a fake clock, triggering alerts at exact milestones', () => {
    const events = [
      {
        id: 'event-001',
        examCode: 'JEE-Advanced',
        eventType: 'choice_filling',
        startsAt: '2026-06-10T10:00:00.000Z',
        endsAt: '2026-06-18T20:00:00.000Z',
      },
    ];

    // Simulation steps:
    // Step 1: June 14 (4 days before) -> 0 alerts fired
    // Step 2: June 15 20:00:01 (3 days before) -> 1 alert fired ('3_days')
    // Step 3: June 16 (2 days before) -> 0 new alerts fired
    // Step 4: June 17 20:00:01 (1 day before) -> 1 new alert fired ('1_day')
    // Step 5: June 18 16:00:00 (4 hours before) -> 0 new alerts fired
    // Step 6: June 18 17:00:01 (3 hours before) -> 1 new alert fired ('3_hours')
    const simulationClockSteps = [
      new Date('2026-06-14T12:00:00.000Z'),
      new Date('2026-06-15T20:00:01.000Z'),
      new Date('2026-06-16T12:00:00.000Z'),
      new Date('2026-06-17T20:00:01.000Z'),
      new Date('2026-06-18T16:00:00.000Z'),
      new Date('2026-06-18T17:00:01.000Z'),
    ];

    const fired = simulateTimelineAlerts(events, simulationClockSteps);

    assert.strictEqual(fired.length, 3, 'Exactly 3 alerts should fire across the entire timeline');
    assert.strictEqual(fired[0].offset, '3_days');
    assert.strictEqual(fired[1].offset, '1_day');
    assert.strictEqual(fired[2].offset, '3_hours');

    // Check time remaining at firing
    const msToHours = (ms: number) => Math.round(ms / 3600000);
    assert.strictEqual(msToHours(fired[0].timeRemainingMs), 72); // ~3 days (72 hours)
    assert.strictEqual(msToHours(fired[1].timeRemainingMs), 24); // ~1 day (24 hours)
    assert.strictEqual(msToHours(fired[2].timeRemainingMs), 3);  // ~3 hours
  });
});

describe('Export Formats Unit Tests (Phase 5 Task 5)', () => {
  const sampleMeta: ChoiceListMeta = {
    title: 'Top JoSAA Engineering Choices',
    counsellingAuthority: 'JoSAA',
    examCode: 'JEE-Advanced',
    year: 2026,
    totalChoices: 2,
    generatedAt: '2026-06-12',
  };

  const sampleItems: ExportChoiceItem[] = [
    {
      position: 1,
      instituteCode: '102',
      collegeName: 'Indian Institute of Technology, Bombay',
      programName: 'Computer Science and Engineering (4 Years, B.Tech)',
      quota: 'AI',
      seatType: 'OPEN',
      genderPool: 'Gender-Neutral',
      rankBasis: 'common_rank',
      probabilityBand: 'borderline',
      admissionProbability: 0.45,
      marginalProbability: 0.45,
      isPinned: true,
      userNotes: 'Dream option',
    },
    {
      position: 2,
      instituteCode: '105',
      collegeName: 'Indian Institute of Technology, Delhi',
      programName: 'Electrical Engineering (4 Years, B.Tech)',
      quota: 'AI',
      seatType: 'OPEN',
      genderPool: 'Gender-Neutral',
      rankBasis: 'common_rank',
      probabilityBand: 'likely',
      admissionProbability: 0.72,
      marginalProbability: 0.396,
      isPinned: false,
      userNotes: 'Strong target',
    },
  ];

  it('1. Generates plain CSV with valid headers and escaped comma values', () => {
    const csv = generateChoiceListCsv(sampleMeta, sampleItems);
    const lines = csv.split('\r\n');

    assert.ok(lines.length >= 3, 'Must have header line plus 2 rows');
    assert.ok(lines[0].includes('Choice No,Institute Code,Institute Name,Program Name'));
    // Comma in "Indian Institute of Technology, Bombay" must be quoted
    assert.ok(lines[1].includes('"Indian Institute of Technology, Bombay"'));
    assert.ok(lines[1].startsWith('1,102,'));
    assert.ok(lines[1].includes('45.0'));
  });

  it('2. Generates clean printable HTML worksheet with official verification notice', () => {
    const html = generatePrintableWorksheetHtml(sampleMeta, sampleItems);

    assert.ok(html.includes('<!DOCTYPE html>'));
    assert.ok(html.includes('Top JoSAA Engineering Choices'));
    assert.ok(html.includes('OFFICIAL COUNSELLING INSTRUCTION'));
    assert.ok(html.includes('Indian Institute of Technology, Bombay'));
    assert.ok(html.includes('borderline'));
    assert.ok(html.includes('[ &nbsp; ]'), 'Must include manual tick/verification checkbox');
  });

  it('3. Generates RFC 5545 valid iCalendar (.ics) stream with VALARM reminders', () => {
    const events: CalendarEvent[] = [
      {
        id: 'ev-test-1',
        examCode: 'JEE-Advanced',
        year: 2026,
        round: 1,
        eventType: 'reporting',
        startsAt: '2026-06-20T10:00:00.000Z',
        endsAt: '2026-06-24T17:00:00.000Z',
        url: 'https://josaa.nic.in',
      },
    ];

    const ics = generateCounsellingEventsIcs(events);

    assert.ok(ics.includes('BEGIN:VCALENDAR'));
    assert.ok(ics.includes('VERSION:2.0'));
    assert.ok(ics.includes('BEGIN:VEVENT'));
    assert.ok(ics.includes('SUMMARY:[JEE-Advanced] Round 1 Reporting'));
    assert.ok(ics.includes('DTSTART:20260620T100000Z'));
    assert.ok(ics.includes('DTEND:20260624T170000Z'));
    assert.ok(ics.includes('BEGIN:VALARM'));
    assert.ok(ics.includes('TRIGGER:-P1D'));
    assert.ok(ics.includes('END:VCALENDAR'));
  });
});

describe('Documents Checklist Service Unit Tests (Phase 5 Task 7)', () => {
  it('1. Provides core mandatory documents for all JoSAA candidates', () => {
    const checklist = getCounsellingDocumentsChecklist('JoSAA', 'OPEN', false, 2026);

    assert.strictEqual(checklist.authority, 'JoSAA');
    const docNames = checklist.requiredDocuments.map(d => d.name);
    assert.ok(docNames.some(n => n.includes('Class X')));
    assert.ok(docNames.some(n => n.includes('Class XII')));
    assert.ok(docNames.some(n => n.includes('Medical Fitness Certificate')));
    assert.ok(docNames.some(n => n.includes('Crossed Cheque')));
    assert.strictEqual(checklist.isLastYearReference, true, 'Current year unreleased bulletin must show last year reference');
    assert.ok(checklist.bulletinNotice.includes('Reference'));
  });

  it('2. Enforces April 1 validity rule on GEN-EWS and OBC-NCL certificates', () => {
    const ewsChecklist = getCounsellingDocumentsChecklist('JoSAA', 'GEN-EWS', false, 2026);
    const ewsDoc = ewsChecklist.requiredDocuments.find(d => d.id === 'josaa_gen_ews');

    assert.ok(ewsDoc, 'Must require GEN-EWS document for EWS candidate');
    assert.ok(ewsDoc.validityRule.includes('April 1, 2026'), 'Must state April 1 validity rule');
    assert.ok(ewsDoc.governanceCitation.includes('JoSAA Business Rules'));

    const obcChecklist = getCounsellingDocumentsChecklist('JoSAA', 'OBC-NCL', false, 2026);
    const obcDoc = obcChecklist.requiredDocuments.find(d => d.id === 'josaa_obc_ncl');
    assert.ok(obcDoc, 'Must require OBC-NCL document');
    assert.ok(obcDoc.validityRule.includes('April 1, 2026'));
  });

  it('3. Requires Designated Center Disability Certificate for PwD candidates', () => {
    const pwdChecklist = getCounsellingDocumentsChecklist('JoSAA', 'OPEN', true, 2026);
    const pwdDoc = pwdChecklist.requiredDocuments.find(d => d.id === 'josaa_pwd');

    assert.ok(pwdDoc, 'Must include PwD document when isPwD is true');
    assert.ok(pwdDoc.validityRule.includes('Disability Certification Centers'));
  });
});
