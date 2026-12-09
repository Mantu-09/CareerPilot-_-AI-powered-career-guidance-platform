/**
 * CareerPilot Authoritative Exam Hub Data
 * High-intent non-branded landing page specifications for national entrance examinations.
 * Conducted by official statutory authorities (NTA, IITs, NMC, AIIMS).
 */

export interface ExamPatternSection {
  subject: string;
  sectionA: string;
  sectionB: string;
  totalMarks: number;
}

export interface HighYieldTopic {
  subject: string;
  weightage: string;
  summary: string;
  chapters: Array<{ name: string; focusAreas: string }>;
}

export interface StudyRoadmapPhase {
  phase: string;
  timeline: string;
  milestones: string[];
  recommendedStrategy: string;
}

export interface ExamFAQ {
  question: string;
  answer: string;
}

export interface ExamImportantDateRow {
  event: string;
  date: string;
  officialUrl: string;
  status: 'confirmed' | 'not yet announced' | 'conflicting';
}

export interface ExamImportantDates {
  cycle: string;
  checkedDate: string;
  officialUrl: string;
  sourceNote: string;
  events: ExamImportantDateRow[];
}

import { EXAM_HUBS_2027 } from './examHubs2027';

export interface ExamHubDetail {
  slug: string;
  name: string;
  shortName: string;
  officialTitle: string;
  conductingAuthority: string;
  officialPortal: string;
  category:
    | 'Engineering'
    | 'Medical'
    | 'Management'
    | 'Civil Services'
    | 'Central Universities'
    | 'Postgraduate Admissions'
    | 'Law'
    | 'State Engineering'
    | 'State Engineering & Pharmacy'
    | 'Private Engineering Entrance'
    | 'School Boards';
  tagline: string;
  metaTitle?: string;
  metaDescription: string;
  primaryTargetKeyword: string;
  lastUpdated: string;
  datePublished: string;

  overview: {
    purpose: string;
    admissionScope: string[];
    keyStats: Array<{ label: string; value: string }>;
    detailedDescription: string[];
  };

  pattern: {
    mode: string;
    duration: string;
    totalMarks: number;
    totalQuestions: string;
    markingScheme: {
      correct: string;
      incorrect: string;
      unattempted: string;
    };
    mediumOfPaper: string;
    sections: ExamPatternSection[];
    patternHighlights: string[];
  };

  eligibility: {
    ageLimit: string;
    qualifyingExam: string;
    compulsorySubjects: string[];
    minimumMarks: string;
    attemptLimit: string;
    reservationRules: string[];
    detailedNotes: string[];
  };

  highYieldTopics: HighYieldTopic[];

  preparationRoadmap: StudyRoadmapPhase[];

  examDayGuidelines: string[];

  importantDates: ExamImportantDates;

  faqs: ExamFAQ[];

  relatedPlatformTools: Array<{
    title: string;
    description: string;
    href: string;
    ctaText: string;
  }>;

  directAnswerFacts?: Array<{
    question: string;
    shortAnswer: string;
  }>;

  lifecycleChecklist?: {
    applicationFeeSummary: string;
    requiredDocuments: string[];
    applicationSteps: string[];
    admitCardAndKeyGuidance: string;
    counsellingAndColleges: string;
  };

  relatedExamSlugs: string[];
}

