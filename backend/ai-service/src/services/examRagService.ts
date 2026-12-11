import {
  EXAM_OFFICIAL_KNOWLEDGE,
  REGISTRY_LAST_VERIFIED,
  REGISTRY_BUNDLE_HASH,
  SyncedOfficialExamRecord,
} from '../data/examOfficialKnowledge';

export interface VerifiedExamRagMatch {
  record: SyncedOfficialExamRecord;
  score: number;
  isUnannounced: boolean;
}

export interface VerifiedExamContextResult {
  matchedRecords: VerifiedExamRagMatch[];
  contextBlock: string;
  uncertaintyGuardrails: string[];
  registryVersion: string;
  lastVerified: string;
  fallbackSearchSources: Array<{
    entityType: string;
    title: string;
    urlPath: string;
    similarity: number;
  }>;
}

const SUPPLEMENTAL_EXAM_PATTERNS: Record<string, string> = {
  'gate': 'GATE 2027 (IIT Madras): 65 questions / 100 marks (15 GA + 85 Core/Math) across 30 disciplines including newly added Robotics & Automation (RA); Textile merged into XE9. Negative marking on MCQs only (-1/3, -2/3); zero negative on MSQ & NAT.',
  'cuet-pg': 'CUET-PG 2027 (NTA): 75 compulsory domain-specific MCQs totaling 300 marks in 90 minutes (+4/-1). Generic Part A General Test was removed for standard papers. Bilingual English/Hindi for common/humanities/science papers (English only for M.Tech/Higher Science).',
  'jee-main-1': 'JEE Main 2027 Paper 1 (B.E./B.Tech): 75 compulsory questions (25 Physics, 25 Chemistry, 25 Math: 20 MCQs + 5 compulsory Numericals), 300 marks, 3 hours (+4/-1). No minimum Class 12 % to sit exam; 75% (65% SC/ST) or Top 20 %ile applies at JoSAA NIT/IIIT admission.',
  'jee-main-2': 'JEE Main 2027 Session 2 opens Jan 5–Feb 3 (bulletin p.5; public notice marks Session 2 tentative). Best NTA normalized percentile of Sessions 1 & 2 counts for AIR.',
  'neet-ug': 'NEET UG 2027 pattern (subject to official 2027 NTA bulletin): historical recent pattern is 180 compulsory MCQs (45 Physics, 45 Chemistry, 90 Biology), 720 marks, 180 mins (+4/-1). Official 2027 schedule is currently AWAITING NTA announcement.',
  'cat': 'CAT 2026 was conducted by IIM Indore on Nov 29, 2026 (68 questions / 204 marks across 120 mins with 40-min locked sections: VARC 24 Qs/72m, DILR 22 Qs/66m, QA 22 Qs/66m; +3/-1 MCQs, 0 negative TITA; Provisional Key Dec 3, Objections Dec 8–10). CAT 2027 requires any recognized graduation >=50% (45% SC/ST/PwD) — official 2027 schedule expected mid-2027.',
  'cbse-boards': 'CBSE 2027 Date Sheet (Circular dated Nov 6, 2026 on cbse.gov.in): Class 10 (83 subjects) runs Feb 16 – Mar 9, 2027; Class 12 (121 subjects) runs Feb 16 – Apr 9, 2027 starting 10:30 AM IST. Minimum 33% passing criteria (separately in Class 12 theory & practicals).',
  'bitsat': 'BITSAT 2027 AY 2027–28 notification is AWAITING official announcement on bits-pilani.ac.in/admissions/. Historical pattern: 130 MCQs (+3/-1) + 12 bonus Qs, 180 mins; BITSAT admission typically mandates 75% PCM Class 12 aggregate & >=60% each in Physics, Chemistry, Math.',
  'cmat': 'CMAT 2027 (NTA): Online registration OPEN until Dec 20, 2026 (late fee Dec 22–25; corrections Dec 26–28; Admit Card Feb 4; Exam Date Feb 11, 2027). 100 MCQs / 400 marks / 180 mins (+4/-1) with zero sectional time lock.',
  'iit-jam': 'IIT JAM 2027 (IIT Kharagpur): Confirmed Exam Date Feb 14, 2027 (FN 9:30 AM CY/GG/MA; AN 2:30 PM BT/EN/MS/PH), Result Mar 18, 2027. 60 Qs / 100 marks (MCQ -1/3 & -2/3; zero negative in MSQ & NAT).',
  'comedk': 'COMEDK UGET 2027: AWAITING official 2027 schedule on comedk.org. Pattern: 180 MCQs (60 each Physics/Chemistry/Math) in 180 mins for 180 marks with ZERO negative marking; open All-India without Karnataka domicile.',
  'ailet': 'AILET 2027 (NLU Delhi): Scheduled Dec 13, 2026 (2–4 PM IST). 150 MCQs / 150 marks / 120 mins (English 50, GK 30, Logical Reasoning 70; +1/-0.25); NLU Delhi admits exclusively via AILET, not CLAT.',
};

