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
  },

  'gate': {
    slug: 'gate',
    name: 'GATE',
    shortName: 'GATE',
    officialTitle: 'Graduate Aptitude Test in Engineering',
    conductingAuthority: 'IITs & IISc (National Coordination Board - GATE)',
    officialPortal: 'https://gate.iitr.ac.in',
    category: 'Engineering',
    tagline: 'Comprehensive guide to GATE pattern, 65-question structure, PSU recruitment cutoffs, and M.Tech admissions.',
    metaDescription: 'Complete GATE guide: 100-mark CBT pattern, negative marking rules, PSU recruitment cutoffs, eligibility criteria, and preparation roadmap.',
    primaryTargetKeyword: 'gate exam pattern and syllabus',
    lastUpdated: '2026-11-20',
    datePublished: '2026-11-20',

    overview: {
      purpose: 'The Graduate Aptitude Test in Engineering (GATE) is India’s premier national examination testing comprehensive understanding of undergraduate subjects in Engineering, Technology, Architecture, Science, Commerce, and Humanities. Administered by the Indian Institute of Science (IISc) and seven zonal Indian Institutes of Technology (IIT Bombay, IIT Delhi, IIT Guwahati, IIT Kanpur, IIT Kharagpur, IIT Madras, and IIT Roorkee) on behalf of the National Coordination Board (NCB)-GATE, it serves as the benchmark evaluation for post-graduate admissions and prestigious public sector recruitment.',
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
        'GATE is a single-paper computer-based test conducted in designated test centers across India and select international cities. The examination assesses both foundational mathematical and engineering aptitude and deep discipline-specific competence across 30 distinct test papers. Candidates are permitted to appear in either one or up to two approved paper combinations (such as Computer Science and Data Science/AI, or Mechanical Engineering and Production).',
        'Unlike undergraduate entrance examinations where raw percentiles determine ranks, GATE assigns a normalized GATE Score ranging up to 1000 alongside an All India Rank. For PSU recruitment, public sector enterprises establish their individual shortlist cutoffs based strictly on current-year GATE scores, conducting subsequent personal interviews and group discussions for lucrative technical career placements.'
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
      mediumOfPaper: 'English only across all 30 test disciplines',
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
        weightage: 'High (Guaranteed 28–30 Marks across all engineering disciplines)',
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
        phase: 'Phase 1: Conceptual Building & Mathematical Foundation',
        timeline: 'Months 1 to 4 (6 to 9 months before examination)',
        milestones: [
          'Master Engineering Mathematics and General Aptitude thoroughly to guarantee 25+ marks.',
          'Cover fundamental core subjects using standard academic reference textbooks and official NPTEL video modules.',
          'Prepare comprehensive short notes containing formula derivations, assumptions, and boundary constraints.',
          'Practice basic chapter-end problems to solidify concept application.'
        ],
        recommendedStrategy: 'Never skip mathematical derivations. GATE frequently asks questions based on the boundary conditions and core assumptions behind standard engineering formulas.'
      },
      {
        phase: 'Phase 2: Chapter-Wise PYQ Solving & Virtual Calculator Practice',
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
        phase: 'Phase 3: Subject-Wise & Multi-Subject Test Series',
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
        phase: 'Phase 4: High-Yield Revision & Formula Sweeps',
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
        title: 'College Admission Predictor',
        description: 'Input your estimated GATE score and branch to see cutoff percentiles and admission odds for IITs, NITs, and IIITs based on COAP and CCMT data.',
        href: '/colleges/predictor',
        ctaText: 'Launch Predictor'
      },
      {
        title: 'Official Exam Calendar',
        description: 'Track official GATE notification releases, registration windows, correction deadlines, and admit card download dates.',
        href: '/exam-calendar',
        ctaText: 'View Exam Calendar'
      },
      {
        title: 'Previous Year Papers & Formats',
        description: 'Explore authentic past GATE question paper patterns, question distributions, and engineering syllabus structures.',
        href: '/papers',
        ctaText: 'Explore Papers'
      },
      {
        title: 'Student Guides & Career Articles',
        description: 'Read expert breakdowns on M.Tech vs PSU pathways, campus placement trends, resume preparation, and research careers.',
        href: '/guides',
        ctaText: 'Browse Guides'
      }
    ]
  },

  'cat': {
    slug: 'cat',
    name: 'CAT',
    shortName: 'CAT',
    officialTitle: 'Common Admission Test',
    conductingAuthority: 'Indian Institutes of Management (IIMs)',
    officialPortal: 'https://iimcat.ac.in',
    category: 'Management',
    tagline: 'Complete breakdown of CAT pattern, 3-section structure, IIM composite score criteria, and percentile strategy.',
    metaDescription: 'Complete CAT guide: 198-mark CBT pattern, strict 40-minute sectional limits, IIM composite scoring, eligibility, and preparation roadmap.',
    primaryTargetKeyword: 'cat exam pattern and syllabus',
    lastUpdated: '2026-11-20',
    datePublished: '2026-11-20',

    overview: {
      purpose: 'The Common Admission Test (CAT) is India’s premier computer-based management entrance examination conducted annually by the Indian Institutes of Management (IIMs) on a rotational convenor basis. It serves as the primary screening examination for admission into postgraduate business administration programs (MBA / PGDM) across all 21 IIMs and over 100 top-tier management institutions across India.',
      admissionScope: [
        '21 Indian Institutes of Management including IIM Ahmedabad, IIM Bangalore, IIM Calcutta, IIM Lucknow, IIM Kozhikode, and IIM Indore',
        'Top university management faculties including Faculty of Management Studies (FMS Delhi), Department of Management Studies (DoMS IITs), and Jamnalal Bajaj Institute of Management Studies (JBIMS)',
        'Premier private business schools including SPJIMR Mumbai, MDI Gurgaon, IMT Ghaziabad, and XIMB',
        'Executive postgraduate management diploma and specialized fellowship programs in management (FPM / Ph.D.)',
        'Over 1,200 participating business programs across India recognizing verified CAT percentile scores'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'IIMs (Rotational)' },
        { label: 'Exam Mode', value: 'Computer Based Test (CBT)' },
        { label: 'Annual Aspirants', value: '3.3+ Lakh Candidates' },
        { label: 'Total Marks', value: '198 Marks (66 Questions)' },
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
      totalMarks: 198,
      totalQuestions: '66 Questions (~24 in VARC, ~20 in DILR, ~22 in QA)',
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
          sectionA: 'Typically 4 to 5 problem sets/caselets of 4 or 5 questions each',
          sectionB: 'Comprises both MCQs and TITA format puzzle sets',
          totalMarks: 60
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
        weightage: 'High (72 Marks — 36% of total score; highest return on critical reading habit)',
        summary: 'VARC evaluates comprehension velocity, analytical synthesis of complex literary, philosophical, and economic arguments, and structural text coherence.',
        chapters: [
          { name: 'Reading Comprehension (RC)', focusAreas: 'Passages from sociology, philosophy, evolutionary biology, economics, and art history; central idea extraction, tone identification, inference questions, strengthen/weaken arguments' },
          { name: 'Para-Summary', focusAreas: 'Condensing 150-word passages into single essence sentences without omitting core premises or adding external assumptions' },
          { name: 'Para-Jumbles & Odd Sentence Out', focusAreas: 'Identifying mandatory noun-pronoun pairs, chronological markers, contrast transitions (however, conversely), and identifying thematic misfits' }
        ]
      },
      {
        subject: 'Data Interpretation & Logical Reasoning (DILR)',
        weightage: 'High (60 Marks — 30% of total score; high differentiator section)',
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
        weightage: 'High (66 Marks — 33% of total score; Arithmetic and Algebra dominate 70%)',
        summary: 'Covers secondary school mathematics evaluated at high analytical depth. Arithmetic and Algebra consistently account for 15 to 17 of the 22 total questions.',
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
        phase: 'Phase 1: Arithmetic Mastery & Long-Form Reading Habit',
        timeline: 'Months 1 to 3 (6 to 9 months before examination)',
        milestones: [
          'Read 2 high-level editorial essays daily (Aeon, The Atlantic, The Economist, Project Syndicate) to build reading stamina.',
          'Complete 100% of Arithmetic and Algebra foundational concepts and practice 30 problems per topic.',
          'Solve basic DILR puzzle types (seating arrangements, simple tables, 3-set Venn diagrams).',
          'Avoid using physical or mobile calculators; practice mental percentage and fraction conversions.'
        ],
        recommendedStrategy: 'Focus on comprehension speed over skim-reading. In VARC, understanding the author\'s underlying thesis is 90% of solving inference questions.'
      },
      {
        phase: 'Phase 2: DILR Caselet Drills & Advanced Algebra',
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
        phase: 'Phase 3: Full-Length 120-Minute Mocks & Fatigue Management',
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
        phase: 'Phase 4: Percentile Preservation & Mental Conditioning',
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
        title: 'College Admission Predictor',
        description: 'Input your expected CAT percentile and academic profile to evaluate shortlist odds for IIMs, FMS Delhi, SPJIMR, and top MBA institutes.',
        href: '/colleges/predictor',
        ctaText: 'Launch Predictor'
      },
      {
        title: 'Official Exam Calendar',
        description: 'Track CAT registration release dates, application closing deadlines, correction windows, and admit card download schedules.',
        href: '/exam-calendar',
        ctaText: 'View Exam Calendar'
      },
      {
        title: 'Previous Year Papers & Formats',
        description: 'Inspect past CAT question paper distributions, DILR caselet formats, and Quantitative Ability arithmetic weightages.',
        href: '/papers',
        ctaText: 'Explore Papers'
      },
      {
        title: 'Career Guidance Articles',
        description: 'Read expert advice on MBA stream selection, non-engineer preparation roadmaps, GD-PI tips, and placement trends.',
        href: '/guides',
        ctaText: 'Browse Guides'
      }
    ]
  },

  'upsc-cse': {
    slug: 'upsc-cse',
    name: 'UPSC CSE',
    shortName: 'UPSC CSE',
    officialTitle: 'Civil Services Examination (CSE)',
    conductingAuthority: 'Union Public Service Commission (UPSC)',
    officialPortal: 'https://www.upsc.gov.in',
    category: 'Civil Services',
    tagline: 'Comprehensive guide to UPSC Civil Services: 3-stage structure, CSAT qualifying criteria, Mains 1750-mark syllabus, and interview plan.',
    metaDescription: 'Complete UPSC CSE guide: 3-stage exam pattern, Prelims CSAT rules, Mains 1750-mark syllabus, optional subjects, and civil services roadmap.',
    primaryTargetKeyword: 'upsc cse exam pattern and syllabus',
    lastUpdated: '2026-11-20',
    datePublished: '2026-11-20',

    overview: {
      purpose: 'The Civil Services Examination (CSE), conducted annually by the Union Public Service Commission (UPSC), is India’s premier central recruitment examination for appointment to the higher civil services of the Government of India. It selects executive leaders for the All India Services—including the Indian Administrative Service (IAS) and Indian Police Service (IPS)—and prestigious Group A and Group B Central Services including the Indian Foreign Service (IFS) and Indian Revenue Service (IRS).',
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
        weightage: 'Core Discipline (500 Marks in Mains + 70% of Prelims GS-I)',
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
        phase: 'Phase 1: NCERT Foundation & Daily Newspaper Analysis',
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
        phase: 'Phase 2: Standard Reference Texts & Optional Subject Completion',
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
        phase: 'Phase 3: Dedicated Prelims Test Series & Current Affairs Revision',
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
        phase: 'Phase 4: Mains Answer Writing & Full Simulation (Post-Prelims to Mains)',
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
        title: 'College Admission Predictor',
        description: 'Explore higher education pathways, public policy fellowships, and post-graduate university options matching your academic background.',
        href: '/colleges/predictor',
        ctaText: 'Launch Predictor'
      },
      {
        title: 'Official Exam Calendar',
        description: 'Track official UPSC annual examination programmes, notification dates, application deadlines, and interview schedules.',
        href: '/exam-calendar',
        ctaText: 'View Exam Calendar'
      },
      {
        title: 'Previous Year Papers & Formats',
        description: 'Examine previous year UPSC Prelims and Mains question structures, GS distributions, and essay themes.',
        href: '/papers',
        ctaText: 'Explore Papers'
      },
      {
        title: 'Student Guides & Career Strategy',
        description: 'Read expert advice on civil service preparation, stream selection after graduation, and public sector career paths.',
        href: '/guides',
        ctaText: 'Browse Guides'
      }
    ]
  },

  'jee-advanced': {
    slug: 'jee-advanced',
    name: 'JEE Advanced',
    shortName: 'JEE Advanced',
    officialTitle: 'Joint Entrance Examination (Advanced)',
    conductingAuthority: 'Indian Institutes of Technology (IITs / Joint Admission Board)',
    officialPortal: 'https://jeeadv.ac.in',
    category: 'Engineering',
    tagline: 'Comprehensive guide to JEE Advanced: Two-paper mandatory CBT, partial marking strategies, IIT eligibility, and analytical roadmap.',
    metaDescription: 'Complete JEE Advanced guide: two mandatory papers, multi-correct partial marking, top 2.5 lakh screening, IIT eligibility, and preparation roadmap.',
    primaryTargetKeyword: 'jee advanced exam pattern and syllabus',
    lastUpdated: '2026-11-20',
    datePublished: '2026-11-20',

    overview: {
      purpose: 'The Joint Entrance Examination (Advanced), widely regarded as one of the world’s most intellectually demanding undergraduate entrance examinations, is the exclusive admission test for undergraduate engineering, technology, and science programs across all 23 Indian Institutes of Technology (IITs). Conducted annually by one of the seven zonal IITs under the oversight of the Joint Admission Board (JAB), it screens the nation’s top engineering talent.',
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
      ageLimit: 'Candidates should have been born on or after October 1, 2001 (for JEE Advanced 2026). Five years relaxation is granted to SC, ST, and PwD candidates (born on or after October 1, 1996).',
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
        'Top 2,50,000 Category Breakdown: Approximately 96,187 for Open category, 67,500 for OBC-NCL, 37,500 for SC, 18,750 for ST, and 25,000 for General-EWS (with 5% PwD horizontal reservation across each).'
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
        phase: 'Phase 1: Deep Derivation & Multi-Concept Problem Solving',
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
        phase: 'Phase 2: Previous 15 Years JEE Advanced Paper Pairs',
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
        phase: 'Phase 3: Consecutive 6-Hour Stamina Simulations',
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
        phase: 'Phase 4: Final Consolidation Sprint & Peak Mental Focus',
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
        title: 'College Admission Predictor',
        description: 'Input your estimated JEE Advanced rank to forecast branch-wise admission chances across all 23 IITs based on official JoSAA opening and closing ranks.',
        href: '/colleges/predictor',
        ctaText: 'Launch Predictor'
      },
      {
        title: 'Official Exam Calendar',
        description: 'Track official JEE Advanced notification dates, registration deadlines, admit card releases, and JoSAA counseling rounds.',
        href: '/exam-calendar',
        ctaText: 'View Exam Calendar'
      },
      {
        title: 'Previous Year Papers & Formats',
        description: 'Analyze previous year JEE Advanced Paper 1 and Paper 2 questions, marking schemes, and multi-concept problem distributions.',
        href: '/papers',
        ctaText: 'Explore Papers'
      },
      {
        title: 'Student Guides & Strategy',
        description: 'Read expert advice on IIT branch vs college trade-offs, engineering disciplines, and campus placement insights.',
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