export const EXAM_HUBS: Record<string, ExamHubDetail> = {
  'jee-main': {
    slug: 'jee-main',
    name: 'JEE Main',
    shortName: 'JEE Main',
    officialTitle: 'Joint Entrance Examination (Main)',
    conductingAuthority: 'National Testing Agency (NTA)',
    officialPortal: 'https://jeemain.nta.nic.in',
    category: 'Engineering',
    tagline: 'Definitive guide to JEE Main 2027 CBT pattern, 300-mark breakdown, 75% Class 12 criteria, and confirmed January/April NTA dates.',
    metaTitle: 'JEE Main 2027: Exam Dates, Pattern & 75% Rule | CareerPilot',
    metaDescription: 'JEE Main 2027 official schedule (Jan 20–28 & Apr 2–7): 75-question CBT pattern, +4/-1 marking, 75% board rule, syllabus & IIT/NIT plan.',
    primaryTargetKeyword: 'jee main exam pattern and syllabus',
    lastUpdated: '2026-12-09',
    datePublished: '2026-11-20',

    overview: {
      purpose: 'The Joint Entrance Examination (Main), popularly known as JEE Main, is India’s premier national computer-based entrance examination conducted by the National Testing Agency (NTA). It governs undergraduate engineering and architecture admissions across premier publicly funded technical institutions and serves as the universal screening gateway for JEE Advanced.',
      admissionScope: [
        '31 National Institutes of Technology (NITs) across India',
        '26 Indian Institutes of Information Technology (IIITs)',
        '38 Government Funded Technical Institutes (GFTIs) and state engineering colleges',
        'Top 2,50,000 rank holders qualify to register for JEE Advanced for the 23 IITs',
        'Scores widely recognized by top private deemed universities and state centralized counseling bodies'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'NTA' },
        { label: 'Exam Mode', value: 'Computer Based Test (CBT)' },
        { label: 'Annual Registrations', value: '14+ Lakh Candidates' },
        { label: 'Sessions Per Year', value: '2 Sessions (Jan & Apr)' },
        { label: 'Total Marks', value: '300 Marks (Paper 1)' },
        { label: 'Marking Rule', value: '+4 / -1' }
      ],
      detailedDescription: [
        'Administered in two independent cycles annually (typically in January and April), JEE Main allows aspirants to sit for either one or both exam sessions. For candidates appearing in both sessions, the NTA calculates a normalized NTA Score (percentile), and the highest score among both sessions is retained for the All India Rank (AIR) computation. This multi-session format minimizes the impact of unexpected illness or adverse test-day conditions.',
        'Beyond securing seats in NITs, IIITs, and Centrally Funded Technical Institutes via Joint Seat Allocation Authority (JoSAA) and Central Seat Allocation Board (CSAB) counseling, scoring above the category cutoff qualifies candidates for JEE Advanced, the exclusive examination for the Indian Institutes of Technology (IITs). Understanding the precise exam pattern, high-yield topics, and negative marking constraints is paramount for achieving a competitive 99+ percentile.'
      ]
    },

    pattern: {
      mode: 'Computer Based Test (CBT) across designated NTA test centers nationwide',
      duration: '3 Hours (180 Minutes). PwD candidates receive an extra compensatory duration of 60 minutes.',
      totalMarks: 300,
      totalQuestions: '75 Compulsory Questions (25 per subject: 20 MCQs + 5 Numerical Value Questions)',
      markingScheme: {
        correct: '+4 marks awarded for each correct answer',
        incorrect: '-1 mark deducted for each incorrect answer in both Section A and Section B',
        unattempted: '0 marks (no penalty for unanswered or marked-for-review questions)'
      },
      mediumOfPaper: '13 Languages: English, Hindi, Assamese, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, and Urdu',
      sections: [
        {
          subject: 'Mathematics',
          sectionA: '20 MCQs (Single Correct, Mandatory)',
          sectionB: '5 Numerical Value Questions (All Compulsory from JEE Main 2025 onwards)',
          totalMarks: 100
        },
        {
          subject: 'Physics',
          sectionA: '20 MCQs (Single Correct, Mandatory)',
          sectionB: '5 Numerical Value Questions (All Compulsory from JEE Main 2025 onwards)',
          totalMarks: 100
        },
        {
          subject: 'Chemistry',
          sectionA: '20 MCQs (Single Correct, Mandatory)',
          sectionB: '5 Numerical Value Questions (All Compulsory from JEE Main 2025 onwards)',
          totalMarks: 100
        }
      ],
      patternHighlights: [
        'Paper 1 is strictly for B.E. / B.Tech aspirants. Candidates seeking B.Arch or B.Planning appear for Paper 2A and Paper 2B respectively.',
        'Section A comprises 20 standard Multiple Choice Questions per subject. Every question has four options with exactly one correct answer.',
        'Section B presents 5 Numerical Value Questions per subject, and all 5 are compulsory (NTA discontinued the COVID-era optional selection of 5 out of 10 starting JEE Main 2025).',
        'Negative marking of -1 is strictly applicable to both Section A and Section B. Accuracy in numerical computation is essential.',
        'NTA calculates percentile scores using multi-session normalization to ensure equitable scoring across morning and evening test shifts.'
      ]
    },

    eligibility: {
      ageLimit: 'No age limit. Candidates of any age who have passed the qualifying examination are eligible.',
      qualifyingExam: 'Class 12 / equivalent examination passed in the examination year or the previous two consecutive years (maximum 3 consecutive academic years).',
      compulsorySubjects: ['Physics', 'Mathematics', 'Chemistry / Biotechnology / Biology / Technical Vocational Subject'],
      minimumMarks: 'For taking JEE Main: Passing Class 12. For admission to NITs/IIITs/GFTIs: 75% aggregate marks in Class 12 board examination (65% for SC/ST), or top 20 percentile in your respective board.',
      attemptLimit: 'Candidates can appear in JEE Main for a maximum of 3 consecutive years starting from the year of passing Class 12.',
      reservationRules: [
        'General-EWS: 10% seats reserved for economically weaker sections of the unreserved category',
        'OBC-NCL: 27% seats reserved for Other Backward Classes (Non-Creamy Layer)',
        'SC: 15% seats reserved for Scheduled Castes',
        'ST: 7.5% seats reserved for Scheduled Tribes',
        'PwD: 5% horizontal reservation across each category for candidates with 40% or more benchmark disabilities'
      ],
      detailedNotes: [
        'The 75% board aggregate criterion applies specifically at the time of admission through JoSAA/CSAB counseling to NITs, IIITs, and CFTIs. Candidates who score below 75% but rank within the top 20 percentile cutoff of their specific state or central education board are also deemed eligible.',
        'Candidates who passed Class 12 in 2025 or 2026, or are appearing in 2027, are eligible for JEE Main 2027. Those who passed prior to 2025 cannot appear.',
        'Valid category certificates (EWS, OBC-NCL, SC, ST) must be issued on or after April 1 of the admission academic year as prescribed by the counseling authority.'
      ]
    },

    highYieldTopics: [
      {
        subject: 'Physics',
        weightage: 'High (Approx 35% conceptual mechanics and electrodynamics)',
        summary: 'Physics in JEE Main balances direct formula application with multi-concept problem solving. Mastery over SI units, graphical interpretation, and experimental physics is crucial.',
        chapters: [
          { name: 'Modern Physics & Semiconductors', focusAreas: 'Photoelectric effect, Bohr atom model, radioactive decay, de Broglie wavelength, logic gates, diode characteristics' },
          { name: 'Current Electricity & Magnetism', focusAreas: 'Kirchhoff laws, meter bridge, potentiometer, Biot-Savart law, Ampere circuital law, moving coil galvanometer' },
          { name: 'Electromagnetism & AC', focusAreas: 'Faraday law, Lenz law, self and mutual inductance, series LCR resonance, transformer efficiency' },
          { name: 'Mechanics (Rotational & Work-Energy)', focusAreas: 'Moment of inertia theorems, rolling motion, conservation of angular momentum, work-energy theorem' },
          { name: 'Thermodynamics & KTG', focusAreas: 'First and second laws, Carnot engine, indicator diagrams, degree of freedom, molar heat capacity' },
          { name: 'Optics & Wave Motion', focusAreas: 'Total internal reflection, lens combination, Young double-slit experiment interference, Doppler effect' }
        ]
      },
      {
        subject: 'Chemistry',
        weightage: 'High (Fastest scoring subject; split evenly between Physical, Organic, Inorganic)',
        summary: 'Chemistry is traditionally the highest-scoring and least time-consuming section in JEE Main. Complete fidelity to NCERT textbooks is mandatory for Inorganic and Organic chapters.',
        chapters: [
          { name: 'Coordination Compounds & Chemical Bonding', focusAreas: 'Valence bond theory, crystal field theory, isomerism, VSEPR theory, molecular orbital theory (MOT)' },
          { name: 'General Organic Chemistry (GOC) & Reaction Mechanisms', focusAreas: 'Inductive, resonance, and hyperconjugation effects, carbocation stability, electrophilic aromatic substitution, nucleophilic addition' },
          { name: 'Thermodynamics & Equilibrium', focusAreas: 'Gibbs free energy, Hess law, Le Chatelier principle, pH calculations, solubility product (Ksp), buffer solutions' },
          { name: 'Electrochemistry & Chemical Kinetics', focusAreas: 'Nernst equation, Kohlrausch law, Faraday laws, order and molecularity of reactions, Arrhenius equation' },
          { name: 'Organic Functional Groups (Carbonyls, Amines)', focusAreas: 'Aldol condensation, Cannizzaro reaction, Gabriel phthalimide synthesis, Hoffmann bromamide degradation, tests for functional groups' },
          { name: 'Periodic Table & p/d-Block Elements', focusAreas: 'Periodic trends in ionization enthalpy and electron gain enthalpy, transition metal variable oxidation states, lanthanoid contraction' }
        ]
      },
      {
        subject: 'Mathematics',
        weightage: 'High (Computationally intensive; lengthiest section requiring selective question picking)',
        summary: 'Mathematics tests analytical depth and algebraic stamina. Selecting solvable questions in Section A and Section B without getting trapped in long algebraic derivations is key.',
        chapters: [
          { name: 'Vectors & 3-Dimensional Geometry', focusAreas: 'Dot and cross products, scalar triple product, equations of lines in space, shortest distance between skew lines, plane geometry' },
          { name: 'Matrices & Determinants', focusAreas: 'Properties of determinants, adjoint and inverse of matrices, system of linear equations (Cramer rule), Cayley-Hamilton theorem' },
          { name: 'Differential Calculus & Applications of Derivatives', focusAreas: 'Continuity, differentiability, maxima and minima, tangents and normals, Rolle and Mean Value theorems' },
          { name: 'Integral Calculus & Differential Equations', focusAreas: 'Definite integrals properties, area under curves, variable separable equations, linear first order differential equations' },
          { name: 'Coordinate Geometry (Conic Sections)', focusAreas: 'Tangents to parabola, ellipse, and hyperbola, focal properties, standard chords, eccentricity relations' },
          { name: 'Sequence & Series & Binomial Theorem', focusAreas: 'Arithmetic, geometric and harmonic progressions, sum of special series, general and middle terms in binomial expansion' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Stage 1: Foundational Syllabus Coverage & NCERT Command',
        timeline: 'Months 1 to 4 (6 to 9 months before examination)',
        milestones: [
          'Complete 100% of Class 11 and 12 NCERT theory across Physics, Chemistry, and Mathematics.',
          'Solve all in-text examples, exercise questions, and exemplar problems.',
          'Create a dedicated formula notebook and short-note summary for each chapter.',
          'Target a minimum of 40 focused practice questions per subject daily.'
        ],
        recommendedStrategy: 'Focus on concept clarity over raw speed. Avoid solving ultra-complex problems before mastering foundational formulas and standard derivations.'
      },
      {
        phase: 'Stage 2: Chapter-Wise PYQ Solving & Speed Optimization',
        timeline: 'Months 5 to 7 (3 to 5 months before examination)',
        milestones: [
          'Solve 5 to 10 years of authentic JEE Main previous year question papers sorted chapter-wise.',
          'Identify repeating patterns in Section B numerical value questions.',
          'Develop an error log documenting conceptual mistakes, calculation slips, and formula gaps.',
          'Achieve a consistent question-solving velocity of 1.5 to 2 minutes per Chemistry question.'
        ],
        recommendedStrategy: 'Maintain a strict rule: if a problem takes longer than 3 minutes during chapter practice, review the underlying theory and note the required shortcut method.'
      },
      {
        phase: 'Stage 3: Full-Length Timed Mocks & Negative Marking Elimination',
        timeline: 'Months 8 and 9 (1 to 2 months before examination)',
        milestones: [
          'Attempt 2 full-length 3-hour computer-based mock tests per week under strict exam conditions.',
          'Spend at least 3 hours analyzing each completed mock test to evaluate question selection strategy.',
          'Restrict negative marks to fewer than 15 total marks per 300-mark paper.',
          'Experiment with subject order (typically Chemistry first, then Physics, then Mathematics).'
        ],
        recommendedStrategy: 'Train your biological clock to peak during official NTA shift timings: Morning shift (9:00 AM to 12:00 PM) or Afternoon shift (3:00 PM to 6:00 PM).'
      },
      {
        phase: 'Stage 4: Final Revision Sprint & Test-Day Temperament',
        timeline: 'Final 30 Days before examination',
        milestones: [
          'Revise short notes, organic reaction roadmaps, and mathematical formulas daily.',
          'Review error log entries from past mock tests to reinforce weak spots.',
          'Attempt 1 mock test every 3 days to maintain cognitive rhythm without burnout.',
          'Verify exam center logistics, admit card guidelines, and permitted identification documents.'
        ],
        recommendedStrategy: 'Do not study new or unfamiliar topics in the final month. Consolidate your existing 80-85% syllabus mastery with high precision.'
      }
    ],

    examDayGuidelines: [
      'Report to the examination center at least 90 minutes before the scheduled start time to complete biometric verification and frisking smoothly.',
      'Carry your printed NTA Admit Card (all pages, clear printout), one original government photo ID (Aadhaar Card, PAN Card, Voter ID, or Passport), and two passport-sized photographs identical to the application upload.',
      'Only transparent ballpoint pens, personal transparent water bottles, and simple 50ml hand sanitizers are permitted inside the examination room.',
      'Strictly avoid wearing electronic watches, fitness bands, jewelry, thick-soled shoes, or clothing with large metallic buttons.',
      'During the test, review the question palette carefully: answered questions appear green, marked-for-review appear purple, and unanswered appear red.'
    ],

    faqs: [
      {
        question: 'Is the 75% board marks criterion mandatory to appear in JEE Main?',
        answer: 'No. There is no minimum percentage requirement in Class 12 simply to sit for JEE Main and obtain an NTA percentile score. However, to secure admission into NITs, IIITs, and CFTIs through JoSAA or CSAB counseling, candidates must score at least 75% aggregate marks in their Class 12 board examination (65% for SC/ST/PwD candidates), or rank within the top 20 percentile cutoff of their respective board.'
      },
      {
        question: 'Does Section B (Numerical Value Questions) have negative marking?',
        answer: 'Yes. As per current NTA examination guidelines, negative marking of -1 is strictly applicable to both Section A (MCQs) and Section B (Numerical Value Questions). For every correct numerical answer, +4 marks are awarded, while -1 mark is deducted for incorrect numerical entries. Unattempted questions carry zero marks.'
      },
      {
        question: 'How many times can a student appear for JEE Main?',
        answer: 'Candidates can appear for JEE Main for a maximum of 3 consecutive academic years starting from the year they appear for their Class 12 board examinations. Within each academic year, candidates may choose to appear in either one or both conducted sessions (Session 1 and Session 2).'
      },
      {
        question: 'How is the final All India Rank (AIR) calculated if I appear in both sessions?',
        answer: 'If you appear in both Session 1 and Session 2, the NTA considers the higher (best) of the two NTA percentile scores for the compilation of the final All India Rank list. Ranks are determined based on normalized percentiles across all test sessions, and tie-breaking criteria prioritize higher percentiles in Mathematics, followed by Physics and Chemistry.'
      },
      {
        question: 'What is the ideal order of attempting subjects during the 3-hour exam?',
        answer: 'While individual preferences vary, the most widely recommended and time-tested order is Chemistry first (taking 35 to 45 minutes), followed by Physics (taking 50 to 60 minutes), and finally Mathematics (taking 70 to 80 minutes). Finishing Chemistry rapidly builds confidence and leaves an adequate time cushion for the lengthier calculations typically found in the Mathematics section.'
      },
      {
        question: 'What documents are mandatory to enter the JEE Main exam center?',
        answer: 'Candidates must carry: 1) Printed NTA Admit Card with the self-declaration (undertaking) signed in advance where indicated, 2) One original valid government-issued photo identification proof (e.g., Aadhaar Card with photo, Passport, Voter ID, Driving License, or School ID with photograph), and 3) One additional passport-size photograph identical to the one uploaded during online registration to be affixed on the attendance sheet.'
      }
    ],

    relatedPlatformTools: [
      {
        title: 'Software Engineer Career Roadmap',
        description: 'From JEE to FAANG: complete B.Tech CSE to software engineering career pathway.',
        href: '/careers/software-engineer',
        ctaText: 'Read Software Engineer Roadmap'
      },
      {
        title: 'Data Scientist Career Roadmap',
        description: 'B.Tech CSE/AI-ML to data science — complete Indian career pathway.',
        href: '/careers/data-scientist',
        ctaText: 'Read Data Scientist Roadmap'
      },
      {
        "title": "College Cutoff Predictor (JEE Main)",
        "description": "Check NIT, IIIT & GFTI JoSAA closing rank bands for your All India or Home State quota rank.",
        "href": "/colleges/predictor?exam=JEE-Main",
        "ctaText": "Predict NIT/IIIT Odds"
      },
      {
        "title": "Rank & Percentile Estimator",
        "description": "Estimate your JEE Main rank from your NTA percentile score before JoSAA choice filling.",
        "href": "/tools/rank-predictor",
        "ctaText": "Estimate Your Rank"
      },
      {
        "title": "Official Exam Calendar",
        "description": "Track official NTA notification cycles, registration deadlines, admit card releases, and answer key objection windows.",
        "href": "/exam-calendar?category=engineering",
        "ctaText": "View Exam Calendar"
      },
      {
        "title": "Previous Year Papers & Patterns",
        "description": "Inspect past JEE Main shift question patterns, section distributions, and subject weightages.",
        "href": "/papers/jee",
        "ctaText": "Explore Papers"
      },
      {
        "title": "JEE Main 2024 Official Papers",
        "description": "Review Session 1 & Session 2 archived question papers and final NTA keys.",
        "href": "/papers/jee-main-2024",
        "ctaText": "Review 2024 Keys"
      },
      {
        "title": "MHT CET 2027 State Option",
        "description": "Compare Maharashtra two-attempt engineering CET dates and syllabus overlap.",
        "href": "/exams/mht-cet",
        "ctaText": "View MHT CET 2027"
      }
    ],

    directAnswerFacts: [
      { question: 'When are JEE Main 2027 exam dates?', shortAnswer: 'Session 1 runs Jan 20–24 & 28, 2027 (Admit card Jan 13; City slip Dec 30, 2026). Session 2 bulletin dates show Apr 2–7, 2027 (tentative in public notice).' },
      { question: 'What is the JEE Main 2027 Paper 1 pattern?', shortAnswer: '75 compulsory questions (25 each in Physics, Chemistry, Math: 20 MCQs + 5 compulsory Numericals) across 3 hours (+4/-1; max aggregate score 300).' },
      { question: 'Is 75% mandatory for JEE Main 2027?', shortAnswer: 'No minimum percentage restricts appearing in JEE Main, but JoSAA NIT/IIIT/GFTI seat allotment requires 75% (65% SC/ST) or top-20 board percentile.' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'Per Paper (India): General Male ₹1,000; EWS/OBC-NCL Male ₹900; Gen/EWS/OBC Female ₹800; SC/ST/PwD/Third Gender ₹500 (verify Session 2 bulletin).',
      requiredDocuments: [
        'Class 10 certificate (name & DoB matching), Class 12 mark sheet / appearing roll code',
        'Valid government photo ID (Aadhaar / DigiLocker / Passport / PAN), live photo & signature scan',
        'Gen-EWS or OBC-NCL certificate issued per central format after April 1, 2026 / relevant financial year, or SC/ST/UDID certificate'
      ],
      applicationSteps: [
        'Register on jeemain.nta.nic.in with Aadhaar/DigiLocker verification to generate your Application Number.',
        'Fill session preference, test city choices (up to 4), and academic particulars carefully before locking.',
        'Upload passport photo and signature to exact KB limits, pay online fee, and download Confirmation Page.'
      ],
      admitCardAndKeyGuidance: 'Download City Intimation Slip ~2 weeks prior (Dec 30, 2026 for Jan) and Admit Card 3–4 days prior (Jan 13). NTA releases recorded responses + provisional key within days after Session 1 ends; challenge discrepancies online at ₹200/question non-refundable fee before normalized NTA percentile & Session 2 CRL declaration.',
      counsellingAndColleges: 'JoSAA (6 rounds) allocates 31 NITs, 26 IIITs, and CFTIs via JEE Main CRL/category ranks, followed by CSAB Special Rounds for vacant seats and state counselling (JAC Delhi, UPTAC, MP DTE).'
    },

    importantDates: {
        cycle: "2027 Cycle",
        checkedDate: "2026-12-09",
        officialUrl: "https://jeemain.nta.nic.in/",
        sourceNote: "Last updated: 2026-11-27. Source: jeemain.nta.nic.in (NTA Public Notice dated 24 October 2026 and JEE (Main) 2027 Information Bulletin). Session 2 April 2027 dates appear tentative in notices while the Information Bulletin lists session windows.",
        events: [
            {
                event: "Session 1 Registration Open",
                date: "24 October 2026",
                officialUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/20261024390682350.pdf",
                status: "confirmed"
            },
            {
                event: "Session 1 Registration Close",
                date: "22 November 2026 (up to 11:50 PM); late fee window 23–26 November 2026 (up to 11:50 PM); correction 27–29 November 2026",
                officialUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/20261024390682350.pdf",
                status: "confirmed"
            },
            {
                event: "Session 1 Admit Card",
                date: "13 January 2027 (City Intimation Slip: 30 December 2026)",
                officialUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf",
                status: "confirmed"
            },
            {
                event: "Session 1 Exam Date",
                date: "20, 21, 22, 23, 24 and 28 January 2027",
                officialUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/20261024390682350.pdf",
                status: "confirmed"
            },
            {
                event: "Session 1 Result",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://jeemain.nta.nic.in/",
                status: "not yet announced"
            },
            {
                event: "Session 2 Registration Open",
                date: "05 January 2027 (Information Bulletin p. 5; public notice marks Session 2 tentative)",
                officialUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf",
                status: "confirmed"
            },
            {
                event: "Session 2 Registration Close",
                date: "03 February 2027 (late fee 04–07 February 2027; correction 08–10 February 2027)",
                officialUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf",
                status: "confirmed"
            },
            {
                event: "Session 2 Admit Card",
                date: "25 March 2027 (City Intimation Slip: 12 March 2027)",
                officialUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf",
                status: "confirmed"
            },
            {
                event: "Session 2 Exam Date",
                date: "2, 3, 4, 5, 6 and 7 April 2027",
                officialUrl: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf",
                status: "confirmed"
            },
            {
                event: "Session 2 Result",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://jeemain.nta.nic.in/",
                status: "not yet announced"
            }
        ]
    },

    relatedExamSlugs: ['jee-advanced', 'bitsat', 'mht-cet', 'wbjee', 'gate']
  },

  'neet-ug': {
    slug: 'neet-ug',
    name: 'NEET UG',
    shortName: 'NEET UG',
    officialTitle: 'National Eligibility cum Entrance Test (Undergraduate)',
    conductingAuthority: 'National Testing Agency (NTA)',
    officialPortal: 'https://neet.nta.nic.in',
    category: 'Medical',
    tagline: 'Definitive guide to NEET UG 2027 pattern, 720-mark distribution (180 compulsory questions), eligibility criteria, and NCERT-centric preparation strategy.',
    metaTitle: 'NEET UG 2027: 720-Mark Pattern & Eligibility | CareerPilot',
    metaDescription: 'NEET UG 2027 guide: 720-mark (180 compulsory Qs) pattern, +4/-1 marking, NCERT Biology syllabus, MBBS eligibility & AIQ/State counselling.',
    primaryTargetKeyword: 'neet ug exam pattern and syllabus',
    lastUpdated: '2026-12-09',
    datePublished: '2026-11-20',

    overview: {
      purpose: 'The National Eligibility cum Entrance Test (Undergraduate), known nationwide as NEET UG, is India’s sole and mandatory entrance examination for admission to undergraduate medical and dental programs across all recognized institutions. Conducted annually by the National Testing Agency (NTA), it standardizes medical admissions nationwide under the regulatory oversight of the National Medical Commission (NMC).',
      admissionScope: [
        'Over 1,15,000 MBBS seats across government, municipal, deemed, and private medical colleges (per NMC / PIB 2024–25 data)',
        '28,000+ Bachelor of Dental Surgery (BDS) seats nationwide',
        'All India Institute of Medical Sciences (AIIMS) MBBS seats across all AIIMS campuses',
        'JIPMER Puducherry and Karaikal MBBS programs',
        'Ayush undergraduate seats (BAMS, BHMS, BUMS, BSMS) and BSc Nursing programs in central institutions',
        'Mandatory eligibility qualification for Indian citizens planning to pursue medical education abroad'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'NTA' },
        { label: 'Exam Mode', value: 'Pen & Paper (OMR Sheet)' },
        { label: 'Annual Registrations', value: '24+ Lakh Candidates' },
        { label: 'Total Marks', value: '720 Marks' },
        { label: 'Duration', value: '3 Hours (180 Mins)' },
        { label: 'Marking Rule', value: '+4 / -1' }
      ],
      detailedDescription: [
        'NEET UG is conducted once every academic year as a nationwide offline pen-and-paper examination using optical mark recognition (OMR) answer sheets. Under the National Medical Commission Act, NEET UG is the single gateway replacing all individual university and state-level medical entrance tests, ensuring complete merit-based allocation through Medical Counselling Committee (MCC) All India Quota (15%) and state authority State Quota (85%) counseling rounds.',
        'With over 24 lakh registered aspirants competing for high-demand government medical college seats, the competition is intense. Securing an unreserved government MBBS seat typically demands high accuracy across NCERT topics. Starting from the NEET UG 2025 cycle, NTA discontinued optional Section B choices and restored the 180-question, 180-minute compulsory test format.'
      ]
    },

    pattern: {
      mode: 'Offline Pen-and-Paper Test (OMR Sheet with blue/black ballpoint pen)',
      duration: '3 Hours (180 Minutes) conducted from 2:00 PM to 5:00 PM IST',
      totalMarks: 720,
      totalQuestions: '180 Compulsory Questions (45 Physics + 45 Chemistry + 90 Biology)',
      markingScheme: {
        correct: '+4 marks awarded for each correct answer',
        incorrect: '-1 mark deducted for each incorrect answer marked on the OMR sheet',
        unattempted: '0 marks (no penalty for unanswered questions)'
      },
      mediumOfPaper: '13 Languages: English, Hindi, Assamese, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, and Urdu',
      sections: [
        {
          subject: 'Physics',
          sectionA: '45 Compulsory Questions',
          sectionB: 'Optional Section B removed (2025 onwards)',
          totalMarks: 180
        },
        {
          subject: 'Chemistry',
          sectionA: '45 Compulsory Questions',
          sectionB: 'Optional Section B removed (2025 onwards)',
          totalMarks: 180
        },
        {
          subject: 'Biology (Botany)',
          sectionA: '45 Compulsory Questions',
          sectionB: 'Optional Section B removed (2025 onwards)',
          totalMarks: 180
        },
        {
          subject: 'Biology (Zoology)',
          sectionA: '45 Compulsory Questions',
          sectionB: 'Optional Section B removed (2025 onwards)',
          totalMarks: 180
        }
      ],
      patternHighlights: [
        'Biology accounts for exactly 50% of the entire examination score (360 marks out of 720 across 90 compulsory questions).',
        'Starting NEET UG 2025, NTA removed the COVID-era Section B optional questions and extra 20 minutes, restoring 180 compulsory questions in 180 minutes.',
        'All 180 questions are compulsory with no internal choices.',
        'Negative marking (-1) applies to all questions. Marking multiple bubbles for a single question is treated as incorrect (-1).',
        'OMR answer sheets must be filled using only the official ballpoint pen provided inside the test center.'
      ]
    },

    eligibility: {
      ageLimit: 'Minimum 17 years of age completed on or before December 31 of the year of admission. In accordance with National Medical Commission guidelines, there is NO upper age limit.',
      qualifyingExam: 'Class 12 or equivalent qualifying examination passed with Physics, Chemistry, Biology/Biotechnology, and English.',
      compulsorySubjects: ['Physics', 'Chemistry', 'Biology / Biotechnology', 'English'],
      minimumMarks: 'Minimum aggregate marks in Physics, Chemistry, and Biology (PCB) in Class 12: 50% for General / EWS, 45% for General-PwD, and 40% for SC, ST, and OBC-NCL candidates.',
      attemptLimit: 'No restriction on the number of attempts permitted. Candidates can appear as many times as desired provided age eligibility is met.',
      reservationRules: [
        'General-EWS: 10% reservation in central institutions and All India Quota seats',
        'OBC-NCL: 27% reservation in central universities and state medical college AIQ seats',
        'SC: 15% reservation of total MBBS/BDS seats',
        'ST: 7.5% reservation of total MBBS/BDS seats',
        'PwD: 5% horizontal reservation for candidates with locomotor or sensory disabilities as certified by designated disability centers'
      ],
      detailedNotes: [
        'Candidates who have studied Biology or Biotechnology as an additional (optional) subject in Class 12 are also eligible to appear for NEET UG as per latest Supreme Court and NMC rulings.',
        'Candidates appearing for their Class 12 board examination in the examination year are eligible to sit for NEET UG under the "Appearing" qualifying code, subject to fulfilling the PCB percentage at the time of counseling.',
        'Non-Resident Indians (NRIs), Overseas Citizens of India (OCIs), Persons of Indian Origin (PIOs), and Foreign Nationals are eligible for admission under NRI and management quota seats.'
      ]
    },

    highYieldTopics: [
      {
        subject: 'Biology (Botany & Zoology)',
        weightage: 'Highest (360 Marks — 50% of total score; absolute NCERT line-by-line fidelity)',
        summary: 'Biology is the foundation of every high NEET score. The majority of NEET Biology questions align closely with Class 11 and 12 NCERT textbook lines, diagrams, summary paragraphs, and scientist biographies.',
        chapters: [
          { name: 'Human Physiology', focusAreas: 'Neural control and coordination, endocrine chemical integration, digestion and absorption, breathing and exchange of gases, excretory products' },
          { name: 'Genetics & Evolution', focusAreas: 'Mendelian inheritance principles, molecular basis of inheritance (DNA replication, transcription, translation, lac operon), origin of life theories' },
          { name: 'Cell Biology & Cell Division', focusAreas: 'Cell organelle structure and functions, cell cycle phases (Mitosis, Meiosis prophase I sub-stages), biomolecules enzyme kinetics' },
          { name: 'Plant Physiology', focusAreas: 'Photosynthesis in higher plants (C3 and C4 pathways, light reaction), cellular respiration, plant growth regulators (auxins, gibberellins, cytokinins)' },
          { name: 'Ecology & Environment', focusAreas: 'Organisms and populations (adaptations, population interactions), ecosystem energy flow and pyramids, biodiversity conservation' },
          { name: 'Reproduction & Reproductive Health', focusAreas: 'Sexual reproduction in flowering plants, human reproduction (gametogenesis, menstrual cycle, fertilization), contraceptive methods and STDs' },
          { name: 'Biotechnology & Applications', focusAreas: 'Recombinant DNA technology tools, restriction enzymes, gel electrophoresis, PCR, Bt cotton, gene therapy, transgenic animals' }
        ]
      },
      {
        subject: 'Chemistry',
        weightage: 'High (180 Marks — Balanced distribution across Physical, Organic, and Inorganic)',
        summary: 'NEET Chemistry is concept-driven and formula-intensive. Inorganic chapters require memorizing NCERT trends and exceptions, while Physical Chemistry requires rapid arithmetic calculation.',
        chapters: [
          { name: 'Chemical Bonding & Molecular Structure', focusAreas: 'Lewis structures, hybridization, VSEPR geometries, hydrogen bonding, dipole moments, MOT electron configurations' },
          { name: 'Equilibrium & Thermodynamics', focusAreas: 'Ionic equilibrium (pH, buffer solutions, salt hydrolysis, Ksp), chemical equilibrium Le Chatelier shifts, enthalpy and entropy changes' },
          { name: 'Coordination Compounds & d/f-Block', focusAreas: 'IUPAC nomenclature, Werner theory, crystal field splitting energy, color and magnetic moments of complexes' },
          { name: 'Organic Chemistry: Hydrocarbons & Haloalkanes', focusAreas: 'Electrophilic addition to alkenes (Markovnikov rule), SN1 and SN2 mechanism comparisons, Saytzeff elimination' },
          { name: 'Oxygen & Nitrogen Functional Groups', focusAreas: 'Alcohol Lucas test, phenol Kolbe and Reimer-Tiemann reactions, aldehydes and ketones nucleophilic additions, Gabriel phthalimide synthesis' },
          { name: 'Solutions & Electrochemistry', focusAreas: 'Raoult law and colligative properties, van \'t Hoff factor, standard electrode potentials, Nernst equation, conductance measurements' }
        ]
      },
      {
        subject: 'Physics',
        weightage: 'High (180 Marks — High differentiator section that separates rank tiers)',
        summary: 'Physics is the deciding factor in NEET rank allocations. Questions are generally more formulaic and direct than JEE Main, but require high conceptual clarity and rapid algebraic computation without calculator.',
        chapters: [
          { name: 'Current Electricity & Circuit Laws', focusAreas: 'Ohm law, temperature dependence of resistance, combinations of resistors, Kirchhoff laws, Wheatstone bridge, Joule heating' },
          { name: 'Modern Physics & Dual Nature', focusAreas: 'Photoelectric equation, de Broglie wavelength of electron, line spectrum of hydrogen atom, nuclear mass defect and binding energy' },
          { name: 'Semiconductors & Electronic Devices', focusAreas: 'Intrinsic and extrinsic semiconductors, p-n junction forward and reverse bias, LED and zener diode operation, logic gates' },
          { name: 'Optics: Ray & Wave Optics', focusAreas: 'Refraction through prisms, thin lens formula, microscope and telescope magnifying power, Young double-slit fringe width formula' },
          { name: 'Thermodynamics & Kinetic Theory', focusAreas: 'Zeroth, first and second laws, isothermal and adiabatic work done, heat engine efficiency, root mean square velocity formula' },
          { name: 'Mechanics: Laws of Motion & Gravitation', focusAreas: 'Frictional forces, conservation of linear momentum, banking of roads, Newton law of gravitation, escape velocity, orbital velocity' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Stage 1: Line-by-Line NCERT Assimilation & Concept Foundation',
        timeline: 'Months 1 to 4 (6 to 9 months before examination)',
        milestones: [
          'Read every line of NCERT Class 11 and 12 Biology at least twice, highlighting key terms and annotations.',
          'Build comprehensive summary sheets for Physics derivations, standard formulas, and sign conventions.',
          'Solve all NCERT in-chapter examples and back-of-chapter exercises in Chemistry.',
          'Target a minimum of 60 objective questions per day (30 Biology, 15 Chemistry, 15 Physics).'
        ],
        recommendedStrategy: 'Treat NCERT Biology like a dictionary. Memorize diagram labels, flowcharts, footnote tables, and historical scientists introduced at the beginning of each unit.'
      },
      {
        phase: 'Stage 2: Question Volume, Speed Drills & Error Tracking',
        timeline: 'Months 5 to 7 (3 to 5 months before examination)',
        milestones: [
          'Solve 15 years of authentic NEET UG previous year question papers.',
          'Achieve a speed benchmark in Biology: 90 questions answered in 40 to 45 minutes with high accuracy.',
          'Establish a detailed Error Log notebook categorizing errors into "Concept Gaps", "Misread Questions", and "Calculation Blunders".',
          'Practice mental arithmetic and numerical approximations to eliminate calculator dependence.'
        ],
        recommendedStrategy: 'Solve questions in timed blocks rather than open-ended sessions. Use a timer set for 45 minutes for 45-question subject drills.'
      },
      {
        phase: 'Stage 3: Full-Length OMR Simulations (2:00 PM to 5:20 PM)',
        timeline: 'Months 8 and 9 (1 to 2 months before examination)',
        milestones: [
          'Take 2 full-length 200-question mock tests per week strictly using physical printed OMR sheets.',
          'Simulate exact test conditions: sit at a desk from 2:00 PM to 5:20 PM IST without mobile phones or pauses.',
          'Practice physical OMR bubble filling speed to ensure bubble marking takes no longer than 15 minutes in total.',
          'Target a consistent mock test score threshold of 620+ marks for state quotas and 650+ for AIQ seats.'
        ],
        recommendedStrategy: 'Never mark bubbles all at once in the final 10 minutes. Fill OMR bubbles subject-by-subject (e.g., complete Biology, bubble Biology; then Chemistry, then Physics) to eliminate panic-induced misalignments.'
      },
      {
        phase: 'Stage 4: High-Yield Revision Sprint & Biological Clock Sync',
        timeline: 'Final 30 Days before examination',
        milestones: [
          'Execute a rapid 3-day sweep of NCERT Biology every week, focusing on morphology examples, diagrams, and genetic ratios.',
          'Revise the entire Physics formula chart and named organic chemical reactions daily.',
          'Re-solve high-frequency mistakes documented in your Error Log.',
          'Maintain regular sleep schedules (sleeping by 10:30 PM, waking by 6:30 AM) to ensure peak alertness between 2:00 PM and 5:20 PM.'
        ],
        recommendedStrategy: 'Do not attempt new or disputed questions from unofficial question banks during the final 2 weeks. Stick strictly to NCERT and verified past papers.'
      }
    ],

    examDayGuidelines: [
      'Arrive at the examination center strictly within the reporting window indicated on your admit card (usually 11:30 AM to 1:30 PM) to allow mandatory frisking with metal detectors.',
      'Dress Code Compliance: Wear light-colored half-sleeve clothing without large buttons, brooches, or pockets. Slippers or flat sandals are permitted; thick-soled shoes, boots, and jewelry are strictly prohibited.',
      'Mandatory Documents: Printed NEET UG Admit Card with passport photograph affixed, one postcard photograph (4"x6") affixed on the proforma, one additional passport photograph for attendance, and valid original photo ID (Aadhaar Card with photo, Passport, or Voter ID).',
      'Do not bring stationery items (pens, pencils, erasers), electronic devices, or wristwatches. The examination center provides official pens.',
      'Ensure the test booklet code matches the OMR sheet code before commencing work, and verify that the invigilator signs your OMR sheet.'
    ],

    faqs: [
      {
        question: 'Is there an upper age limit to appear for NEET UG?',
        answer: 'No. As per National Medical Commission (NMC) directives and Supreme Court orders, the upper age ceiling for NEET UG has been completely abolished. Candidates who are at least 17 years of age by December 31 of the examination year are eligible to apply, regardless of how old they are.'
      },
      {
        question: 'Are students with Biology as an additional subject eligible for NEET UG?',
        answer: 'Yes. In accordance with the latest NMC guidelines and judicial rulings, candidates who have cleared Biology or Biotechnology as an additional (optional) subject in Class 12 after passing their core examinations are fully eligible to appear for NEET UG and participate in medical counseling.'
      },
      {
        question: 'How is negative marking calculated in NEET UG?',
        answer: 'For every correct response, +4 marks are awarded. For every incorrect response marked on the OMR sheet, -1 mark is deducted from the total score. Unattempted questions carry zero penalty. If more than one bubble is darkened for a single question, it is treated as an incorrect response with a -1 mark penalty.'
      },
      {
        question: 'Are all 180 questions compulsory in NEET UG 2025 onwards?',
        answer: 'Yes. Starting with NEET UG 2025, NTA removed the optional Section B questions and restored the pre-pandemic format: 180 compulsory questions (45 Physics, 45 Chemistry, 90 Biology) to be answered in 180 minutes (3 hours).'
      },
      {
        question: 'What is the safe score in NEET UG to secure a government MBBS seat?',
        answer: 'Cutoffs fluctuate significantly every year based on paper difficulty, candidate volume, and seat additions (as seen in score shifts between NEET UG 2024 and 2025). Rather than relying on a fixed mark target, verify recent All India Quota (15%) closing ranks on MCC (mcc.nic.in) and your State DME counselling portal.'
      },
      {
        question: 'Is NCERT sufficient to score 340+ marks in NEET Biology?',
        answer: 'Yes. Recent NEET UG papers show that the overwhelming share of Biology questions map closely to NCERT Class 11 and 12 textbooks. Reading NCERT line-by-line, mastering all diagram labels, summary paragraphs, and tables, and pairing it with extensive PYQ practice is the most effective path to high Biology scores.'
      }
    ],

    relatedPlatformTools: [
      {
        title: 'Doctor (MBBS) Career Roadmap',
        description: 'From NEET to clinical practice — complete MBBS, MD/MS, and super-specialization pathway.',
        href: '/careers/doctor',
        ctaText: 'Read Doctor Career Roadmap'
      },
      {
        title: 'AIQ & State Medical Predictor',
        description: 'Evaluate MCC 15% AIQ and 85% State Quota rank ranges using recent NEET closing ranks.',
        href: '/colleges/predictor?exam=NEET-UG',
        ctaText: 'Check NEET Predictor'
      },
      {
        "title": "NEET Papers & Answer Keys",
        "description": "Practice with official NEET UG question papers, subject-wise analysis, and NTA answer keys to sharpen your Biology, Physics, and Chemistry scores.",
        "href": "/papers/neet",
        "ctaText": "Practice NEET Papers"
      },
      {
        "title": "Official Exam Calendar",
        "description": "Stay updated on official NTA notification bulletins, correction windows, city intimation slips, and MCC counseling phases.",
        "href": "/exam-calendar?category=medical",
        "ctaText": "View Exam Schedule"
      },
      {
        "title": "NEET Counselling Quota Guide",
        "description": "Understand 15% MCC All India Quota vs 85% State Quota seat rules before counselling.",
        "href": "/guides/neet-ug-counselling-state-vs-all-india-quota",
        "ctaText": "Read Counselling Guide"
      },
      {
        "title": "Medical Career Guides",
        "description": "Explore comprehensive guides comparing MBBS, BDS, BAMS, BHMS, and allied medical fields in India.",
        "href": "/guides/pcm-vs-pcb-vs-pcmb",
        "ctaText": "Read Career Guides"
      }
    ],

    directAnswerFacts: [
      { question: 'Has NTA announced NEET UG 2027 exam dates?', shortAnswer: 'Not yet. NEET UG 2027 was omitted from NTA’s early calendar up to March 2027 and is awaiting official notification on neet.nta.nic.in.' },
      { question: 'What is the current NEET UG marking and question pattern?', shortAnswer: '180 compulsory MCQs (45 Physics, 45 Chemistry, 90 Biology) totaling 720 marks in 180 minutes (+4/-1), as Section B optional choice was removed.' },
      { question: 'What score qualifies for MBBS counselling?', shortAnswer: '50th percentile for General/EWS and 40th for OBC-NCL/SC/ST to pass NTA eligibility; Government MBBS AIQ seats typically demand much higher percentiles (check MCC closing ranks).' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'Based on recent NTA cycles: General ₹1,700; General-EWS/OBC-NCL ₹1,600; SC/ST/PwD/Third Gender ₹1,000 (awaiting 2027 official bulletin).',
      requiredDocuments: [
        'Class 10 passing certificate & Class 12/equivalent mark sheet (PCB + English passing proof at admission)',
        'Passport & postcard photographs (white background), signature & thumb impressions to NTA spec',
        'Valid category certificate (EWS/OBC-NCL central list / SC / ST / PwD UDID)'
      ],
      applicationSteps: [
        'Watch neet.nta.nic.in for the official 2027 Information Bulletin and registration window.',
        'Complete online registration with APAAR / Aadhaar / valid ID and medium language choice (13 languages).',
        'Lock city preferences, upload crisp postcard + passport photos, remit fee, and archive Confirmation Page.'
      ],
      admitCardAndKeyGuidance: 'City slip and Admit Card publish on neet.nta.nic.in prior to exam Sunday; OMR response sheet images + provisional NTA key open challenge window before final AIR & percentile scorecard declaration.',
      counsellingAndColleges: 'MCC (mcc.nic.in) conducts 15% All India Quota (AIQ), 100% AIIMS/JIPMER/Central Universities/Deemed & ESIC seats across 4 rounds; respective State DME authorities conduct 85% State Quota counselling.'
    },

    importantDates: {
        cycle: "2027 Cycle",
        checkedDate: "2026-12-09",
        officialUrl: "https://neet.nta.nic.in/",
        sourceNote: "Last updated: 2026-12-09. Source: neet.nta.nic.in and neet.nta.nic.in/public-notices/. No official NEET (UG) 2027 schedule has been published yet by NTA.",
        events: [
            {
                event: "Registration Open",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://neet.nta.nic.in/",
                status: "not yet announced"
            },
            {
                event: "Registration Close",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://neet.nta.nic.in/",
                status: "not yet announced"
            },
            {
                event: "Admit Card",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://neet.nta.nic.in/",
                status: "not yet announced"
            },
            {
                event: "Exam Date",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://neet.nta.nic.in/",
                status: "not yet announced"
            },
            {
                event: "Result",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://neet.nta.nic.in/",
                status: "not yet announced"
            }
        ]
    },

    relatedExamSlugs: ['jee-main', 'cuet-ug', 'cbse-boards']
  },

  'gate': {
    slug: 'gate',
    name: 'GATE',
    shortName: 'GATE',
    officialTitle: 'Graduate Aptitude Test in Engineering',
    conductingAuthority: 'IITs & IISc (National Coordination Board - GATE)',
    officialPortal: 'https://gate2027.iitm.ac.in',
    category: 'Engineering',
    tagline: 'GATE 2027 guide (IIT Madras): what is GATE used for, 65-question CBT pattern, M.Tech IIT/NIT admissions, PSU job scope & Feb 2027 schedule.',
    metaTitle: 'GATE 2027: Exam Dates, What Is GATE & PSUs | CareerPilot',
    metaDescription: 'What is GATE exam? GATE 2027 (IIT Madras, Feb 6–21): 100-mark 65-Q CBT pattern, M.Tech IIT/NIT admissions, PSU jobs & score validity.',
    primaryTargetKeyword: 'gate exam pattern and syllabus',
    lastUpdated: '2026-12-09',
    datePublished: '2026-11-20',

    overview: {
      purpose: 'The Graduate Aptitude Test in Engineering (GATE) is India’s national computer-based examination conducted by IISc Bengaluru and seven zonal IITs under NCB-GATE. It tests undergraduate subjects across Engineering, Technology, Architecture, Science, Commerce, and Humanities for M.Tech/Ph.D. admissions and PSU recruitment.',
      admissionScope: [
        'Master of Technology (M.Tech), Master of Engineering (M.E.), and Master of Science (MS) programs across all 23 IITs, IISc Bangalore, 31 NITs, and IIITs via COAP and CCMT counseling',
        'Direct Ph.D. admissions in premier engineering institutions with MoE research fellowships',
        'Direct recruitment to Group A and Executive Trainee positions across Maharatna and Navratna Public Sector Undertakings (PSUs) including ONGC, IOCL, NTPC, BHEL, BARC, HPCL, PGCIL, and GAIL',
        'Admissions to post-graduate diploma and industrial engineering programs at premier institutes such as NITIE (IIM Mumbai)',
        'Score validity: Valid for 3 full academic years from the date of result announcement for higher education admissions'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'IITs & IISc (NCB)' },
        { label: 'Exam Mode', value: 'Computer Based Test (CBT)' },
        { label: 'Total Marks', value: '100 Marks (65 Questions)' },
        { label: 'Duration', value: '3 Hours (180 Minutes)' },
        { label: 'Score Validity', value: '3 Years (Admissions)' },
        { label: 'Question Types', value: 'MCQ, MSQ, and NAT' }
      ],
      detailedDescription: [
        'What is the GATE exam? The Graduate Aptitude Test in Engineering (GATE) is India\'s national-level postgraduate engineering and science entrance examination for M.Tech/Ph.D. admissions at IITs, NITs, and IISc as well as PSU recruitment. For GATE 2027, organizing institute IIT Madras administers the 3-hour (180-minute) single-paper computer-based test of 65 questions totaling 100 marks across 30 disciplines — introducing the new Robotics & Automation (RA) paper while merging Textile Engineering into Engineering Sciences (XE9).',
        'Unlike undergraduate entrance examinations where raw percentiles determine ranks, GATE assigns a normalized GATE Score ranging up to 1000 alongside an All India Rank. GATE 2027 City Allotment publishes on January 4, 2027, exams run across February 6, 7, 13, 14, 20 and 21, 2027, and results are declared on March 19, 2027. For PSU recruitment, enterprises shortlist candidates strictly on GATE scores via COAP/CCMT or independent PSU notifications.'
      ]
    },

    pattern: {
      mode: 'Computer Based Test (CBT) with on-screen virtual scientific calculator',
      duration: '3 Hours (180 Minutes). PwD candidates receive 60 minutes compensatory time.',
      totalMarks: 100,
      totalQuestions: '65 Questions total (10 General Aptitude + 55 Core Subject & Mathematics)',
      markingScheme: {
        correct: '+1 or +2 marks depending on the question weightage',
        incorrect: 'For 1-mark MCQs: -1/3 mark deducted; For 2-mark MCQs: -2/3 mark deducted. Zero negative marking for MSQs and NAT questions.',
        unattempted: '0 marks (no penalty for unanswered questions)'
      },
      mediumOfPaper: 'English only across 30 GATE 2027 disciplines (including new RA paper & XE9)',
      sections: [
        {
          subject: 'General Aptitude (GA)',
          sectionA: '5 Questions of 1-Mark each (Mandatory)',
          sectionB: '5 Questions of 2-Marks each (Mandatory)',
          totalMarks: 15
        },
        {
          subject: 'Engineering Mathematics',
          sectionA: 'Varies by branch (typically 13 to 15 marks in engineering papers)',
          sectionB: 'Integrated into the 55 core questions',
          totalMarks: 13
        },
        {
          subject: 'Core Subject Engineering Discipline',
          sectionA: '25 Questions of 1-Mark each',
          sectionB: '30 Questions of 2-Marks each',
          totalMarks: 72
        }
      ],
      patternHighlights: [
        'Three distinct question types are featured: Multiple Choice Questions (MCQs, single correct), Multiple Select Questions (MSQs, one or more options correct), and Numerical Answer Type (NAT, value entered via virtual numeric keypad).',
        'MSQs award marks only if all correct options are selected and no incorrect option is chosen. There is NO partial marking and NO negative marking for MSQ questions.',
        'NAT questions require entering numerical answers rounded to specified decimal places. There is NO negative marking for NAT questions.',
        'Physical calculators are strictly prohibited. Candidates must use the built-in virtual scientific calculator provided on the computer test screen.',
        'Multi-session papers (such as Civil and Mechanical Engineering) undergo statutory multi-session normalization to compute equitable GATE Scores.'
      ]
    },

    eligibility: {
      ageLimit: 'No age limit. Candidates of any age who meet the academic qualifications are eligible to appear.',
      qualifyingExam: 'Candidates currently studying in the 3rd year or higher of any undergraduate degree program, OR who have already completed any government-approved degree in Engineering, Technology, Architecture, Science, Commerce, or Arts.',
      compulsorySubjects: ['Discipline-specific undergraduate curriculum corresponding to chosen GATE paper'],
      minimumMarks: 'No minimum percentage requirement in undergraduate degree to appear for GATE. Individual recruiting PSUs or IIT M.Tech programs may require 60% or 6.5 CGPA during counseling.',
      attemptLimit: 'No restriction on the number of attempts. Candidates may appear as many times as desired.',
      reservationRules: [
        'General-EWS: 10% reservation in admissions and PSU recruitments',
        'OBC-NCL: 27% reservation in central technical institutions and PSU appointments',
        'SC: 15% reservation of seats',
        'ST: 7.5% reservation of seats',
        'PwD: 5% horizontal reservation for candidates with 40% or more benchmark disability'
      ],
      detailedNotes: [
        'Undergraduate students in their pre-final year (3rd year) of B.Tech/B.E. are fully eligible to sit for GATE, enabling them to secure valid scores before their final graduation year.',
        'Candidates can opt to appear in either one test paper or two approved two-paper combinations (such as CS + DA, or EC + EE) upon payment of requisite application fees for each paper.',
        'Valid category certificates (OBC-NCL, EWS) must be in standard central government formats issued within the validity window stipulated by the organizing IIT.'
      ]
    },

    highYieldTopics: [
      {
        subject: 'General Aptitude & Engineering Mathematics',
        weightage: 'High (15 Marks General Aptitude across all papers; 13 Marks Engineering Mathematics in standard engineering papers)',
        summary: 'General Aptitude (15 marks) and Engineering Mathematics (13 marks) constitute roughly 28% of the paper and offer the highest return on study investment with high scoring predictability.',
        chapters: [
          { name: 'Linear Algebra', focusAreas: 'Matrix rank, system of linear equations, eigenvalues, eigenvectors, Cayley-Hamilton theorem, basis and dimension' },
          { name: 'Calculus', focusAreas: 'Maxima and minima, mean value theorems, partial derivatives, double and triple integrals, gradient, divergence, and curl' },
          { name: 'Probability & Statistics', focusAreas: 'Conditional probability, Bayes theorem, discrete and continuous random variables, normal, Poisson, and exponential distributions' },
          { name: 'Differential Equations', focusAreas: 'First order linear and non-linear equations, higher order linear ODEs with constant coefficients, Cauchy-Euler equations' },
          { name: 'Verbal & Quantitative Aptitude', focusAreas: 'Sentence completion, reading comprehension, critical reasoning, percentages, time-work, speed-distance, geometry mensuration' }
        ]
      },
      {
        subject: 'Computer Science & Information Technology (CS)',
        weightage: 'Core Discipline (70–72 Marks in CS Paper)',
        summary: 'Focuses on fundamental computational theory, system architecture, and algorithmic design with strong emphasis on numerical time complexity and edge case handling.',
        chapters: [
          { name: 'Data Structures & Algorithms', focusAreas: 'Asymptotic notation, sorting and searching, binary search trees, AVL trees, heaps, graph traversals (BFS/DFS), dynamic programming, greedy algorithms' },
          { name: 'Theory of Computation & Compiler Design', focusAreas: 'DFA/NFA minimization, regular expressions, context-free grammars, Turing machines, decidability, lexical analysis, LL(1) and LR parsing' },
          { name: 'Operating Systems', focusAreas: 'Process synchronization (semaphores, mutex), CPU scheduling algorithms, deadlock prevention and avoidance (Banker algorithm), virtual memory and page replacement' },
          { name: 'Database Management Systems (DBMS)', focusAreas: 'Relational algebra, SQL queries, functional dependencies, normal forms (BCNF, 3NF), transaction management (ACID properties, serializability), B+ trees' },
          { name: 'Computer Networks', focusAreas: 'OSI and TCP/IP protocol stack, sliding window protocols, IPv4 addressing and subnetting, routing algorithms (Dijkstra, distance vector), TCP flow and congestion control' },
          { name: 'Computer Organization & Architecture', focusAreas: 'Instruction pipelining hazards, cache memory mapping techniques, virtual memory translation, ALU integer representation, machine instructions' }
        ]
      },
      {
        subject: 'Mechanical & Civil Engineering Representative Modules',
        weightage: 'Core Discipline (70–72 Marks in ME/CE Papers)',
        summary: 'Emphasis on engineering mechanics, thermodynamic power cycles, structural mechanics, and fluid transport phenomena with rigorous mathematical derivation.',
        chapters: [
          { name: 'Thermodynamics & Fluid Mechanics', focusAreas: 'First and second laws, Rankine and Brayton cycles, refrigeration COP, Bernoulli equation, boundary layer theory, laminar and turbulent pipe flow' },
          { name: 'Strength of Materials & Structures', focusAreas: 'Stress-strain diagrams, Mohr circle, bending moment and shear force diagrams, deflection of beams, Euler buckling of columns' },
          { name: 'Manufacturing & Materials Science', focusAreas: 'Orthogonal metal cutting, tool life Taylor equation, casting design, welding defect analysis, crystal structures and phase diagrams' },
          { name: 'Structural & Soil Mechanics (Civil)', focusAreas: 'Determinate and indeterminate truss analysis, effective stress principle, shear strength of soils (Mohr-Coulomb), compaction and consolidation' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Stage 1: Conceptual Building & Mathematical Foundation',
        timeline: 'Months 1 to 4 (6 to 9 months before examination)',
        milestones: [
          'Focus on General Aptitude and Engineering Mathematics (where applicable in your paper code) as foundational high-yield scoring sections.',
          'Cover fundamental core subjects using standard academic reference textbooks and official NPTEL video modules.',
          'Prepare comprehensive short notes containing formula derivations, assumptions, and boundary constraints.',
          'Practice basic chapter-end problems to solidify concept application.'
        ],
        recommendedStrategy: 'Never skip mathematical derivations. GATE frequently asks questions based on the boundary conditions and core assumptions behind standard engineering formulas.'
      },
      {
        phase: 'Stage 2: Chapter-Wise PYQ Solving & Virtual Calculator Practice',
        timeline: 'Months 5 to 7 (3 to 5 months before examination)',
        milestones: [
          'Solve 15 to 20 years of authentic GATE previous year question papers sorted topic-wise.',
          'Practice all numerical calculations exclusively using the official GATE virtual scientific calculator interface.',
          'Identify common traps in Multiple Select Questions (MSQs) and Numerical Answer Type (NAT) precision.',
          'Maintain an Error Log notebook categorizing calculation blunders and conceptual ambiguities.'
        ],
        recommendedStrategy: 'Familiarize yourself with virtual calculator functions (trigonometric radians vs degrees, logarithmic bases, inverse functions) to prevent costly interface errors during the exam.'
      },
      {
        phase: 'Stage 3: Subject-Wise & Multi-Subject Test Series',
        timeline: 'Months 8 and 9 (1 to 2 months before examination)',
        milestones: [
          'Enroll in standard national-level test series and take 15 to 20 full-length 3-hour computer-based mocks.',
          'Attempt mocks strictly during official GATE slot hours (9:30 AM to 12:30 PM or 2:30 PM to 5:30 PM).',
          'Evaluate question-selection strategy: complete 1-mark questions in the first 60 minutes, then tackle 2-mark problems.',
          'Achieve a consistent mock score threshold of 65+ marks in test series.'
        ],
        recommendedStrategy: 'In NAT questions, double check the exact rounding requirements (e.g. "rounded to two decimal places" or "an integer") before typing in your final answer.'
      },
      {
        phase: 'Stage 4: High-Yield Revision & Formula Sweeps',
        timeline: 'Final 30 Days before examination',
        milestones: [
          'Conduct daily sweeps of short notes, formula sheets, and code/circuit snippets.',
          'Re-solve all incorrect questions documented in your Error Log from previous test series.',
          'Take 1 full-length mock every 4 days to maintain testing tempo without cognitive exhaustion.',
          'Ensure physical rest and peak mental alertness during scheduled test slot timings.'
        ],
        recommendedStrategy: 'Do not study new or optional topics in the last 3 weeks. Consolidate your core 80% syllabus with zero calculation error tolerance.'
      }
    ],

    examDayGuidelines: [
      'Arrive at the examination center at least 90 minutes prior to the examination start time to undergo mandatory biometric data capture and physical verification.',
      'Mandatory Documents: A clean, clear color printout of the official GATE Admit Card on A4 paper and an original, valid, non-expired photo ID (Passport, PAN Card, Voter ID, Aadhaar-UID, or Driving License) matching the application particulars.',
      'Only transparent pens, pencils, transparent water bottles, and required medical devices are allowed. Scribble pads for rough work will be provided at the workstation and must be returned before leaving.',
      'No wristwatches, personal calculators, mobile phones, or Bluetooth devices are permitted inside the examination hall.',
      'Use the virtual scientific calculator on the desktop interface for all algebraic, trigonometric, and logarithmic calculations.'
    ],

    faqs: [
      {
        question: 'Are pre-final year (3rd year) undergraduate students eligible for GATE?',
        answer: 'Yes. Candidates currently studying in the 3rd or higher year of any undergraduate degree program in Engineering, Technology, Architecture, Science, Commerce, or Arts are fully eligible to appear for GATE. The obtained score remains valid for 3 years from the date of result declaration.'
      },
      {
        question: 'Is there any negative marking for MSQs or NAT questions in GATE?',
        answer: 'No. Negative marking applies strictly to Multiple Choice Questions (MCQs), where 1/3 mark is deducted for 1-mark questions and 2/3 mark is deducted for 2-mark questions. For Multiple Select Questions (MSQs) and Numerical Answer Type (NAT) questions, there is zero negative marking and zero penalty for incorrect entries.'
      },
      {
        question: 'How long is the GATE score valid for admission and PSU recruitment?',
        answer: 'The GATE score is valid for 3 academic years from the date of announcement of results for admission to M.Tech, M.E., MS, and direct Ph.D. programs across IITs, IISc, and NITs. However, for recruitment in Public Sector Undertakings (PSUs), most organizations accept only the current-year GATE score as per their individual employment notifications.'
      },
      {
        question: 'Can a candidate appear for two papers in the same GATE examination?',
        answer: 'Yes. Candidates are permitted to appear in either one paper or up to two approved paper combinations from the official two-paper combination list (such as Computer Science and Data Science/AI, or Mechanical Engineering and Production). Additional application fees apply for the second paper, and the examination schedule is organized to avoid slot clashes.'
      },
      {
        question: 'What is the difference between GATE Marks and GATE Score?',
        answer: 'GATE Marks are the actual raw marks (out of 100) obtained by a candidate in their examination paper. The GATE Score is a normalized score calculated on a scale of 1000 using a statutory formula that accounts for paper difficulty, mean marks, and standard deviation across sessions. Ranks and IIT shortlists are evaluated primarily using the GATE Score.'
      },
      {
        question: 'Can candidates bring their own physical scientific calculator into the GATE hall?',
        answer: 'No. Physical calculators of any kind are strictly prohibited inside the examination center. Candidates must perform all mathematical operations using the official virtual scientific calculator provided directly on the computer screen during the test.'
      }
    ],

    relatedPlatformTools: [
      {
        title: 'Data Scientist & AI Career Roadmap',
        description: 'GATE CS/DA to M.Tech AI, IISc/IIT research & machine learning career pathway.',
        href: '/careers/data-scientist',
        ctaText: 'Read Data Science Roadmap'
      },
      {
        "title": "GATE Papers & Solutions",
        "description": "Solve GATE previous year papers by subject — CSE, ECE, ME, CE — with detailed solutions to identify high-weightage topics and scoring patterns.",
        "href": "/papers/gate",
        "ctaText": "Practice GATE Papers"
      },
      {
        "title": "Personalized Study Planner",
        "description": "Generate an automated revision roadmap across General Aptitude, Math, and Core modules.",
        "href": "/study-planner",
        "ctaText": "Plan GATE Prep"
      },
      {
        "title": "National Exam Calendar",
        "description": "Monitor GATE 2027 IIT Madras city allotment, Feb 6–21 test shifts, and Mar 19 result date.",
        "href": "/exam-calendar?category=engineering",
        "ctaText": "View Exam Schedule"
      },
      {
        "title": "Software Engineer Career Roadmap",
        "description": "Map GATE M.Tech CSE and software engineering pathways after graduation.",
        "href": "/careers/software-engineer",
        "ctaText": "Explore SDE Path"
      },
      {
        "title": "Placement & Career Guides",
        "description": "Explore comprehensive guides on campus placement strategies, resume building for freshers, and corporate technical roles.",
        "href": "/guides/campus-placement-preparation-plan",
        "ctaText": "Read Guides"
      }
    ],

    directAnswerFacts: [
      { question: 'What are GATE 2027 exam dates and organizing IIT?', shortAnswer: 'IIT Madras organizes GATE 2027 across Feb 6, 7, 13, 14, 20 & 21, 2027 (City Allotment Jan 4, 2027; Result Mar 19, 2027).' },
      { question: 'How many papers are in GATE 2027?', shortAnswer: '30 papers total, including newly added Robotics & Automation (RA), while Textile Engineering merged into XE as XE9.' },
      { question: 'What is GATE marking and total marks?', shortAnswer: '65 questions totaling 100 marks (15 GA + 85 Core/Math): -1/3 & -2/3 negative on MCQs, zero negative marking on MSQ & NAT.' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'GATE 2027 GOAPS fees (per test paper, regular window closed Oct 5, 2026): ₹2,000 for Unreserved/OBC; ₹1,000 for Female/SC/ST/PwD candidates.',
      requiredDocuments: [
        'Eligibility degree certificate / final-year or 3rd-year certificate from HOD/Principal',
        'Valid photo ID specified on GOAPS application (carried identically to exam hall)',
        'Category / PwD / Dyslexia certificate uploaded in GOAPS for fee concession and reservation'
      ],
      applicationSteps: [
        'GOAPS 2027 registration & defect rectification closed Nov 30, 2026 — monitor gate2027.iitm.ac.in for City Allotment on Jan 4, 2027.',
        'Download GATE 2027 Admit Card cleanly ahead of Feb 6–21 test weekends and verify chosen 1- or 2-paper session shift.',
        'Use the on-screen virtual scientific calculator practice before exam day.'
      ],
      admitCardAndKeyGuidance: 'IIT Madras releases candidate response sheets and provisional answer keys on GOAPS after Feb 21; final GATE Score (scaled out of 1000, valid 3 years for M.Tech/Ph.D.) publishes March 19, 2027.',
      counsellingAndColleges: 'Apply simultaneously to individual IITs + register on COAP (for IIT/IISc M.Tech offers), CCMT (for 31 NITs/IIITs/CFTIs), and separate PSU recruitment portals (ONGC, IOCL, NTPC, PGCIL, BHEL) requiring current-year GATE scores.'
    },

    importantDates: {
        cycle: "2027 Cycle",
        checkedDate: "2026-12-09",
        officialUrl: "https://gate2027.iitm.ac.in/important_dates",
        sourceNote: "Last updated: 2026-12-09. Source: gate2027.iitm.ac.in (IIT Madras, organizing institute for GATE 2027). City Allotment is scheduled January 4, 2027; exams run February 6–21, 2027; results March 19, 2027.",
        events: [
            {
                event: "Registration Open (GOAPS)",
                date: "2 September 2026 (revised from 14 August and 27 August 2026)",
                officialUrl: "https://gate2027.iitm.ac.in/important_dates",
                status: "confirmed"
            },
            {
                event: "Registration Close",
                date: "5 October 2026 (regular); 12 October 2026 (extended with late fee); 15–16 October 2026 (special window); defect rectification until 30 November 2026",
                officialUrl: "https://gate2027.iitm.ac.in/important_dates",
                status: "confirmed"
            },
            {
                event: "Admit Card",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://gate2027.iitm.ac.in/important_dates",
                status: "not yet announced"
            },
            {
                event: "Exam Date",
                date: "6, 7, 13, 14, 20 and 21 February 2027",
                officialUrl: "https://gate2027.iitm.ac.in/important_dates",
                status: "confirmed"
            },
            {
                event: "Result",
                date: "19 March 2027",
                officialUrl: "https://gate2027.iitm.ac.in/important_dates",
                status: "confirmed"
            }
        ]
    },

    relatedExamSlugs: ['cuet-pg', 'jee-main', 'cat']
  },

  'cat': {
    slug: 'cat',
    name: 'CAT',
    shortName: 'CAT',
    officialTitle: 'Common Admission Test',
    conductingAuthority: 'Indian Institutes of Management (IIMs)',
    officialPortal: 'https://iimcat.ac.in',
    category: 'Management',
    tagline: 'Complete breakdown of CAT total marks (204), 2-hour 3-section structure, IIM composite score criteria, CAT 2026 completed status & 2027 cycle guide.',
    metaTitle: 'CAT Exam 2027: Total Marks, Pattern & Cutoffs | CareerPilot',
    metaDescription: 'IIM CAT exam guide for MBA admissions: 2-hour CBT (40-min sections), +3/-1 MCQ & zero-negative TITA rules, 204-mark (68-Q) format & IIM criteria.',
    primaryTargetKeyword: 'cat exam pattern and syllabus',
    lastUpdated: '2026-12-09',
    datePublished: '2026-11-20',

    overview: {
      purpose: 'The Common Admission Test (CAT) is India’s premier computer-based management entrance examination conducted annually by the Indian Institutes of Management (IIMs) on a rotational convenor basis. It serves as the primary screening examination for admission into postgraduate business administration programs (MBA / PGDM) across all 21 IIMs and over 100 top-tier management institutions across India.',
      admissionScope: [
        '21 Indian Institutes of Management including IIM Ahmedabad, IIM Bangalore, IIM Calcutta, IIM Lucknow, IIM Kozhikode, and IIM Indore',
        'Top university management faculties including Faculty of Management Studies (FMS Delhi), Department of Management Studies (DoMS IITs), and Jamnalal Bajaj Institute of Management Studies (JBIMS)',
        'Premier private business schools including SPJIMR Mumbai, MDI Gurgaon, IMT Ghaziabad, and XIMB',
        'Executive postgraduate management diploma and specialized fellowship programs in management (FPM / Ph.D.)',
        'Participating non-IIM management institutions across India listed on the official iimcat.ac.in portal accepting CAT scores'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'IIMs (Rotational)' },
        { label: 'Exam Mode', value: 'Computer Based Test (CBT)' },
        { label: 'Annual Aspirants', value: '3.3+ Lakh Candidates' },
        { label: 'Total Marks', value: '204 Marks (68 Questions) — Recent Cycle' },
        { label: 'Duration', value: '2 Hours (Strict 40m/sec)' },
        { label: 'Marking Rule', value: '+3 / -1 (MCQs)' }
      ],
      detailedDescription: [
        'Conducted across three testing sessions (morning, afternoon, and evening shifts) on a single test day in late November, CAT evaluates candidates across three distinct analytical domains: Verbal Ability and Reading Comprehension (VARC), Data Interpretation and Logical Reasoning (DILR), and Quantitative Ability (QA). The test is distinguished by its strict sectional time limit: candidates receive exactly 40 minutes per section and cannot navigate between sections or bank unused time.',
        'Admission to the IIMs involves a two-stage process. First, candidates are shortlisted for the Analytical Writing Test (AWT / WAT) and Personal Interview (PI) based on a Composite Score that balances CAT percentiles (sectional and overall), Class 10 and 12 academic records, undergraduate CGPA, gender and academic diversity factors, and relevant professional work experience. Understanding sectional cutoffs is just as vital as securing a high aggregate percentile.'
      ]
    },

    pattern: {
      mode: 'Computer Based Test (CBT) across designated testing centers in 150+ Indian cities',
      duration: '2 Hours (120 Minutes) with strict 40-minute non-negotiable sectional time limits. PwD candidates receive 160 minutes total (53 minutes 20 seconds per section).',
      totalMarks: 204,
      totalQuestions: '68 Questions (24 in VARC, 22 in DILR, 22 in QA; prior cycles had 66)',
      markingScheme: {
        correct: '+3 marks awarded for each correct answer',
        incorrect: '-1 mark deducted for each incorrect answer in Multiple Choice Questions (MCQs). Zero penalty for Non-MCQ (TITA - Type In The Answer) questions.',
        unattempted: '0 marks (no penalty for unanswered questions)'
      },
      mediumOfPaper: 'English only',
      sections: [
        {
          subject: 'Verbal Ability & Reading Comprehension (VARC)',
          sectionA: '16 Questions based on 4 Reading Comprehension passages',
          sectionB: '8 Verbal Ability Questions (Para-jumbles, Para-summary, Odd Sentence)',
          totalMarks: 72
        },
        {
          subject: 'Data Interpretation & Logical Reasoning (DILR)',
          sectionA: 'Typically 4 to 5 problem sets/caselets (22 questions in recent 204-mark cycles)',
          sectionB: 'Comprises both MCQs and TITA format puzzle sets',
          totalMarks: 66
        },
        {
          subject: 'Quantitative Ability (QA)',
          sectionA: 'Arithmetic, Algebra, Geometry, and Modern Math problems',
          sectionB: 'Approximately 6 to 8 Non-MCQ (TITA) questions included',
          totalMarks: 66
        }
      ],
      patternHighlights: [
        'Strict Sectional Time Allocation: Exactly 40 minutes are allotted per section in an unalterable sequence (VARC first, followed by DILR, and finishing with QA). The system automatically submits the active section when 40 minutes expire.',
        'Candidates cannot switch between sections or return to a previously completed section under any circumstances.',
        'Non-MCQ (TITA) Questions: Candidates enter numeric or short alphanumeric answers using an on-screen virtual keyboard. These questions carry NO negative marking penalty.',
        'An on-screen basic virtual calculator is provided on the desktop terminal for basic arithmetic calculations.',
        'NTA-style multi-session scaled score normalization is applied to equalize difficulty variations between Morning, Afternoon, and Evening test slots.'
      ]
    },

    eligibility: {
      ageLimit: 'No age limit. Candidates of any age who hold the requisite academic credentials are fully eligible.',
      qualifyingExam: 'Bachelor’s Degree in any discipline with at least 50% aggregate marks (or equivalent CGPA), or 45% for Scheduled Caste (SC), Scheduled Tribe (ST), and Persons with Disability (PwD) candidates.',
      compulsorySubjects: ['Graduation in any recognized academic stream (Engineering, Commerce, Science, Humanities, Medicine, Law)'],
      minimumMarks: '50% aggregate marks in graduation for General/EWS/OBC-NCL candidates; 45% aggregate marks for SC/ST/PwD candidates.',
      attemptLimit: 'No restriction on the number of attempts. Candidates may appear for CAT as many times as desired.',
      reservationRules: [
        'General-EWS: 10% reservation in central institutions including IIMs',
        'OBC-NCL: 27% reservation of postgraduate management seats',
        'SC: 15% reservation of seats',
        'ST: 7.5% reservation of seats',
        'PwD: 5% horizontal reservation for candidates with benchmark disabilities'
      ],
      detailedNotes: [
        'Candidates appearing for the final year of their bachelor’s degree examination, or who have completed degree requirements and are awaiting results, are eligible to sit for CAT.',
        'Professional degrees such as CA (Chartered Accountancy), CS (Company Secretary), and CMA (Cost and Management Accountancy) are recognized as valid equivalent qualifications.',
        'Work experience is NOT mandatory to sit for CAT or gain admission to IIMs; fresh graduates compete alongside experienced corporate professionals, though relevant work experience carries composite score weightage in stage-2 shortlisting.'
      ]
    },

    highYieldTopics: [
      {
        subject: 'Verbal Ability & Reading Comprehension (VARC)',
        weightage: 'High (72 Marks in recent 204-mark cycle — ~35% of total score)',
        summary: 'VARC evaluates comprehension velocity, analytical synthesis of complex literary, philosophical, and economic arguments, and structural text coherence.',
        chapters: [
          { name: 'Reading Comprehension (RC)', focusAreas: 'Passages from sociology, philosophy, evolutionary biology, economics, and art history; central idea extraction, tone identification, inference questions, strengthen/weaken arguments' },
          { name: 'Para-Summary', focusAreas: 'Condensing 150-word passages into single essence sentences without omitting core premises or adding external assumptions' },
          { name: 'Para-Jumbles & Odd Sentence Out', focusAreas: 'Identifying mandatory noun-pronoun pairs, chronological markers, contrast transitions (however, conversely), and identifying thematic misfits' }
        ]
      },
      {
        subject: 'Data Interpretation & Logical Reasoning (DILR)',
        weightage: 'High (66 Marks in recent 204-mark cycle — ~32% of total score; key differentiator)',
        summary: 'Tests unstructured puzzle solving and data extraction from multi-variable caselets. Cracking 2 to 3 complete sets with 100% accuracy typically yields 95+ percentile in DILR.',
        chapters: [
          { name: 'Arrangements & Matrix Matching', focusAreas: 'Linear and circular seating with multi-variable parameters, scheduling, conditional truth-teller and liar logic puzzles' },
          { name: 'Games & Tournaments', focusAreas: 'Round-robin schedules, knockout seedings, goals scored matrices, points table deduction' },
          { name: 'Set Theory & Venn Diagrams', focusAreas: '3-set and 4-set Venn diagrams, maxima-minima overlap bounds, conditional survey evaluations' },
          { name: 'Charts, Tables & Missing Data', focusAreas: 'Complex radar charts, missing cell tables, stacked bar graphs, growth rate index deductions' }
        ]
      },
      {
        subject: 'Quantitative Ability (QA)',
        weightage: 'High (66 Marks — 33% of total score; Arithmetic and Algebra carry the largest share)',
        summary: 'Covers secondary school mathematics evaluated at high analytical depth. Arithmetic and Algebra have historically accounted for the majority of the 22 total questions.',
        chapters: [
          { name: 'Arithmetic (The Foundation)', focusAreas: 'Percentages, Profit and Loss, Simple and Compound Interest, Ratios and Proportions, Mixtures and Alligations, Time-Speed-Distance (relative speed, races), Time and Work (pipes and cisterns)' },
          { name: 'Algebra', focusAreas: 'Linear and quadratic equations, inequalities and modulus, functions and graphs, logarithms and exponents, arithmetic and geometric progressions' },
          { name: 'Geometry & Mensuration', focusAreas: 'Triangles (congruence, similarity, area formulas), circles (chords, tangents, cyclic quadrilaterals), coordinate geometry, solids surface area and volume' },
          { name: 'Modern Mathematics & Numbers', focusAreas: 'Permutations and combinations, probability, set theory, divisibility rules, remainders, base systems' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Stage 1: Arithmetic Mastery & Long-Form Reading Habit',
        timeline: 'Months 1 to 3 (6 to 9 months before examination)',
        milestones: [
          'Read 2 high-level editorial essays daily (Aeon, The Atlantic, The Economist, Project Syndicate) to build reading stamina.',
          'Complete 100% of Arithmetic and Algebra foundational concepts and practice 30 problems per topic.',
          'Solve basic DILR puzzle types (seating arrangements, simple tables, 3-set Venn diagrams).',
          'Avoid using physical or mobile calculators; practice mental percentage and fraction conversions.'
        ],
        recommendedStrategy: 'Focus on comprehension speed over skim-reading. In VARC, understanding the author\'s underlying thesis is central to solving inference questions.'
      },
      {
        phase: 'Stage 2: DILR Caselet Drills & Advanced Algebra',
        timeline: 'Months 4 to 6 (3 to 5 months before examination)',
        milestones: [
          'Solve at least 250 diverse DILR puzzle sets from past CAT papers and advanced question banks.',
          'Develop set-selection discernment: spend 3 minutes scanning all 4 sets to pick the 2 most approachable caselets.',
          'Master advanced Algebra (inequalities, functional equations, logarithmic series) and Geometry theorems.',
          'Take weekly sectional tests (40 minutes) to calibrate pacing and eliminate time traps.'
        ],
        recommendedStrategy: 'DILR is won or lost on set selection. Attempting the wrong set first causes time panic; learn to abandon a stubborn set after 5 minutes if no breakthrough occurs.'
      },
      {
        phase: 'Stage 3: Full-Length 120-Minute Mocks & Fatigue Management',
        timeline: 'Months 7 and 8 (1 to 2 months before examination)',
        milestones: [
          'Attempt 20 to 25 full-length computer-based mock tests under realistic test conditions.',
          'Simulate official slot times (Slot 1: 8:30 AM–10:30 AM, Slot 2: 12:30 PM–2:30 PM, Slot 3: 4:30 PM–6:30 PM).',
          'Conduct a 3-hour post-mock audit analyzing unattempted easy questions, accuracy percentages, and negative mark penalties.',
          'Target a consistent score threshold: 75+ raw marks generally corresponds to 99+ percentile in moderate difficulty papers.'
        ],
        recommendedStrategy: 'Treat TITA questions as free attempts since they carry zero negative mark penalty, but budget your time strictly so they do not eat into solvable MCQs.'
      },
      {
        phase: 'Stage 4: Percentile Preservation & Mental Conditioning',
        timeline: 'Final 30 Days before examination',
        milestones: [
          'Review formula sheets, mental arithmetic shortcuts, and recurring DILR structural patterns.',
          'Re-solve all incorrect questions and missed opportunities logged in your Error Journal.',
          'Take 1 mock test every 4 days to maintain rhythmic intuition without cognitive burnout.',
          'Refine personal exam strategy: maintain 100% focus during the grueling transition from VARC into DILR.'
        ],
        recommendedStrategy: 'Do not panic if a section feels unusually tough. CAT is a percentile-based exam; if a section is difficult, cutoffs drop proportionally for everyone.'
      }
    ],

    examDayGuidelines: [
      'Report to the test center strictly at the reporting time indicated on your CAT Admit Card (usually 90 minutes prior to session start) to complete iris scans and barcode verification.',
      'Mandatory Documents: A clearly printed CAT Admit Card on A4 paper (with your passport photo affixed in the designated box) and one original, valid government photo ID (Aadhaar Card with photo, Passport, Voter ID, PAN Card, or Driving License).',
      'No personal belongings, jackets, thick footwear, jewelry, metallic items, wristwatches, or writing pads are allowed inside the testing lab. Blank rough sheets and pens are provided at your terminal.',
      'Check that your name, photograph, and candidate ID appear correctly on the desktop workstation before entering your login password.',
      'Remain seated until the final 120-minute timer expires and the invigilator gives permission to leave.'
    ],

    faqs: [
      {
        question: 'What is the sectional time limit rule in CAT?',
        answer: 'CAT has a strict, non-negotiable 40-minute time limit for each of the three sections: VARC (minutes 0 to 40), DILR (minutes 40 to 80), and QA (minutes 80 to 120). When 40 minutes lapse, the system automatically submits the section and moves to the next. You cannot revisit a section or carry forward unused minutes.'
      },
      {
        question: 'Do TITA (Type In The Answer) questions have negative marking?',
        answer: 'No. TITA (Non-MCQ) questions carry zero negative marking. Candidates enter numerical or short text values using an on-screen keypad. Correct answers earn +3 marks, while incorrect or unattempted TITA entries incur 0 penalties.'
      },
      {
        question: 'Is work experience mandatory to get a call from IIM Ahmedabad or IIM Bangalore?',
        answer: 'No. Work experience is not mandatory to appear for CAT or receive an interview shortlist. Thousands of fresh undergraduate graduates secure admission to IIM A, B, and C every year by achieving top percentiles and presenting strong Class 10/12/degree academic records.'
      },
      {
        question: 'How is the IIM Composite Score calculated for interview shortlisting?',
        answer: 'Each IIM publishes its own independent admission criteria. The Composite Score is typically derived by weighting: CAT performance (40–60%), Class 10 board percentage (10–15%), Class 12 board percentage (10–15%), Graduation score (10–20%), Work experience duration (typically 5–10%), and Gender/Academic Diversity points (2–5%).'
      },
      {
        question: 'Can candidates use a physical calculator during CAT?',
        answer: 'No. Physical scientific or basic calculators are strictly prohibited. A basic on-screen virtual calculator (capable of addition, subtraction, multiplication, division, and square roots) is embedded directly into the testing terminal interface.'
      },
      {
        question: 'What is academic diversity in IIM admissions?',
        answer: 'To ensure a balanced classroom profile, most IIMs award additional composite score points (ranging from 2 to 5 percentage points) to candidates holding non-engineering undergraduate degrees, such as Commerce, Economics, Arts, Humanities, Medicine, and Law.'
      }
    ],

    relatedPlatformTools: [
      {
        title: 'Chartered Accountant & MBA Finance Path',
        description: 'Compare IIM MBA, corporate finance, consulting and CA career progressions in India.',
        href: '/careers/chartered-accountant',
        ctaText: 'Read Finance Roadmap'
      },
      {
        "title": "CAT Papers & Analysis",
        "description": "Solve official CAT previous year papers with VARC, DILR, and QA section-wise analysis to benchmark your percentile target.",
        "href": "/papers/cat",
        "ctaText": "Practice CAT Papers"
      },
      {
        "title": "XAT 2027 Companion Exam",
        "description": "Prepare for XLRI Jamshedpur & 160+ MBA institutes on January 3, 2027 alongside CAT.",
        "href": "/exams/xat",
        "ctaText": "View XAT 2027 Guide"
      },
      {
        "title": "CMAT 2027 (Open till Dec 20)",
        "description": "Backup national NTA MBA test with active registration through December 20, 2026.",
        "href": "/exams/cmat",
        "ctaText": "View CMAT 2027"
      },
      {
        "title": "Official Exam Calendar",
        "description": "Track CAT registration deadlines, admit card releases, test day slots, and subsequent IIM WAT-PI shortlist schedules.",
        "href": "/exam-calendar?category=management",
        "ctaText": "Track Deadlines"
      },
      {
        "title": "CareerPilot AI MBA Advisor",
        "description": "Evaluate CAT percentile targets, non-IIM backup tests (XAT/CMAT), and WAT-PI profile strength.",
        "href": "/ai-chat",
        "ctaText": "Ask AI Advisor"
      }
    ],

    directAnswerFacts: [
      { question: 'What is CAT 2026 status and when is CAT 2027?', shortAnswer: 'IIM Indore conducted CAT 2026 on Nov 29, 2026 (Provisional Key Dec 3; objections Dec 8–10). CAT 2027 official notification is awaited around mid-2027.' },
      { question: 'What are the total marks in CAT?', shortAnswer: '204 total marks across 68 questions in 120 minutes (VARC 24 Qs/72m, DILR 22 Qs/66m, QA 22 Qs/66m), with 40-minute locked sectional timers.' },
      { question: 'Are TITA questions negatively marked in CAT?', shortAnswer: 'No. Multiple-Choice Questions carry +3/-1 marking, whereas Non-MCQ (TITA — Type In The Answer) questions have zero negative penalty.' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'CAT 2026 fees (iimcat.ac.in): ₹2,500 (or ₹2,600 for recent SC/Unreserved revision — confirm exact 2027 bulletin); 50% concession for SC/ST/PwD (~₹1,250–₹1,300). Check official 2027 prospectus when released.',
      requiredDocuments: [
        'Class 10, Class 12 & UG semester mark sheets / final degree conversion formula certificate',
        'Experience certificates / payslips for claimed full-time work experience (paid post-graduation)',
        'SC/ST/OBC-NCL/Gen-EWS/PwD certificates in Government of India format'
      ],
      applicationSteps: [
        'For CAT 2026: Log in on iimcat.ac.in during Dec 8–10, 2026 for official answer key objections; monitor late Dec for scorecards.',
        'For CAT 2027 aspirants: Build VARC RC stamina and DILR set selection 6–8 months ahead of the August notification window.',
        'Separately apply before deadline to non-IIMs (FMS Delhi, SPJIMR, MDI Gurgaon, IIFT) as they do not auto-participate via CAP.'
      ],
      admitCardAndKeyGuidance: 'IIM Indore released CAT 2026 response sheets & provisional answer keys on December 3, 2026 with objections open December 8–10, 2026 before scaled score normalization across Slots 1–3.',
      counsellingAndColleges: 'Older IIMs (ABCLIK) run independent WAT-PI shortlists balancing CAT + Class 10/12 + Grad + diversity/work-ex; newer IIMs coordinate CAP (Common Admission Process) WAT-PI rounds in Feb–Mar.'
    },

    importantDates: {
        cycle: "2026 Completed / 2027 Awaited Cycle",
        checkedDate: "2026-12-09",
        officialUrl: "https://iimcat.ac.in/",
        sourceNote: "Last updated: 2026-12-09. Source: iimcat.ac.in confirms IIM Indore conducted CAT 2026 on Nov 29, 2026, released the provisional answer key Dec 3, 2026, and opened objections Dec 8–10, 2026. Official CAT 2027 notification is typically published July–August 2027.",
        events: [
            {
                event: "CAT 2026 Registration Window",
                date: "3 August 2026 to 22 September 2026 (extended fee window Sep 24)",
                officialUrl: "https://iimcat.ac.in/",
                status: "confirmed"
            },
            {
                event: "CAT 2026 Exam Held (IIM Indore)",
                date: "29 November 2026 (Sunday, 3 sessions)",
                officialUrl: "https://iimcat.ac.in/",
                status: "confirmed"
            },
            {
                event: "Provisional Answer Key & Objection Window",
                date: "Key released 3 Dec 2026 | Objections open 8–10 Dec 2026",
                officialUrl: "https://iimcat.ac.in/",
                status: "confirmed"
            },
            {
                event: "CAT 2026 Final Result",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://iimcat.ac.in/",
                status: "not yet announced"
            },
            {
                event: "CAT 2027 Cycle Notification",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://iimcat.ac.in/",
                status: "not yet announced"
            }
        ]
    },

    relatedExamSlugs: ['xat', 'cuet-pg', 'gate']
  },

  'upsc-cse': {
    slug: 'upsc-cse',
    name: 'UPSC CSE',
    shortName: 'UPSC CSE',
    officialTitle: 'Civil Services Examination (CSE)',
    conductingAuthority: 'Union Public Service Commission (UPSC)',
    officialPortal: 'https://www.upsc.gov.in',
    category: 'Civil Services',
    tagline: 'UPSC Civil Services 2027 guide: May 23 Prelims & August 20 Mains calendar, 3-stage structure, CSAT rules, Mains 1750-mark syllabus & interview plan.',
    metaTitle: 'UPSC CSE 2027: Prelims Date, Pattern & Stages | CareerPilot',
    metaDescription: 'UPSC CSE 2027 official calendar (May 23 Prelims, Aug 20 Mains): 3-stage pattern, CSAT rules, 1750-mark Mains syllabus & IAS roadmap.',
    primaryTargetKeyword: 'upsc cse exam pattern and syllabus',
    lastUpdated: '2026-12-09',
    datePublished: '2026-11-20',

    overview: {
      purpose: 'The Civil Services Examination (CSE), conducted annually by the Union Public Service Commission (UPSC), is India’s premier national recruitment test for higher civil services of the Government of India. It selects officers for All India Services (IAS, IPS) and Group A and B Central Services (IFS, IRS).',
      admissionScope: [
        'All India Services: Indian Administrative Service (IAS) and Indian Police Service (IPS)',
        'Indian Foreign Service (IFS) for diplomatic representation in international embassies and multilateral delegations',
        'Group A Central Civil Services: Indian Revenue Service (IRS - Income Tax & Customs), Indian Audit and Accounts Service (IAAS), Indian Defence Accounts Service (IDAS), and Indian Railway Management Service (IRMS)',
        'Group B Central Services: Armed Forces Headquarters Civil Service, Delhi Andaman and Nicobar Islands Civil Service (DANICS), and Police Service (DANIPS)',
        'Apex constitutional executive administration appointments across Union Ministries and State Secretariats'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'UPSC' },
        { label: 'Exam Structure', value: '3 Stages (Prelims, Mains, PI)' },
        { label: 'Annual Applicants', value: '10+ Lakh Candidates' },
        { label: 'Mains Marks', value: '1750 Marks (9 Papers)' },
        { label: 'Interview Marks', value: '275 Marks' },
        { label: 'Total Merit', value: '2025 Marks' }
      ],
      detailedDescription: [
        'The Civil Services Examination is an intense, year-long three-stage evaluation cycle. Stage 1 (Civil Services Preliminary Examination) serves as an objective screening filter consisting of General Studies Paper I (which determines the Prelims cutoff) and General Studies Paper II / CSAT (which is qualifying with a 33% passing requirement). Only approximately 12,000 to 14,000 candidates qualify Prelims to reach the descriptive stage.',
        'Stage 2 (Civil Services Main Examination) is a rigorous academic examination comprising 9 written descriptive papers totaling 1750 merit marks, spanning Essay, four General Studies papers (GS 1 to GS 4), and two Optional Subject papers. Candidates clearing the Mains cutoff advance to Stage 3 (Personality Test / Interview) at Dholpur House in New Delhi for 275 marks. Final All India Ranks are determined strictly by aggregating Mains descriptive marks and Personality Test scores (totaling 2025 marks).'
      ]
    },

    pattern: {
      mode: 'Offline Examination: Objective OMR test for Prelims; Descriptive Pen-and-Paper essay papers for Mains; Face-to-Face Board for Interview',
      duration: 'Prelims: 2 Papers of 2 Hours each on a single day. Mains: 9 Descriptive Papers over 5 days (3 hours per paper).',
      totalMarks: 2025,
      totalQuestions: 'Prelims: 100 Qs in GS-I, 80 Qs in CSAT. Mains: 9 comprehensive written papers.',
      markingScheme: {
        correct: 'Prelims GS-1: +2.0 marks per question; CSAT: +2.5 marks per question. Mains: Descriptive evaluations graded on analytical depth.',
        incorrect: 'Prelims negative marking: 1/3rd of the marks assigned to that question deducted for incorrect answers (-0.66 in GS-I, -0.83 in CSAT). Mains: Zero negative marking (subject to deductions for handwriting illegibility or rule infractions).',
        unattempted: '0 marks (no penalty for unattempted questions in Prelims)'
      },
      mediumOfPaper: 'Prelims: Bilingual (Hindi & English). Mains: Question papers in Hindi & English; candidates may write descriptive answers in English or any scheduled Indian language.',
      sections: [
        {
          subject: 'Prelims GS Paper I',
          sectionA: '100 MCQs (Current Events, History, Polity, Geography, Economy, Environment, Science)',
          sectionB: 'Marks count towards determining the cut-off to qualify for Mains',
          totalMarks: 200
        },
        {
          subject: 'Prelims GS Paper II (CSAT)',
          sectionA: '80 MCQs (Comprehension, Logical Reasoning, Basic Numeracy, Data Interpretation)',
          sectionB: 'Qualifying in nature: Candidates must score at least 33% (66 marks out of 200)',
          totalMarks: 200
        },
        {
          subject: 'Mains Written Examination (7 Merit Papers + 2 Qualifying)',
          sectionA: 'Essay (250m), GS-I (250m), GS-II (250m), GS-III (250m), GS-IV Ethics (250m)',
          sectionB: 'Optional Subject Paper 1 (250m) & Paper 2 (250m). Qualifying Language & English (300m each, not counted in merit)',
          totalMarks: 1750
        }
      ],
      patternHighlights: [
        'Stage 1 (Prelims) is strictly a screening test: marks obtained in the Preliminary examination do NOT count toward the final merit list or rank allocation.',
        'CSAT Passing Mandate: Candidates must score at least 33% (66 out of 200 marks) in General Studies Paper II (CSAT). If a candidate fails CSAT, their GS Paper I is not evaluated, regardless of how high their score is.',
        'Mains Qualifying Papers: Candidates must score at least 25% marks in Paper A (Compulsory Indian Language) and Paper B (English). If a candidate does not qualify in these two papers, their remaining seven merit papers are not evaluated.',
        'Optional Subject Weightage: 500 out of the 1750 Mains merit marks (nearly 29%) come from the candidate’s chosen Optional Subject, making optional subject selection the single most decisive factor in securing a top 100 rank.',
        'Stage 3 (Personality Test): An unbiased board of senior bureaucrats, diplomats, and academicians evaluates moral integrity, leadership temperament, mental alertness, and clear balanced reasoning.'
      ]
    },

    eligibility: {
      ageLimit: 'Minimum 21 years and maximum 32 years as of August 1 of the examination year. Category relaxations: 3 years for OBC-NCL (up to 35 years), 5 years for SC/ST (up to 37 years), and 10 years for PwD candidates (up to 42 years).',
      qualifyingExam: 'Bachelor’s Degree in any discipline from any university incorporated by an Act of Central or State Legislature, or recognized by the University Grants Commission (UGC).',
      compulsorySubjects: ['Graduation in any recognized academic field (Arts, Science, Commerce, Engineering, Medicine, Management)'],
      minimumMarks: 'No minimum percentage required in graduation. Passing the degree examination is sufficient.',
      attemptLimit: 'General / EWS: 6 attempts. OBC-NCL: 9 attempts. SC / ST: Unlimited attempts up to the upper age limit. PwD: 9 attempts (General/OBC) or unlimited (SC/ST).',
      reservationRules: [
        'General-EWS: 10% reservation in service vacancies',
        'OBC-NCL: 27% reservation of civil service posts',
        'SC: 15% reservation of posts',
        'ST: 7.5% reservation of posts',
        'PwD: 4% horizontal reservation across categories for benchmark disabilities'
      ],
      detailedNotes: [
        'Nationality: For the Indian Administrative Service (IAS), Indian Foreign Service (IFS), and Indian Police Service (IPS), a candidate must be an Indian citizen.',
        'Candidates who have appeared for their final graduation qualifying examination and are awaiting results are eligible to apply for the Preliminary examination, provided they submit proof of passing before appearing in the Main examination.',
        'An attempt is counted as consumed if a candidate appears in ANY one paper of the Preliminary examination. Merely submitting the application form without appearing in the exam does NOT count as an attempt.'
      ]
    },

    highYieldTopics: [
      {
        subject: 'General Studies Paper II & IV (Governance, Polity & Ethics)',
        weightage: 'High (500 Marks in Mains — Highest scoring differentiation)',
        summary: 'Polity, Governance, and Ethics reward conceptual clarity, constitutional case-law application, and structured moral case study resolution.',
        chapters: [
          { name: 'Indian Constitution & Polity (GS-II)', focusAreas: 'Fundamental Rights, DPSP, judicial review, basic structure doctrine, federalism and center-state relations, constitutional bodies (ECI, CAG, UPSC), parliamentary committee scrutiny' },
          { name: 'Governance & Public Policy (GS-II)', focusAreas: 'e-Governance applications, citizen charters, transparency in governance, role of civil services in a democracy, welfare schemes for vulnerable sections' },
          { name: 'Ethics, Integrity & Aptitude (GS-IV Theory)', focusAreas: 'Ethics in public administration, foundational values for civil service (impartiality, empathy, dedication), emotional intelligence, moral thinkers and philosophers' },
          { name: 'Ethics Case Studies (GS-IV Applied)', focusAreas: 'Conflict of interest dilemmas, crisis management, political pressure vs legal duty, procurement ethics, public grievances redressal' }
        ]
      },
      {
        subject: 'General Studies Paper I & III (Heritage, Geography & Economy)',
        weightage: 'Core Discipline (500 Marks in Mains + major share of Prelims GS-I)',
        summary: 'Encompasses the foundational knowledge base across Indian history, physical geography, economic policy, science and technology, and national security.',
        chapters: [
          { name: 'Modern Indian History & Culture (GS-I)', focusAreas: 'Freedom struggle phases (1857 to 1947), contributions of social reformers, Gandhian movements, temple architecture, classical arts and literature' },
          { name: 'Physical & Human Geography (GS-I)', focusAreas: 'Geomorphology, monsoon mechanisms, distribution of global natural resources, demographic trends, urbanization and infrastructure challenges' },
          { name: 'Indian Economy & Budgeting (GS-III)', focusAreas: 'Inclusive growth, fiscal policy, taxation reforms (GST), agriculture supply chains, MSP pricing, industrial policy, infrastructure financing' },
          { name: 'Environment, Science & Security (GS-III)', focusAreas: 'Biodiversity conservation, climate change treaties (COP, Paris Accord), renewable energy, internal security challenges, border management, cyber security' }
        ]
      },
      {
        subject: 'Optional Subject Paper I & II',
        weightage: 'Decisive (500 Marks — Determines Rank and Cadre Allocation)',
        summary: 'Candidates choose one optional subject from 48 approved disciplines (e.g. Political Science, Sociology, Geography, History, Public Administration, Economics, or Literature).',
        chapters: [
          { name: 'Optional Paper 1: Foundational Theories & Thinkers', focusAreas: 'Discipline-specific classical and modern theories, epistemological debates, foundational models, and comparative schools of thought' },
          { name: 'Optional Paper 2: Applied Contemporary Context & India', focusAreas: 'Application of discipline theory to Indian governance, socioeconomic challenges, policy analysis, and empirical case studies' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Stage 1: NCERT Foundation & Daily Newspaper Analysis',
        timeline: 'Months 1 to 4 (12 to 14 months before examination)',
        milestones: [
          'Read foundational NCERT textbooks (Class 6 to 12) across History, Geography, Polity, and Economics.',
          'Develop a daily habit of reading The Hindu or The Indian Express, focusing on policy editorials and legal analyses.',
          'Understand the detailed UPSC CSE syllabus line-by-line; memorize major themes and sub-topics.',
          'Select your Optional Subject based on academic interest, syllabus overlap with GS, and resource availability.'
        ],
        recommendedStrategy: 'Do not make extensive newspaper notes in the first 3 months. Focus on understanding the vocabulary, institutional structures, and recurring policy debates.'
      },
      {
        phase: 'Stage 2: Standard Reference Texts & Optional Subject Completion',
        timeline: 'Months 5 to 8 (8 to 11 months before examination)',
        milestones: [
          'Cover standard reference texts: M. Laxmikanth (Polity), Spectrum (Modern History), Nitin Singhania (Culture), Shankar IAS (Environment).',
          'Complete 100% of the syllabus for Optional Subject Paper 1 and Paper 2 with consolidated notes.',
          'Practice basic answer writing: write 2 Mains descriptive answers daily adhering to 150-word and 250-word formats.',
          'Start weekly CSAT practice sessions to secure a strong mathematical and logical reasoning base.'
        ],
        recommendedStrategy: 'Your Optional Subject should be completely finished and summarized before entering the intensive Prelims-focused study phase.'
      },
      {
        phase: 'Stage 3: Dedicated Prelims Test Series & Current Affairs Revision',
        timeline: 'Months 9 to 11 (3 to 5 months before Preliminary Examination)',
        milestones: [
          'Switch focus completely to Prelims MCQs: solve 40 to 50 full-length mock tests across GS-I and CSAT.',
          'Master elimination techniques: evaluate extreme words (only, all, always, never) with careful discernment.',
          'Revise monthly current affairs compilations covering the previous 18 months of government schemes, reports, and international summits.',
          'Simulate test-day conditions: sit for GS-I from 9:30 AM to 11:30 AM and CSAT from 2:30 PM to 4:30 PM.'
        ],
        recommendedStrategy: 'Never take CSAT lightly. In recent cycles, many candidates with 110+ in GS-I failed Prelims solely due to falling short of the 66-mark CSAT threshold.'
      },
      {
        phase: 'Stage 4: Mains Answer Writing & Full Simulation (Post-Prelims to Mains)',
        timeline: 'Months 12 to 15 (Between Prelims Results and Mains Examination)',
        milestones: [
          'Write full-length 3-hour Mains test papers (GS 1 to 4 + Essay + Optional) under strict time limits (7 minutes per 10-marker, 11 minutes per 15-marker).',
          'Incorporate maps, diagrams, flowcharts, constitutional articles, committee recommendations (e.g. 2nd ARC, Law Commission), and Supreme Court judgments.',
          'Refine essay writing structure: balance philosophical interpretations with concrete socioeconomic examples.',
          'Consolidate rapid revision sheets for final 10 days before the descriptive examinations.'
        ],
        recommendedStrategy: 'Completing all 20 questions in a Mains paper within 180 minutes is the prerequisite for a top rank. Never leave a question completely blank.'
      }
    ],

    examDayGuidelines: [
      'Report to the examination venue at least 45 minutes before the scheduled commencement of each session; examination gates close strictly 10 minutes prior to exam start.',
      'Mandatory Documents: A clearly printed e-Admit Card and the original valid Photo ID Card whose number is mentioned in the e-Admit Card (Aadhaar Card, Voter ID, PAN Card, Passport, or Driving License).',
      'Use ONLY a black ballpoint pen for darkening bubbles and entering candidate details on the OMR answer sheet in Prelims.',
      'Mobile phones, smartwatches, digital devices, calculators, and reference notes are strictly prohibited within the examination premises.',
      'Ensure the attendance list is signed in the presence of the invigilator and verify your roll number encoding.'
    ],

    faqs: [
      {
        question: 'Does appearing in only one paper of Prelims count as a UPSC attempt?',
        answer: 'Yes. An attempt is deemed to be taken if a candidate appears in ANY one paper of the Civil Services Preliminary Examination (e.g., General Studies Paper I). Merely applying or downloading the admit card without stepping into the exam room does not count as an attempt.'
      },
      {
        question: 'What is the qualifying passing mark in the CSAT paper?',
        answer: 'Candidates must score at least 33% marks (66 marks out of 200) in General Studies Paper II (CSAT). Marks in CSAT do not count toward the Prelims cutoff, but qualifying is mandatory: if a candidate scores below 66 in CSAT, their GS Paper I is not evaluated and they cannot qualify for Mains.'
      },
      {
        question: 'Is graduation percentage considered during the UPSC selection process?',
        answer: 'No. UPSC requires only that a candidate has passed a recognized bachelor’s degree in any discipline. Whether you graduated with 50% or 95% marks has zero bearing on eligibility or the compilation of the final merit list.'
      },
      {
        question: 'How many marks does the Optional Subject carry in UPSC Mains?',
        answer: 'The Optional Subject accounts for 500 marks out of the 1750 total merit marks in the written Main examination (Paper VI and Paper VII of 250 marks each). Performing well in the optional subject (targeting 280+ to 300+ marks) is historically the most reliable path to securing an All India Rank in the top 100.'
      },
      {
        question: 'Can candidates write the UPSC Main examination in regional Indian languages?',
        answer: 'Yes. Candidates have the option to answer their Mains descriptive papers (including General Studies, Essay, and Optional Subject) in English, Hindi, or any of the 22 languages included in the Eighth Schedule of the Constitution of India, regardless of the medium of their graduation degree.'
      },
      {
        question: 'What is the format of the UPSC Personality Test / Interview?',
        answer: 'The Personality Test is a 275-mark oral assessment conducted by a panel of senior civil servants, diplomats, and educators at UPSC Dholpur House in New Delhi. Lasting 25 to 40 minutes, it assesses analytical judgment, moral integrity, balanced perspective under pressure, and mental alertness based on the candidate\'s Detailed Application Form (DAF).'
      }
    ],

    relatedPlatformTools: [
      {
        title: 'Civil Services (IAS/IPS) Career Roadmap',
        description: 'UPSC CSE Prelims, Mains & LBSNAA — complete All India Services career pathway.',
        href: '/careers/civil-services',
        ctaText: 'Read Civil Services Roadmap'
      },
      {
        "title": "Official UPSC Calendar",
        "description": "Track official UPSC annual calendar notifications, application deadlines, Prelims dates, and Mains timetables.",
        "href": "/exam-calendar?category=civil",
        "ctaText": "View UPSC Calendar"
      },
      {
        "title": "Previous Year Papers & Questions",
        "description": "Review previous year UPSC Prelims GS Paper 1 and CSAT Paper 2 question papers, topic trends, and official answer keys.",
        "href": "/papers/upsc",
        "ctaText": "Access UPSC Papers"
      },
      {
        "title": "Personalized Study Planner",
        "description": "Structure CSAT, GS, Optional subject, and daily editorial answer-writing milestones.",
        "href": "/study-planner",
        "ctaText": "Build Study Plan"
      },
      {
        "title": "Student Guides & Career Articles",
        "description": "Read expert advice on stream selection after 10th and 12th, graduation subjects, and building foundational skills.",
        "href": "/guides/commerce-careers-after-12th",
        "ctaText": "Browse Guides"
      }
    ],

    directAnswerFacts: [
      { question: 'When are UPSC CSE 2027 Prelims and Mains dates?', shortAnswer: 'Official UPSC 2027 Calendar sets Notification Jan 13 – Feb 2, 2027, Prelims on May 23, 2027 (Sunday), and Mains from Aug 20, 2027.' },
      { question: 'What is the total merit score for UPSC CSE?', shortAnswer: '2025 Marks total: 1750 Marks across 7 Mains Written Papers + 275 Marks Personality Test (Prelims GS + CSAT are strictly screening).' },
      { question: 'What is the minimum CSAT score needed in Prelims?', shortAnswer: 'CSAT (GS Paper II) requires a mandatory 33% qualifying threshold (66/200) regardless of GS Paper I score.' }
    ],

    importantDates: {
        cycle: "2027 Cycle",
        checkedDate: "2026-12-09",
        officialUrl: "https://www.upsc.gov.in/examination-calendar/",
        sourceNote: "Last updated: 2026-12-09. Source: upsc.gov.in/examination-calendar/ and the UPSC Annual Calendar 2027 PDF.",
        events: [
            {
                event: "Prelims Registration Open (Notification)",
                date: "13 January 2027",
                officialUrl: "https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf",
                status: "confirmed"
            },
            {
                event: "Prelims Registration Close",
                date: "2 February 2027",
                officialUrl: "https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf",
                status: "confirmed"
            },
            {
                event: "Admit Card (Prelims & Mains)",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://www.upsc.gov.in/examination-calendar/",
                status: "not yet announced"
            },
            {
                event: "Exam Date (Prelims & Mains)",
                date: "Prelims: 23 May 2027 (Sunday); Mains: 20 August 2027 (Friday, 5 days)",
                officialUrl: "https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf",
                status: "confirmed"
            },
            {
                event: "Result",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://www.upsc.gov.in/examination-calendar/",
                status: "not yet announced"
            }
        ]
    },

    relatedExamSlugs: ['gate', 'cat', 'clat']
  },

  'jee-advanced': {
    slug: 'jee-advanced',
    name: 'JEE Advanced',
    shortName: 'JEE Advanced',
    officialTitle: 'Joint Entrance Examination (Advanced)',
    conductingAuthority: 'Indian Institutes of Technology (IITs / Joint Admission Board)',
    officialPortal: 'https://jeeadv.ac.in',
    category: 'Engineering',
    tagline: 'JEE Advanced 2027 guide (IIT Delhi, May 23): two-paper mandatory CBT, partial marking strategies, IIT eligibility, and analytical roadmap.',
    metaTitle: 'JEE Advanced 2027: May 23 Date, IITs & Pattern | CareerPilot',
    metaDescription: 'JEE Advanced 2027 (IIT Delhi, May 23): Paper 1 & Paper 2 pattern, partial marking rules, top 2.5 lakh JEE Main criteria & IIT strategy.',
    primaryTargetKeyword: 'jee advanced exam pattern and syllabus',
    lastUpdated: '2026-12-09',
    datePublished: '2026-11-20',

    overview: {
      purpose: 'The Joint Entrance Examination (Advanced) is the exclusive admission test for undergraduate engineering, technology, and science programs across all 23 Indian Institutes of Technology (IITs). Conducted annually by a rotating zonal IIT under the Joint Admission Board (JAB), it screens India’s top 2,50,000 JEE Main qualifiers.',
      admissionScope: [
        'All 23 Indian Institutes of Technology (IIT Bombay, IIT Delhi, IIT Madras, IIT Kanpur, IIT Kharagpur, IIT Roorkee, IIT Guwahati, IIT BHU, and newer IITs)',
        'Indian Institute of Petroleum and Energy (IIPE Visakhapatnam) and Rajiv Gandhi Institute of Petroleum Technology (RGIPT Amethi)',
        'Indian Institutes of Science Education and Research (IISERs) for dual BS-MS research degrees (via designated JEE Advanced quota)',
        'Indian Institute of Space Science and Technology (IIST Thiruvananthapuram) for space technology programs',
        'Direct gateway for admission to premier dual-degree (B.Tech + M.Tech) and 4-year Bachelor of Science (B.S.) programs'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'IITs (Joint Admission Board)' },
        { label: 'Exam Mode', value: 'Computer Based Test (CBT)' },
        { label: 'Screening Filter', value: 'Top 2.5 Lakh from JEE Main' },
        { label: 'Mandatory Papers', value: 'Both Paper 1 & Paper 2' },
        { label: 'Total Duration', value: '6 Hours (3h + 3h Same Day)' },
        { label: 'Attempts Allowed', value: 'Max 2 Consecutive Years' }
      ],
      detailedDescription: [
        'Only the top 2,50,000 rank holders across all categories in JEE Main are eligible to register for JEE Advanced. The examination consists strictly of two compulsory computer-based papers conducted on the same day: Paper 1 in the morning (9:00 AM to 12:00 PM) and Paper 2 in the afternoon (2:30 PM to 5:30 PM). Candidates must appear in BOTH papers; missing either paper results in immediate disqualification.',
        'A hallmark of JEE Advanced is its unfixed format: the number of questions, total marks (typically ranging from 360 to 396 marks), and marking schemes vary every single year without prior disclosure. The test features complex multi-concept questions across Physics, Chemistry, and Mathematics, incorporating multiple-correct MCQs (with partial marking rules), numerical value problems with decimal precision, matching lists, and comprehension passages designed to evaluate genuine scientific reasoning.'
      ]
    },

    pattern: {
      mode: 'Computer Based Test (CBT) across designated centers nationwide and select overseas centers',
      duration: 'Strictly 6 Hours total: Paper 1 (3 Hours, 9:00 AM to 12:00 PM) and Paper 2 (3 Hours, 2:30 PM to 5:30 PM). PwD candidates receive 1 hour compensatory time per paper.',
      totalMarks: 360,
      totalQuestions: 'Varies annually (typically 108 to 114 questions across both papers: 54 questions per paper)',
      markingScheme: {
        correct: 'Full marks (+3 or +4) awarded only if all correct options are selected without any incorrect choice',
        incorrect: 'Negative penalties (-1 or -2) apply to Multiple Correct and Single Correct sections. Numerical Value questions generally have no negative marking.',
        unattempted: '0 marks for unattempted questions'
      },
      mediumOfPaper: 'Bilingual: English and Hindi',
      sections: [
        {
          subject: 'Paper 1 (Morning Session: 9:00 AM – 12:00 PM)',
          sectionA: 'Physics, Chemistry, and Mathematics (3 individual parts)',
          sectionB: 'Comprises Single Correct, Multiple Correct (with partial marks), and Numerical questions',
          totalMarks: 180
        },
        {
          subject: 'Paper 2 (Afternoon Session: 2:30 PM – 5:30 PM)',
          sectionA: 'Physics, Chemistry, and Mathematics (3 individual parts)',
          sectionB: 'Features Paragraph Comprehension, Matching Lists, and Multiple Correct questions',
          totalMarks: 180
        },
        {
          subject: 'Both Papers Combined Total',
          sectionA: 'Total marks compiled by adding scores from Paper 1 and Paper 2',
          sectionB: 'Candidates must satisfy both Subject Minimum Marks and Aggregate Minimum Marks',
          totalMarks: 360
        }
      ],
      patternHighlights: [
        'Mandatory Dual-Paper Rule: Appearance in BOTH Paper 1 and Paper 2 is strictly compulsory. If a candidate appears for Paper 1 but fails to attend Paper 2, their candidature is cancelled and no rank is awarded.',
        'Unfixed Examination Structure: The total marks, number of questions, and distribution of question types are revealed only when candidates open the question paper on exam day.',
        'Partial Marking Nuance in Multiple-Correct Questions: Selecting only a subset of correct options without choosing any incorrect option earns partial marks (+1, +2, or +3). However, selecting even a single incorrect option results in negative marks (-1 or -2).',
        'Numerical Answer Precision: Numerical value questions require entering decimal values rounded to the exact place (e.g., two decimal places or exact integers) as specified in the question instruction.',
        'Subject-Wise and Aggregate Cutoffs: To receive a Common Rank List (CRL) rank, candidates must secure minimum qualifying marks in each individual subject (Physics, Chemistry, Mathematics) in addition to meeting the overall aggregate cutoff.'
      ]
    },

    eligibility: {
      ageLimit: 'Candidates should have been born on or after October 1, 2002 (for JEE Advanced 2027). Five years relaxation is granted to SC, ST, and PwD candidates (born on or after October 1, 1997).',
      qualifyingExam: 'Must be within the top 2,50,000 successful candidates (across all categories) in B.E./B.Tech Paper of JEE Main of the examination year.',
      compulsorySubjects: ['Physics', 'Chemistry', 'Mathematics in Class 12 board examination'],
      minimumMarks: 'Must secure at least 75% aggregate marks in Class 12 (65% for SC/ST/PwD) OR rank within the top 20 percentile cutoff of their respective education board.',
      attemptLimit: 'A candidate can attempt JEE Advanced a maximum of TWO times in consecutive years.',
      reservationRules: [
        'General-EWS: 10% seats in all IITs',
        'OBC-NCL: 27% seats in all IITs',
        'SC: 15% seats in all IITs',
        'ST: 7.5% seats in all IITs',
        'PwD: 5% horizontal reservation across all categories for benchmark disabilities',
        'Supernumerary Female Seats: Minimum 20% female enrollment quota across every branch'
      ],
      detailedNotes: [
        'Class 12 Passing Year: A candidate must have appeared for the Class 12 (or equivalent) examination for the first time in either the examination year or the immediately preceding year.',
        'Earlier Admission at IITs: A candidate who had previously been admitted to an IIT (accepted a seat by reporting at an institute or whose admission was cancelled) is NOT eligible to appear for JEE Advanced.',
        'Top 2,50,000 Category Breakdown: Category totals (including 5% PwD horizontal reservation) comprise 1,01,250 OPEN (96,187 non-PwD + 5,063 OPEN-PwD), 67,500 OBC-NCL, 37,500 SC, 18,750 ST, and 25,000 GEN-EWS per the JEE Advanced Information Brochure.'
      ]
    },

    highYieldTopics: [
      {
        subject: 'Physics',
        weightage: 'High (Tests multi-concept synthesis and vector calculus intuition)',
        summary: 'Physics in JEE Advanced rarely tests single-formula problems. Most questions combine multiple principles (e.g., rotational dynamics with electromagnetic induction, or fluid mechanics with thermodynamics).',
        chapters: [
          { name: 'Rotational Mechanics & Rigid Body Dynamics', focusAreas: 'Instantaneous center of zero velocity, rolling with slipping, angular momentum conservation about moving axes, collision of rigid bodies' },
          { name: 'Electromagnetism & Induction', focusAreas: 'Non-uniform magnetic fields, motional EMF in rotating conductors, mutual inductance energy, Maxwell equations, magnetic dipole moments' },
          { name: 'Wave Optics & Modern Physics', focusAreas: 'Interference with thin films, diffraction patterns, photon momentum, radiation pressure, nuclear binding energy, X-ray spectra' },
          { name: 'Thermodynamics & Heat Transfer', focusAreas: 'Polytropic processes, entropy changes, kinetic theory with non-ideal assumptions, variable thermal conductivity' }
        ]
      },
      {
        subject: 'Chemistry',
        weightage: 'High (Fastest scoring subject; rewards deep organic mechanisms and inorganic crystal chemistry)',
        summary: 'Split evenly across Physical, Organic, and Inorganic Chemistry. Physical Chemistry involves multi-step calculation precision; Organic Chemistry demands complete reaction pathway tracing.',
        chapters: [
          { name: 'Organic Reaction Mechanisms & Stereochemistry', focusAreas: 'Optical isomerism with non-carbon chiral centers, carbocation rearrangements (Wagner-Meerwein), named condensation mechanisms, pericyclic reactions' },
          { name: 'Coordination Chemistry & Metallurgy', focusAreas: 'Crystal field splitting in octahedral and tetrahedral complexes, Jahn-Teller distortion, isomerism, extraction metallurgy thermodynamics (Ellingham diagrams)' },
          { name: 'Chemical Equilibrium & Electrochemistry', focusAreas: 'Solubility product in presence of complex ions, concentration cells, liquid junction potential, multi-stage acid-base titration curves' },
          { name: 'Chemical Kinetics & Surface Chemistry', focusAreas: 'Parallel, consecutive, and reversible first-order kinetics, collision theory mathematical formulations, Langmuir adsorption isotherm' }
        ]
      },
      {
        subject: 'Mathematics',
        weightage: 'High (Known for extreme algebraic rigor and multi-branch integration)',
        summary: 'Widely considered the toughest section. Calculus, Coordinate Geometry, and Vectors/3D require inventive problem transformations and high geometric visualization.',
        chapters: [
          { name: 'Integral & Differential Calculus', focusAreas: 'Definite integrals using Leibniz rule, integration by reduction formulas, continuity and differentiability of piecewise defined functions, orthogonal trajectories' },
          { name: 'Vectors & 3D Geometry', focusAreas: 'Vector triple product identities, coplanarity of lines, shortest distance between skew lines, projection of planes, vector equations of spheres' },
          { name: 'Complex Numbers & Coordinate Geometry', focusAreas: 'Geometric interpretation of complex numbers (circles, ellipses), De Moivre theorem roots of unity, focal chords of parabola, director circle of ellipse and hyperbola' },
          { name: 'Probability & Combinatorics', focusAreas: 'Bayes theorem with urn models, multinomial theorem, derangements, conditional expectation, binomial distributions' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Stage 1: Deep Derivation & Multi-Concept Problem Solving',
        timeline: 'Months 1 to 3 (Post-JEE Main Session 1 or 6 months out)',
        milestones: [
          'Solve advanced problem collections (I.E. Irodov for Physics, M.S. Chouhan for Organic, Black Book / Vikas Gupta for Mathematics).',
          'Practice deriving all core formulas from first principles without relying on memorized shortcuts.',
          'Focus on multi-concept questions combining two or more distinct chapters in every problem set.',
          'Develop an error log documenting conceptual traps, hidden assumptions, and sign errors.'
        ],
        recommendedStrategy: 'Do not measure progress by the number of problems solved per hour. Spending 30 minutes deeply analyzing a single complex multi-concept problem is far more beneficial than solving 20 standard MCQs.'
      },
      {
        phase: 'Stage 2: Previous 15 Years JEE Advanced Paper Pairs',
        timeline: 'Months 4 and 5 (2 to 4 months before examination)',
        milestones: [
          'Solve 15 years of authentic JEE Advanced question papers strictly in Paper 1 and Paper 2 pairs.',
          'Develop partial marking exploitation strategies: learn when to select only 2 confirmed options in a 3-correct question to secure +2 marks safely.',
          'Master Numerical Answer Type (NAT) precision: always verify the required decimal places before final confirmation.',
          'Calibrate subject time budgeting: aim to finish Chemistry in 45 minutes to allocate 65+ minutes each to Physics and Mathematics.'
        ],
        recommendedStrategy: 'In Multiple-Correct questions, greed is fatal. If you are 100% certain of options A and B, but unsure about C, leave C unselected to bank +2 partial marks rather than gambling for +4 and suffering -2.'
      },
      {
        phase: 'Stage 3: Consecutive 6-Hour Stamina Simulations',
        timeline: 'Month 6 (1 month before examination)',
        milestones: [
          'Take full-day 6-hour test simulations once every 5 days: Paper 1 from 9:00 AM to 12:00 PM, followed by a 2.5-hour rest, then Paper 2 from 2:30 PM to 5:30 PM.',
          'Train your cognitive endurance to avoid afternoon fatigue and brain fog during Paper 2.',
          'Practice light nutrition during the 2.5-hour gap (avoid heavy carbohydrates; opt for fruit, nuts, and electrolyte hydration).',
          'Analyze subject-wise and aggregate cutoff safety margins.'
        ],
        recommendedStrategy: 'Paper 2 is where the majority of ranks are decided because mental exhaustion peaks. Conditioning your brain to maintain high computational clarity during 2:30 PM to 5:30 PM is critical.'
      },
      {
        phase: 'Stage 4: Final Consolidation Sprint & Peak Mental Focus',
        timeline: 'Final 15 Days before examination',
        milestones: [
          'Review your personalized Error Log, short notes, and inorganic reaction charts daily.',
          'Re-solve high-yield problems that challenged you during previous test series.',
          'Cease taking full 6-hour mocks 5 days before the examination to ensure nervous system recovery.',
          'Verify all testing center logistics, admit card instructions, and permitted identification proofs.'
        ],
        recommendedStrategy: 'Maintain high confidence and stable sleep rhythms. A calm, composed mind on test day adds 20 to 30 marks through clear question selection alone.'
      }
    ],

    examDayGuidelines: [
      'Report to the examination center well before the reporting time (typically 7:30 AM for Paper 1) to complete biometric registration, photograph capture, and physical frisking.',
      'Mandatory Documents: A clean printout of the downloaded JEE Advanced Admit Card on A4 paper and an original, valid, non-expired photo ID card (Aadhaar Card, School ID, Passport, PAN Card, or Driving License).',
      'Both sessions are mandatory: Candidates must report back to the examination hall on time for Paper 2 (before 2:00 PM). Missing Paper 2 invalidates Paper 1.',
      'Only transparent pens, pencils, erasers, and transparent water bottles are allowed. Scribble pads for rough calculations are provided at the workstation and must be signed and deposited with the invigilator.',
      'Strictly no electronic watches, wrist ornaments, metallic accessories, or communication devices are allowed in the testing area.'
    ],

    faqs: [
      {
        question: 'Is it compulsory to appear in both Paper 1 and Paper 2 of JEE Advanced?',
        answer: 'Yes. Appearance in BOTH Paper 1 (morning) and Paper 2 (afternoon) on the exam day is strictly mandatory. If a candidate appears for Paper 1 but fails to sit for Paper 2, their candidature is cancelled, their papers are not evaluated, and no rank or result is awarded.'
      },
      {
        question: 'How does partial marking work in Multiple Correct Questions?',
        answer: 'In Multiple Correct Questions with partial marking: Selecting all correct options and no incorrect option awards full marks (+4). If all correct options are not chosen, partial marks (+1, +2, or +3) are awarded for each correct option chosen, provided NO incorrect option is selected. Choosing even a single incorrect option results in negative marks (-1 or -2).'
      },
      {
        question: 'How many attempts are permitted for JEE Advanced?',
        answer: 'A candidate can attempt JEE Advanced a maximum of TWO times in consecutive years. The attempts must be in the year of appearing for the Class 12 board examination for the first time and the immediately following academic year.'
      },
      {
        question: 'Are there minimum qualifying marks for each subject in JEE Advanced?',
        answer: 'Yes. To qualify in JEE Advanced and secure a rank on the Common Rank List (CRL), a candidate must achieve both the minimum percentage of marks in each individual subject (Physics, Chemistry, Mathematics) AND the minimum aggregate percentage across all three subjects combined. The exact cutoffs are announced with the results.'
      },
      {
        question: 'What is the Class 12 board marks eligibility criterion for IIT admission?',
        answer: 'To secure admission to the IITs, candidates must score at least 75% aggregate marks in their Class 12 (or equivalent) board examination (65% for SC, ST, and PwD candidates), OR rank within the top 20 percentile cutoff of their respective state or national education board.'
      },
      {
        question: 'If a student was previously admitted to an IIT, can they appear for JEE Advanced again?',
        answer: 'No. Candidates who have previously been admitted to an IIT by accepting a seat and reporting at an institute, or whose admission was cancelled after joining, are NOT eligible to appear for JEE Advanced again.'
      }
    ],

    relatedPlatformTools: [
      {
        title: 'Software Engineer Career Roadmap',
        description: 'From IIT B.Tech CSE to software engineering careers in India.',
        href: '/careers/software-engineer',
        ctaText: 'Read Software Engineer Roadmap'
      },
      {
        "title": "IIT Cutoff Predictor (JEE Advanced)",
        "description": "Estimate historical JoSAA IIT B.Tech closing ranks by your JEE Advanced CRL and category rank.",
        "href": "/colleges/predictor?exam=JEE-Advanced",
        "ctaText": "Check IIT Cutoffs"
      },
      {
        "title": "JEE Advanced Papers & Patterns",
        "description": "Inspect past JEE Advanced Paper 1 and Paper 2 question formats, partial marking schemes, and section-by-section difficulty benchmarks.",
        "href": "/papers/jee",
        "ctaText": "Explore JEE Papers"
      },
      {
        "title": "Official Exam Calendar",
        "description": "Track official organizing IIT notification cycles, registration deadlines, admit card releases, and answer key objection windows.",
        "href": "/exam-calendar?category=engineering",
        "ctaText": "View Exam Calendar"
      },
      {
        "title": "Data Scientist Career Roadmap",
        "description": "IIT engineering & Mathematics to AI/ML research and quantitative product careers.",
        "href": "/careers/data-scientist",
        "ctaText": "Read Data Scientist Roadmap"
      }
    ],

    directAnswerFacts: [
      { question: 'When is JEE Advanced 2027 held and which IIT conducts it?', shortAnswer: 'IIT Delhi conducts JEE Advanced 2027 on Sunday, May 23, 2027 (Paper 1: 9 AM–12 PM; Paper 2: 2:30–5:30 PM IST).' },
      { question: 'How many attempts are allowed for JEE Advanced?', shortAnswer: 'Two consecutive years maximum (Class 12 appearance year and immediately following year), after qualifying among top 2,50,000 in JEE Main.' },
      { question: 'Are both Paper 1 and Paper 2 mandatory?', shortAnswer: 'Yes. Candidates must appear in both Paper 1 and Paper 2; absence in either cancels candidature completely.' }
    ],

    importantDates: {
        cycle: "2027 Cycle",
        checkedDate: "2026-12-09",
        officialUrl: "https://jeeadv.ac.in/",
        sourceNote: "Last updated: 2026-12-09. Source: jeeadv.ac.in (IIT Delhi), confirming JEE (Advanced) 2027 examination on May 23, 2027 (Sunday). Registration and admit card dates await further IIT Delhi notification.",
        events: [
            {
                event: "Registration Open",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://jeeadv.ac.in/",
                status: "not yet announced"
            },
            {
                event: "Registration Close",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://jeeadv.ac.in/",
                status: "not yet announced"
            },
            {
                event: "Admit Card",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://jeeadv.ac.in/",
                status: "not yet announced"
            },
            {
                event: "Exam Date",
                date: "23 May 2027 (Sunday)",
                officialUrl: "https://jeeadv.ac.in/",
                status: "confirmed"
            },
            {
                event: "Result",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://jeeadv.ac.in/",
                status: "not yet announced"
            }
        ]
    },

    relatedExamSlugs: ['jee-main', 'bitsat', 'wbjee']
  }

,

  'cuet-ug': {
  slug: 'cuet-ug',
  name: 'CUET-UG',
  shortName: 'CUET-UG',
  officialTitle: 'Common University Entrance Test (Undergraduate)',
  conductingAuthority: 'National Testing Agency (NTA)',
  officialPortal: 'https://cuet.nta.nic.in',
  category: 'Central Universities',
  tagline: 'CUET-UG 2027 guide: 13 languages, 23 domain subjects, 1 General Aptitude Test, NTA +5/-1 marking, DU CSAS eligibility, and central university cutoffs.',
  metaTitle: 'CUET-UG 2027: Subjects, Pattern & DU Cutoffs | CareerPilot',
  metaDescription: 'CUET-UG 2027 guide for DU, BHU & JNU admissions: 13 languages, 23 domain subjects, 1 General Aptitude Test, +5/-1 NTA marking & eligibility.',
  primaryTargetKeyword: 'cuet ug exam pattern and syllabus',
  lastUpdated: '2026-12-09',
  datePublished: '2026-11-20',

  overview: {
    purpose: 'The Common University Entrance Test (CUET-UG) is India’s national screening exam administered by NTA for undergraduate admissions into Central Universities and participating state and private universities. Conducted across languages, domain subjects, and aptitude tests, it replaces disparate board score cutoffs with one standardized merit benchmark.',
    admissionScope: [
      'Universal mandatory admissions gateway for all 45+ Central Universities including University of Delhi (DU), Banaras Hindu University (BHU), Jawaharlal Nehru University (JNU), Jamia Millia Islamia (JMI), Aligarh Muslim University (AMU), and University of Allahabad.',
      'Adopted by prominent State and Autonomous Universities including Guru Gobind Singh Indraprastha University (GGSIPU), Dr. B.R. Ambedkar University Delhi (AUD), and Barkatullah University.',
      'Grants admission into over 3,00,000 undergraduate degree seats across premier programs including B.A. (Hons), B.Sc. (Hons), B.Com. (Hons), BBA, BMS, Integrated B.A.-LL.B., and Bachelor of Fine Arts (BFA).',
      'Accepted by participating Central, State, Deemed, and Private universities listed in the official NTA CUET Participating Universities directory.',
      'Governs seat allocation through the centralized Common Seat Allocation System (CSAS) at Delhi University and individual institutional portals.'
    ],
    keyStats: [
      { label: 'Conducting Body', value: 'National Testing Agency (NTA)' },
      { label: 'Exam Mode', value: 'Computer Based Test (CBT)' },
      { label: 'Annual Aspirants', value: '13.5+ Lakh Registered Students' },
      { label: 'Subjects (NTA 2026)', value: '13 Languages, 23 Domains & 1 GAT' },
      { label: 'Marking Rule', value: '+5 for Correct, -1 for Incorrect' },
      { label: 'Normalization', value: 'Equipercentile Method (Multi-Session)' }
    ],
    detailedDescription: [
      'CUET-UG operates under the statutory mandate of the Ministry of Education and the University Grants Commission (UGC) across arts, humanities, commerce, sciences, and vocational streams, representing a paradigm shift in Indian undergraduate admissions. Prior to its statutory implementation, cutoffs at premier central colleges such as Delhi University’s SRCC, Hindu College, and St. Stephen’s frequently exceeded 99% to 100% in Class 12 board marks, disadvantaging students from rigorous state examination boards. Under CUET-UG, admissions are determined strictly by objective standardized test scores across chosen language, domain, and general aptitude papers.',
      'The examination is designed with extreme flexibility: candidates can customize their subject combinations to match the distinct eligibility criteria of hundreds of university courses. Rather than taking an arbitrary composite test, students select specific Class 12 domain subjects and appear in designated morning and afternoon shifts across a multi-week national testing window.'
    ]
  },

  pattern: {
    mode: 'Computer Based Test (CBT) across NTA test centers (verify current-year bulletin on cuet.nta.nic.in)',
    duration: '60 Minutes per test paper in recent NTA cycles (check current information bulletin)',
    totalMarks: 250,
    totalQuestions: '50 Compulsory Questions per test paper in recent cycles (check current NTA bulletin)',
    markingScheme: {
      correct: '+5 marks awarded for each correct answer',
      incorrect: '-1 mark deducted for each incorrect answer (Negative Marking)',
      unattempted: '0 marks (no deduction for unanswered questions)'
    },
    mediumOfPaper: '13 Languages: English, Hindi, Assamese, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, and Urdu',
    sections: [
      {
        subject: 'Section I: 13 Languages (101–113)',
        sectionA: 'Reading Comprehension (Factual, Narrative, Literary)',
        sectionB: 'Vocabulary, Synonyms, Antonyms, Literary Aptitude (50 MCQs, 60 Mins in recent cycles)',
        totalMarks: 250
      },
      {
        subject: 'Section II: 23 Domain-Specific Subjects',
        sectionA: 'Class 12 NCERT Core Concepts & Applied MCQs',
        sectionB: 'Case-Based, Assertion-Reason & Computational Problems (50 MCQs, 60 Mins in recent cycles)',
        totalMarks: 250
      },
      {
        subject: 'Section III: 1 General Aptitude Test (501)',
        sectionA: 'General Knowledge, Current Affairs & Mental Ability',
        sectionB: 'Numerical Ability, Quantitative & Logical Reasoning (50 MCQs, 60 Mins in recent cycles)',
        totalMarks: 250
      }
    ],
    patternHighlights: [
      'The official CUET-UG 2026 syllabus (cuet.nta.nic.in) comprises 37 subjects: 13 Languages, 23 Domain-Specific Subjects, and 1 General Aptitude Test.',
      'In recent NTA cycles, candidates may choose up to 5 subjects across Languages, Domain Subjects, and the General Aptitude Test (verify annual limits on cuet.nta.nic.in).',
      'All test papers are 60 minutes duration with 50 compulsory questions (250 marks per test paper) under recent NTA CBT guidelines.',
      'Raw marks are normalized using the equipercentile method when papers run across multiple shifts.'
    ]
  },

  eligibility: {
    ageLimit: 'No statutory upper or lower age restriction is enforced by the NTA for CUET-UG.',
    qualifyingExam: 'Successful completion of Class 12 or equivalent qualifying board examination from any recognized central or state board of secondary education (CBSE, CISCE, State Boards, NIOS). Candidates appearing in their Class 12 examination in the current academic year are fully eligible on a provisional basis.',
    compulsorySubjects: [
      'Varies by desired undergraduate degree program and individual university regulations.',
      'Delhi University (DU) Rule: Candidates MUST appear in CUET only in those subjects that they have passed in Class 12.',
      'For B.Com (Hons) at DU: Any 1 Language + Mathematics/Accountancy + Any 2 Domain Subjects.',
      'For B.A. (Hons) Economics at DU: Any 1 Language + Mathematics + Any 2 Domain Subjects.',
      'For B.Sc. (Hons) programs: Physics + Chemistry + Mathematics/Biology with minimum 30% qualifying score in 1 Language.'
    ],
    minimumMarks: 'No statutory minimum percentage set by NTA. Individual universities enforce qualifying criteria (typically 50% aggregate in Class 12 for General/OBC and 45% for SC/ST/PwD).',
    attemptLimit: 'No restriction on the number of attempts across consecutive years, provided qualifying board conditions are met.',
    reservationRules: [
      '15% seats reserved for Scheduled Castes (SC)',
      '7.5% seats reserved for Scheduled Tribes (ST)',
      '27% seats reserved for Other Backward Classes - Non-Creamy Layer (OBC-NCL)',
      '10% seats reserved for Economically Weaker Sections (EWS)',
      '5% horizontal reservation across all categories for Persons with Benchmark Disabilities (PwD)'
    ],
    detailedNotes: [
      'Statutory reservation certificates (OBC-NCL, EWS) must be issued on or after the official financial cutoff date (typically April 1 of the admission year) by designated revenue authorities.',
      'Single-gender colleges (e.g. Miranda House, Lady Shri Ram College at DU) admit female candidates exclusively based on CUET scores.'
    ]
  },

  highYieldTopics: [
    {
      subject: 'Mathematics & Applied Mathematics',
      weightage: 'Compulsory for Engineering, B.Com (Hons), Economics (Hons), and Statistics admissions',
      summary: 'Strictly based on Class 12 NCERT syllabus; divided into Section A (compulsory common topics) and Section B1/B2 (pure/applied math).',
      chapters: [
        { name: 'Calculus', focusAreas: 'Continuity, differentiability, rate of change, integration by parts, definite integrals, differential equations' },
        { name: 'Algebra & Matrices', focusAreas: 'Matrices, determinants, inverse of matrix, system of linear equations, adjoint matrices' },
        { name: 'Probability & Statistics', focusAreas: 'Conditional probability, Bayes theorem, random variables, probability distributions' },
        { name: 'Vectors & 3D Geometry', focusAreas: 'Direction cosines, scalar and vector products, equation of lines and planes in 3D' }
      ]
    },
    {
      subject: 'Humanities & Social Sciences',
      weightage: 'Primary drivers for Delhi University North Campus BA (Hons) cutoffs',
      summary: 'High-speed factual and analytical MCQs requiring granular NCERT textual recall.',
      chapters: [
        { name: 'Political Science', focusAreas: 'Cold War era, contemporary South Asia, democratic resurgence, crisis of democratic order, Indian foreign policy' },
        { name: 'History', focusAreas: 'Harappan archaeology, Mauryan to Gupta political history, Bhakti-Sufi traditions, Mughal agrarian relations, framing of Constitution' },
        { name: 'Economics', focusAreas: 'National income accounting, money and banking, determination of income, government budget, balance of payments, Indian economic development' },
        { name: 'Psychology', focusAreas: 'Theories of intelligence, psychological disorders, therapeutic approaches, social influence and group dynamics' }
      ]
    },
    {
      subject: 'Commerce & Accountancy',
      weightage: 'Decisive for SRCC, Hindu, Hansraj B.Com (Hons) and BBA/BMS programs',
      summary: 'Combines financial statement analysis, partnership accounting, and management principles.',
      chapters: [
        { name: 'Accountancy', focusAreas: 'Accounting for partnership dissolution, admission/retirement, share capital, debentures, cash flow statements' },
        { name: 'Business Studies', focusAreas: 'Principles of management, planning, organizing, financial markets, marketing management, Consumer Protection Act' }
      ]
    },
    {
      subject: 'General Aptitude Test (Section III)',
      weightage: 'Essential for BMS, BBA-FIA, B.Voc, and multidisciplinary degree pathways',
      summary: 'Broad assessment of quantitative aptitude, logical reasoning, and current affairs.',
      chapters: [
        { name: 'Quantitative Reasoning', focusAreas: 'Percentages, profit and loss, simple/compound interest, time and work, ratios, basic mensuration up to Grade 8' },
        { name: 'Logical Reasoning', focusAreas: 'Blood relations, seating arrangements, syllogisms, coding-decoding, series completion, Venn diagrams' },
        { name: 'Current Affairs & GK', focusAreas: 'National politics, government welfare schemes, international summits, sports, scientific awards' }
      ]
    }
  ],

  preparationRoadmap: [
    {
      phase: 'Stage 1: Board Exam Integration & Syllabus Mapping',
      timeline: 'Months 1–3',
      milestones: [
        'Download official NTA subject-wise syllabus PDFs for each chosen domain and language paper.',
        'Read Class 12 NCERT textbooks line-by-line, paying attention to topics deleted from board exams but retained in CUET.',
        'Read daily national newspaper editorials (The Hindu or Indian Express) to build reading comprehension speed for Section I Languages.',
        'Map out target university program prerequisites (such as DU subject-mapping rules).'
      ],
      recommendedStrategy: 'Integrate board preparation directly with CUET objective question practice to build dual competency.'
    },
    {
      phase: 'Stage 2: Speed Building & MCQ Conversion',
      timeline: 'Months 4–5',
      milestones: [
        'Practice 50-question domain sets under strict 60-minute countdown timers to adapt to recent NTA CBT pacing.',
        'Master calculation shortcuts (Vedic math squares, fraction-to-percentage conversions) for the General Aptitude Test.',
        'Create concise formula sheets and flashcards for quick revision of dates, definitions, case laws, and scientific equations.',
        'Identify high-error topics in domain subjects and review NCERT theoretical summaries thoroughly.'
      ],
      recommendedStrategy: 'Transition from descriptive answer writing to rapid elimination of MCQ distractor options.'
    },
    {
      phase: 'Stage 3: Full-Length Multi-Subject Simulation',
      timeline: 'Month 6',
      milestones: [
        'Take full-length mock examinations simulating the actual NTA test window (Language + Domains + General Aptitude Test in one day).',
        'Analyze score reports to enforce negative marking control: eliminate wild guessing where elimination yields no statistical advantage.',
        'Practice OMR bubbling speed for pen-and-paper subjects to avoid transfer errors on test day.',
        'Review official past-year CUET question papers to understand question phrasing and distractor options.'
      ],
      recommendedStrategy: 'Simulate full multi-session test days with back-to-back papers and negative marking discipline.'
    },
    {
      phase: 'Stage 4: Final Revision & Preference Planning',
      timeline: 'Final Month',
      milestones: [
        'Conduct daily timed mini-drills on vocabulary, current affairs dossiers, and key formulas.',
        'Finalize admit card documentation, valid government photo ID, and test day logistics.',
        'Research historical college cutoffs and opening-closing percentiles across Delhi University CSAS, BHU, and JNU portals.',
        'Formulate a comprehensive backup choice-list of colleges and multidisciplinary degree pathways.'
      ],
      recommendedStrategy: 'Peak performance readiness and preparation for Common Seat Allocation System (CSAS) counseling.'
    }
  ],

  examDayGuidelines: [
    'Arrive at the examination center at least 90 minutes before the scheduled reporting time to complete biometric verification.',
    'Carry a printed copy of the NTA Admit Card with the self-declaration undertaking duly filled and photo affixed.',
    'Carry one original valid government-issued photo ID (Aadhaar Card, Passport, Voter ID, Driving License, or School ID with photo).',
    'Carry one passport-size photograph identical to the uploaded registration photo for the attendance sheet.',
    'Electronic devices, mobile phones, smartwatches, Bluetooth devices, and calculators are strictly prohibited inside the center.',
    'For offline OMR sessions, use only a transparent ballpoint pen (black or blue) as instructed on the admit card.'
  ],

  faqs: [
    {
      question: 'Can candidates choose any domain subject regardless of their Class 12 stream?',
      answer: 'While NTA allows candidates to choose from 23 domain subjects (alongside 13 languages and 1 General Aptitude Test in the 37-subject CUET-UG structure), individual universities enforce strict domain eligibility criteria. For example, the University of Delhi (DU) strictly mandates that a candidate must appear in CUET only in those subjects that they have passed in their Class 12 board examination. Appearing in a subject not studied in Class 12 will lead to disqualification during DU CSAS counseling.'
    },
    {
      question: 'What is the marking scheme and time limit for CUET-UG domain papers?',
      answer: 'In CUET-UG, every correct response earns +5 marks, while an incorrect response incurs a negative marking penalty of -1 mark. Unattempted questions receive 0 marks. In recent NTA CBT cycles, every paper has 50 compulsory questions with a uniform duration of 60 minutes (maximum 250 marks per test paper; verify the current annual bulletin on cuet.nta.nic.in).'
    },
    {
      question: 'Is the General Aptitude Test (Section III) compulsory for all undergraduate courses?',
      answer: 'No. The General Aptitude Test is not universally compulsory. It is required only for specific courses such as Bachelor of Management Studies (BMS), Bachelor of Business Administration (Financial Investment Analysis - BBA-FIA), Bachelor of Business Economics (BBE), B.Voc programs, and general B.A. program combinations at specific universities. Traditional honors courses like B.Com (Hons), B.A. (Hons) English, or B.Sc. (Hons) Physics typically require only the language and domain combinations.'
    },
    {
      question: 'How does the University of Delhi (DU) calculate merit scores from CUET percentiles/normalized marks?',
      answer: 'Delhi University calculates aggregate merit scores by summing the normalized marks obtained in the relevant subject combination specified for each program. For instance, for B.Com (Hons), DU sums the normalized scores of 1 Language + Mathematics/Accountancy + 2 other domain subjects (e.g., 1000 marks total under 250-mark papers, or check current DU CSAS rules). Percentile ranks are not used directly; raw marks are normalized using the equipercentile method when examinations are held across multiple shifts.'
    },
    {
      question: 'How many subjects can a candidate select in CUET-UG?',
      answer: 'Candidates can choose up to 5 test papers across Languages, Domain Subjects, and the General Aptitude Test under recent NTA rules. Always verify exact subject limits and course combinations directly on cuet.nta.nic.in before submitting applications.'
    },
    {
      question: 'Is NCERT sufficient for scoring 100 percentile in CUET domain subjects?',
      answer: 'Yes. The CUET-UG domain subject syllabus is strictly aligned with the Class 12 NCERT curriculum. Thorough, conceptual mastery of every chapter, in-text box, illustration, and summary in the Class 12 NCERT textbook is the foundation for top marks. Practicing high-speed MCQ sets and previous year question papers is essential to master the 60-minute pace across 50 compulsory questions.'
    }
  ],

  relatedPlatformTools: [
          {
                "title": "CUET College Cutoff Predictor",
                "description": "Explore participating central universities and DU CSAS / CUET college cutoffs.",
                "href": "/colleges/predictor?exam=CUET",
                "ctaText": "Check CUET Odds"
          },
          {
                "title": "CUET Papers & Formats",
                "description": "Inspect previous CUET UG domain papers, language comprehension question patterns, and General Aptitude Test formats.",
                "href": "/papers/cuet",
                "ctaText": "Practice CUET Papers"
          },
          {
                "title": "Official Exam Calendar",
                "description": "Track official NTA notification cycles, subject combination submission deadlines, admit card windows, and university portal registrations.",
                "href": "/exam-calendar?category=management",
                "ctaText": "View Exam Calendar"
          },
          {
                "title": "CUET-PG 2027 Hub",
                "description": "Compare NTA postgraduate CUET-PG March 2027 CBT schedule and central university PG admissions.",
                "href": "/exams/cuet-pg",
                "ctaText": "View CUET-PG 2027"
          },
          {
                "title": "Student Guides & Strategy",
                "description": "Read expert breakdowns on stream selection after 10th, commerce options after 12th, and NIRF college rankings.",
                "href": "/guides/choose-stream-after-class-10",
                "ctaText": "Browse Guides"
          }
    ],

    directAnswerFacts: [
      { question: 'Have CUET-UG 2027 registration dates been released?', shortAnswer: 'Not yet. Monitor cuet.nta.nic.in and nta.ac.in for the 2027 registration window and subject shift timetable.' },
      { question: 'Is Class 12 NCERT enough for CUET-UG domains?', shortAnswer: 'Yes, CUET domain test questions map closely to the Class 12 NCERT syllabus; every paper runs 50 compulsory Qs (250 marks, +5/-1) in 60 minutes.' },
      { question: 'Does NTA allot DU colleges directly?', shortAnswer: 'No. After CUET-UG scores release, apply separately on university portals like DU CSAS, BHU CAP, or JNU.' }
    ],

    importantDates: {
        cycle: "2027 Cycle",
        checkedDate: "2026-12-09",
        officialUrl: "https://cuet.nta.nic.in/",
        sourceNote: "Last updated: 2026-12-09. Source: cuet.nta.nic.in and nta.ac.in. Official CUET (UG) 2027 registration dates and bulletin await NTA publication.",
        events: [
            {
                event: "Registration Open",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://cuet.nta.nic.in/",
                status: "not yet announced"
            },
            {
                event: "Registration Close",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://cuet.nta.nic.in/",
                status: "not yet announced"
            },
            {
                event: "Admit Card",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://cuet.nta.nic.in/",
                status: "not yet announced"
            },
            {
                event: "Exam Date",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://cuet.nta.nic.in/",
                status: "not yet announced"
            },
            {
                event: "Result",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://cuet.nta.nic.in/",
                status: "not yet announced"
            }
        ]
    },

    relatedExamSlugs: ['cuet-pg', 'clat', 'cbse-boards', 'jee-main']
},

  'clat': {
  slug: 'clat',
  name: 'CLAT',
  shortName: 'CLAT',
  officialTitle: 'Common Law Admission Test (Undergraduate)',
  conductingAuthority: 'Consortium of National Law Universities (Consortium of NLUs)',
  officialPortal: 'https://consortiumofnlus.ac.in',
  category: 'Law',
  tagline: 'CLAT 2027 UG law guide: 120-question passage pattern, Dec 6 test key status, +1/-0.25 marking, NLU passing cutoffs & strategy.',
  metaTitle: 'CLAT 2027: NLU Cutoffs, Pattern & Key Status | CareerPilot',
  metaDescription: 'CLAT 2027 UG law guide (26 NLUs): 120-question comprehension pattern, +1/-0.25 Consortium marking, Dec 6 test key status & NLU passing cutoffs.',
  primaryTargetKeyword: 'clat exam pattern and syllabus',
  lastUpdated: '2026-12-09',
  datePublished: '2026-11-20',

  overview: {
    purpose: 'The Common Law Admission Test (CLAT UG) is India’s centralized national entrance examination conducted annually by the Consortium of National Law Universities for admission into five-year integrated law programs across 26 NLUs. CLAT tests passage-based comprehension, legal reasoning, and analytical thinking rather than rote legal trivia.',
    admissionScope: [
      'The mandatory admissions test for 26 National Law Universities across India, including top-tier institutions: NLSIU Bengaluru, NALSAR Hyderabad, WBNUJS Kolkata, NLU Jodhpur, and GNLU Gandhinagar.',
      'Governs entry into integrated double-degree programs: B.A. LL.B. (Hons), B.B.A. LL.B. (Hons), B.Com. LL.B. (Hons), B.Sc. LL.B. (Hons), and B.S.W. LL.B. (Hons).',
      'Grants admission into over 3,200 prestigious undergraduate seats, leading directly to top corporate law firms, litigation chambers, public policy think tanks, and judicial clerkships.',
      'Recognized and accepted by over 60 affiliated private law institutions, corporate recruitment boards, and public sector undertakings.'
    ],
    keyStats: [
      { label: 'Conducting Body', value: 'Consortium of National Law Universities' },
      { label: 'Exam Mode', value: 'Offline Pen & Paper (OMR Sheet)' },
      { label: 'Total Questions', value: '120 Passage-Based Questions' },
      { label: 'Total Marks', value: '120 Marks' },
      { label: 'Duration', value: '2 Hours (120 Minutes)' },
      { label: 'Marking Rule', value: '+1.00 for Correct, -0.25 for Incorrect' }
    ],
    detailedDescription: [
      'CLAT UG underwent a landmark structural reform in 2020, shifting entirely from rote legal memory and isolated trivia to an immersive reading comprehension format. Every section (with the partial exception of Quantitative Techniques) is built around 450-word passages derived from contemporary journalism, judicial treatises, philosophical texts, and policy debates.',
      'With the total question count reduced to 120 questions for 120 minutes, CLAT tests cognitive stamina, processing speed, and analytical precision under intense time pressure. A candidate must process nearly 15,000 words of complex prose while maintaining zero-error reasoning across legal, logical, and linguistic domains.'
    ]
  },

  pattern: {
    mode: 'Offline Pen-and-Paper Examination using Optical Mark Recognition (OMR) Answer Sheets',
    duration: '2 Hours (120 Minutes, from 2:00 PM to 4:00 PM IST)',
    totalMarks: 120,
    totalQuestions: '120 Objective Multiple-Choice Questions based on 450-Word Passages',
    markingScheme: {
      correct: '+1 mark for every correct response',
      incorrect: '-0.25 mark deduction for every incorrect response (25% Negative Marking)',
      unattempted: '0 marks (no deduction for unattempted questions)'
    },
    mediumOfPaper: 'English only',
    sections: [
      {
        subject: 'English Language',
        sectionA: 'Passages (~450 words) from contemporary/historical non-fiction & literary works',
        sectionB: 'Comprehension, author arguments, contextual vocabulary & grammatical inferences',
        totalMarks: 24
      },
      {
        subject: 'Current Affairs & General Knowledge',
        sectionA: 'Passages (~450 words) drawn from news, policy reports & international treaties',
        sectionB: 'Historical context, constitutional developments, scientific advances & global affairs',
        totalMarks: 28
      },
      {
        subject: 'Legal Reasoning',
        sectionA: 'Passages (~450 words) on contracts, torts, criminal law & constitutional principles',
        sectionB: 'Fact-scenario application: applying stated rules without external legal assumptions',
        totalMarks: 32
      },
      {
        subject: 'Logical Reasoning',
        sectionA: 'Passages (300–450 words) setting up arguments, premises & propositions',
        sectionB: 'Critical reasoning: assumptions, strengthening/weakening arguments, fallacies & inferences',
        totalMarks: 24
      },
      {
        subject: 'Quantitative Techniques',
        sectionA: 'Caselets, narrative passages, graphical charts & data tables',
        sectionB: 'Grade 10 mathematics: percentages, ratios, data interpretation & commercial math',
        totalMarks: 12
      }
    ],
    patternHighlights: [
      'Every question is derived directly from a 300 to 450-word context passage.',
      'Legal Reasoning tests the application of stated principles, NOT prior legal knowledge.',
      'Negative marking is strictly 0.25 marks per wrong answer; intelligent elimination is critical.',
      'The exam is conducted simultaneously across 130+ national centers in offline OMR format.',
      'Top NLUs (NLSIU Bengaluru, NALSAR, WBNUJS) typically require scores above 90–95 out of 120 marks.'
    ]
  },

  eligibility: {
    ageLimit: 'No upper age limit for appearing in CLAT UG (as established by the Supreme Court of India).',
    qualifyingExam: 'Successful completion of 10+2 higher secondary examination or its equivalent from any recognized central or state board. Candidates appearing in their 10+2 final exams in the exam year are eligible on a provisional basis.',
    compulsorySubjects: [
      'No specific stream or subject mandate: students from Science, Commerce, and Humanities are equally eligible.',
      'Must have studied English as a subject in the qualifying examination.'
    ],
    minimumMarks: 'Minimum 45% aggregate marks in 10+2 for General, OBC, PwD, NRI, PIO, and OCI categories; minimum 40% aggregate marks for SC and ST candidates.',
    attemptLimit: 'No restriction on the number of attempts.',
    reservationRules: [
      'Statutory central reservations: 15% SC, 7.5% ST, 27% OBC-NCL, 10% EWS, and 5% PwD (horizontal).',
      'State Domicile Quotas: Participating NLUs reserve 25% to 50% of their seats for permanent residents of their respective host states.',
      'Special reservations: Wards of defense personnel, women reservation (horizontal), and NRI/Foreign sponsored seats.'
    ],
    detailedNotes: [
      'Domicile certificates must be obtained from competent state revenue authorities in accordance with each participating NLU’s admission brochure.',
      'Seat allocation is conducted strictly through centralized online counseling administered by the Consortium.'
    ]
  },

  highYieldTopics: [
    {
      subject: 'Legal Reasoning',
      weightage: 'Highest weightage section (~25% of paper); decisive for top NLU rankings',
      summary: 'Passage-driven application of statutory and common-law principles to realistic fact patterns.',
      chapters: [
        { name: 'Law of Torts', focusAreas: 'Negligence, strict and absolute liability, vicarious liability, nuisance, defamation, volenti non fit injuria' },
        { name: 'Law of Contracts', focusAreas: 'Offer and acceptance, consideration, free consent, coercion, undue influence, breach of contract, liquidated damages' },
        { name: 'Criminal Law (BNS / IPC)', focusAreas: 'General exceptions, mens rea, culpable homicide vs murder, theft, extortion, criminal misappropriation, abetment' },
        { name: 'Constitutional Law', focusAreas: 'Fundamental Rights (Articles 14, 19, 21), judicial review, basic structure doctrine, emergency provisions, federalism' }
      ]
    },
    {
      subject: 'Current Affairs & General Knowledge',
      weightage: 'Fastest scoring section (~25% of paper); high return on invested time',
      summary: 'Passage-based questions evaluating awareness of national and global socio-political developments.',
      chapters: [
        { name: 'National Affairs', focusAreas: 'Supreme Court constitutional rulings, landmark parliamentary statutes, election reforms, welfare schemes' },
        { name: 'International Affairs', focusAreas: 'United Nations conventions, bilateral summits, international court decisions, multilateral treaties' },
        { name: 'Legal Developments', focusAreas: 'Chief Justice tenures, Law Commission reports, data privacy legislation, environmental tribunals' }
      ]
    },
    {
      subject: 'English & Logical Reasoning',
      weightage: 'Core critical aptitude sections (~40% of paper); tests reading efficiency',
      summary: 'Critical reasoning, inference deduction, and passage-level comprehension under strict time constraints.',
      chapters: [
        { name: 'Critical Reasoning', focusAreas: 'Identifying unstated assumptions, strengthening/weakening arguments, flaw in reasoning, paradox resolution' },
        { name: 'Reading Comprehension', focusAreas: 'Central thesis extraction, tone of author, contextual vocabulary, inference vs explicit fact' }
      ]
    },
    {
      subject: 'Quantitative Techniques',
      weightage: '10% of paper (12 questions); frequently acts as the rank differentiator for NLSIU Bengaluru',
      summary: 'Passage and caselet-based data interpretation based on Class 10 mathematics.',
      chapters: [
        { name: 'Data Interpretation', focusAreas: 'Caselet conversion into tables, graphical charts, ratio and percentage calculations' },
        { name: 'Commercial Arithmetic', focusAreas: 'Profit, loss, discount, simple and compound interest, partnership shares, averages' }
      ]
    }
  ],

  preparationRoadmap: [
    {
      phase: 'Stage 1: Reading Stamina & Legal Frameworks',
      timeline: 'Months 1–3',
      milestones: [
        'Cultivate a daily reading habit of minimum 60 minutes spanning national editorials, legal portals (LiveLaw/Bar & Bench), and non-fiction.',
        'Study fundamental frameworks of Indian law: Law of Torts, Indian Contract Act, Criminal Law (BNS/IPC), and Constitutional Law.',
        'Master the mechanics of Critical Reasoning: identifying premises, conclusions, unstated assumptions, and logical fallacies.',
        'Maintain a monthly categorized Current Affairs compendium covering national, international, and legal news.'
      ],
      recommendedStrategy: 'Build reading speed (aim for 300+ words per minute) while developing zero-assumptions legal reasoning.'
    },
    {
      phase: 'Stage 2: Sectional Mastery & Zero-Assumptions Application',
      timeline: 'Months 4–6',
      milestones: [
        'Solve 5 passage-based Legal Reasoning sets daily, training to strictly obey stated principles even if they contradict real-world law.',
        'Practice timed 25-minute sectional drills for English Language and Logical Reasoning.',
        'Solve 3 Caselet Data Interpretation sets weekly to build speed and accuracy on the 10–12 Quantitative Techniques questions.',
        'Review monthly GK roundups with reverse question formulation to retain static background facts.'
      ],
      recommendedStrategy: 'Strictly adhere to passage boundaries: never import external legal knowledge into legal reasoning questions.'
    },
    {
      phase: 'Stage 3: Full-Length OMR Mocks & Time Strategy',
      timeline: 'Months 7–9',
      milestones: [
        'Take 2 full-length CLAT mocks weekly strictly between 2:00 PM and 4:00 PM to align your circadian rhythm with the official test schedule.',
        'Incorporate OMR bubbling time into your strategy: allocate 5 to 7 minutes strictly for sheet bubbling.',
        'Establish an optimal section attempt sequence (e.g., GK -> English -> Legal -> Logic -> Quant) based on personal speed strengths.',
        'Maintain an error log tracking every mistake: classify errors into misread premise, time panic, negative marking gamble, or knowledge gap.'
      ],
      recommendedStrategy: 'Transition to full 120-minute pen-and-paper mock simulations with authentic OMR sheet bubbling.'
    },
    {
      phase: 'Stage 4: Tapering, Accuracy Lockdown & Test-Day Composure',
      timeline: 'Final Month',
      milestones: [
        'Cease taking new mock tests 5 days before the examination to prevent burnout and preserve confidence.',
        'Review the last 12 months of legal developments, Chief Justice appointments, and constitutional bench judgments.',
        'Strictly enforce negative marking discipline: never guess on questions where you cannot eliminate at least 2 incorrect options.',
        'Prepare your official Consortium admit card, black/blue ballpoint pens, valid photo ID, and transparent water bottle.'
      ],
      recommendedStrategy: 'Eliminate unforced negative marking errors and consolidate legal and current affairs dossiers.'
    }
  ],

  examDayGuidelines: [
    'Report to the allotted test center by 1:00 PM (one hour before the 2:00 PM examination commencement).',
    'Carry a printed copy of the CLAT Admit Card and one original government-issued photo ID.',
    'Bring at least two black or blue ballpoint pens for marking the OMR response sheet.',
    'Electronic watches, digital bands, calculators, mobile phones, and bags are strictly prohibited inside the hall.',
    'Do not fold, tear, or mutilate the OMR sheet; ensure the OMR response circles are darkened completely.'
  ],

  faqs: [
    {
      question: 'Does CLAT require prior legal knowledge or rote memorization of Indian law sections?',
      answer: 'No. Since the comprehensive pattern reform in 2020, CLAT UG does not test prior legal knowledge or memorization of Indian Penal Code / Bharatiya Nyaya Sanhita section numbers or case citations. The Legal Reasoning section provides self-contained passages outlining specific legal principles and factual scenarios. Candidates are required to apply strictly the stated principle to the given facts, acting as an analytical judge rather than an encyclopedic lawyer.'
    },
    {
      question: 'What is the updated question count and duration for CLAT UG?',
      answer: 'The Consortium of National Law Universities reduced the question count from 150 to 120 questions, while keeping the total duration unchanged at 2 hours (120 minutes). This change provides students with approximately 1 minute per passage-based question, emphasizing deep reading comprehension, critical analysis, and reduced physical fatigue during the exam.'
    },
    {
      question: 'How does negative marking work in CLAT, and what is the optimal attempt strategy?',
      answer: 'In CLAT UG, every correct answer awards +1.00 mark, while an incorrect response deducts -0.25 marks. Unattempted questions carry zero penalty. Because the negative marking penalty is exactly 25% of the positive mark, statistical probability dictates that if you can confidently eliminate two out of four options, attempting the question yields a positive expected value over a 120-question paper. Blind guessing without elimination must be strictly avoided.'
    },
    {
      question: 'Is there an upper age limit to appear for CLAT?',
      answer: 'No. Following directives from the Supreme Court of India, the Consortium of NLUs removed all upper age barriers for CLAT UG. Any candidate who has completed or is appearing for their Class 12 board examination with the required minimum marks is eligible to sit for the exam, regardless of age.'
    },
    {
      question: 'What is the difference between NLSIU Bengaluru, NALSAR, and other NLUs in cutoff closing ranks?',
      answer: 'National Law School of India University (NLSIU) Bengaluru is India’s tier-1 flagship law institution, with General Category opening and closing ranks typically falling within the top 80 to 110 All India Ranks. NALSAR Hyderabad and WBNUJS Kolkata generally close between ranks 150 and 260. Other top-tier institutions (NLU Jodhpur, GNLU Gandhinagar, and NLIU Bhopal) typically close within the top 400 to 500 ranks.'
    },
    {
      question: 'Does NLU Delhi accept CLAT scores for BA LLB admission?',
      answer: 'No. National Law University Delhi (NLU Delhi) is not a member of the Consortium of NLUs and does not accept CLAT scores. NLU Delhi conducts its own independent national entrance examination called the All India Law Entrance Test (AILET) for admission to its five-year B.A. LL.B. (Hons) and LL.M. programs.'
    }
  ],

  relatedPlatformTools: [
      {
        title: 'Commercial Lawyer Career Roadmap',
        description: 'CLAT to NLU to Big Law — complete commercial lawyer career pathway in India.',
        href: '/careers/commercial-lawyer',
        ctaText: 'Read Commercial Lawyer Roadmap'
      },
      {
        title: 'NLU Rank Predictor (CLAT)',
        description: 'Estimate closing rank bands across 26 National Law Universities.',
        href: '/colleges/predictor?exam=CLAT',
        ctaText: 'Predict NLU Odds'
      },
      {
        title: 'AILET 2027 (NLU Delhi)',
        description: 'Exclusive NLU Delhi 150-MCQ law entrance scheduled December 13, 2026.',
        href: '/exams/ailet',
        ctaText: 'View AILET 2027 Guide'
      },
          {
                "title": "CLAT Papers & Legal Reasoning",
                "description": "Inspect previous CLAT passage-based comprehension question structures, legal reasoning scenarios, and logical reasoning sets.",
                "href": "/papers/clat",
                "ctaText": "Practice CLAT Papers"
          },
          {
                "title": "Official Exam Calendar",
                "description": "Track official Consortium of NLUs registration timelines, admit card release dates, examination schedule, and counseling allotment rounds.",
                "href": "/exam-calendar?category=law",
                "ctaText": "View Exam Calendar"
          },
          {
                "title": "NLU & Law Colleges",
                "description": "Search AISHE-listed law schools and National Law Universities nationwide.",
                "href": "/colleges",
                "ctaText": "Explore Law Schools"
          },
          {
                "title": "Student Guides & Strategy",
                "description": "Read expert breakdowns on legal careers, choosing the right law school, and building professional internship profiles.",
                "href": "/guides/how-to-choose-college-india",
                "ctaText": "Browse Guides"
          }
    ],

    importantDates: {
        cycle: "2027 Cycle",
        checkedDate: "2026-12-09",
        officialUrl: "https://consortiumofnlus.ac.in/clat-2027/",
        sourceNote: "Last updated: 2026-12-09. Source: consortiumofnlus.ac.in confirms CLAT 2027 examination concluded Dec 6, 2026 with Provisional Answer Key & objection window active Dec 9–11, 2026; results & NLU counselling await release.",
        events: [
            {
                event: "Registration Open",
                date: "3 August 2026",
                officialUrl: "https://consortiumofnlus.ac.in/clat-2027/",
                status: "confirmed"
            },
            {
                event: "Registration Close",
                date: "7 November 2026 (11:59 PM; extended from 31 October 2026)",
                officialUrl: "https://s3.ap-south-1.amazonaws.com/files2027.consortiumofnlus.ac.in/sites/consortiumofnlus.ac.in/entity-uploads/notification/attachment/Attachment_5c49ad36f90646cea16f1538fc7359d0_29301.pdf",
                status: "confirmed"
            },
            {
                event: "Admit Card",
                date: "21 November 2026 (10:00 AM) to 6 December 2026 (1:30 PM)",
                officialUrl: "https://s3.ap-south-1.amazonaws.com/files2027.consortiumofnlus.ac.in/sites/consortiumofnlus.ac.in/entity-uploads/notification/attachment/Attachment_c257b3f8ebd4418cb494aac198f3ef42_54157.pdf",
                status: "confirmed"
            },
            {
                event: "Exam Date & Provisional Answer Key",
                date: "Exam held 6 December 2026 | Provisional Key & Objection Window: 9–11 December 2026",
                officialUrl: "https://consortiumofnlus.ac.in/clat-2027/",
                status: "confirmed"
            },
            {
                event: "Result & Counselling",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://consortiumofnlus.ac.in/clat-2027/",
                status: "not yet announced"
            }
        ]
    },

    relatedExamSlugs: ['cuet-ug', 'ailet', 'upsc-cse', 'xat']
},

  'bitsat': {
  slug: 'bitsat',
  name: 'BITSAT',
  shortName: 'BITSAT',
  officialTitle: 'BITS Admission Test',
  conductingAuthority: 'Birla Institute of Technology and Science (BITS Pilani)',
  officialPortal: 'https://www.bits-pilani.ac.in/admissions/',
  category: 'Engineering',
  tagline: 'BITSAT 2027 & 2028 guide: 130-question CBT, 12 bonus questions, +3/-1 negative marking, 75% PCM eligibility, and Pilani/Goa/Hyderabad cutoffs.',
  metaTitle: 'BITSAT 2027: +3/-1 Marking, Pattern & Cutoffs | CareerPilot',
  metaDescription: 'BITSAT 2027 guide (Pilani, Goa, Hyderabad): 130-Q CBT (+12 bonus questions), +3/-1 marking, 75% PCM rule, syllabus & 2028 early plan.',
  primaryTargetKeyword: 'bitsat exam pattern and syllabus',
  lastUpdated: '2026-12-09',
  datePublished: '2026-11-20',

  overview: {
    purpose: 'The BITS Admission Test (BITSAT) is a national computer-based entrance examination conducted by BITS Pilani (an Institution of Eminence) for integrated B.E., M.Sc., and B.Pharm programs across its Pilani, Goa, and Hyderabad campuses under a strictly merit-based admission policy with zero reservations (verify current-year dates & pattern on bitsadmission.com).',
    admissionScope: [
      'The exclusive admission gateway for Bachelor of Engineering (B.E. Hons) programs across all three Indian campuses of BITS: Pilani Campus, K.K. Birla Goa Campus, and Hyderabad Campus.',
      'Governs entry into flagship engineering disciplines including Computer Science (CSE), Electrical & Electronics (EEE), Electronics & Communication (ECE), Mechanical, and Chemical Engineering.',
      'Offers flexible dual-degree programs (M.Sc. in Physics, Chemistry, Mathematics, Biological Sciences, or Economics combined with a second B.E. degree based on first-year CGPA).',
      'Provides entry to Bachelor of Pharmacy (B.Pharm) programs for PCB/PCM candidates with world-class laboratory infrastructure and industry Practice School internships.'
    ],
    keyStats: [
      { label: 'Conducting Body', value: 'BITS Pilani (Institution of Eminence)' },
      { label: 'Exam Mode', value: 'Computer Based Test (CBT)' },
      { label: 'Total Questions', value: '130 Questions (+12 Extra Bonus Questions)' },
      { label: 'Total Marks', value: '390 Marks (+36 Potential Bonus Marks)' },
      { label: 'Duration', value: '3 Hours (180 Minutes, No Sectional Timers)' },
      { label: 'Marking Rule', value: '+3 for Correct, -1 for Incorrect' }
    ],
    detailedDescription: [
      'BITSAT is distinguished among Indian engineering entrance examinations by its speed-first testing format and absence of sectional time restrictions. While JEE Advanced demands deep multi-step mathematical derivations, BITSAT evaluates rapid problem-solving fluency across 130 questions in 180 minutes—providing candidates just 83 seconds per question.',
      'A signature feature of BITSAT is the 12 Extra Bonus Questions. Candidates who successfully answer all 130 questions before the 3-hour timer expires can unlock 12 additional questions (36 marks). However, this unlock is a high-stakes decision: once bonus questions are initiated, the testing system strictly locks the regular 130 questions, preventing any future revisions.'
    ]
  },

  pattern: {
    mode: 'Online Computer Based Test (CBT) with instantaneous score reporting upon submission',
    duration: '3 Hours (180 Minutes) without any sectional time limits',
    totalMarks: 390,
    totalQuestions: '130 Questions total (+12 Extra Bonus Questions unlocked after completing regular questions)',
    markingScheme: {
      correct: '+3 marks for every correct answer',
      incorrect: '-1 mark deduction for every incorrect answer (Negative Marking)',
      unattempted: '0 marks (no penalty for unanswered questions)'
    },
    mediumOfPaper: 'English only',
    sections: [
      {
        subject: 'Part I: Physics',
        sectionA: '30 Questions covering Class 11 and 12 NCERT Physics',
        sectionB: 'Formula applications in mechanics, electrodynamics, optics & modern physics',
        totalMarks: 90
      },
      {
        subject: 'Part II: Chemistry',
        sectionA: '30 Questions covering Physical, Organic and Inorganic Chemistry',
        sectionB: 'Rapid factual recall and stoichiometry numericals',
        totalMarks: 90
      },
      {
        subject: 'Part III: English & Logical Reasoning',
        sectionA: 'English Proficiency (10 Questions): Grammar, vocabulary, sentence completion',
        sectionB: 'Logical Reasoning (20 Questions): Patterns, analogies, syllogisms & spatial puzzles',
        totalMarks: 90
      },
      {
        subject: 'Part IV: Mathematics (or Biology for B.Pharm)',
        sectionA: '40 Questions covering Calculus, Coordinate Geometry, Algebra & Vectors',
        sectionB: 'Calculations, algebraic shortcuts & geometry visualization',
        totalMarks: 120
      }
    ],
    patternHighlights: [
      'No sectional timers: candidates can navigate between all parts freely.',
      'Unlocking the 12 Bonus Questions requires answering all 130 regular questions first.',
      'Score card with raw marks is displayed on the screen immediately after submitting the test.',
      'Conducted in two distinct sessions (see Important dates below for current cycle status); higher score is utilized for counseling.',
      'Admission to flagship Pilani CSE typically requires 325+ marks out of 390.'
    ]
  },

  eligibility: {
    ageLimit: 'No calendar age limit. Strictly determined by Class 12 passing year.',
    qualifyingExam: 'Successful completion of 10+2 higher secondary examination or its equivalent from a recognized central or state board with Physics, Chemistry, and Mathematics (or Biology for B.Pharm applicants), with adequate proficiency in English.',
    compulsorySubjects: [
      'Physics, Chemistry, and Mathematics (compulsory for all B.E. programs).',
      'Physics, Chemistry, and Biology (or Mathematics) for B.Pharm applicants.',
      'Adequate English proficiency.'
    ],
    minimumMarks: 'Minimum 75% aggregate marks in PCM (or PCB for B.Pharm) in the Class 12 board examination. In addition, candidates must score at least 60% marks in each individual subject (Physics, Chemistry, and Math/Bio separately).',
    attemptLimit: 'Maximum 2 consecutive years: only candidates appearing in Class 12 in the exam year or who passed in the immediately preceding year are eligible.',
    reservationRules: [
      'BITS Pilani enforces a strictly merit-based admission policy with ZERO reservation quotas for SC, ST, OBC, or EWS categories across all programs.',
      'Board Toppers Scheme: All-India Rank 1 holders in their respective central or state board examinations (science stream) qualify for direct admission consideration under the official BITS Board Toppers Scheme (subject to BITS Pilani First Degree eligibility rules).'
    ],
    detailedNotes: [
      'The 75% aggregate PCM board requirement is strictly audited during counseling document verification; no relaxations are granted for any category.',
      'Improvement examination marks are accepted only if the candidate re-appears for all subjects of the Class 12 board examination.'
    ]
  },

  highYieldTopics: [
    {
      subject: 'Mathematics',
      weightage: 'Largest single subject (40 questions, 120 marks); decisive for BITS Pilani CSE cutoff',
      summary: 'High-speed problem-solving across calculus, coordinate geometry, and vectors.',
      chapters: [
        { name: 'Calculus', focusAreas: 'Limits, continuity, applications of derivatives (tangents, maxima/minima), definite integrals, area under curves, differential equations' },
        { name: 'Coordinate Geometry', focusAreas: 'Straight lines, circles, parabola, ellipse, hyperbola (standard equations, tangents, focal properties)' },
        { name: 'Algebra', focusAreas: 'Quadratic equations, complex numbers, progressions (AP/GP), matrices, determinants, binomial theorem, probability' },
        { name: 'Vectors & 3D Geometry', focusAreas: 'Dot and cross products, shortest distance between skew lines, intersection of planes and lines' }
      ]
    },
    {
      subject: 'Physics',
      weightage: '30 questions (90 marks); speed-oriented numericals and conceptual assertions',
      summary: 'Covers mechanics, electrodynamics, optics, and thermodynamics with direct formula recall.',
      chapters: [
        { name: 'Mechanics', focusAreas: 'Kinematics, Newton laws, work-energy theorem, center of mass, rotational dynamics, gravitation' },
        { name: 'Electrodynamics', focusAreas: 'Coulomb law, electric field/potential, Gauss law, capacitors, current electricity, magnetic effects, EMI & AC' },
        { name: 'Optics & Modern Physics', focusAreas: 'Ray optics, wave optics (interference/diffraction), photoelectric effect, Bohr model, de Broglie wavelength' }
      ]
    },
    {
      subject: 'Chemistry',
      weightage: '30 questions (90 marks); rapid scoring section requiring under 30 minutes',
      summary: 'Direct NCERT textbook coverage across physical stoichiometry, organic mechanisms, and inorganic trends.',
      chapters: [
        { name: 'Physical Chemistry', focusAreas: 'Mole concept, chemical equilibrium, electrochemistry, chemical kinetics, solutions and colligative properties' },
        { name: 'Organic Chemistry', focusAreas: 'Reaction mechanisms, hydrocarbons, haloalkanes, alcohols, aldehydes, ketones, carboxylic acids, amines, biomolecules' },
        { name: 'Inorganic Chemistry', focusAreas: 'Periodic trends, chemical bonding, coordination compounds, p-block, d-block and f-block elements' }
      ]
    },
    {
      subject: 'English Proficiency & Logical Reasoning',
      weightage: '30 questions (90 marks); unique section often determining campus branch allocations',
      summary: 'Verbal aptitude and logical deduction testing linguistic precision and pattern detection.',
      chapters: [
        { name: 'English Proficiency', focusAreas: 'Reading comprehension, synonyms, antonyms, sentence completion, spotting errors, idioms and phrases' },
        { name: 'Logical Reasoning', focusAreas: 'Series completion, analogies, classification, blood relations, seating arrangement, coding-decoding, figure completion' }
      ]
    }
  ],

  preparationRoadmap: [
    {
      phase: 'Stage 1: Syllabus Synchronization & Speed Arithmetic',
      timeline: 'Months 1–3',
      milestones: [
        'Master formula memorization across Physics, Chemistry, and Mathematics so standard formulas can be recalled instantly without derivation.',
        'Practice mental calculations, tables up to 30, square roots, and algebraic approximations to minimize scratchpad calculation time.',
        'Begin daily 20-minute practice drills on English vocabulary (Word Power Made Easy) and analytical reasoning puzzles.',
        'Ensure Class 12 board preparation meets the mandatory 75% PCM aggregate and 60% per-subject threshold.'
      ],
      recommendedStrategy: 'Focus on rapid calculation fluency and direct formula recall without deriving results from first principles.'
    },
    {
      phase: 'Stage 2: Question Volume & Accuracy Refinement',
      timeline: 'Months 4–5',
      milestones: [
        'Solve minimum 100 mixed MCQs daily, timing each question to average 60 to 75 seconds.',
        'Review NCERT Chemistry line-by-line, highlighting inorganic trends and organic reaction reagents.',
        'Take topic-wise timed tests for English and Logical Reasoning to aim for 25+ correct out of 30 questions.',
        'Develop an attempt strategy: solve Chemistry in 25–30 minutes, English/Logic in 20 minutes, Physics in 45 minutes, and Math in 65 minutes.'
      ],
      recommendedStrategy: 'High-volume problem solving under strict countdown timers to adapt to the 83-seconds-per-question pace.'
    },
    {
      phase: 'Stage 3: CBT Platform Mocks & Bonus Question Decision Trees',
      timeline: 'Months 6–7',
      milestones: [
        'Take 15 to 20 full-length 3-hour computer-based mock examinations on authentic simulation platforms.',
        'Formulate a strict decision rule for the 12 Extra Bonus Questions: only attempt bonus questions if all 130 regular questions are finished with at least 20 minutes remaining and unattempted/doubtful questions are fewer than 5.',
        'Analyze mock test score reports to identify negative marking leakages and reduce unforced errors to under 8 questions per test.',
        'Register for both Session 1 and Session 2 to maximize examination day odds.'
      ],
      recommendedStrategy: 'Simulate the exact computer-based testing interface and establish clear bonus question decision rules.'
    },
    {
      phase: 'Stage 4: Revision Tapering & Test-Day Peak',
      timeline: 'Final Month',
      milestones: [
        'Review comprehensive formula handbooks and inorganic chemistry exception tables daily.',
        'Get accustomed to solving problems on plain scratch paper with a ballpoint pen as provided in BITS test centers.',
        'Ensure full rest and mental relaxation two days prior to test day to maximize cognitive speed and concentration.',
        'Bring the official printed BITSAT hall ticket, original government photo ID, and passport photographs to the exam center.'
      ],
      recommendedStrategy: 'Consolidate formula sheets, review error notebooks, and maintain psychological composure.'
    }
  ],

  examDayGuidelines: [
    'Report to the test center at least 60 minutes before the scheduled batch commencement for biometric registration.',
    'Carry a printed copy of the BITSAT Hall Ticket with a recent photograph pasted in the designated space.',
    'Carry one original valid government photo ID (Aadhaar Card, Passport, Voter ID, Driving License).',
    'Pen/pencil is allowed for rough work; blank scratch sheets will be provided inside the computer lab.',
    'Calculators, digital watches, mobile phones, bags, and electronic communication devices are strictly banned.'
  ],

  faqs: [
    {
      question: 'What is the 75% board marks eligibility criterion for BITSAT?',
      answer: 'To be eligible for admission to BITS Pilani, Goa, or Hyderabad campuses, candidates must secure at least 75% aggregate marks in Physics, Chemistry, and Mathematics (PCM) or Physics, Chemistry, and Biology (PCB for B.Pharm) in their Class 12 board examination. In addition, candidates must score a minimum of 60% marks in each individual subject (Physics, Chemistry, and Mathematics/Biology separately). Even if a candidate secures a 350+ score in BITSAT, failing to meet this board criterion results in immediate disqualification.'
    },
    {
      question: 'How do the 12 bonus questions work in BITSAT, and what is the risk involved?',
      answer: 'In BITSAT, if a candidate completes and submits answers to all 130 regular questions within the 3-hour duration, they unlock an exclusive set of 12 additional bonus questions (3 Physics, 3 Chemistry, 3 Mathematics/Biology, and 3 Logical Reasoning). Each bonus question carries +3 marks with a -1 penalty. However, once the candidate opts to unlock the bonus questions, they CANNOT return to or edit any of the previous 130 questions. Therefore, candidates should only unlock bonus questions if they are confident in their earlier answers and have at least 15 to 20 minutes remaining.'
    },
    {
      question: 'Are there sectional time limits or negative markings in BITSAT?',
      answer: 'No, BITSAT has NO sectional time limits. Candidates are free to distribute their 180 minutes across Physics, Chemistry, English/Logic, and Mathematics in any order and can switch between sections at will. However, negative marking is strictly enforced: every correct answer awards +3 marks, while each incorrect answer deducts -1 mark. Unattempted questions carry zero penalty.'
    },
    {
      question: 'Does BITS Pilani offer reservations for SC, ST, or OBC categories?',
      answer: 'No. BITS Pilani enforces a strictly merit-based admission policy with ZERO reservation quotas for SC, ST, OBC, or EWS categories across all its programs. The only special category is the Board Toppers scheme, wherein candidates who achieve All-India Rank 1 in their respective Central or State Board examinations in the science stream receive direct admission into the program of their choice, irrespective of their BITSAT score.'
    },
    {
      question: 'Can a candidate appear in both Session 1 and Session 2 of BITSAT?',
      answer: 'Yes. BITS Pilani conducts BITSAT in two separate sessions. Official BITSAT 2027 session dates have not yet been announced on the BITS Pilani First Degree admissions portal (AY 2026-2027 admissions have concluded). Candidates may choose to appear in Session 1, Session 2, or both sessions, with the higher score considered for merit and admission counseling.'
    },
    {
      question: 'What is the historical BITS Pilani Computer Science cutoff score?',
      answer: 'Historically, out of a total maximum score of 390 marks, securing Computer Science and Engineering (CSE) at the flagship Pilani campus typically requires a score between 325 and 335 marks. CSE at BITS Goa Campus generally closes around 295 to 305 marks, while CSE at BITS Hyderabad Campus typically closes around 285 to 295 marks. Core engineering branches (Electrical, Mechanical) across the campuses generally range from 240 to 280 marks.'
    }
  ],

  relatedPlatformTools: [
          {
                "title": "JEE / Engineering Papers",
                "description": "Inspect BITSAT CBT 130-question structures, Logical Reasoning & English formats, and 12-bonus question speed dynamics.",
                "href": "/papers/jee",
                "ctaText": "Practice Engineering Papers"
          },
          {
                "title": "Official Exam Calendar",
                "description": "Track official BITSAT Session 1 and Session 2 application deadlines, slot booking schedules, test dates, and iteration counseling rounds.",
                "href": "/exam-calendar?category=engineering",
                "ctaText": "View Exam Calendar"
          },
          {
                "title": "VITEEE 2027 Comparison",
                "description": "Explore VITEEE 2027 B.Tech applications, April–May window & CBT structure.",
                "href": "/exams/viteee",
                "ctaText": "View VITEEE 2027"
          },
          {
                "title": "Student Guides & Strategy",
                "description": "Read expert breakdowns on choosing engineering colleges in India, NIRF ranking realities, and campus placements.",
                "href": "/guides/how-to-choose-college-india",
                "ctaText": "Browse Guides"
          }
    ],

    importantDates: {
        cycle: "2027 Cycle",
        checkedDate: "2026-12-09",
        officialUrl: "https://www.bits-pilani.ac.in/admissions/",
        sourceNote: "Last updated: 2026-12-09. Source: bits-pilani.ac.in/admissions/ (AY 2027-2028 dates not yet officially published; legacy bitsadmission.com redirect host timed out during Dec 9 verification). Class 11 students targeting 2028 should benchmark the same 130-Q + 12 bonus NCERT syllabus.",
        events: [
            {
                event: "Registration Open",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://www.bits-pilani.ac.in/admissions/",
                status: "not yet announced"
            },
            {
                event: "Registration Close",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://www.bits-pilani.ac.in/admissions/",
                status: "not yet announced"
            },
            {
                event: "Admit Card",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://www.bits-pilani.ac.in/admissions/",
                status: "not yet announced"
            },
            {
                event: "Exam Date",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://www.bits-pilani.ac.in/admissions/",
                status: "not yet announced"
            },
            {
                event: "Result",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://www.bits-pilani.ac.in/admissions/",
                status: "not yet announced"
            }
        ]
    },

    relatedExamSlugs: ['jee-main', 'jee-advanced', 'viteee', 'mht-cet', 'comedk']
},

  'wbjee': {
  slug: 'wbjee',
  name: 'WBJEE',
  shortName: 'WBJEE',
  officialTitle: 'West Bengal Joint Entrance Examination',
  conductingAuthority: 'West Bengal Joint Entrance Examinations Board (WBJEEB)',
  officialPortal: 'https://wbjeeb.nic.in',
  category: 'State Engineering',
  tagline: 'WBJEE 2027 guide: 200-mark Paper I & II total marks structure, Category 1/2/3 marking, Jadavpur University cutoffs, domicile rules & roadmap.',
  metaTitle: 'WBJEE 2027: Pattern, 200 Marks & JU Cutoffs | CareerPilot',
  metaDescription: 'WBJEE 2027 engineering guide: 200-mark (Math 100 + Phy/Chem 100) Category 1/2/3 marking, Jadavpur University cutoffs & domicile norms.',
  primaryTargetKeyword: 'wbjee exam pattern and syllabus',
  lastUpdated: '2026-12-09',
  datePublished: '2026-11-20',

  overview: {
    purpose: 'The West Bengal Joint Entrance Examination (WBJEE) is an annual state-level entrance test conducted by statutory board WBJEEB for undergraduate engineering and pharmacy admissions across West Bengal government and private colleges, serving as the exclusive admission gateway to Jadavpur University’s Faculty of Engineering and Technology.',
    admissionScope: [
      'The exclusive admission gateway for Jadavpur University Faculty of Engineering and Technology (FET) for flagship programs including Computer Science & Engineering, Information Technology, Electronics & Telecommunication, Electrical, and Mechanical Engineering.',
      'Governs entry into premier state universities and government engineering colleges including Calcutta University, Kalyani Government Engineering College (KGEC), Jalpaiguri Government Engineering College (JGEC), and MAKAUT in-house programs.',
      'Directs admissions into top private engineering institutions across West Bengal including Institute of Engineering and Management (IEM Kolkata), Heritage Institute of Technology, and Techno India.',
      'Grants admission into Bachelor of Pharmacy (B.Pharm) programs across recognized government and private pharmacy institutions in the state.'
    ],
    keyStats: [
      { label: 'Conducting Body', value: 'WBJEEB (Statutory State Body)' },
      { label: 'Exam Mode', value: 'Offline Pen & Paper (OMR Sheet)' },
      { label: 'Total Papers', value: '2 Papers (Paper 1: Math, Paper 2: Physics & Chem)' },
      { label: 'Total Marks', value: '200 Marks (Math 100 + Physics 50 + Chem 50)' },
      { label: 'Question Categories', value: '3 Distinct Categories (Single & Multi-Correct)' },
      { label: 'Key Institution', value: 'Jadavpur University FET' }
    ],
    detailedDescription: [
      'WBJEE grants access to Jadavpur University’s Faculty of Engineering and Technology (FET)—celebrated nationally for NIRF top-10 engineering standing, nominal 4-year tuition fees (~₹10,000), and strong campus placements—and is uniquely structured around a 2-paper offline format where Mathematics accounts for a full 50% of the total merit score (100 out of 200 marks). Administered in two distinct 2-hour shifts on a single Sunday, the examination tests deep analytical stamina and computational precision.',
      'A distinctive hallmark of WBJEE is its 3-category question architecture. While Category 1 and 2 feature standard single-choice questions with negative marking, Category 3 introduces complex multiple-correct questions with zero negative marking and a specialized partial marking formula, heavily penalizing guesswork while rewarding precise partial knowledge.'
    ]
  },

  pattern: {
    mode: 'Offline Pen-and-Paper Examination using Optical Mark Recognition (OMR) Answer Sheets',
    duration: '4 Hours total across two separate sessions: Paper 1 (2 Hours) and Paper 2 (2 Hours) on the same exam day',
    totalMarks: 200,
    totalQuestions: '155 Questions total (Mathematics: 75 Questions, Physics: 40 Questions, Chemistry: 40 Questions)',
    markingScheme: {
      correct: 'Category 1: +1 mark; Category 2 & 3: +2 marks each',
      incorrect: 'Category 1: -0.25 mark; Category 2: -0.50 mark; Category 3: 0 marks (zero negative marking)',
      unattempted: '0 marks (no deduction for unattempted questions)'
    },
    mediumOfPaper: 'English and Bengali',
    sections: [
      {
        subject: 'Paper 1: Mathematics (11:00 AM – 1:00 PM)',
        sectionA: 'Category 1: 50 Questions (1 mark each, -0.25 negative)',
        sectionB: 'Category 2: 15 Questions (2 marks each, -0.50 negative); Category 3: 10 Questions (2 marks each, multi-correct)',
        totalMarks: 100
      },
      {
        subject: 'Paper 2: Physics (2:00 PM – 4:00 PM)',
        sectionA: 'Category 1: 30 Questions (1 mark each, -0.25 negative)',
        sectionB: 'Category 2: 5 Questions (2 marks each, -0.50 negative); Category 3: 5 Questions (2 marks each, multi-correct)',
        totalMarks: 50
      },
      {
        subject: 'Paper 2: Chemistry (2:00 PM – 4:00 PM)',
        sectionA: 'Category 1: 30 Questions (1 mark each, -0.25 negative)',
        sectionB: 'Category 2: 5 Questions (2 marks each, -0.50 negative); Category 3: 5 Questions (2 marks each, multi-correct)',
        totalMarks: 50
      }
    ],
    patternHighlights: [
      'Mathematics constitutes exactly 50% of the total score (100 out of 200 marks).',
      'Category 3 partial marking formula: Marks = 2 × (correct options marked) / (total correct options).',
      'In Category 3, marking even one incorrect option results in zero marks for that question.',
      'Paper 1 and Paper 2 are held on the same day with a 1-hour midday break.',
      'Jadavpur University CSE/IT generally requires a General Merit Rank (GMR) within the top 100–150.'
    ]
  },

  eligibility: {
    ageLimit: 'Minimum age of 17 years as of December 31 of admission year; no upper age limit (except 25 years for Marine Engineering).',
    qualifyingExam: 'Successful completion of 10+2 qualifying examination from a recognized central or state board with Physics and Mathematics as compulsory subjects, along with any one of Chemistry, Biotechnology, Biology, Computer Science, or Computer Application.',
    compulsorySubjects: [
      'Physics and Mathematics (compulsory for engineering).',
      'Chemistry / Biotechnology / Biology / Computer Science / Computer Application (any one as third subject).',
      'Pass marks in English (minimum 30% marks).'
    ],
    minimumMarks: 'Minimum 45% aggregate marks in the three subjects taken together for General category (40% for SC, ST, OBC-A, OBC-B, and PwD). For Jadavpur University, higher board criteria apply: minimum 60% in PCM, 60% in Mathematics separately, and 45% for reserved categories.',
    attemptLimit: 'No restriction on the number of attempts.',
    reservationRules: [
      'West Bengal State Domicile reservation: SC (22%), ST (6%), OBC-A (10%), OBC-B (7%), EWS (10%), PwD (5%).',
      'In Jadavpur University and Government Engineering Colleges, 90% of general seats and 100% of reserved seats are strictly reserved for WB domicile candidates.',
      '10% All-India Open Quota seats are available for non-domicile candidates in state government universities.'
    ],
    detailedNotes: [
      'Domicile eligibility requires continuous residence in West Bengal for at least 10 years, verified via statutory Proforma a1, a2, or b.',
      'Non-domicile candidates are fully eligible for 100% of seats in private engineering colleges across West Bengal.'
    ]
  },

  highYieldTopics: [
    {
      subject: 'Mathematics',
      weightage: '50% of the total exam weightage (100 out of 200 marks); single most decisive paper for WBJEE ranks',
      summary: 'Heavy emphasis on deep calculus, coordinate geometry, and classical algebra.',
      chapters: [
        { name: 'Calculus', focusAreas: 'Limits, continuity, differentiability, Rolle/Mean Value theorems, maxima/minima, definite integrals, differential equations' },
        { name: 'Coordinate Geometry', focusAreas: 'Straight lines, circles, parabola, ellipse, hyperbola, tangent equations, normal properties, polar coordinates' },
        { name: 'Algebra', focusAreas: 'Quadratic equations, complex numbers (De Moivre theorem, cube roots of unity), progressions, matrices, determinants' },
        { name: 'Vectors & 3D Geometry', focusAreas: 'Dot product, cross product, scalar triple product, line and plane equations, shortest distance' }
      ]
    },
    {
      subject: 'Physics',
      weightage: '50 marks (40 questions); deep conceptual derivation focus',
      summary: 'Rigorous state-board numerical problem solving without calculator aids.',
      chapters: [
        { name: 'Mechanics', focusAreas: 'Laws of motion, work-energy-power, rotational dynamics (moment of inertia, angular momentum), gravitation, SHM' },
        { name: 'Electrodynamics', focusAreas: 'Electrostatics, Gauss theorem, capacitors, current electricity (Kirchhoff laws), magnetic effects, EMI & AC' },
        { name: 'Optics & Modern Physics', focusAreas: 'Wave optics (interference, YDSE, diffraction), photoelectric effect, Bohr atom, nuclear binding energy' }
      ]
    },
    {
      subject: 'Chemistry',
      weightage: '50 marks (40 questions); fastest scoring section in Paper 2',
      summary: 'Balanced coverage of physical equilibrium, organic mechanisms, and coordination chemistry.',
      chapters: [
        { name: 'Physical Chemistry', focusAreas: 'Chemical kinetics, chemical/ionic equilibrium (pH, buffer solutions, solubility product), electrochemistry, solutions' },
        { name: 'Organic Chemistry', focusAreas: 'Reaction mechanisms (SN1, SN2, E1, E2), aromatic substitution, carbonyl compounds (Aldol, Cannizzaro), amines, carbohydrates' },
        { name: 'Inorganic Chemistry', focusAreas: 'Chemical bonding, periodic classification, coordination chemistry (isomerism, crystal field theory), p-block elements' }
      ]
    }
  ],

  preparationRoadmap: [
    {
      phase: 'Stage 1: Mathematics Foundation & Calculus Mastery',
      timeline: 'Months 1–3',
      milestones: [
        'Dedicate 50% of daily study hours strictly to Mathematics: complete deep problem-solving in calculus, coordinate geometry, and complex numbers.',
        'Study NCERT and standard higher secondary textbooks (e.g., S.N. Dey / R.D. Sharma) for rigorous derivation and proof understanding.',
        'Master the distinct mechanics of WBJEE Category 1, 2, and 3 questions.',
        'Review the West Bengal domicile criteria and begin procuring necessary domicile certifications (Proforma a1/a2/b) from designated authorities.'
      ],
      recommendedStrategy: 'Anchor preparation in Mathematics since it constitutes half of the entire examination score.'
    },
    {
      phase: 'Stage 2: Physics Problem-Solving & Chemistry Precision',
      timeline: 'Months 4–5',
      milestones: [
        'Practice solving multi-step Physics numerical problems focusing on mechanics and electromagnetism without using calculators.',
        'Memorize inorganic chemistry trends and organic synthesis reaction roadmaps from NCERT textbooks.',
        'Solve 15 years of past WBJEE question papers to master recurring state-board mathematical concepts.',
        'Track question attempt times: aim to complete the 40 Chemistry questions in 45 minutes, reserving 75 minutes for Physics in Paper 2.'
      ],
      recommendedStrategy: 'Build high-speed problem-solving in Physics and complete NCERT memorization in Chemistry.'
    },
    {
      phase: 'Stage 3: Category 3 Multi-Correct Precision & Full-Day Mocks',
      timeline: 'Months 6–7',
      milestones: [
        'Take 10 full-length mock examinations strictly simulating the two-session day: Paper 1 (11:00 AM–1:00 PM) followed by a 1-hour break and Paper 2 (2:00 PM–4:00 PM).',
        'Master Category 3 partial marking strategy: choose ONLY those options you are 100% certain of. Selecting even a single incorrect option awards 0 marks.',
        'Refine OMR bubble-filling speed for Paper 1 (75 questions) to avoid last-minute bubbling errors.',
        'Identify weak chapters from mock analytics and revisit fundamental concepts.'
      ],
      recommendedStrategy: 'Simulate the exact 4-hour two-session exam day and master the zero-negative partial marking formula.'
    },
    {
      phase: 'Stage 4: Final Revision & Jadavpur Cutoff Alignment',
      timeline: 'Final Month',
      milestones: [
        'Review short formula notebooks for Mathematics, Physics laws, and Chemistry name reactions daily.',
        'Target a safe score for Jadavpur University: 125+ marks for CSE/IT/ETCE, 105+ marks for Electrical/Mechanical, and 90+ marks for core engineering.',
        'Ensure admit card, photo ID, black ballpoint pens, and official documents are ready.',
        'Get adequate rest before test day to maintain peak concentration throughout 4 intense hours of offline examination.'
      ],
      recommendedStrategy: 'Peak physical and mental endurance, formula revision, and strategic target score setting.'
    }
  ],

  examDayGuidelines: [
    'Arrive at the examination venue at least 60 minutes before the 11:00 AM start time of Paper 1.',
    'Carry a printed copy of the WBJEE Admit Card with a colored photograph.',
    'Carry one original valid photo identity card (Aadhaar Card, Passport, Voter ID, Class 10 Admit Card).',
    'Carry at least two black ballpoint pens; bubbling OMR sheets with blue pen or gel pen is prohibited.',
    'Calculators, logarithmic tables, wristwatches, and electronic devices are strictly prohibited in the hall.'
  ],

  faqs: [
    {
      question: 'How does the Category 3 marking scheme work in WBJEE?',
      answer: 'Category 3 questions carry 2 marks each and feature one or more than one correct option. There is NO negative marking in Category 3. If a candidate marks all correct options and no incorrect option, they receive the full 2 marks. If some correct options are marked without selecting any incorrect option, marks are awarded proportionately using the official formula: Marks = 2 × (number of correct options marked) ÷ (total number of actual correct options). However, if even ONE incorrect option is selected, ZERO marks are awarded for that question.'
    },
    {
      question: 'Is West Bengal domicile mandatory for all colleges through WBJEE?',
      answer: 'No. West Bengal domicile is NOT mandatory for private engineering colleges in West Bengal or for the 10% All-India general quota seats in state government universities and colleges. Non-domicile candidates from any state in India can compete for these seats. However, 90% of general seats and 100% of reserved category seats in Jadavpur University and Government Engineering Colleges are strictly reserved for permanent residents of West Bengal.'
    },
    {
      question: 'What is the tuition fee structure of Jadavpur University through WBJEE?',
      answer: 'Jadavpur University’s Faculty of Engineering and Technology (FET) offers one of the most affordable premier engineering educations in the world. The total tuition fee for most 4-year B.E. programs (such as Computer Science, Mechanical, Civil, Electrical) is approximately ₹10,000 for the entire four-year degree (roughly ₹2,400 per year). Information Technology has a self-financed fee structure of approximately ₹30,000 per year.'
    },
    {
      question: 'Can non-domicile candidates get admission into Jadavpur University?',
      answer: 'Yes, but competition is exceptionally intense. Non-domicile candidates from other Indian states can compete for the 10% All-India general seats at Jadavpur University. Securing Computer Science & Engineering (CSE) or Information Technology (IT) in the All-India open quota typically requires a WBJEE General Merit Rank within the top 50 to 120.'
    },
    {
      question: 'What is the syllabus difference between JEE Main and WBJEE?',
      answer: 'While both examinations are broadly based on Class 11 and 12 Physics, Chemistry, and Mathematics, WBJEE places significantly greater weightage on Mathematics (50% of the total score) and features a distinct structural format with 3 question categories. In Mathematics, WBJEE tests deep coordinate geometry, calculus properties, and classical algebra with higher computational rigor than typical JEE Main shifts.'
    },
    {
      question: 'Are calculators allowed in the WBJEE examination hall?',
      answer: 'No. Physical calculators, logarithmic tables, mobile phones, smartwatches, or any electronic calculation aids are strictly prohibited in the WBJEE examination hall. Candidates must perform all mathematical calculations manually on the rough work pages provided inside the test question booklet.'
    }
  ],

  relatedPlatformTools: [
          {
                "title": "WBJEE Papers & Formats",
                "description": "Inspect previous WBJEE Paper 1 (Mathematics) and Paper 2 (Physics & Chemistry) papers across Category 1, 2, and 3 formats.",
                "href": "/papers/jee",
                "ctaText": "Practice WBJEE Papers"
          },
          {
                "title": "Official Exam Calendar",
                "description": "Track official WBJEEB registration dates, admit card downloads, exam dates, answer key objections, and e-counseling rounds.",
                "href": "/exam-calendar?category=engineering",
                "ctaText": "View Exam Calendar"
          },
          {
                "title": "MHT CET 2027 State Benchmark",
                "description": "Compare state-level zero-negative-marking engineering CET dates & preparation.",
                "href": "/exams/mht-cet",
                "ctaText": "View MHT CET 2027"
          },
          {
                "title": "Student Guides & Career Articles",
                "description": "Read expert advice on Jadavpur University campus placements, engineering branch selection, and domicile documentation.",
                "href": "/guides/how-to-choose-college-india",
                "ctaText": "Browse Guides"
          }
    ],

    importantDates: {
        cycle: "2027 Cycle",
        checkedDate: "2026-12-09",
        officialUrl: "https://wbjeeb.nic.in/wbjee/",
        sourceNote: "Last updated: 2026-12-09. Source: wbjeeb.nic.in and wbjeeb.nic.in/wbjee/. Official WBJEE 2027 schedule & information bulletin await WBJEEB publication.",
        events: [
            {
                event: "Registration Open",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://wbjeeb.nic.in/wbjee/",
                status: "not yet announced"
            },
            {
                event: "Registration Close",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://wbjeeb.nic.in/wbjee/",
                status: "not yet announced"
            },
            {
                event: "Admit Card",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://wbjeeb.nic.in/wbjee/",
                status: "not yet announced"
            },
            {
                event: "Exam Date",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://wbjeeb.nic.in/wbjee/",
                status: "not yet announced"
            },
            {
                event: "Result",
                date: "Not yet announced; check the official portal",
                officialUrl: "https://wbjeeb.nic.in/wbjee/",
                status: "not yet announced"
            }
        ]
    },

    relatedExamSlugs: ['jee-main', 'jee-advanced', 'bitsat', 'mht-cet', 'comedk']
},

  ...EXAM_HUBS_2027

};

export function getExamHubBySlug(slug: string): ExamHubDetail | undefined {
  return EXAM_HUBS[slug.toLowerCase().trim()];
}

export function getAllExamHubs(): ExamHubDetail[] {
  return Object.values(EXAM_HUBS);
}