const QUERY_SYNONYMS: Array<{ re: RegExp; ids: string[] }> = [
  { re: /\bjee[\s-]*main(?:s)?\b|\bnta\s+jee\b|जेईई\s*(?:मेन|मुख्य)/i, ids: ['jee-main-1', 'jee-main-2'] },
  { re: /\bjee[\s-]*adv(?:anced)?\b|जेईई\s*एडवांस्ड/i, ids: ['jee-advanced'] },
  { re: /\bneet(?:[\s-]*ug)?\b|नीट(?:\s*यूजी)?/i, ids: ['neet-ug'] },
  { re: /\bini[\s-]*cet\b|\baiims\s+pg\b/i, ids: ['ini-cet'] },
  { re: /\bgate(?:\s*202[67]|\s*exam|\s*paper|\s*score|\s*syllab|\s*cutoff|\s*pattern|\s*admit|\s*registr|s\b)|गेट\s*(?:202[67]|परीक्षा|एग्जाम|पेपर|सिलेबस)/i, ids: ['gate'] },
  { re: /robotics\s+and\s+automation/i, ids: ['gate'] },
  { re: /\bcuet[\s-]*pg\b|\bcoqp\b|सीयूईटी[\s-]*पीजी/i, ids: ['cuet-pg'] },
  { re: /\bcuet[\s-]*ug\b|सीयूईटी[\s-]*यूजी/i, ids: ['cuet-ug'] },
  { re: /\biit[\s-]*jam\b|\bjam\s+202[67]\b|\bjoaps\b/i, ids: ['iit-jam'] },
  { re: /\bcat(?:\s*202[67]|\s*exam|\s*iim|\s*eligib|\s*cutoff|\s*percentil|\s*pattern|\s*score|\s*result|\s*key)\b|\biim[\s-]+cat\b|\biim\s+indore|कैट\s*(?:202[67]|परीक्षा|फॉर्म)/i, ids: ['cat'] },
  { re: /\bcmat\b|सीमैट/i, ids: ['cmat'] },
  { re: /\baima[\s-]*mat\b|\bmat\s+(?:exam|202[67]|registration|pattern|date|last\s+date|feb|dec)\b/i, ids: ['mat'] },
  { re: /\bnmat\b/i, ids: ['nmat'] },
  { re: /\bsnap(?:\s+test|\s+202[67]|\s+exam|\s+siu|\s+symbio)/i, ids: ['snap'] },
  { re: /\bxat\b|\bxlri\b|एक्सएटी/i, ids: ['xat'] },
  { re: /\bbitsat\b|\bbits\s+pilani\b/i, ids: ['bitsat'] },
  { re: /\bmht[\s-]*cet\b|\bmahacet\b/i, ids: ['mht-cet'] },
  { re: /\bviteee\b|\bvit\s+(?:b\.?tech|exam|202[67]|vellore)/i, ids: ['viteee'] },
  { re: /\bcomedk\b|\brvce\b|\bbmsce\b|\bmsrit\b/i, ids: ['comedk'] },
  { re: /\bwbjee\b|\bjadavpur\b/i, ids: ['wbjee'] },
  { re: /\bclat\b|\bconsortium\s+of\s+nlus\b|क्लैट/i, ids: ['clat'] },
  { re: /\bailet\b|\bnlu\s+delhi\b|ऐलेट/i, ids: ['ailet'] },
  { re: /\bcbse\b|\bclass\s*10\s*board|\bclass\s*12\s*board|\b12th\s*board|\b10th\s*board|सीबीएसई/i, ids: ['cbse-boards'] },
  { re: /\bicse\b|\bisc\s+(?:board|202[67]|class\s*12)|\bcisce\b/i, ids: ['cisce-boards'] },
  { re: /\bbihar\s+board\b|\bbseb\b|बिहार\s*बोर्ड/i, ids: ['bseb-boards'] },
  { re: /\bup\s+board\b|\bupmsp\b|यूपी\s*बोर्ड/i, ids: ['up-boards'] },
  { re: /\buceed\b/i, ids: ['uceed'] },
  { re: /\bnid[\s-]*dat\b|\bnid\s+(?:202[67]|exam|prelims|admit|design)/i, ids: ['nid-dat'] },
  { re: /\bnift(?:ee)?\b/i, ids: ['nift'] },
  { re: /\bupsc(?:[\s-]*cse)?\b|\bcivil\s+services\b|\bias\s+exam\b/i, ids: ['upsc-cse'] },
  { re: /\bnda\b/i, ids: ['nda'] },
  { re: /\bcds\b/i, ids: ['cds'] },
  { re: /\bssc[\s-]*cgl\b|\bssc\s+(?:exam|calendar|202[67])/i, ids: ['ssc-cgl'] },
  { re: /\brrb[\s-]*ntpc\b|\brailway\s+ntpc\b/i, ids: ['rrb-ntpc'] },
  { re: /\bnsp\b|\bnational\s+scholarship\b/i, ids: ['nsp-scholarship'] },
  { re: /\bkcet\b/i, ids: ['kcet'] },
  { re: /\bkeam\b/i, ids: ['keam'] },
  { re: /\bap[\s-]*eapcet\b|\bap[\s-]*eamcet\b/i, ids: ['ap-eapcet'] },
  { re: /\btg[\s-]*eapcet\b|\bts[\s-]*eamcet\b/i, ids: ['tg-eapcet'] },
  { re: /\bsrmjeee\b/i, ids: ['srmjeee'] },
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWordToken(text: string, term: string): boolean {
  const t = term.trim();
  if (!t) return false;
  const re = new RegExp(`(?<![a-z0-9])${escapeRegExp(t)}(?![a-z0-9])`, 'i');
  return re.test(text);
}

const GENERIC_NON_DISCRIMINATING_TAGS = new Set([
  'exam',
  'nta',
  'mba',
  'law',
  'design',
  'engineering',
  'medical',
  'board',
  'boards',
  'class 12',
  'class 10',
  'pg',
  'ug',
  '2026',
  '2027',
  'cuet',
  'jee',
  'cat',
  'upsc',
]);

export function matchOfficialExamRecords(queryText: string, limit: number = 4): VerifiedExamRagMatch[] {
  const clean = (queryText || '').trim();
  if (!clean) return [];
  const scores = new Map<string, number>();

  // Handle unqualified "CUET" or "JEE" only when specific level (UG/PG, Main/Advanced) wasn't named
  const hasCuetPg = /\bcuet[\s-]*pg\b|\bcoqp\b/i.test(clean);
  const hasCuetUg = /\bcuet[\s-]*ug\b/i.test(clean);
  if (/\bcuet\b/i.test(clean) && !hasCuetPg && !hasCuetUg) {
    scores.set('cuet-ug', 10);
    scores.set('cuet-pg', 9);
  }

  const hasJeeMain = /\bjee[\s-]*main(?:s)?\b/i.test(clean);
  const hasJeeAdv = /\bjee[\s-]*adv(?:anced)?\b/i.test(clean);
  if (/\bjee\b/i.test(clean) && !hasJeeMain && !hasJeeAdv) {
    scores.set('jee-main-1', 10);
    scores.set('jee-main-2', 9);
    scores.set('jee-advanced', 8);
  }

  // Handle standalone "GATE" / "CAT" / "MAT" safely without colliding with non-exam words or composite exam names
  const isPhysicalGateContext =
    (/\b(college|university|campus|hostel|entry|main|front|back|school|security)\s+(?:[a-z]+\s+){0,2}gate\b/i.test(clean) ||
      /\bgate\s+(?:closing|timings?|pass|entry)\b/i.test(clean)) &&
    !/\b(gate\s+202[67]|gate\s+exam|iitm|iit|m\.?tech|psu|paper|syllab)\b/i.test(clean);
  if (/\bgate\b/i.test(clean) && !isPhysicalGateContext && !scores.has('gate')) {
    scores.set('gate', 10);
  }
  const isAnimalCatContext = /\b(pet|domestic|stray|Persian|Siamese)\s+cat\b/i.test(clean);
  if (/\bcat\b/i.test(clean) && !isAnimalCatContext && !scores.has('cat')) {
    scores.set('cat', 10);
  }
  if (/\bmat\b/i.test(clean) && !/\b(cmat|nmat)\b/i.test(clean) && !/\byoga\s+mat\b/i.test(clean)) {
    scores.set('mat', (scores.get('mat') || 0) + 10);
  }

  for (const syn of QUERY_SYNONYMS) {
    if (syn.re.test(clean)) {
      syn.ids.forEach((id, idx) => {
        scores.set(id, (scores.get(id) || 0) + (12 - idx));
      });
    }
  }

  for (const rec of EXAM_OFFICIAL_KNOWLEDGE) {
    if (rec.id === 'gate' && isPhysicalGateContext) continue;
    if (rec.id === 'cat' && isAnimalCatContext) continue;
    let s = scores.get(rec.id) || 0;
    if (hasWordToken(clean, rec.id)) s += 10;
    if (hasWordToken(clean, rec.shortName)) {
      // Never let shortName bypass explicit exclusions (e.g., CUET PG vs CUET UG, CMAT vs MAT)
      if (rec.id === 'cuet-ug' && hasCuetPg && !hasCuetUg) s += 0;
      else if (rec.id === 'cuet-pg' && hasCuetUg && !hasCuetPg) s += 0;
      else if (rec.id === 'mat' && (hasWordToken(clean, 'cmat') || hasWordToken(clean, 'nmat'))) s += 0;
      else s += 8;
    }
    if (hasWordToken(clean, rec.name)) s += 11;
    const specificTagMatch = rec.tags.some(
      (t) => t.length >= 3 && !GENERIC_NON_DISCRIMINATING_TAGS.has(t.toLowerCase()) && hasWordToken(clean, t)
    );
    if (specificTagMatch) s += 3;
    if (s > 0) scores.set(rec.id, s);
  }

  // Specificity pruning: remove sibling exams not explicitly requested in single-exam queries
  if (hasCuetPg && !hasCuetUg) scores.delete('cuet-ug');
  if (hasCuetUg && !hasCuetPg) scores.delete('cuet-pg');
  if (hasJeeMain && !hasJeeAdv) scores.delete('jee-advanced');
  if (hasJeeAdv && !hasJeeMain) {
    scores.delete('jee-main-1');
    scores.delete('jee-main-2');
  }
  if (hasWordToken(clean, 'cmat') && !hasWordToken(clean, 'mat')) scores.delete('mat');
  if (hasWordToken(clean, 'nmat') && !hasWordToken(clean, 'mat')) scores.delete('mat');
  if (hasWordToken(clean, 'ailet') && !hasWordToken(clean, 'clat')) scores.delete('clat');
  if (hasWordToken(clean, 'clat') && !hasWordToken(clean, 'ailet')) scores.delete('ailet');

  const matched = [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id, score]) => {
      const record = EXAM_OFFICIAL_KNOWLEDGE.find((r) => r.id === id);
      if (!record) return null;
      const isUnannounced = /awaiting official/i.test(record.verificationStatus);
      return { record, score, isUnannounced };
    })
    .filter((x): x is VerifiedExamRagMatch => x !== null);

  return matched;
}

