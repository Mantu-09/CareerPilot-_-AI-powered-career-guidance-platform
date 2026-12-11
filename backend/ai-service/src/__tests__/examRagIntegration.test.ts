import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildFullPrompt } from '../config/systemPrompt';
import {
  buildVerifiedExamContext,
  filterStaleExamVectorResults,
  matchOfficialExamRecords,
} from '../services/examRagService';
import { buildGeneratedKnowledgeFile } from '../scripts/syncExamRegistry';
import { examSeeds } from '../seeds/exams';
import { EXAM_OFFICIAL_KNOWLEDGE, REGISTRY_BUNDLE_HASH, REGISTRY_LAST_VERIFIED } from '../data/examOfficialKnowledge';

describe('AI & RAG Official 2027 Examination Knowledge Integration Suite', () => {
  it('stays deterministically in sync with frontend examOfficialRegistry.ts without stale drift', () => {
    const frontendRegistryPath = path.resolve(__dirname, '../../../../frontend/src/content/exams/examOfficialRegistry.ts');
    const raw = fs.readFileSync(frontendRegistryPath, 'utf8');
    const regenerated = buildGeneratedKnowledgeFile(raw);
    assert.equal(regenerated.bundleHash, REGISTRY_BUNDLE_HASH);
    assert.equal(regenerated.records.length, EXAM_OFFICIAL_KNOWLEDGE.length);
    assert.equal(REGISTRY_LAST_VERIFIED, '2026-12-11');
    assert.ok(EXAM_OFFICIAL_KNOWLEDGE.every((r) => Boolean(r.sourceSectionOrRef) && Boolean(r.evidenceClassification)));
    assert.ok(EXAM_OFFICIAL_KNOWLEDGE.every((r) => r.publishedDate !== r.lastVerified));
  });

  it('includes versioned, idempotent official exam seed records without removing legacy seeds', () => {
    const officialSeeds = examSeeds.filter((s) => s.entityId.startsWith('official-'));
    const legacySeeds = examSeeds.filter((s) => !s.entityId.startsWith('official-'));
    assert.ok(officialSeeds.length >= 42, 'expected >=42 official-verified 2027 exam seeds');
    assert.ok(legacySeeds.length >= 20, 'expected legacy exam seeds preserved');
    assert.ok(officialSeeds.every((s) => s.metadata?.bundle_hash === REGISTRY_BUNDLE_HASH));
  });

  it('1. Answers "When is JEE Main 2027?" with Session 1 Jan & Session 2 Apr windows + jeemain.nta.nic.in', () => {
    const ctx = buildVerifiedExamContext('When is JEE Main 2027?');
    assert.ok(ctx.matchedRecords.some((m) => m.record.id === 'jee-main-1'));
    assert.match(ctx.contextBlock, /Jan 20, 21, 22, 23, 24 & 28, 2027/);
    assert.match(ctx.contextBlock, /Apr 2 – 7, 2027/);
    assert.match(ctx.contextBlock, /https:\/\/jeemain\.nta\.nic\.in/);
    const prompt = buildFullPrompt({ ragContext: '', officialExamContext: ctx.contextBlock });
    assert.match(prompt, /VERIFIED OFFICIAL EXAM REGISTRY/);
  });

  it('2. Answers "Has NEET UG 2027 registration opened?" with explicit uncertainty guardrail & Awaiting notice', () => {
    const ctx = buildVerifiedExamContext('Has NEET UG 2027 registration opened?');
    assert.equal(ctx.matchedRecords[0].record.id, 'neet-ug');
    assert.equal(ctx.matchedRecords[0].isUnannounced, true);
    assert.ok(ctx.uncertaintyGuardrails.length >= 1);
    assert.match(ctx.contextBlock, /Awaiting official announcement/);
    assert.match(ctx.contextBlock, /NOT yet announced/i);
    assert.match(ctx.contextBlock, /https:\/\/neet\.nta\.nic\.in/);
  });

  it('3. Answers "What is the latest CUET PG examination pattern?" accurately (75 MCQs, 300 marks, 90 min, March 2027)', () => {
    const ctx = buildVerifiedExamContext('What is the latest CUET PG examination pattern?');
    assert.equal(ctx.matchedRecords[0].record.id, 'cuet-pg');
    assert.match(ctx.contextBlock, /75 compulsory domain-specific MCQs/);
    assert.match(ctx.contextBlock, /300 marks/);
    assert.match(ctx.contextBlock, /90 minutes/);
    assert.match(ctx.contextBlock, /Mar 2–5/);
  });

  it('4. Answers "How many papers are available in GATE 2027?" with 30 papers incl. Robotics & Automation (RA)', () => {
    const ctx = buildVerifiedExamContext('How many papers are available in GATE 2027?');
    assert.equal(ctx.matchedRecords[0].record.id, 'gate');
    assert.match(ctx.contextBlock, /30 disciplines/);
    assert.match(ctx.contextBlock, /Robotics & Automation \(RA\)/);
    assert.match(ctx.contextBlock, /IIT Madras/);
    assert.match(ctx.contextBlock, /gate2027\.iitm\.ac\.in/);
  });

  it('5. Answers "What are the CBSE Class 12 board examination dates?" citing Nov 6 circular & Feb 16 – Apr 9', () => {
    const ctx = buildVerifiedExamContext('What are the CBSE Class 12 board examination dates?');
    assert.equal(ctx.matchedRecords[0].record.id, 'cbse-boards');
    assert.match(ctx.contextBlock, /2026-11-06/);
    assert.match(ctx.contextBlock, /Feb 16.*Apr 9, 2027/);
    assert.match(ctx.contextBlock, /cbse\.gov\.in/);
  });

  it('6. Answers "What are the CAT 2027 eligibility requirements?" distinguishing CAT 2026 completed vs 2027 awaiting', () => {
    const ctx = buildVerifiedExamContext('What are the CAT 2027 eligibility requirements?');
    assert.equal(ctx.matchedRecords[0].record.id, 'cat');
    assert.match(ctx.contextBlock, /IIM Indore.*Nov 29, 2026/);
    assert.match(ctx.contextBlock, /68 questions \/ 204 marks/);
    assert.match(ctx.contextBlock, />=50% \(45% SC\/ST\/PwD\)/);
    assert.match(ctx.contextBlock, /CAT 2027/);
  });

  it('7. Answers "When should I start preparing for BITSAT 2027?" with unannounced warning & fixed BITS URL', () => {
    const ctx = buildVerifiedExamContext('When should I start preparing for BITSAT 2027?');
    assert.equal(ctx.matchedRecords[0].record.id, 'bitsat');
    assert.equal(ctx.matchedRecords[0].isUnannounced, true);
    assert.match(ctx.contextBlock, /bits-pilani\.ac\.in\/admissions\//);
    assert.doesNotMatch(ctx.contextBlock, /bitsadmission\.com/);
  });

  it('handles Hinglish & active-deadline queries (CMAT Dec 20) plus fallback sources when vector index is empty', () => {
    const cmat = buildVerifiedExamContext('cmat 2027 form last date kab hai');
    assert.equal(cmat.matchedRecords[0].record.id, 'cmat');
    assert.match(cmat.contextBlock, /Dec 20, 2026/);
    assert.match(cmat.contextBlock, /Feb 11, 2027/);
    assert.equal(cmat.fallbackSearchSources[0].urlPath, '/exams/cmat');

    const empty = matchOfficialExamRecords('best healthy study sleep habits');
    assert.equal(empty.length, 0);
  });

  it('prevents identity confusion across similar exam names (CMAT!=MAT, CUET-PG!=CUET-UG, CLAT!=AILET, JEE Main!=Adv, non-exam GATE/CAT)', () => {
    // 1. CMAT must not match MAT or NMAT
    const cmatMatches = matchOfficialExamRecords('What is CMAT 2027 eligibility and exam date?');
    const cmatIds = cmatMatches.map((m) => m.record.id);
    assert.deepEqual(cmatIds, ['cmat']);

    // 2. CUET PG must not pull CUET UG rules (English + Hinglish)
    const cuetPgEn = buildVerifiedExamContext('CUET PG 2027 pattern and total marks');
    assert.deepEqual(cuetPgEn.matchedRecords.map((m) => m.record.id), ['cuet-pg']);
    assert.match(cuetPgEn.contextBlock, /https:\/\/exams\.nta\.nic\.in\/cuet-pg\//);

    const cuetPgHi = buildVerifiedExamContext('cuet pg 2027 exam kab hoga aur pattern kya hai');
    assert.deepEqual(cuetPgHi.matchedRecords.map((m) => m.record.id), ['cuet-pg']);

    // 3. JEE Main single query must not mix JEE Advanced, whereas comparison matches both
    const jeeMainOnly = matchOfficialExamRecords('JEE Main 2027 session 1 city slip date');
    assert.ok(jeeMainOnly.some((m) => m.record.id === 'jee-main-1'));
    assert.ok(!jeeMainOnly.some((m) => m.record.id === 'jee-advanced'));

    const jeeCompare = matchOfficialExamRecords('Compare JEE Main vs JEE Advanced 2027 difficulty and exam dates');
    const jeeCompareIds = jeeCompare.map((m) => m.record.id);
    assert.ok(jeeCompareIds.some((id) => id.startsWith('jee-main')));
    assert.ok(jeeCompareIds.includes('jee-advanced'));

    // 4. CLAT vs AILET separation vs explicit comparison
    const ailetOnly = matchOfficialExamRecords('NLU Delhi AILET 2027 admit card download timing');
    assert.deepEqual(ailetOnly.map((m) => m.record.id), ['ailet']);

    const lawCompare = matchOfficialExamRecords('Compare CLAT vs AILET 2027 negative marking and seat matrix');
    const lawIds = lawCompare.map((m) => m.record.id);
    assert.ok(lawIds.includes('clat') && lawIds.includes('ailet'));

    // 5. Boundary / false-positive exclusions for short tokens (gate, cat)
    assert.equal(matchOfficialExamRecords('Hostel main gate closing time at LPU').length, 0);
    assert.equal(matchOfficialExamRecords('Adopt a stray cat near campus').length, 0);
  });

  it('reflects Dec 11 updated facts (XAT extension, UP Board schedule, NID DAT admit card) & Hindi exam queries', () => {
    const xat = buildVerifiedExamContext('XAT 2027 registration extended last date and fee');
    assert.equal(xat.matchedRecords[0].record.id, 'xat');
    assert.match(xat.contextBlock, /Dec 11, 2026/);
    assert.match(xat.contextBlock, /₹2,300/);

    const upBoard = buildVerifiedExamContext('UP board 2027 class 12 date sheet kab se hai');
    assert.equal(upBoard.matchedRecords[0].record.id, 'up-boards');
    assert.match(upBoard.contextBlock, /Feb 5 – Feb 24, 2027/);

    const hindiNeet = buildVerifiedExamContext('नीट यूजी 2027 परीक्षा कब है और क्या फॉर्म आ गए');
    assert.equal(hindiNeet.matchedRecords[0].record.id, 'neet-ug');
    assert.equal(hindiNeet.matchedRecords[0].isUnannounced, true);
  });

  it('filters stale versioned and legacy exam rows while keeping unrelated career/college docs', () => {
    const sample = [
      { entityType: 'knowledge_exam', urlPath: '/exams/cmat', metadata: { bundle_hash: '0000stale2025' } },
      { entityType: 'knowledge_exam', urlPath: '/exams/cmat', metadata: { bundle_hash: REGISTRY_BUNDLE_HASH } },
      { entityType: 'knowledge_exam', urlPath: '/exams/cuet', metadata: { level: 'legacy' } },
      { entityType: 'knowledge_career', urlPath: '/careers/chartered-accountant', metadata: {} },
    ];
    const filtered = filterStaleExamVectorResults(sample, new Set(['/exams/xat']), REGISTRY_BUNDLE_HASH);
    assert.equal(filtered.length, 2);
    assert.equal(filtered[0].metadata.bundle_hash, REGISTRY_BUNDLE_HASH);
    assert.equal(filtered[1].entityType, 'knowledge_career');
  });
});
