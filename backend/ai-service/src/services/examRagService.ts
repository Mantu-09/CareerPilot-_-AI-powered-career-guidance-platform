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
  { re: /\bjee\s*main|jee\s*mains|nta\s*jee/i, ids: ['jee-main-1', 'jee-main-2'] },
  { re: /\bjee\s*adv|jee\s*advanced/i, ids: ['jee-advanced'] },
  { re: /\bneet(\s*ug)?\b/i, ids: ['neet-ug'] },
  { re: /\bgate\b|robotics\s*and\s*automation/i, ids: ['gate'] },
  { re: /\bcuet[\s-]*pg\b|coqp/i, ids: ['cuet-pg'] },
  { re: /\bcuet[\s-]*ug\b|\bcuet\b/i, ids: ['cuet-ug', 'cuet-pg'] },
  { re: /\biit[\s-]*jam\b|\bjam\s*2027\b/i, ids: ['iit-jam'] },
  { re: /\bcat\b|iim\s*cat|iim\s*indore/i, ids: ['cat'] },
  { re: /\bcmat\b/i, ids: ['cmat'] },
  { re: /\bxat\b|xlri/i, ids: ['xat'] },
  { re: /\bbitsat\b|bits\s*pilani/i, ids: ['bitsat'] },
  { re: /\bmht[\s-]*cet\b|mahacet/i, ids: ['mht-cet'] },
  { re: /\bviteee\b|\bvit\b/i, ids: ['viteee'] },
  { re: /\bcomedk\b|rvce|bmsce|msrit/i, ids: ['comedk'] },
  { re: /\bwbjee\b|jadavpur/i, ids: ['wbjee'] },
  { re: /\bclat\b|consortium\s*of\s*nlus/i, ids: ['clat'] },
  { re: /\bailet\b|nlu\s*delhi/i, ids: ['ailet'] },
  { re: /\bcbse\b|class\s*10\s*board|class\s*12\s*board|12th\s*board/i, ids: ['cbse-boards'] },
  { re: /\bicse\b|\bisc\b|cisce/i, ids: ['cisce-boards'] },
  { re: /\bbihar\s*board|\bbseb\b/i, ids: ['bseb-boards'] },
  { re: /\bup\s*board|\bupmsp\b/i, ids: ['up-boards'] },
  { re: /\buceed\b/i, ids: ['uceed'] },
  { re: /\bnid\b|nid\s*dat/i, ids: ['nid-dat'] },
  { re: /\bnift\b/i, ids: ['nift'] },
  { re: /\bupsc\b|civil\s*services|\bias\b/i, ids: ['upsc-cse'] },
  { re: /\bnda\b/i, ids: ['nda'] },
  { re: /\bcds\b/i, ids: ['cds'] },
  { re: /\bssc(\s*cgl)?\b/i, ids: ['ssc-cgl'] },
  { re: /\brrb(\s*ntpc)?\b|railway/i, ids: ['rrb-ntpc'] },
  { re: /\bnsp\b|national\s*scholarship/i, ids: ['nsp-scholarship'] },
  { re: /\bkcet\b/i, ids: ['kcet'] },
  { re: /\bkeam\b/i, ids: ['keam'] },
  { re: /\bsrmjeee\b/i, ids: ['srmjeee'] },
];

export function matchOfficialExamRecords(queryText: string, limit: number = 4): VerifiedExamRagMatch[] {
  const clean = (queryText || '').trim();
  if (!clean) return [];
  const lower = clean.toLowerCase();
  const scores = new Map<string, number>();

  for (const syn of QUERY_SYNONYMS) {
    if (syn.re.test(clean)) {
      syn.ids.forEach((id, idx) => {
        scores.set(id, (scores.get(id) || 0) + (10 - idx));
      });
    }
  }

  for (const rec of EXAM_OFFICIAL_KNOWLEDGE) {
    let s = scores.get(rec.id) || 0;
    if (lower.includes(rec.id)) s += 8;
    if (lower.includes(rec.shortName.toLowerCase())) s += 7;
    if (lower.includes(rec.name.toLowerCase())) s += 9;
    if (rec.tags.some((t) => t.length >= 3 && lower.includes(t.toLowerCase()))) s += 2;
    if (s > 0) scores.set(rec.id, s);
  }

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

  const uncertaintyGuardrails: string[] = [];
  const lines: string[] = [
    `Registry Version: ${REGISTRY_BUNDLE_HASH} (Verified: ${REGISTRY_LAST_VERIFIED})`,
    'AUTHORITY RULE: Prefer these verified CareerPilot Official Exam Registry facts over any conflicting legacy summary or general prior. Distinguish officially announced dates from historical patterns and unannounced cycles explicitly.',
  ];

  for (const { record, isUnannounced } of matchedRecords) {
    lines.push(
      `\n### ${record.name} [${record.verificationStatus}]`,
      `- Authority: ${record.conductingAuthority} | Cycle: ${record.examCycle} | Admission Year: ${record.admissionYear}`,
      `- Official Portal: ${record.officialUrl}`,
      `- Source Notice: ${record.sourceDocument} (Notice Date: ${record.publishedDate}, Verified: ${record.lastVerified})`,
      `- Verified Schedule Summary: ${record.verifiedScheduleSummary}`
    );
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