export function buildVerifiedExamContext(queryText: string): VerifiedExamContextResult {
  const matchedRecords = matchOfficialExamRecords(queryText, 4);
  if (matchedRecords.length === 0) {
    return {
      matchedRecords: [],
      contextBlock: '',
      uncertaintyGuardrails: [],
      registryVersion: REGISTRY_BUNDLE_HASH,
      lastVerified: REGISTRY_LAST_VERIFIED,
      fallbackSearchSources: [],
    };
  }

  const asksHistoricalYear = /\b202[0-5]\b/.test(queryText);
  const uncertaintyGuardrails: string[] = [];
  const lines: string[] = [
    `Registry Version: ${REGISTRY_BUNDLE_HASH} (Verified: ${REGISTRY_LAST_VERIFIED})`,
    'AUTHORITY RULE: Prefer these verified CareerPilot Official Exam Registry facts over any conflicting legacy summary or general prior. Distinguish officially announced dates from historical patterns and unannounced cycles explicitly.',
    asksHistoricalYear
      ? 'CYCLE SEPARATION RULE: The student explicitly asked about a historical cycle (2020-2025). Answer historical questions strictly as past reference and clearly separate them from the current 2026-2027 cycle below without conflating years.'
      : 'CYCLE SEPARATION RULE: Separate any historical 2024-2025 cutoff/stat/pattern from the active 2026-2027 official exam cycle; never apply 2024-2025 dates to 2027.',
  ];

  for (const { record, isUnannounced } of matchedRecords) {
    const effectiveStatus = getEffectiveExamStatus(record);
    lines.push(
      `\n### ${record.name} [${effectiveStatus}]`,
      `- Authority: ${record.conductingAuthority} | Cycle: ${record.examCycle} | Admission Year: ${record.admissionYear} | Classification: ${record.evidenceClassification}`,
      `- Official Portal: ${record.officialUrl}`,
      `- Source Notice: ${record.sourceDocument} [${record.sourceSectionOrRef}] (Notice Date: ${record.publishedDate}, Verified: ${record.lastVerified})`,
      `- Verified Schedule Summary: ${record.verifiedScheduleSummary}`
    );
    if (effectiveStatus === 'Status pending review (deadline passed)') {
      const deadlineRule = `Registration deadline (${record.registrationDeadline || record.nextReviewDate}) has passed. Do NOT claim registration is currently open; direct the student to check ${record.officialUrl} for closure or any late extension.`;
      uncertaintyGuardrails.push(deadlineRule);
      lines.push(`- REGISTRATION DEADLINE NOTICE: ${deadlineRule}`);
    }
    if (record.officialNoticeUrl) {
      lines.push(`- Direct Official Bulletin / Notice: ${record.officialNoticeUrl}`);
    }
    if (record.applicationFee) {
      lines.push(`- Verified Application Fee: ${record.applicationFee}${record.lateFee ? ` (Additional Late Fee: ${record.lateFee})` : ''}`);
    }
    if (record.admitCardDate) {
      lines.push(`- Admit Card / City Slip Schedule: ${record.admitCardDate}`);
    }
    if (record.resultDate) {
      lines.push(`- Result / Answer Key Schedule: ${record.resultDate}`);
    }
    if (SUPPLEMENTAL_EXAM_PATTERNS[record.id]) {
      lines.push(`- Verified Pattern & Eligibility Rules: ${SUPPLEMENTAL_EXAM_PATTERNS[record.id]}`);
    }
    if (record.guideSlug) {
      lines.push(`- CareerPilot Hub: /exams/${record.guideSlug}`);
    }
    if (isUnannounced) {
      const rule = `${record.name} is currently "${record.verificationStatus}". State explicitly that official 2027 dates/registration are NOT yet announced, direct the student to ${record.officialUrl}, and label any historical timing strictly as historical reference.`;
      uncertaintyGuardrails.push(rule);
      lines.push(`- UNCERTAINTY GUARDRAIL: ${rule}`);
    }
  }

  const fallbackSearchSources = matchedRecords.map((m, idx) => ({
    entityType: 'knowledge_exam',
    title: m.record.name,
    urlPath: m.record.guideSlug ? `/exams/${m.record.guideSlug}` : `/exam-calendar?category=${m.record.calendarCategory}`,
    similarity: Number((0.95 - idx * 0.05).toFixed(2)),
  }));

  return {
    matchedRecords,
    contextBlock: lines.join('\n'),
    uncertaintyGuardrails,
    registryVersion: REGISTRY_BUNDLE_HASH,
    lastVerified: REGISTRY_LAST_VERIFIED,
    fallbackSearchSources,
  };
}

