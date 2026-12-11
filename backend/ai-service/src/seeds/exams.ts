import { SeedDocument } from './colleges';
import {
  EXAM_OFFICIAL_KNOWLEDGE,
  REGISTRY_BUNDLE_HASH,
  REGISTRY_LAST_VERIFIED,
} from '../data/examOfficialKnowledge';

const LEGACY_STATIC_EXAM_SEEDS: SeedDocument[] = [
  {
    entityType: 'knowledge_exam',
    entityId: 'jee-main',
    contentTitle: 'JEE Main 2025 — Joint Entrance Examination Main',
    contentSummary: 'JEE Main is the gateway to NITs, IIITs, and CFTIs. Conducted by NTA twice a year.',
    contentText: `JEE Main is India's largest engineering entrance exam, the gateway to 31 NITs, 25 IIITs, and 28 CFTIs. Also qualifies top 2.5 lakh students for JEE Advanced (IIT admission).
Conducting body: National Testing Agency (NTA).
Frequency: Twice a year — January session and April session. Best of 2 scores considered.
Eligibility: Class 12 PCM with 75% marks (65% for SC/ST). No upper age limit (removed in 2023).
Exam pattern: 90 questions — Physics (30), Chemistry (30), Mathematics (30). 300 marks total. 3 hours.
MCQ questions: +4 for correct, -1 for wrong. Numerical questions: +4 for correct, no negative marking.
2024 statistics: 12.3 lakh registered, 11.7 lakh appeared. 56 students scored 300/300.
Percentile system: Score is converted to percentile (0-100). Percentile 99.9+ needed for top NITs CSE.
JEE Advanced qualification: Top 2.5 lakh JEE Main qualifiers can appear for JEE Advanced.
Key topics to prepare: Calculus, Mechanics, Organic Chemistry, Algebra, Thermodynamics.
Preparation time: Typically 1-2 years of dedicated study after Class 10.
Coaching: Kota (Allen, Resonance, Vibrant), Hyderabad (Sri Chaitanya, Narayana), online (Unacademy, PW).
Attempt limit: 3 attempts in 3 consecutive years (for Class 12 passout year and next 2 years).`,
    urlPath: '/exams/jee-main',
    metadata: { category: 'engineering', level: 'national', conducting_body: 'NTA', frequency: 'twice_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'jee-advanced',
    contentTitle: 'JEE Advanced 2025 — Joint Entrance Examination Advanced (IIT Admission)',
    contentSummary: 'JEE Advanced is the IIT admission exam. Only top 2.5 lakh JEE Main qualifiers can appear.',
    contentText: `JEE Advanced is the exam for admission to IITs — India's most prestigious engineering institutions. Only the top 2.5 lakh JEE Main rank holders can appear.
Conducting IIT: Rotates annually among IITs (IIT Madras conducted 2024).
Eligibility: Must be in top 2.5 lakh JEE Main rank. Only 2 attempts allowed in 2 consecutive years.
Pattern: 2 papers of 3 hours each. Both compulsory on the same day. Typically 54-57 questions each.
Question types: MCQ (single correct, multiple correct), integer type, matching, paragraph-based.
Marking: Complex marking scheme — partial marking for multi-correct. Negative marking varies by question type.
2024 stats: 1.97 lakh appeared, 48,248 qualified. Topper: Venba from Jalgaon, Maharashtra — AIR 1.
Cutoff 2024: General category 90+ marks out of ~360 to qualify. For IIT Bombay CSE ~330+ marks.
JEE Advanced Paper 1 vs Paper 2: Both cover Physics, Chemistry, Mathematics. Paper 2 is generally harder.
Preparation: JEE Advanced requires deeper conceptual understanding than JEE Main. Pure rote learning won't work.
Key differences from JEE Main: No fixed syllabus overlap. Tests application and analysis, not just formula application.
Mock tests: IIT past papers from 1978-2024 are publicly available — most important preparation resource.`,
    urlPath: '/exams/jee-advanced',
    metadata: { category: 'engineering', level: 'national', conducting_body: 'IIT (rotates)', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'neet-ug',
    contentTitle: 'NEET UG 2025 — National Eligibility cum Entrance Test (Medical)',
    contentSummary: 'NEET UG is the single medical entrance exam for MBBS, BDS, BAMS, BSMS in India.',
    contentText: `NEET UG (National Eligibility cum Entrance Test) is the only entrance exam for all medical (MBBS), dental (BDS), AYUSH (BAMS/BHMS/BUMS/BSMS), and nursing programs in India.
Conducting body: National Testing Agency (NTA).
Frequency: Once a year (usually May). Results in June.
Eligibility: Class 12 PCB with 50% marks (40% for OBC/SC/ST). Age: 17-25 years (25 years for general, relaxed for reserved).
Pattern: 200 questions — Physics (50), Chemistry (50), Biology/Zoology/Botany (100). 720 marks. 3 hours 20 minutes.
Marking: +4 for correct, -1 for wrong.
2024 stats: 24 lakh appeared. 13.16 lakh qualified. Highest score: 720/720 by multiple students.
AIIMS cutoff: General category rank 1-50 for AIIMS Delhi.
Government MBBS cutoff: Top state government colleges need rank 1-5000 (General).
Private MBBS: Ranks 5000-50,000 can get private medical colleges (fees ₹15L-1Cr per year).
BAMS/BHMS cutoff: Ranks 50,000-1,50,000 can get government BAMS/BHMS colleges.
Attempts: No limit on attempts. Many students take 2-3 attempts.
Drop year trend: 60%+ of AIIMS Delhi students took at least one drop year.
Preparation time: Typically 2 years (Class 11-12) + 1-2 drop years for top ranks.
Most important: NCERT Biology chapters are the backbone. 60-70% NEET Biology directly from NCERT.`,
    urlPath: '/exams/neet-ug',
    metadata: { category: 'medical', level: 'national', conducting_body: 'NTA', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'clat',
    contentTitle: 'CLAT 2025 — Common Law Admission Test (NLU Admission)',
    contentSummary: 'CLAT is the national law entrance for 24 National Law Universities. For LLB and BA LLB programs.',
    contentText: `CLAT (Common Law Admission Test) is the gateway to 24 National Law Universities (NLUs) in India. India's premier law entrance examination.
Conducting body: Consortium of NLUs (rotates annually).
Frequency: Once a year (usually December for next year's admission).
Programs: 5-year BA LLB (after Class 12) and 1-year LLM (after LLB).
Eligibility (UG): Class 12 with 45% marks (40% for SC/ST). No age limit.
Pattern (2024 onwards): 120 questions — Comprehension-based. English (28-32 Qs), Current Affairs & GK (35-39 Qs), Legal Reasoning (35-39 Qs), Logical Reasoning (28-32 Qs), Quantitative Techniques (13-17 Qs). 2 hours.
Marking: +1 for correct, -0.25 for wrong.
2024 stats: 70,000+ appeared. NLSIU Bangalore cutoff: ~105/120. NLU Delhi: ~103/120.
Top NLUs: NLSIU Bangalore (#1), NALSAR Hyderabad (#2), NUJS Kolkata (#3), NLU Delhi (#4), NLU Jodhpur (#5).
Career after NLU: Litigation, corporate law (law firms), judicial services, LLM abroad, government jobs.
Salary: Top NLU graduates placed at Trilegal, AZB, Cyril Amarchand at ₹15-22 LPA starting.
Preparation: Current affairs is crucial. 1-year dedicated prep typically sufficient.
AILET: NLU Delhi has its own exam (AILET). Separate from CLAT. 150 seats.`,
    urlPath: '/exams/clat',
    metadata: { category: 'law', level: 'national', conducting_body: 'Consortium of NLUs', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'cuet',
    contentTitle: 'CUET 2025 — Common University Entrance Test (Central Universities)',
    contentSummary: 'CUET is the entrance exam for 250+ central and state universities including DU, JNU, AMU.',
    contentText: `CUET (Common University Entrance Test) replaced individual entrance tests for central universities from 2022. Now used by 250+ universities including Delhi University, JNU, AMU, BHU.
Conducting body: NTA (National Testing Agency).
Frequency: Once a year (May-June).
Programs: Undergraduate admissions (BA, BCom, BSc, BBA, BCA, etc.).
Eligibility: Class 12 pass/appearing. No minimum marks (universities decide their own cutoffs).
Pattern: Section 1A: Languages (13 languages to choose from). Section 1B: 20 additional languages. Section 2: Domain subjects (27 subjects — choose up to 6). Section 3: General Test (optional for some colleges). 3 hours 15 minutes.
Marking: +5 for correct, -1 for wrong (Section 2 domain). +5/-1 for Section 3.
2024 stats: 14.9 lakh registered. One of India's largest exams after NEET.
DU cutoffs: Miranda House Economics — 99%ile. SRCC BCom — 99%ile. St. Stephen's — 97-99%ile.
JNU: Uses CUET for most UG programs. Strong in humanities and social sciences.
Advantage: Single exam for multiple universities. Students can apply to 250+ colleges with one score.
Key change: Class 12 board marks no longer the primary admission criterion — CUET percentile is.
Preparation: Focus on NCERT textbooks for domain subjects. General test needs logical reasoning and current affairs.`,
    urlPath: '/exams/cuet',
    metadata: { category: 'arts_commerce_science', level: 'national', conducting_body: 'NTA', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'cat',
    contentTitle: 'CAT 2025 — Common Admission Test (IIM and Top B-School Admission)',
    contentSummary: 'CAT is the gateway to IIMs and 1200+ B-schools. India\'s most competitive management exam.',
    contentText: `CAT (Common Admission Test) is the premier management entrance exam conducted by IIMs. Accepted by IIMs and 1200+ other B-schools across India.
Conducting body: IIMs (rotates — IIM Calcutta conducts 2024 CAT).
Frequency: Once a year (November).
Eligibility: Any bachelor's degree with 50% marks (45% for SC/ST/PwD). Final year students can apply.
Pattern: 3 sections — VARC (Verbal Ability & Reading Comprehension, 40 mins), DILR (Data Interpretation & Logical Reasoning, 40 mins), QA (Quantitative Aptitude, 40 mins). 66 questions. 2 hours.
Marking: +3 for correct MCQ, -1 for wrong MCQ. No negative for TITA (Type In The Answer) questions.
2024 stats: 3.27 lakh registered, 2.93 lakh appeared. Highest score 99.99 percentile needed for IIM A/B/C.
IIM A/B/C cutoff: 99+ percentile overall, 95+ per section, plus work experience, diversity, academics.
Other IIMs: IIM L/I/K accept 97+ percentile.
FMS Delhi: Accepts CAT. Average package ₹25+ LPA. Lowest fees among top B-schools (₹2L total).
MDI Gurgaon, SP Jain, NITIE, JBIMS: Top non-IIM schools accepting CAT.
Preparation time: 6-12 months of serious preparation. Coaching optional but helpful.
Work experience: IIMs strongly prefer 2-5 years of work experience for call and final admission.
Diversity: Non-engineers and women get slight advantage in IIM shortlisting.`,
    urlPath: '/exams/cat',
    metadata: { category: 'management', level: 'national', conducting_body: 'IIM (rotates)', frequency: 'once_yearly', graduation: 'required' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'gate',
    contentTitle: 'GATE 2025 — Graduate Aptitude Test in Engineering',
    contentSummary: 'GATE is for M.Tech admission to IITs/NITs and PSU jobs. Career-defining exam.',
    contentText: `GATE (Graduate Aptitude Test in Engineering) tests engineering/science fundamentals for M.Tech/M.Sc admission to IITs, NITs, IISc, and PSU recruitment.
Conducting body: IITs and IISc jointly (one IIT conducts each year — IIT Roorkee for GATE 2025).
Frequency: Once a year (February). Registration September-October.
Eligibility: B.E./B.Tech/B.Sc(Research)/M.Sc final year or completed. No age limit.
Papers: 30 papers covering all engineering and science disciplines. Choose your relevant paper.
Pattern: 65 questions. 100 marks. 3 hours. MCQ + MSQ + NAT (Numerical Answer Type). No negative for NAT.
Marking: 1-mark and 2-mark questions. MCQs have 1/3 and 2/3 negative marking.
2024 stats: 7+ lakh appeared across all papers. CS paper: 1.8 lakh appeared.
GATE score validity: 3 years.
For M.Tech: GATE 99+ percentile for IIT Bombay/Delhi/Madras CSE. 90+ percentile for NIT M.Tech.
PSU recruitment: ONGC, GAIL, BHEL, NTPC, IOCL, Power Grid use GATE scores for direct recruitment. Salary: ₹8-12 LPA starting with PSU perks.
For PhD: GATE score used for PhD admission + ₹31,000/month stipend from MHRD.
Specializations available: Computer Science, ECE, Mechanical, Civil, Chemical, Electrical, Life Sciences, Instrumentation, and more.
Preparation: 6-12 months for fresh graduates. NPTEL lectures + standard textbooks + previous GATE papers.`,
    urlPath: '/exams/gate',
    metadata: { category: 'engineering_postgrad', level: 'national', conducting_body: 'IIT/IISc', frequency: 'once_yearly', graduation: 'required' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'upsc-cse',
    contentTitle: 'UPSC Civil Services Examination (IAS/IPS/IFS) 2025',
    contentSummary: 'UPSC CSE is India\'s most prestigious exam. Selection for IAS, IPS, IFS and 24 other services.',
    contentText: `UPSC Civil Services Examination (CSE) is India's most prestigious competitive exam, selecting officers for IAS, IPS, IFS, IRS, and 21 other services.
Conducting body: Union Public Service Commission (UPSC).
Frequency: Once a year. Prelims in May-June, Mains in September, Interview in March-April.
Eligibility: Any bachelor's degree. Age: 21-32 years (General), 21-35 (OBC), 21-37 (SC/ST). 6 attempts for General, 9 for OBC, unlimited for SC/ST (till age limit).
Total vacancies 2024: ~1056. CSE 2023: 1016 vacancies, 10.8 lakh applicants (ratio ~1:1000).
Stage 1 — Prelims: 2 papers. GS Paper 1 (100 Qs, 200 marks) + CSAT Paper 2 (80 Qs, 200 marks, qualifying 33%). MCQ format. 2 hours each.
Stage 2 — Mains: 9 papers. Essay, GS I-IV, Optional Subject (2 papers), 2 language papers (qualifying). 5-day examination.
Stage 3 — Interview/Personality Test: 275 marks. Assesses overall suitability.
Success tips: 12-18 months minimum preparation. NCERT books 6-12 for foundation. Hindu newspaper daily.
Optional subjects: Choose wisely. Popular: Geography, History, Sociology, Political Science, Public Administration.
Salary: IAS ₹56,100/month + perks (government accommodation, car, DA). Effective package equivalent to ₹25-30 LPA.
Preparation cost: ₹50,000-3L for coaching. Self-study possible with discipline.`,
    urlPath: '/exams/upsc-cse',
    metadata: { category: 'government', level: 'national', conducting_body: 'UPSC', frequency: 'once_yearly', graduation: 'required' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'ssc-cgl',
    contentTitle: 'SSC CGL 2025 — Staff Selection Commission Combined Graduate Level',
    contentSummary: 'SSC CGL is the exam for Group B and C central government posts. Good salary and job security.',
    contentText: `SSC CGL (Staff Selection Commission Combined Graduate Level) is one of India's most popular exams for central government Group B and C posts.
Conducting body: Staff Selection Commission (SSC).
Posts: Inspector Income Tax, Assistant Section Officer, Sub-Inspector CBI, Auditor, Accountant, Junior Statistical Investigator, etc.
Eligibility: Any bachelor's degree. Age 18-27 years for most posts (relaxation for reserved categories).
Pattern — Tier 1: 100 questions (General Intelligence 25 + General Awareness 25 + Quantitative Aptitude 25 + English 25). 200 marks. 60 minutes. -0.5 per wrong answer.
Pattern — Tier 2: 4 sections. Session 1: Maths (30 Qs) + Reasoning (30 Qs). Session 2: English (45 Qs) + GK (25 Qs). Session 3: Computer knowledge (20 Qs). Session 4: Typing test (qualifying).
2024 stats: 35+ lakh applied for ~17,727 vacancies.
Salary: Grade Pay 4200 (₹29,200/month) to Grade Pay 4800 (₹44,900/month). Grade Pay varies by post.
Perks: House rent allowance, transport allowance, medical, Dearness Allowance, 7th Pay Commission benefits.
Top posts by demand: Inspector (Central Excise/Income Tax) — popular for field work. AAO (Assistant Accounts Officer) — best for accounts. ASO (Ministry) — good posting in Delhi.
Preparation time: 6-12 months. Maths and English are critical. Previous year papers are most important.
Coaching: Optional but useful. Many self-study successes with YouTube (Khan GS Research Centre, Unacademy).`,
    urlPath: '/exams/ssc-cgl',
    metadata: { category: 'government', level: 'national', conducting_body: 'SSC', frequency: 'once_yearly', graduation: 'required' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'ibps-po',
    contentTitle: 'IBPS PO 2025 — Institute of Banking Personnel Selection Probationary Officer',
    contentSummary: 'IBPS PO is the exam for bank Probationary Officer posts in 11 public sector banks.',
    contentText: `IBPS PO (Probationary Officer) exam recruits POs for 11 public sector banks: Bank of Baroda, Canara Bank, Union Bank, Punjab National Bank, Bank of India, and others.
Conducting body: IBPS (Institute of Banking Personnel Selection).
Eligibility: Any bachelor's degree. Age: 20-30 years (relaxation for reserved categories).
Stage 1 — Prelims: English (30 Qs, 20 mins) + Quantitative Aptitude (35 Qs, 20 mins) + Reasoning (35 Qs, 20 mins). 100 questions, 1 hour total. -0.25 negative marking.
Stage 2 — Mains: Reasoning & Computer (45 Qs, 60 mins) + English (35 Qs, 40 mins) + Data Analysis (35 Qs, 45 mins) + General, Economy, Banking Awareness (40 Qs, 35 mins) + English Descriptive (Letter & Essay, 30 mins).
Stage 3 — Interview: 100 marks.
Vacancies 2024: ~4455 PO vacancies across 11 banks.
Salary: Starting ₹41,960/month + DA + HRA + other allowances. Effective ₹55,000-65,000/month in-hand.
Probation: 2 years probation period after joining.
Career growth: PO → Manager (3-5 years) → Senior Manager → Assistant General Manager → General Manager.
Preparation time: 4-6 months if basics are clear. Current affairs (banking news) is very important.
Similar exams: SBI PO (separate, harder), RBI Grade B (toughest banking exam, ₹2L+ CTC).`,
    urlPath: '/exams/ibps-po',
    metadata: { category: 'banking', level: 'national', conducting_body: 'IBPS', frequency: 'once_yearly', graduation: 'required' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'nda',
    contentTitle: 'NDA 2025 — National Defence Academy Examination',
    contentSummary: 'NDA is the exam for Army, Navy, Air Force officer training after Class 12. Highly prestigious.',
    contentText: `NDA (National Defence Academy) exam is conducted by UPSC for entry into Army, Navy, and Air Force wings of the National Defence Academy and Indian Naval Academy.
Conducting body: UPSC (Union Public Service Commission).
Frequency: Twice a year — April and September.
Eligibility: Class 12 pass (or appearing). Age: 16.5 to 19.5 years.
Subject requirement: PCM for Navy/Air Force wings. Any stream for Army wing.
Physical fitness: Medical examination mandatory. Specific vision, height, weight requirements.
Pattern: Mathematics (300 marks, 120 Qs) + General Ability Test (600 marks, 150 Qs — English 200 + GK 400). 2.5 hours each paper.
Marking: +2.5 per correct, -0.83 per wrong (Mathematics). +4 per correct, -1.33 per wrong (GAT).
SSB Interview: 5-day Service Selection Board interview after written exam. Psychology tests, Group Discussion, Personal Interview. 900 marks total.
2024 stats: 4.5 lakh applicants. ~6600 recommended for SSB. ~500-600 final selections.
Training: 3-year residential training at NDA Khadakwasla, Pune (joint training). Then 1-year at respective service academies (IMA/INA/AFA).
Salary during training: ₹56,100/month (stipend). After commissioning: Lieutenant with ₹56,100-₹2,50,000 scale.
Career path: Military career with promotions. Retirement typically at 54-58 with pension.
Honest assessment: Extremely prestigious career with excellent lifestyle. Not just a job — a way of life. Requires physical fitness, leadership qualities, and genuine passion for defence service.`,
    urlPath: '/exams/nda',
    metadata: { category: 'defence', level: 'national', conducting_body: 'UPSC', frequency: 'twice_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'bitsat',
    contentTitle: 'BITSAT 2025 — BITS Pilani Admission Test',
    contentSummary: 'BITSAT is BITS Pilani\'s own entrance exam for BE, MSc, and integrated dual degrees.',
    contentText: `BITSAT (BITS Admission Test) is the entrance exam for BITS Pilani's campuses at Pilani, Goa, and Hyderabad. No JEE required — BITSAT is the only path to BITS.
Conducting body: BITS Pilani.
Frequency: Once a year (May-June). Online, computer-based test.
Eligibility: Class 12 PCM with 75% aggregate AND Physics, Chemistry, Mathematics minimum 60% each.
Pattern: 130 questions. Physics (30), Chemistry (30), English Proficiency (15), Logical Reasoning (10), Mathematics (45). 3 hours.
No negative marking: +3 for correct, -1 for wrong. 
Bonus: 12 extra questions if you finish 130 in time. Attempting these can boost score significantly.
2024 cutoff: CSE Pilani ~375-395/450. CSE Goa ~370-385. CSE Hyderabad ~360-380. ECE Pilani ~340-360.
Special rule: Class 12 board topper (state board) gets direct admission regardless of BITSAT score.
Score vs JEE: BITSAT 380 is roughly equivalent to JEE Main 98.5-99 percentile in terms of college quality received.
Preparation: BITS has unique question style. Practice BITSAT-specific past papers. NCERT coverage is essential.
Dual degree: B.E. + M.Sc in 5 years (e.g., CSE + Physics, CSE + Economics, ECE + Physics) — extremely valuable.`,
    urlPath: '/exams/bitsat',
    metadata: { category: 'engineering', level: 'university', conducting_body: 'BITS Pilani', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'viteee',
    contentTitle: 'VITEEE 2025 — VIT Engineering Entrance Examination',
    contentSummary: 'VITEEE is VIT Vellore\'s entrance exam. Easy to crack, good for JEE 80-90 percentile students.',
    contentText: `VITEEE (VIT Engineering Entrance Examination) is for admission to VIT Vellore, VIT Chennai, VIT Bhopal, and VIT AP campuses.
Conducting body: VIT University.
Frequency: Once a year (April). Online, computer-based.
Eligibility: Class 12 PCM with 60% (PCB for Biotech). No age limit.
Pattern: 125 questions. Physics (35), Chemistry (35), Mathematics or Biology (40), English (5), Aptitude (10). 2.5 hours. No negative marking.
Difficulty: Significantly easier than JEE Main. Most questions are NCERT-level.
2024 applicants: 2.8 lakh applied for 15,000+ seats across all campuses.
Rank vs branch: VITEEE rank 1-1000: CSE Vellore. Rank 1000-5000: ECE/CSE Chennai/Vellore. Rank 5000-15000: Mechanical/ECE.
Fees: ₹2.1-2.3L per year after scholarships. Original fees ₹3L+ but most get partial scholarship.
Placement: Strong. 13,000+ offers in 2024. Amazon, Wipro, TCS top recruiters.
Strategy: If JEE Main gives you 80-90 percentile (not enough for top NITs), VITEEE is an excellent alternative. Better than most state government colleges in terms of brand and placement volume.`,
    urlPath: '/exams/viteee',
    metadata: { category: 'engineering', level: 'university', conducting_body: 'VIT University', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'srmjeee',
    contentTitle: 'SRMJEEE 2025 — SRM Joint Engineering Entrance Examination',
    contentSummary: 'SRMJEEE is SRM University\'s engineering entrance exam. Merit scholarships available for top scorers.',
    contentText: `SRMJEEE (SRM Joint Engineering Entrance Examination) is for SRM Institute of Science and Technology (Kattankulathur, Delhi NCR, AP, Sonepat campuses).
Conducting body: SRM University.
Frequency: Twice — Phase 1 (March) and Phase 2 (April). Online.
Eligibility: Class 12 PCM with 60%. No age restriction.
Pattern: 125 questions. Physics (35), Chemistry (35), Math/Biology (40), English (5), Aptitude (10). 2.5 hours. No negative marking.
Scholarships: SRMJEEE top scorers get massive fee waivers. Rank 1-100: 100% fee waiver. Rank 101-1000: 75% waiver. Very significant financial benefit.
Also considered: JEE Main rank for merit scholarship without SRMJEEE.
2024 stats: 2.1 lakh applicants. 50,000+ seats across all campuses.
Fees without scholarship: ₹2.3-3.5L per year. With scholarship: Can reduce to ₹50,000-1L per year.
Placements: 12,000+ offers in 2024. TCS, Wipro, CTS, Infosys, Amazon core recruiters.
Honest assessment: SRM makes most sense if you can get a significant scholarship. Rank 1-5000 in SRMJEEE gets you a good deal. Beyond that, evaluate fees carefully vs ROI.`,
    urlPath: '/exams/srmjeee',
    metadata: { category: 'engineering', level: 'university', conducting_body: 'SRM University', frequency: 'twice_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'mht-cet',
    contentTitle: 'MHT CET 2025 — Maharashtra Common Entrance Test (Engineering)',
    contentSummary: 'MHT CET is Maharashtra\'s state engineering entrance. Gateway to COEP, VJTI, and 400+ colleges.',
    contentText: `MHT CET (Maharashtra Common Entrance Test) is the state-level engineering entrance exam for Maharashtra's 400+ engineering colleges including COEP, VJTI, ICT Mumbai.
Conducting body: State CET Cell, Maharashtra.
Frequency: Once a year (April-May). Online, computer-based.
Eligibility: Class 12 PCM from Maharashtra state board or other recognized boards. 45% marks required.
Pattern: PCM group: Physics & Chemistry combined (100 marks) + Mathematics (100 marks). 2 hours each paper. MCQ format.
Marking: +2 for correct, no negative marking (from 2021 onwards).
Difficulty: Intermediate — harder than VITEEE but easier than JEE Main. Syllabus is Maharashtra state board Class 11-12.
2024 stats: 4.2 lakh appeared. 99+ percentile needed for COEP CSE.
State vs all India quota: 85% seats reserved for Maharashtra state students. 15% all India.
College allocation: Centralized counseling by DTE (Directorate of Technical Education) Maharashtra. No direct college applications.
Top colleges via MHT CET: COEP Pune, VJTI Mumbai, ICT Mumbai, SPIT Mumbai, WCE Sangli, PCCOE.
JEE vs MHT CET: Maharashtra students can use both. JEE Main score is also accepted for 15% all India quota at government colleges.`,
    urlPath: '/exams/mht-cet',
    metadata: { category: 'engineering', level: 'state', conducting_body: 'Maharashtra State CET Cell', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'kcet',
    contentTitle: 'KCET 2025 — Karnataka Common Entrance Test',
    contentSummary: 'KCET is Karnataka\'s state engineering entrance for government and aided colleges.',
    contentText: `KCET (Karnataka Common Entrance Test) is the gateway to Karnataka's government and private aided engineering, pharmacy, and agriculture colleges.
Conducting body: Karnataka Examinations Authority (KEA).
Frequency: Once a year (April). OMR-based (offline).
Eligibility: Karnataka domicile students with Class 12 PCM. 45% marks. Must have studied in Karnataka for minimum 7 years OR parents should be Kannadiga.
Pattern: Mathematics (60 Qs, 60 marks) + Physics (60 Qs, 60 marks) + Chemistry (60 Qs, 60 marks). No negative marking. 80 minutes each paper.
CET cutoff 2024 (ranks): RVCE CSE: Rank 1-500 (GM). Manipal BMS: Rank 1-1000. MSRIT: Rank 500-2000.
Top colleges via KCET: RVCE Bangalore, MSRIT, BMS College of Engineering, PES University (partially), NMAM Institute.
Fees: Government colleges ₹50,000-80,000/year. Private aided ₹1.5-3L/year via KCET.
Supernumerary seats: Kannadiga students from outside Karnataka can also get some seats.
JEE vs KCET: Both valid for all India quota. Most Karnataka students write both.
Note: VTU (Visvesvaraya Technological University) is the affiliating university for most KCET colleges.`,
    urlPath: '/exams/kcet',
    metadata: { category: 'engineering', level: 'state', conducting_body: 'KEA Karnataka', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'ap-eamcet',
    contentTitle: 'AP EAMCET 2025 — Andhra Pradesh Engineering, Agriculture and Medical Common Entrance Test',
    contentSummary: 'AP EAMCET is Andhra Pradesh\'s state entrance for engineering and agriculture colleges.',
    contentText: `AP EAMCET (Engineering, Agriculture and Medical Common Entrance Test) is Andhra Pradesh's state-level entrance exam for engineering, agriculture, and pharmacy colleges.
Conducting body: JNTU Anantapur on behalf of AP State Council of Higher Education.
Frequency: Once a year (May). Computer-based test.
Eligibility: AP/Telangana domicile. Class 12 PCM (Engineering) or PCB (Agriculture/Medical) with 45% marks.
Pattern (Engineering): Mathematics (80 Qs) + Physics (40 Qs) + Chemistry (40 Qs). 160 questions, 3 hours.
Marking: +1 for correct, no negative marking.
2024 stats: 2.5 lakh appeared for engineering stream.
Rank calculation: Weightage — AP EAMCET rank 75% + Class 12 normalized marks 25%.
Top colleges via AP EAMCET: JNTU Anantapur, Andhra University College of Engineering, RGUKT (IIIT Nuzvid, Basar, etc.).
RGUKT (IIIT) campuses: Special — 6-year integrated B.Tech for Class 10 pass students via RGUKT entrance. Only 45% marks in Class 10 required. Excellent free education for rural AP students.
TS EAMCET: Separate exam for Telangana students (conducted by JNTU Hyderabad). Both are different exams.`,
    urlPath: '/exams/ap-eamcet',
    metadata: { category: 'engineering', level: 'state', conducting_body: 'JNTU Anantapur', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'comedk',
    contentTitle: 'COMEDK 2025 — Consortium of Medical, Engineering and Dental Colleges of Karnataka',
    contentSummary: 'COMEDK is Karnataka\'s private engineering college entrance exam. Different from KCET.',
    contentText: `COMEDK UGET (Under Graduate Entrance Test) is the entrance exam for 190+ private unaided engineering colleges in Karnataka. Different from KCET which covers government/aided colleges.
Conducting body: Consortium of Medical, Engineering and Dental Colleges of Karnataka (COMEDK).
Frequency: Once a year (May). Online, computer-based.
Eligibility: Class 12 PCM with 45%. No domicile restriction — open to all India students.
Pattern: Physics (60 Qs) + Chemistry (60 Qs) + Mathematics (60 Qs). 180 questions. 3 hours. +1 per correct, -0.25 per wrong.
2024 stats: 1.5 lakh appeared for 30,000 seats.
Top colleges via COMEDK: RV College of Engineering (RVCE), MS Ramaiah, BMS College, PES University, CMR Institute.
RVCE via COMEDK: Rank 1-500 for CSE. One of the best private engineering college options in South India.
Fees via COMEDK: ₹1.5L-4L per year depending on college (much lower than direct/management quota).
Strategy: COMEDK + KCET coverage allows students to access Karnataka's full engineering college ecosystem. 
Combined rank: COMEDK UGET rank and KCET rank are different. A student can use the better one for preferred colleges.`,
    urlPath: '/exams/comedk',
    metadata: { category: 'engineering', level: 'state', conducting_body: 'COMEDK', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'nift-entrance',
    contentTitle: 'NIFT Entrance Exam 2025 — National Institute of Fashion Technology',
    contentSummary: 'NIFT entrance is for design, fashion, and management programs at 16 NIFT campuses across India.',
    contentText: `NIFT (National Institute of Fashion Technology) conducts its own entrance exam for Bachelor's and Master's programs across 16 campuses in India.
Conducting body: NIFT (Ministry of Textiles, Government of India).
Frequency: Once a year (January exam, admission June).
Programs: B.Des (Fashion Design, Textile Design, Leather Design, Accessory Design, Knitwear Design, Fashion Communication), B.FTech (Fashion Technology), B.FMS (Fashion Management).
Eligibility (UG): Class 12 pass/appearing. No minimum marks restriction.
Pattern: Creative Ability Test (CAT) — Drawing, composition, imagination (3 hours). General Ability Test (GAT) — Quantitative, Communication, English, Analytical (2 hours). Situation Test (for Design programs — 3D model making).
NIFT Delhi seats: B.Des Fashion Design: 50 seats. Extremely competitive.
Cutoff: No percentile system. Rank-based. Top 200-300 ranks for NIFT Delhi design programs.
Fees: ₹2.5L per year (government institute, affordable).
Placement 2024: Zara, H&M, Fabindia, Myntra, Raymond, Arvind Group recruit heavily.
Career: Fashion Designer, Textile Designer, Retail Buyer, Merchandiser, Creative Director.
Honest assessment: If you have genuine artistic talent and interest in fashion, NIFT is the best option. The brand opens doors in the fashion industry that no other college can match.
Type: Government Institute (Ministry of Textiles). Founded: 1986.`,
    urlPath: '/exams/nift',
    metadata: { category: 'design', level: 'national', conducting_body: 'NIFT', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'nid-dat',
    contentTitle: 'NID DAT 2025 — National Institute of Design Design Aptitude Test',
    contentSummary: 'NID DAT is for product, communication, and textile design programs at NID campuses.',
    contentText: `NID (National Institute of Design) entrance exam (DAT — Design Aptitude Test) is for Bachelor's and Master's programs in design. NID Ahmedabad is the premier design institute in India.
Conducting body: NID (Ministry of Commerce, Government of India).
Campuses: NID Ahmedabad (main), Gandhinagar, Bangalore, Jorhat, Bhopal, Kolkata, Kurukshotra, Amaravati, Jorhat, Sikkim.
Programs: B.Des (Animation Film Design, Ceramic & Glass Design, Exhibition Design, Film & Video Communication, Furniture & Interior Design, Graphic Design, Industrial Design, Photography Design, Product Design, Textile Design, Transportation & Automobile Design).
Eligibility: Class 12 from any stream. No science requirement. No age limit.
Pattern — DAT Prelims: Studio Test (3 hours, drawing, creativity, observation). Results: Shortlisting.
Pattern — DAT Mains: Studio Test (full day design project) + Portfolio review + Personal Interview.
NID Ahmedabad seats: B.Des: 40-80 seats per specialization. Highly selective.
Fees: ₹1.8-2.3L per year (government institute).
Placement: Top design studios, advertising agencies, product companies, and self-employment/freelance.
Famous alumni: Numerous leading product designers and design entrepreneurs.
Honest assessment: NID is arguably better than NIFT for product and industrial design. If you have genuine design thinking ability and visual creativity, NID DAT is the exam to crack.
Type: Government Institute (Ministry of Commerce). Founded: 1961.`,
    urlPath: '/exams/nid-dat',
    metadata: { category: 'design', level: 'national', conducting_body: 'NID', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'uceed',
    contentTitle: 'UCEED 2025 — Undergraduate Common Entrance Exam for Design (IIT Design)',
    contentSummary: 'UCEED is for B.Des admission to IIT Bombay, IIT Delhi, IIT Guwahati, IIT Hyderabad, and IIITDM.',
    contentText: `UCEED (Undergraduate Common Entrance Exam for Design) is conducted by IIT Bombay for B.Des admission to IITs and IIITDM Jabalpur. The design equivalent of JEE.
Conducting body: IIT Bombay.
Institutions: IIT Bombay, IIT Delhi, IIT Guwahati, IIT Hyderabad, IIITDM Jabalpur (Kancheepuram).
Frequency: Once a year (January). Online.
Eligibility: Class 12 pass/appearing from any stream. Age: Born on or after October 1, 2003 (for 2025). 2 attempts allowed.
Pattern: 3 parts. Part A: Visualization & Spatial Reasoning (MCQ, 60 Qs). Part B: Observation & Design Sensitivity (MSQ, 18 Qs). Part C: Drawing (1 question on paper, uploaded). Total 3 hours.
Marking: Part A — +3 MCQ, -1 wrong. Part B — partial marking for multi-select. Part C — subjective evaluation.
2024 stats: 8,500 appeared for ~100 total seats.
IIT Bombay B.Des: 30 seats. The most competitive design program in India.
IIT Bombay B.Des fees: ₹2.3L per year (government IIT rates). Exceptional value.
Careers: Product designer, UX/UI designer, interaction designer, creative director.
Honest assessment: UCEED is the dream for design-oriented students who want IIT brand value. Tiny seats but transformational education. Also check CEED (for M.Des at IITs).`,
    urlPath: '/exams/uceed',
    metadata: { category: 'design', level: 'national', conducting_body: 'IIT Bombay', frequency: 'once_yearly', class: '12' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'nmat',
    contentTitle: 'NMAT 2025 — NMAT by GMAC (NMIMS and Other B-School Admission)',
    contentSummary: 'NMAT is for NMIMS MBA and other management programs. Can be taken 3 times.',
    contentText: `NMAT (NMAT by GMAC) is the entrance exam primarily for NMIMS Mumbai/other campuses and accepted by 45+ B-schools in India.
Conducting body: GMAC (Graduate Management Admission Council — same body as GMAT).
Institutions accepting: NMIMS Mumbai, NMIMS Bangalore/Hyderabad, SDA Bocconi (India), SPJIMR (waitlist), BML Munjal, Shiv Nadar.
Frequency: Multiple testing windows — typically September to December. Can be attempted 3 times.
Eligibility: Bachelor's degree with 50% marks. No age limit.
Pattern: Language Skills (36 Qs, 28 mins) + Quantitative Skills (52 Qs, 52 mins) + Logical Reasoning (40 Qs, 38 mins). 128 questions, 120 minutes. No negative marking.
Score range: 0-360. NMIMS Mumbai cutoff: ~215-230/360.
Advantage of NMAT: No negative marking. Multiple attempts — best score counted for NMIMS.
NMIMS MBA avg package 2024: ₹16.2 LPA. Companies: HDFC Bank, Axis Bank, Amazon, McKinsey, BCG.
NMIMS vs CAT: NMIMS is top 10 B-school in India. NMAT is much easier than CAT. Good option if CAT doesn't go well.
Fees: NMIMS MBA ₹13L per year. Expensive but excellent ROI.`,
    urlPath: '/exams/nmat',
    metadata: { category: 'management', level: 'national', conducting_body: 'GMAC', frequency: 'multiple_windows', graduation: 'required' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'snap',
    contentTitle: 'SNAP 2025 — Symbiosis National Aptitude Test (Symbiosis MBA Admission)',
    contentSummary: 'SNAP is for MBA admission to 15 Symbiosis institutes including SIBM Pune and SCMHRD.',
    contentText: `SNAP (Symbiosis National Aptitude Test) is the gateway to 15 Symbiosis institutes including SIBM Pune, SCMHRD Pune, SIIB Pune — some of India's top MBA programs.
Conducting body: Symbiosis International University.
Frequency: Conducted 3 times in December. All 3 scores considered, best for institute selection.
Eligibility: Bachelor's degree with 50% marks. No age limit.
Pattern: General English (15 Qs, 15 mins) + Analytical & Logical Reasoning (25 Qs, 25 mins) + Quantitative, Data Interpretation & Data Sufficiency (20 Qs, 20 mins). 60 questions, 60 minutes. No negative marking.
Cutoff for SIBM Pune: 98+ percentile. SCMHRD: 97+ percentile. SIIB: 92+ percentile.
Process after SNAP: WAT (Written Ability Test) + PI (Personal Interview) at each Symbiosis campus separately.
SIBM Pune MBA placement 2024: Average ₹14.5 LPA. Companies: Amazon, Deloitte, BCG, Accenture.
SCMHRD Pune: Focused on HR. Average ₹11 LPA. Companies: Mahindra, TCS, Wipro HR roles.
SNAP vs CAT: SNAP is easier than CAT but Symbiosis institutes are top 20 B-schools. If CAT score is 95-97, SNAP 98+ can get you SIBM Pune — an excellent outcome.`,
    urlPath: '/exams/snap',
    metadata: { category: 'management', level: 'national', conducting_body: 'Symbiosis International University', frequency: 'three_times_yearly', graduation: 'required' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'cds',
    contentTitle: 'CDS 2025 — Combined Defence Services Examination',
    contentSummary: 'CDS is UPSC\'s exam for officer entry into Indian Military, Naval, and Air Force Academies after graduation.',
    contentText: `CDS (Combined Defence Services) examination is conducted by UPSC for entry to IMA (Indian Military Academy), INA (Indian Naval Academy), AFA (Air Force Academy), and OTA (Officers Training Academy).
Conducting body: UPSC.
Frequency: Twice a year — February and November.
Eligibility: Bachelor's degree (for IMA/INA/AFA). Any degree for OTA. Unmarried males/females (OTA open to women).
Age: 19-24 years for IMA/INA/AFA. 19-25 years for OTA.
Pattern (IMA/INA/AFA): English (100 Qs, 100 marks, 2 hrs) + General Knowledge (120 Qs, 100 marks, 2 hrs) + Elementary Mathematics (100 Qs, 100 marks, 2 hrs).
OTA: Only English + GK (no maths paper).
Marking: +1 correct, -0.33 per wrong.
SSB Interview: 5-day Service Selection Board interview after written. Psychology, GTO, Personal interview. Highly evaluative of leadership potential.
2024 stats: 5-6 lakh applicants. ~200-400 finally selected per academy per batch.
Salary after commissioning: Lieutenant ₹56,100/month + allowances. Effective ₹80,000-1L/month.
Career: Military career with excellent lifestyle, prestige, adventure. Option to retire after 14-20 years with full pension.
Technical entry: Engineering graduates can apply for Technical Entry Scheme (TES) separately.`,
    urlPath: '/exams/cds',
    metadata: { category: 'defence', level: 'national', conducting_body: 'UPSC', frequency: 'twice_yearly', graduation: 'required' },
  },
  {
    entityType: 'knowledge_exam',
    entityId: 'ipmat',
    contentTitle: 'IPMAT 2025 — Integrated Programme in Management Aptitude Test (IIM Indore/Rohtak)',
    contentSummary: 'IPMAT is the exam for IIM\'s 5-year BBA+MBA program after Class 12. Only way to enter IIM after 12th.',
    contentText: `IPMAT (Integrated Programme in Management Aptitude Test) is conducted by IIM Indore for its 5-year BBA + MBA Integrated Programme in Management. The only path to IIM after Class 12.
Conducting body: IIM Indore (for IIM Indore IPM). Separate IPMAT by IIM Rohtak.
Frequency: Once a year (May for IIM Indore).
Eligibility: Class 12 from any stream with 60% marks (55% for SC/ST). Age: Should not be more than 20 years (born on or after 1 Aug 2004 for 2024 exam).
Pattern (IIM Indore): Quantitative Ability Short Answer (SA: 10 Qs, 40 marks) + Quantitative Ability MCQ (MCQ: 30 Qs, 120 marks) + Verbal Ability MCQ (MCQ: 60 Qs, 240 marks). Total 100 questions, 400 marks. 2 hours.
Marking: QA-SA: +4, no negative. QA-MCQ: +4, -1. VA-MCQ: +4, -1.
IIM Indore IPM seats: 120. Competition: ~30,000 applicants. Ratio ~1:250. Very competitive.
IIM Rohtak IPM: Separate exam, 120 seats, slightly lower cutoff than IIM Indore.
After IPMAT: WAT + PI at IIM Indore.
Placement (5th year): Average ₹23 LPA (2024). Companies: BCG, Goldman Sachs, McKinsey, Deloitte, Amazon.
Fees: ₹32.5L total (5 years). High but justified by MBA-equivalent placement outcome.
Prep: Focus heavily on Quant and Verbal. Reading comprehension critical. 1-year dedicated prep recommended.`,
    urlPath: '/exams/ipmat',
    metadata: { category: 'management', level: 'national', conducting_body: 'IIM Indore', frequency: 'once_yearly', class: '12' },
  },
];

const OFFICIAL_SYNCED_2027_EXAM_SEEDS: SeedDocument[] = EXAM_OFFICIAL_KNOWLEDGE.map((rec) => ({
  entityType: 'knowledge_exam',
  entityId: `official-${rec.id}`,
  contentTitle: `${rec.name} — Verified ${rec.examCycle} Official Schedule & Status`,
  contentSummary: `${rec.conductingAuthority} (${rec.verificationStatus}): ${rec.verifiedScheduleSummary}`,
  contentText: [
    `Examination: ${rec.name} (${rec.examCycle}, Admission Year ${rec.admissionYear})`,
    `Conducting Authority: ${rec.conductingAuthority}`,
    `Official Portal: ${rec.officialUrl}`,
    `Source Document: ${rec.sourceDocument} [${rec.sourceSectionOrRef}] (Notice Date: ${rec.publishedDate}, Last Verified: ${rec.lastVerified})`,
    `Evidence Classification: ${rec.evidenceClassification}`,
    `Verification Status: ${rec.verificationStatus}`,
    `Schedule Summary: ${rec.verifiedScheduleSummary}`,
    `Overview: ${rec.description}`,
    `Next Review Deadline: ${rec.nextReviewDate}`,
    `Registry Version: ${REGISTRY_BUNDLE_HASH}`,
    /awaiting official/i.test(rec.verificationStatus)
      ? `Uncertainty Guardrail: Official ${rec.examCycle} dates/registration are NOT yet announced. Check ${rec.officialUrl} directly and distinguish historical cycles from official announcements.`
      : 'Use strictly verified dates from official portal.',
  ].join('\n'),
  urlPath: rec.guideSlug ? `/exams/${rec.guideSlug}` : `/exam-calendar?category=${rec.calendarCategory}`,
  metadata: {
    category: rec.calendarCategory,
    level: 'official_verified',
    conducting_body: rec.conductingAuthority,
    exam_cycle: rec.examCycle,
    verification_status: rec.verificationStatus,
    evidence_classification: rec.evidenceClassification,
    source_section_or_ref: rec.sourceSectionOrRef,
    official_url: rec.officialUrl,
    published_date: rec.publishedDate,
    last_verified: rec.lastVerified || REGISTRY_LAST_VERIFIED,
    registry_version: rec.registryHash,
    bundle_hash: REGISTRY_BUNDLE_HASH,
  },
}));

export const examSeeds: SeedDocument[] = [
  ...OFFICIAL_SYNCED_2027_EXAM_SEEDS,
  ...LEGACY_STATIC_EXAM_SEEDS,
];
