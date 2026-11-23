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

export interface ExamHubDetail {
  slug: string;
  name: string;
  shortName: string;
  officialTitle: string;
  conductingAuthority: string;
  officialPortal: string;
  category: 'Engineering' | 'Medical' | 'Management' | 'Civil Services';
  tagline: string;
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

  faqs: ExamFAQ[];

  relatedPlatformTools: Array<{
    title: string;
    description: string;
    href: string;
    ctaText: string;
  }>;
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
    tagline: 'Complete syllabus breakdown, exam pattern, eligibility norms, and structured preparation roadmap.',
    metaDescription: 'Complete JEE Main guide: exam pattern, marking scheme, eligibility (75% rule), syllabus breakdown, and preparation roadmap from CareerPilot.',
    primaryTargetKeyword: 'jee main exam pattern and syllabus',
    lastUpdated: '2026-11-20',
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
      totalQuestions: '90 Questions presented (75 to be answered: 25 per subject)',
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
          sectionB: '10 Numerical Value Questions (Attempt any 5)',
          totalMarks: 100
        },
        {
          subject: 'Physics',
          sectionA: '20 MCQs (Single Correct, Mandatory)',
          sectionB: '10 Numerical Value Questions (Attempt any 5)',
          totalMarks: 100
        },
        {
          subject: 'Chemistry',
          sectionA: '20 MCQs (Single Correct, Mandatory)',
          sectionB: '10 Numerical Value Questions (Attempt any 5)',
          totalMarks: 100
        }
      ],
      patternHighlights: [
        'Paper 1 is strictly for B.E. / B.Tech aspirants. Candidates seeking B.Arch or B.Planning appear for Paper 2A and Paper 2B respectively.',
        'Section A comprises 20 standard Multiple Choice Questions per subject. Every question has four options with exactly one correct answer.',
        'Section B presents 10 Numerical Value Questions per subject, out of which candidates are permitted to attempt only 5. If more than 5 are attempted, only the first 5 answered are evaluated.',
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
        'Candidates who passed Class 12 in 2024 or 2025, or are appearing in 2026, are eligible for JEE Main 2026. Those who passed prior to 2024 cannot appear.',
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
        phase: 'Phase 1: Foundational Syllabus Coverage & NCERT Command',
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
        phase: 'Phase 2: Chapter-Wise PYQ Solving & Speed Optimization',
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
        phase: 'Phase 3: Full-Length Timed Mocks & Negative Marking Elimination',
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
        phase: 'Phase 4: Final Revision Sprint & Test-Day Temperament',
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
        title: 'College Admission Predictor',
        description: 'Input your estimated or actual JEE Main percentile and category to see realistic admission odds for NITs, IIITs, and state universities based on official JoSAA closing ranks.',
        href: '/colleges/predictor',
        ctaText: 'Launch Predictor'
      },
      {
        title: 'Official Exam Calendar',
        description: 'Track official NTA notification cycles, registration deadlines, admit card releases, and answer key objection windows in one centralized dashboard.',
        href: '/exam-calendar',
        ctaText: 'View Exam Calendar'
      },
      {
        title: 'Previous Year Papers & Patterns',
        description: 'Inspect past JEE Main shift question patterns, section distributions, and subject weightages to orient your practice tests.',
        href: '/papers',
        ctaText: 'Explore Papers'
      },
      {
        title: 'Student Guides & Strategy',
        description: 'Read expert breakdowns on stream selection, college comparison, NIRF ranking methodologies, and campus placement realities.',
        href: '/guides',
        ctaText: 'Browse Guides'
      }
    ]
  },

  'neet-ug': {
    slug: 'neet-ug',
    name: 'NEET UG',
    shortName: 'NEET UG',
    officialTitle: 'National Eligibility cum Entrance Test (Undergraduate)',
    conductingAuthority: 'National Testing Agency (NTA)',
    officialPortal: 'https://neet.nta.nic.in',
    category: 'Medical',
    tagline: 'Definitive guide to NEET UG pattern, 720-mark distribution, eligibility criteria, and NCERT-centric preparation strategy.',
    metaDescription: 'Complete NEET UG guide: 720-mark pattern, negative marking (+4/-1), eligibility criteria, NCERT syllabus breakdown, and medical preparation plan.',
    primaryTargetKeyword: 'neet ug exam pattern and syllabus',
    lastUpdated: '2026-11-20',
    datePublished: '2026-11-20',

    overview: {
      purpose: 'The National Eligibility cum Entrance Test (Undergraduate), known nationwide as NEET UG, is India’s sole and mandatory entrance examination for admission to undergraduate medical and dental programs across all recognized institutions. Conducted annually by the National Testing Agency (NTA), it standardizes medical admissions nationwide under the regulatory oversight of the National Medical Commission (NMC).',
      admissionScope: [
        'Over 1,08,000 MBBS seats across 700+ government, municipal, and private medical colleges',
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
        { label: 'Duration', value: '3 Hours 20 Minutes (200 Mins)' },
        { label: 'Marking Rule', value: '+4 / -1' }
      ],
      detailedDescription: [
        'NEET UG is conducted once every academic year as a nationwide offline pen-and-paper examination using optical mark recognition (OMR) answer sheets. Under the National Medical Commission Act, NEET UG is the single gateway replacing all individual university and state-level medical entrance tests, ensuring complete merit-based allocation through Medical Counselling Committee (MCC) All India Quota (15%) and state authority State Quota (85%) counseling rounds.',
        'With over 24 lakh registered aspirants competing for high-demand government medical college seats, the competition is intense. Securing an unreserved government MBBS seat typically demands a score of 650+ out of 720 marks. To achieve this high performance, students require absolute fidelity to NCERT curriculum, razor-sharp speed across 200 questions, and rigorous negative marking discipline.'
      ]
    },

    pattern: {
      mode: 'Offline Pen-and-Paper Test (OMR Sheet with blue/black ballpoint pen)',
      duration: '3 Hours 20 Minutes (200 Minutes) conducted from 2:00 PM to 5:20 PM IST',
      totalMarks: 720,
      totalQuestions: '200 Questions presented (180 to be attempted: 45 per subject / 90 in Biology)',
      markingScheme: {
        correct: '+4 marks awarded for each correct answer',
        incorrect: '-1 mark deducted for each incorrect answer marked on the OMR sheet',
        unattempted: '0 marks (no penalty for unanswered questions)'
      },
      mediumOfPaper: '13 Languages: English, Hindi, Assamese, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, and Urdu',
      sections: [
        {
          subject: 'Physics',
          sectionA: '35 Questions (Mandatory)',
          sectionB: '15 Questions (Attempt any 10)',
          totalMarks: 180
        },
        {
          subject: 'Chemistry',
          sectionA: '35 Questions (Mandatory)',
          sectionB: '15 Questions (Attempt any 10)',
          totalMarks: 180
        },
        {
          subject: 'Botany (Biology Part 1)',
          sectionA: '35 Questions (Mandatory)',
          sectionB: '15 Questions (Attempt any 10)',
          totalMarks: 180
        },
        {
          subject: 'Zoology (Biology Part 2)',
          sectionA: '35 Questions (Mandatory)',
          sectionB: '15 Questions (Attempt any 10)',
          totalMarks: 180
        }
      ],
      patternHighlights: [
        'Biology accounts for exactly 50% of the entire examination score (360 marks out of 720), split equally between Botany and Zoology.',
        'Each subject is structured into two sections: Section A contains 35 mandatory questions, while Section B provides internal choice with 15 questions, out of which candidates choose any 10.',
        'If a candidate attempts more than 10 questions in Section B, only the first 10 attempted questions are considered for evaluation.',
        'Negative marking (-1) applies to all questions across both Section A and Section B. Marking multiple bubbles for a single question is treated as incorrect (-1).',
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
        summary: 'Biology is the foundation of every high NEET score. Over 95% of questions are drawn directly from NCERT textbook lines, diagrams, summary paragraphs, and scientist biographies.',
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
        phase: 'Phase 1: Line-by-Line NCERT Assimilation & Concept Foundation',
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
        phase: 'Phase 2: Question Volume, Speed Drills & Error Tracking',
        timeline: 'Months 5 to 7 (3 to 5 months before examination)',
        milestones: [
          'Solve 15 years of authentic NEET UG previous year question papers.',
          'Achieve a speed benchmark in Biology: 90 questions answered in 40 to 45 minutes with over 90% accuracy.',
          'Establish a detailed Error Log notebook categorizing errors into "Concept Gaps", "Misread Questions", and "Calculation Blunders".',
          'Practice mental arithmetic and numerical approximations to eliminate calculator dependence.'
        ],
        recommendedStrategy: 'Solve questions in timed blocks rather than open-ended sessions. Use a timer set for 45 minutes for 45-question subject drills.'
      },
      {
        phase: 'Phase 3: Full-Length OMR Simulations (2:00 PM to 5:20 PM)',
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
        phase: 'Phase 4: High-Yield Revision Sprint & Biological Clock Sync',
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
        question: 'Can candidates attempt more than 10 questions in Section B?',
        answer: 'Candidates can see 15 questions in Section B of each subject, but they are evaluated on only a maximum of 10 questions. If a candidate marks more than 10 questions in Section B, only the first 10 attempted questions in sequential order will be evaluated by the optical mark scoring software, while any subsequent answers are ignored.'
      },
      {
        question: 'What is the safe score in NEET UG to secure a government MBBS seat?',
        answer: 'Cutoffs fluctuate annually based on paper difficulty and applicant volume. However, for unreserved (General) category candidates competing through the 15% All India Quota (AIQ), a score of 650+ out of 720 is generally required to secure an MBBS seat in top government medical colleges. For state quota seats (85%), cutoffs typically range between 580 and 640 depending on your home state.'
      },
      {
        question: 'Is NCERT sufficient to score 340+ marks in NEET Biology?',
        answer: 'Yes. Analysis of NEET UG question papers over the past five years demonstrates that 90 to 95 percent of Biology questions are derived verbatim or near-verbatim from NCERT Class 11 and 12 Biology textbooks. Reading NCERT line-by-line, mastering all diagram labels, summary paragraphs, and tables, and pairing it with extensive PYQ practice is the most effective path to 340+ marks in Biology.'
      }
    ],

    relatedPlatformTools: [
      {
        title: 'Medical College Predictor',
        description: 'Input your estimated NEET score or category rank to forecast your admission chances in government, state, and deemed medical colleges across India.',
        href: '/colleges/predictor',
        ctaText: 'Launch Predictor'
      },
      {
        title: 'Official Exam Calendar',
        description: 'Stay updated on official NTA NEET UG application deadlines, correction windows, city intimation slips, and admit card release dates.',
        href: '/exam-calendar',
        ctaText: 'View Exam Calendar'
      },
      {
        title: 'Previous Year Papers & Formats',
        description: 'Review previous year NEET question paper formats, subject weightages, and section allocations to plan your study sessions.',
        href: '/papers',
        ctaText: 'Explore Papers'
      },
      {
        title: 'Career Guidance Articles',
        description: 'Explore curated career articles on medical vs non-medical pathways, PCB career options, college fee structures, and clinical residency realities.',
        href: '/guides',
        ctaText: 'Browse Guides'
      }
    ]
  }
};

export function getExamHubBySlug(slug: string): ExamHubDetail | undefined {
  return EXAM_HUBS[slug.toLowerCase().trim()];
}

export function getAllExamHubs(): ExamHubDetail[] {
  return Object.values(EXAM_HUBS);
}