/**
 * Effective status helper: automatically flags expired "Registration open"
 * records for review once registrationDeadline / nextReviewDate passes.
 */
export function getEffectiveExamStatus(
  rec: Pick<SyncedOfficialExamRecord, 'verificationStatus' | 'registrationDeadline' | 'nextReviewDate'>,
  asOfDateIso?: string
): string {
  const todayIso =
    asOfDateIso ||
    new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
  if (rec.verificationStatus === 'Registration open') {
    const expiryDate = rec.registrationDeadline || rec.nextReviewDate;
    if (expiryDate && /^\d{4}-\d{2}-\d{2}$/.test(expiryDate) && todayIso > expiryDate) {
      return 'Status pending review (deadline passed)';
    }
  }
  return rec.verificationStatus;
}

export interface GroundedExamCardFields {
  exam_name: string;
  exam_date: string;
  registration_deadline: string;
  status: string;
  official_source: string;
  calendar_link: string;
  fee?: string;
  late_fee?: string;
  admit_card_date?: string;
  result_date?: string;
}

const CARD_ALLOWED_ROUTE_RE =
  /^\/(exams\/[a-z0-9-]+|exam-calendar(\?[^#\s]*)?|colleges(\/[^\s]*)?|guides(\/[^\s]*)?|notes(\/[^\s]*)?|papers(\/[^\s]*)?)$/i;
const APPLICANT_COUNT_AS_SEATS_RE =
  /(applicant|candidate|aspirant|appeared|appearing|registered|test[\s-]*taker|lakh|million|crore)/i;
const PROSE_UNANNOUNCED_RE =
  /\b(?:not\s+(?:yet\s+)?(?:officially\s+)?(?:announced|released|declared|out)|awaiting\s+official|official\s+(?:schedule|dates?|notification|bulletin)\s+(?:has|have)\s+not\s+been\s+(?:announced|released)|abhi\s+ghoshit\s+nahi|nahi\s+aay[aei]|ghoshit\s+nahi)\b/i;

function extractVerifiedExamDateText(rec: SyncedOfficialExamRecord, effectiveStatus: string): string {
  if (/awaiting official/i.test(effectiveStatus) || rec.evidenceClassification === 'Awaiting official announcement') {
    return 'Awaiting official announcement';
  }
  if (rec.examDateSummary) {
    const cleanSummary = rec.examDateSummary.trim();
    const isTentative =
      rec.evidenceClassification === 'Official tentative schedule' ||
      /tentative/i.test(effectiveStatus);
    if (isTentative && !/^tentative/i.test(cleanSummary)) {
      return `Tentative: ${cleanSummary}`;
    }
    return cleanSummary;
  }
  if (rec.id === 'cat') {
    return 'CAT 2026 held Nov 29, 2026; CAT 2027 Awaiting official announcement';
  }
  if (rec.id === 'clat') {
    return 'Held Dec 6, 2026 (2027 admission cycle)';
  }
  const s = rec.verifiedScheduleSummary || '';
  const isTentative =
    rec.evidenceClassification === 'Official tentative schedule' ||
    /tentative/i.test(effectiveStatus) ||
    /tentative\s+(?:exam\s+window|cbt\s+window|two-attempt\s+schedule)/i.test(s);

  let rawDate = '';
  const patterns = [
    /(?:Exam\s+Dates?(?:\s+Confirmed)?|Exam\s+Window\s+Confirmed|Test\s+Dates|Testing\s+Window|Written\s+Entrance\s*\([^)]+\)|Prelims(?:\s*starts)?|DAT\s+Prelims)\s*:\s*([^|]+)/i,
    /(?:Tentative\s+(?:Two-Attempt\s+Schedule|CBT\s+Window|Exam\s+Window))\s*[—:-]\s*([^|()]+)/i,
    /(?:Class\s*10|ICSE|BSEB|Phase\s*1|Graduate\s+CBT-1|Starts\s+Feb)[^|]*/i,
  ];
  for (const re of patterns) {
    const m = s.match(re);
    if (m) {
      rawDate = (m[1] || m[0]).replace(/\([^)]*(?:min|Apply\s+by)[^)]*\)/gi, '').trim();
      break;
    }
  }
  if (!rawDate) {
    if (/Starts\s+/i.test(s) || /Exam\s+(?:Apr|Feb|Jan|May|Sep)/i.test(s) || /Feb\s+\d|Mar\s+\d|Apr\s+\d|Dec\s+\d|Jan\s+\d/i.test(s)) {
      rawDate = s.trim();
    } else {
      return isTentative ? `Tentative: See ${rec.officialUrl}` : `See ${rec.officialUrl}`;
    }
  }
  rawDate = rawDate.replace(/\s*\|\s*$/, '').trim();
  if (isTentative && !/^tentative/i.test(rawDate)) {
    return `Tentative: ${rawDate}`;
  }
  return rawDate;
}

