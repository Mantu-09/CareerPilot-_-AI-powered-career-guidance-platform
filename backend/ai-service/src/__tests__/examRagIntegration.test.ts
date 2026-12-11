import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildFullPrompt } from '../config/systemPrompt';
import {
  buildVerifiedExamContext,
  createStreamingCardSanitizer,
  filterStaleExamVectorResults,
  getEffectiveExamStatus,
  matchOfficialExamRecords,
  sanitizeAndGroundExamCardsInMarkdown,
} from '../services/examRagService';
import { buildGeneratedKnowledgeFile } from '../scripts/syncExamRegistry';
import { examSeeds } from '../seeds/exams';
import { EXAM_OFFICIAL_KNOWLEDGE, REGISTRY_BUNDLE_HASH, REGISTRY_LAST_VERIFIED } from '../data/examOfficialKnowledge';
import { aiChat, aiChatStream, aiSearch, classifyAiProviderError } from '../controllers/ai.controller';
import { pool } from '../config/database';
import * as geminiService from '../services/gemini';
import * as vectorSearchService from '../services/vectorSearch';

describe('AI & RAG Official 2027 Examination Knowledge Integration Suite', () => {
  it('stays deterministically in sync with frontend examOfficialRegistry.ts without stale drift', () => {
    const frontendRegistryPath = path.resolve(__dirname, '../../../../frontend/src/content/exams/examOfficialRegistry.ts');
    const raw = fs.readFileSync(frontendRegistryPath, 'utf8');
    const regenerated = buildGeneratedKnowledgeFile(raw);
    assert.equal(regenerated.bundleHash, REGISTRY_BUNDLE_HASH);
    assert.equal(regenerated.records.length, EXAM_OFFICIAL_KNOWLEDGE.length);
    assert.equal(REGISTRY_LAST_VERIFIED, '2026-12-12');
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

  it('deterministically grounds exam_card blocks and blocks unannounced date hallucination, invalid seats, and dead links (chat/search/stream)', () => {
    // 1. Unannounced NEET UG 2027 must overwrite hallucinated "2027-05-02" even when prose is Hinglish
    const neetHallucinated = [
      'Bhai NEET UG 2027 ki official dates abhi NTA ne announce nahi ki hain.',
      '```card',
      '{"type":"exam_card","exam_name":"NEET UG 2027","exam_date":"2027-05-02","registration_deadline":"Awaiting NTA Official Notification","seats":"24 lakh applicants","calendar_link":"/exams/neet-2027-bad","guaranteed_rank":100}',
      '```',
      'Check https://neet.nta.nic.in for updates.',
    ].join('\n');
    const fixedNeet = sanitizeAndGroundExamCardsInMarkdown(
      neetHallucinated,
      'UP Board 12th ke saath NEET UG 2027 preparation kaise karu'
    );
    const neetCardMatch = fixedNeet.match(/```card\n([\s\S]*?)\n```/);
    assert.ok(neetCardMatch);
    const neetCard = JSON.parse(neetCardMatch[1]);
    assert.equal(neetCard.exam_date, 'Awaiting official announcement');
    assert.equal(neetCard.status, 'Awaiting official announcement');
    assert.equal(neetCard.official_source, 'https://neet.nta.nic.in');
    assert.equal(neetCard.calendar_link, '/exams/neet-ug');
    assert.equal(neetCard.seats, undefined);
    assert.equal(neetCard.guaranteed_rank, undefined);
    assert.doesNotMatch(fixedNeet, /2027-05-02/);

    // 2. Unannounced BITSAT 2027 must overwrite guessed May date and legacy URL
    const bitsatHallucinated =
      'BITSAT 2027 awaiting notice.\n```card\n{"type":"exam_card","exam_name":"BITSAT 2027","exam_date":"2027-05-19","seats":"3+ lakh applicants","calendar_link":"/bitsat"}\n```';
    const fixedBitsat = sanitizeAndGroundExamCardsInMarkdown(bitsatHallucinated, 'BITSAT 2027 date');
    const bitsatCard = JSON.parse(fixedBitsat.match(/```card\n([\s\S]*?)\n```/)![1]);
    assert.equal(bitsatCard.exam_date, 'Awaiting official announcement');
    assert.equal(bitsatCard.calendar_link, '/exams/bitsat');
    assert.equal(bitsatCard.seats, undefined);

    // 3. Confirmed JEE Main Session 1 vs Tentative Session 2 schedules
    const jeeCombined = [
      'Comparing both sessions:',
      '```card',
      '{"type":"exam_card","exam_name":"JEE Main 2027 (Session 1)","exam_date":"2027-01-22","seats":"13+ lakh applicants","calendar_link":"/exam-calendar"}',
      '{"type":"exam_card","exam_name":"MHT CET 2027","exam_date":"2027-04-16","calendar_link":"/exams/mht-cet"}',
      '```',
    ].join('\n');
    const fixedMulti = sanitizeAndGroundExamCardsInMarkdown(jeeCombined, 'Compare JEE Main and MHT CET 2027');
    const lines = fixedMulti.match(/```card\n([\s\S]*?)\n```/)![1].split('\n').map((l) => JSON.parse(l));
    assert.match(lines[0].exam_date, /Jan 20, 21, 22, 23, 24 & 28, 2027/);
    assert.equal(lines[0].calendar_link, '/exams/jee-main');
    assert.equal(lines[0].seats, undefined);
    assert.match(lines[1].exam_date, /^Tentative:/);
    assert.equal(lines[1].status, 'Tentative — announced by authority');

    // 4. Preserves non-exam_card (college_card / roadmap_card / interview_report) intact
    const roadmapReply = 'Plan:\n```card\n{"type":"roadmap_card","title":"NEET Plan","steps":[{"step":"NCERT","duration":"6 weeks"}]}\n```';
    assert.equal(sanitizeAndGroundExamCardsInMarkdown(roadmapReply, 'NEET plan'), roadmapReply);

    // 5. SSE Streaming sanitizer buffers ```card blocks across fragmented chunks & emits grounded card
    const streamedChunks: string[] = [];
    const streamer = createStreamingCardSanitizer('NEET UG 2027 dates', (c) => streamedChunks.push(c));
    const fullRawStream = neetHallucinated;
    for (let i = 0; i < fullRawStream.length; i += 9) {
      streamer.push(fullRawStream.slice(i, i + 9));
    }
    const streamedFull = streamer.flush();
    assert.equal(streamedChunks.join(''), streamedFull);
    assert.doesNotMatch(streamedFull, /2027-05-02/);
    assert.match(streamedFull, /Awaiting official announcement/);

    // 6. Deadline expiry safety: XAT Dec 11 deadline has passed in registry AND active open records roll over automatically after deadline
    const xatRec = EXAM_OFFICIAL_KNOWLEDGE.find((r) => r.id === 'xat')!;
    assert.equal(xatRec.verificationStatus, 'Status pending review (deadline passed)');
    assert.equal(getEffectiveExamStatus(xatRec, '2026-12-12'), 'Status pending review (deadline passed)');
    const cmatRec = EXAM_OFFICIAL_KNOWLEDGE.find((r) => r.id === 'cmat')!;
    assert.equal(getEffectiveExamStatus(cmatRec, '2026-12-20'), 'Registration open');
    assert.equal(getEffectiveExamStatus(cmatRec, '2026-12-21'), 'Status pending review (deadline passed)');

    const xatCtx = buildVerifiedExamContext('XAT 2027 registration deadline');
    assert.match(xatCtx.contextBlock, /\[Status pending review \(deadline passed\)\]/);
    assert.match(xatCtx.contextBlock, /REGISTRATION DEADLINE NOTICE/);
    assert.doesNotMatch(xatCtx.contextBlock, /\[Registration open\]/);

    // 7. CMAT fee must reflect verified NTA Bulletin p.4 category fees (never late fee ₹500 alone)
    const cmatCardMarkdown = [
      'CMAT 2027 registration is open till Dec 20, 2026.',
      '```card',
      '{"type":"exam_card","exam_name":"CMAT 2027","exam_date":"2027-02-11","fee":"₹500"}',
      '```',
    ].join('\n');
    const cmatGrounded = JSON.parse(
      sanitizeAndGroundExamCardsInMarkdown(cmatCardMarkdown, 'CMAT 2027 exam date and fee', '2026-12-12')
        .match(/```card\n([\s\S]*?)\n```/)![1]
    );
    assert.equal(cmatGrounded.exam_date, 'Feb 11, 2027');
    assert.match(cmatGrounded.fee, /Gen(?:eral)? Male:\s*₹2,500/);
    assert.match(cmatGrounded.fee, /₹1,250/);
    assert.doesNotMatch(cmatGrounded.fee, /^₹500$/);
    assert.match(cmatGrounded.late_fee, /₹500/);
    assert.equal(cmatGrounded.admit_card_date, 'Feb 4, 2027');

    // 8. XAT card must separate exam_date, admit_card_date, registration_deadline, and fee, and reflect deadline passed
    const xatCardMarkdown = '```card\n{"type":"exam_card","exam_name":"XAT 2027"}\n```';
    const xatGrounded = JSON.parse(
      sanitizeAndGroundExamCardsInMarkdown(xatCardMarkdown, 'XAT 2027 exam date', '2026-12-12')
        .match(/```card\n([\s\S]*?)\n```/)![1]
    );
    assert.equal(xatGrounded.exam_date, 'Jan 3, 2027 (2:00–5:00 PM IST)');
    assert.doesNotMatch(xatGrounded.exam_date, /Reg Extended|Admit Card|₹2,300/i);
    assert.equal(xatGrounded.admit_card_date, '~Dec 20, 2026');
    assert.equal(xatGrounded.status, 'Status pending review (deadline passed)');
    assert.equal(xatGrounded.registration_deadline, 'Deadline 2026-12-11 passed (check portal)');
    assert.doesNotMatch(xatGrounded.registration_deadline, /Fee|₹2,300/i);
    assert.match(xatGrounded.fee, /₹2,300/);

    const cmatPostDeadline = JSON.parse(
      sanitizeAndGroundExamCardsInMarkdown(cmatCardMarkdown, 'CMAT 2027 exam date and fee', '2026-12-21')
        .match(/```card\n([\s\S]*?)\n```/)![1]
    );
    assert.equal(cmatPostDeadline.registration_deadline, 'Deadline 2026-12-20 passed (check portal)');
    assert.equal(cmatPostDeadline.status, 'Status pending review (deadline passed)');
  });

  it('produces clean, non-leaking structured card fields across all 42 official exam registry records', () => {
    assert.equal(EXAM_OFFICIAL_KNOWLEDGE.length, 42);
    for (const rec of EXAM_OFFICIAL_KNOWLEDGE) {
      const card = JSON.parse(
        sanitizeAndGroundExamCardsInMarkdown(
          `\`\`\`card\n{"type":"exam_card","exam_name":${JSON.stringify(rec.name)}}\n\`\`\``,
          rec.name
        ).match(/```card\n([\s\S]*?)\n```/)![1]
      );
      assert.ok(card.exam_date && card.exam_date.length > 0, `${rec.id} missing exam_date`);
      assert.doesNotMatch(card.exam_date, /Reg\s+Extended|Admit\s+Card:|Apply\s+by/i, `${rec.id} leaked metadata into exam_date: ${card.exam_date}`);
      assert.doesNotMatch(card.registration_deadline || '', /\(Fee|Exam\s+Apr|^&/i, `${rec.id} leaked metadata into registration_deadline: ${card.registration_deadline}`);
      if (card.fee) {
        assert.notEqual(card.fee.trim(), '₹500', `${rec.id} must not report ₹500 late fee as base fee`);
      }
      assert.ok(card.calendar_link.startsWith('/'), `${rec.id} invalid calendar_link`);
      assert.match(card.official_source, /^https?:\/\//, `${rec.id} invalid official_source`);
    }
  });

  it('handles mocked Gemini HTTP 429 RESOURCE_EXHAUSTED safely across search, chat, and stream without fabricating data or leaking secrets', async () => {
    const classified429 = classifyAiProviderError({
      status: 429,
      message: '[429 Too Many Requests] Quota exceeded (RESOURCE_EXHAUSTED) key=AIzaFakeSecret',
    });
    assert.equal(classified429.statusCode, 429);
    assert.equal(classified429.code, 'AI_QUOTA_EXHAUSTED');
    assert.equal(classified429.isQuotaOrRateLimit, true);
    assert.doesNotMatch(classified429.userMessage, /AIzaFakeSecret|stack|at\s+/i);

    const origGen = (geminiService as any).generateResponse;
    const origStream = (geminiService as any).generateStreamingResponse;
    const origSearch = (vectorSearchService as any).semanticSearch;
    let providerCalls = 0;
    const make429 = () => Object.assign(
      new Error('[429 Too Many Requests] Quota exceeded for generativelanguage.googleapis.com (RESOURCE_EXHAUSTED)'),
      { status: 429, code: 'RESOURCE_EXHAUSTED' }
    );

    try {
      (geminiService as any).generateResponse = async () => { providerCalls++; throw make429(); };
      (geminiService as any).generateStreamingResponse = async () => { providerCalls++; throw make429(); };
      (vectorSearchService as any).semanticSearch = async () => [];

      const makeMockRes = () => {
        const res: any = {
          statusCode: 200,
          headers: {} as Record<string, string>,
          chunks: [] as string[],
          jsonBody: undefined as any,
          writableEnded: false,
          headersSent: false,
          setHeader(k: string, v: string) { this.headers[k] = v; },
          status(code: number) { this.statusCode = code; return this; },
          json(body: any) { this.jsonBody = body; this.headersSent = true; this.writableEnded = true; return this; },
          write(chunk: string) { this.headersSent = true; this.chunks.push(chunk); return true; },
          end() { this.writableEnded = true; return this; },
        };
        return res;
      };

      // 1. aiSearch preserves deterministic official results with aiResponse=undefined
      const searchRes = makeMockRes();
      await aiSearch({ body: { query: 'CMAT 2027' }, headers: {} } as any, searchRes);
      assert.equal(searchRes.statusCode, 200);
      assert.equal(searchRes.jsonBody.success, true);
      assert.equal(searchRes.jsonBody.data.aiResponse, undefined);
      assert.ok(searchRes.jsonBody.data.results.some((r: any) => r.url === '/exams/cmat'));

      // 2. aiChat returns HTTP 429 with clean rate-limit message and zero leaked credentials/stack
      const chatRes = makeMockRes();
      await aiChat({ body: { message: 'When is CMAT 2027?' }, headers: {} } as any, chatRes);
      assert.equal(chatRes.statusCode, 429);
      assert.equal(chatRes.jsonBody.success, false);
      assert.equal(chatRes.jsonBody.code, 'AI_QUOTA_EXHAUSTED');
      assert.match(chatRes.jsonBody.message, /rate-limited/i);
      assert.doesNotMatch(JSON.stringify(chatRes.jsonBody), /RESOURCE_EXHAUSTED|stack|GEMINI_API_KEY/i);

      // 3. aiChatStream emits verified sources and clean SSE error event then closes cleanly
      const streamRes = makeMockRes();
      await aiChatStream({ body: { message: 'When is CMAT 2027?' }, headers: {} } as any, streamRes);
      const ssePayload = streamRes.chunks.join('');
      assert.equal(streamRes.writableEnded, true);
      assert.match(ssePayload, /"type":"sources"/);
      assert.match(ssePayload, /"type":"error".*rate-limited/i);
      assert.doesNotMatch(ssePayload, /"type":"chunk"|"type":"done"/);
      assert.equal(providerCalls, 3);
    } finally {
      (geminiService as any).generateResponse = origGen;
      (geminiService as any).generateStreamingResponse = origStream;
      (vectorSearchService as any).semanticSearch = origSearch;
    }
  });

  after(async () => {
    await pool.end().catch(() => {});
  });
});