function extractVerifiedRegistrationText(rec: SyncedOfficialExamRecord, effectiveStatus: string): string {
  if (/awaiting official/i.test(effectiveStatus) || rec.evidenceClassification === 'Awaiting official announcement') {
    return 'Awaiting official notification';
  }
  if (effectiveStatus === 'Examination completed') {
    return 'Closed (Examination completed)';
  }
  if (effectiveStatus === 'Status pending review (deadline passed)') {
    return rec.registrationDeadline
      ? `Deadline ${rec.registrationDeadline} passed (check portal)`
      : 'Deadline passed — check portal';
  }
  if (effectiveStatus === 'Registration closed') {
    const closedMatch = rec.description.match(/closed\s+[A-Za-z]+\s+\d+(?:,\s*\d{4})?/i);
    return closedMatch ? closedMatch[0] : 'Registration closed';
  }
  if (rec.registrationSummary) {
    return rec.registrationSummary.trim();
  }
  const s = rec.verifiedScheduleSummary || '';
  const openMatch = s.match(
    /(?:App(?:lication)?\s+Window|Reg(?:istration)?\s+(?:Open\s+till|Extended\s+till)|Apply\s+(?:till|by)|Extended\s+Student\s+Deadline)\s*[:-]?\s*([^|)]+)/i
  );
  if (openMatch && openMatch[1]) {
    return openMatch[1]
      .replace(/\s*\([^)]*Fee[^)]*$/i, '')
      .replace(/\s*\([^)]*Fee[^)]*\)/gi, '')
      .replace(/,\s*Exam\b.*$/i, '')
      .trim();
  }
  if (rec.registrationDeadline) {
    return `Open till ${rec.registrationDeadline}`;
  }
  return 'Check official notification';
}

function extractVerifiedFeeText(rec: SyncedOfficialExamRecord): string | undefined {
  if (rec.applicationFee) {
    return rec.applicationFee.trim();
  }
  const combined = `${rec.verifiedScheduleSummary} ${rec.amendmentNotes}`;
  // Never confuse late/correction/processing charges with the base application fee
  const baseOnly = combined
    .replace(/(?:additional\s+)?(?:late|correction|processing)\s+fee[^|.;)]*/gi, '')
    .replace(/\([^)]*late[-\s]*fee[^)]*\)/gi, '');
  const feeMatch = baseOnly.match(/₹[\d,]+(?:\s*\+\s*₹[\d,]+\/[^\s|)]+|\/phase)?/i);
  return feeMatch ? feeMatch[0].trim() : undefined;
}

export function getStructuredExamCardFacts(
  rec: SyncedOfficialExamRecord,
  asOfDateIso?: string
): GroundedExamCardFields {
  const status = getEffectiveExamStatus(rec, asOfDateIso);
  const fee = extractVerifiedFeeText(rec);
  return {
    exam_name: rec.name,
    exam_date: extractVerifiedExamDateText(rec, status),
    registration_deadline: extractVerifiedRegistrationText(rec, status),
    status,
    official_source: rec.officialUrl,
    calendar_link: rec.guideSlug
      ? `/exams/${rec.guideSlug}`
      : `/exam-calendar?category=${rec.calendarCategory}`,
    ...(fee ? { fee } : {}),
    ...(rec.lateFee ? { late_fee: rec.lateFee } : {}),
    ...(rec.admitCardDate ? { admit_card_date: rec.admitCardDate } : {}),
    ...(rec.resultDate ? { result_date: rec.resultDate } : {}),
  };
}

function resolveExamRecordForCard(
  rawExamName: string,
  queryHint: string
): SyncedOfficialExamRecord | undefined {
  const cardText = rawExamName.trim();
  const matchesFromName = cardText ? matchOfficialExamRecords(cardText, 4) : [];
  let candidates = matchesFromName;
  if (candidates.length === 0 && queryHint) {
    const queryMatches = matchOfficialExamRecords(queryHint, 4);
    if (queryMatches.length === 1 || (queryMatches.length === 2 && queryMatches.every((m) => m.record.id.startsWith('jee-main')))) {
      candidates = queryMatches;
    }
  }
  if (candidates.length === 0) return undefined;

  // Prefer specific JEE Main session when card or query mentions Session 2 / Apr
  if (candidates.some((m) => m.record.id.startsWith('jee-main'))) {
    const combined = `${cardText} ${queryHint}`;
    const wantsSession2 = /\bsession\s*2\b|\bapr(?:il)?\b|\bmarch\b/i.test(combined) && !/\bsession\s*1\b/i.test(cardText);
    if (wantsSession2) {
      const s2 = candidates.find((m) => m.record.id === 'jee-main-2');
      if (s2) return s2.record;
    }
  }
  return candidates[0].record;
}

export function sanitizeExamCardObject(
  card: Record<string, unknown>,
  queryHint: string = '',
  surroundingProse: string = '',
  asOfDateIso?: string
): Record<string, unknown> {
  if (!card || card.type !== 'exam_card') return card;

  const rawName = String(card.exam_name || '').trim();
  const matchedRec = resolveExamRecordForCard(rawName, queryHint);

  const sanitized: Record<string, unknown> = {
    type: 'exam_card',
    exam_name: rawName || matchedRec?.name || 'Entrance Examination',
  };

  // Validate seats strictly — applicant/candidate counts must never be shown as seats
  const rawSeats = typeof card.seats === 'string' ? card.seats.trim() : '';
  if (rawSeats && !APPLICANT_COUNT_AS_SEATS_RE.test(rawSeats) && /seat|intake/i.test(rawSeats)) {
    sanitized.seats = rawSeats;
  }

  // Validate internal calendar link
  const rawLink = typeof card.calendar_link === 'string' ? card.calendar_link.trim() : '';
  const defaultLink = matchedRec
    ? (matchedRec.guideSlug ? `/exams/${matchedRec.guideSlug}` : `/exam-calendar?category=${matchedRec.calendarCategory}`)
    : '/exam-calendar';
  sanitized.calendar_link =
    rawLink && CARD_ALLOWED_ROUTE_RE.test(rawLink) ? rawLink : defaultLink;

  if (matchedRec) {
    const facts = getStructuredExamCardFacts(matchedRec, asOfDateIso);
    sanitized.exam_date = facts.exam_date;
    sanitized.registration_deadline = facts.registration_deadline;
    sanitized.status = facts.status;
    sanitized.official_source = facts.official_source;
    sanitized.calendar_link =
      rawLink && CARD_ALLOWED_ROUTE_RE.test(rawLink) && !matchedRec.guideSlug
        ? rawLink
        : facts.calendar_link;
    if (facts.fee) {
      sanitized.fee = facts.fee;
    }
    if (facts.late_fee) {
      sanitized.late_fee = facts.late_fee;
    }
    if (facts.admit_card_date) {
      sanitized.admit_card_date = facts.admit_card_date;
    }
    if (facts.result_date) {
      sanitized.result_date = facts.result_date;
    }
    // Preserve optional validated eligibility only if consistent (never hallucinated ISO date/fee)
    if (typeof card.eligibility === 'string' && card.eligibility.trim() && card.eligibility.trim().length <= 120) {
      sanitized.eligibility = card.eligibility.trim();
    }
    return sanitized;
  }

  // Fallback for unlisted exam: prevent ISO date hallucination when prose says unannounced
  const proseSaysUnannounced = PROSE_UNANNOUNCED_RE.test(surroundingProse);
  const rawDate = card.exam_date === null || card.exam_date === undefined ? '' : String(card.exam_date).trim();
  if (proseSaysUnannounced || !rawDate || /^(?:null|undefined|tba|unknown)$/i.test(rawDate)) {
    sanitized.exam_date = 'Awaiting official announcement';
    sanitized.registration_deadline = 'Awaiting official notification';
    sanitized.status = 'Awaiting official announcement';
  } else {
    sanitized.exam_date = rawDate;
    if (typeof card.registration_deadline === 'string' && card.registration_deadline.trim()) {
      sanitized.registration_deadline = card.registration_deadline.trim();
    }
    if (typeof card.status === 'string' && card.status.trim()) {
      sanitized.status = card.status.trim();
    }
  }
  if (typeof card.official_source === 'string' && /^https?:\/\//i.test(card.official_source.trim())) {
    sanitized.official_source = card.official_source.trim();
  }

  return sanitized;
}

/**
 * Deterministic post-processor across all ```card ... ``` fences in AI markdown output.
 * Rewrites/grounds every exam_card directly against OFFICIAL_EXAM_KNOWLEDGE while
 * preserving college_card, teacher_card, roadmap_card, and interview_report intact.
 */
export function sanitizeAndGroundExamCardsInMarkdown(
  markdown: string,
  queryHint: string = '',
  asOfDateIso?: string
): string {
  if (!markdown || !markdown.includes('```card')) return markdown;
  const nonCardProse = markdown.replace(/```card[\s\S]*?```/g, ' ');

  return markdown.replace(/```card[ \t]*\r?\n([\s\S]*?)```/g, (fullMatch, body: string) => {
    const lines = body
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return fullMatch;

    let changed = false;
    const outLines: string[] = [];
    for (const line of lines) {
      try {
        const parsed = JSON.parse(line);
        if (parsed && typeof parsed === 'object' && parsed.type === 'exam_card') {
          const grounded = sanitizeExamCardObject(parsed, queryHint, nonCardProse, asOfDateIso);
          outLines.push(JSON.stringify(grounded));
          changed = true;
        } else {
          outLines.push(line);
        }
      } catch {
        outLines.push(line);
      }
    }

    if (!changed) return fullMatch;
    return `\`\`\`card\n${outLines.join('\n')}\n\`\`\``;
  });
}

/**
 * Streaming SSE chunk sanitizer: passes prose immediately while buffering only
 * ```card ... ``` fences (~200 bytes) long enough to deterministically ground
 * any exam_card before emitting SSE chunks to the browser.
 */
export function createStreamingCardSanitizer(
  queryHint: string,
  emitChunk: (safeText: string) => void,
  asOfDateIso?: string
): {
  push: (chunk: string) => void;
  flush: () => string;
} {
  let pending = '';
  let insideCardFence = false;
  let fullSanitized = '';

  const emit = (text: string) => {
    if (!text) return;
    fullSanitized += text;
    emitChunk(text);
  };

  const trailingPartialFenceLen = (text: string): number => {
    const maxCheck = Math.min(text.length, 7);
    const target = '```card';
    for (let len = maxCheck; len >= 1; len--) {
      if (target.startsWith(text.slice(text.length - len))) {
        return len;
      }
    }
    return 0;
  };

  const processBuffer = (isEnd: boolean) => {
    while (pending.length > 0) {
      if (!insideCardFence) {
        const openIdx = pending.indexOf('```card');
        if (openIdx !== -1) {
          if (openIdx > 0) {
            emit(pending.slice(0, openIdx));
            pending = pending.slice(openIdx);
          }
          insideCardFence = true;
          continue;
        }
        if (isEnd) {
          emit(pending);
          pending = '';
          break;
        }
        const keep = trailingPartialFenceLen(pending);
        const safeCutoff = pending.length - keep;
        if (safeCutoff > 0) {
          emit(pending.slice(0, safeCutoff));
          pending = pending.slice(safeCutoff);
        }
        break;
      } else {
        // Look for closing ``` fence on its own line (or anywhere after header newline)
        const firstNewline = pending.indexOf('\n');
        if (firstNewline === -1) {
          if (isEnd) {
            emit(pending);
            pending = '';
            insideCardFence = false;
          }
          break;
        }
        const closeIdx = pending.indexOf('```', firstNewline + 1);
        if (closeIdx !== -1) {
          const rawBlock = pending.slice(0, closeIdx + 3);
          const safeBlock = sanitizeAndGroundExamCardsInMarkdown(rawBlock, queryHint, asOfDateIso);
          emit(safeBlock);
          pending = pending.slice(closeIdx + 3);
          insideCardFence = false;
          continue;
        }
        if (isEnd) {
          const safePartial = sanitizeAndGroundExamCardsInMarkdown(pending, queryHint, asOfDateIso);
          emit(safePartial);
          pending = '';
          insideCardFence = false;
        }
        break;
      }
    }
  };

  return {
    push(chunk: string) {
      if (!chunk) return;
      pending += chunk;
      processBuffer(false);
    },
    flush(): string {
      processBuffer(true);
      return fullSanitized;
    },
  };
}

/**
 * Filter stale versioned or superseded legacy exam rows out of semantic vector search results
 * while preserving unrelated career, college, and scenario knowledge.
 */
export function filterStaleExamVectorResults<
  T extends { entityType?: string; urlPath?: string; metadata?: Record<string, any> }
>(
  rawResults: T[],
  matchedHubPaths: Set<string>,
  registryVersion: string = REGISTRY_BUNDLE_HASH
): T[] {
  return rawResults.filter((r) => {
    if (r.entityType !== 'knowledge_exam') return true;
    if (r.metadata?.bundle_hash && r.metadata.bundle_hash !== registryVersion) {
      return false;
    }
    if (matchedHubPaths.has(String(r.urlPath || ''))) {
      return r.metadata?.bundle_hash === registryVersion;
    }
    if (!r.metadata?.bundle_hash && matchedHubPaths.size > 0) {
      return false;
    }
    return true;
  });
}
