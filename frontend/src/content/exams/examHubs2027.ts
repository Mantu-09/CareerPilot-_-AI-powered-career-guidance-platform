import type { ExamHubDetail } from './examHubData';

export const EXAM_HUBS_2027: Record<string, ExamHubDetail> = {
  'cuet-pg': {
    slug: 'cuet-pg',
    name: 'CUET-PG',
    shortName: 'CUET-PG',
    officialTitle: 'Common University Entrance Test (Postgraduate)',
    conductingAuthority: 'National Testing Agency (NTA)',
    officialPortal: 'https://exams.nta.nic.in/cuet-pg/',
    category: 'Postgraduate Admissions',
    tagline: 'Definitive guide to CUET-PG 2027: confirmed March 2027 NTA schedule, 75-question 300-mark pattern (+4/-1), eligibility, and central university admissions.',
    metaTitle: 'CUET PG 2027: March Exam Dates & Pattern | CareerPilot',
    metaDescription: 'Official CUET PG 2027 guide: NTA March 2–31, 2027 CBT schedule, 75-question (300 marks, +4/-1) pattern, eligibility, DU/JNU/BHU scope & study roadmap.',
    primaryTargetKeyword: 'cuet pg 2027 exam dates pattern and syllabus',
    lastUpdated: '2026-12-09',
    datePublished: '2026-12-09',

    overview: {
      purpose: 'The Common University Entrance Test for Postgraduate Programs (CUET-PG), conducted nationally by the National Testing Agency (NTA), standardizes postgraduate admission across Central Universities including DU, JNU, BHU, Hyderabad University, and participating institutions through one domain-focused 75-question computer-based examination carrying 300 marks across 90 minutes.',
      admissionScope: [
        'Primary PG admissions gateway for Central Universities including University of Delhi (DU), Jawaharlal Nehru University (JNU), Banaras Hindu University (BHU), Hyderabad University, and Pondicherry University',
        'Covers postgraduate degrees including M.A., M.Sc., M.Com., MCA, MBA, LL.M., M.Ed., B.Ed., and M.Pharm across Humanities, Sciences, Commerce, Technology, and Acharya disciplines',
        'Adopted by participating state, deemed, and private universities publishing PG seat matrices via individual university counselling portals after NTA score release',
        'Replaces separate university-level offline entrance exams with a single standardized NTA normalized score out of 300 marks per subject paper code'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'National Testing Agency (NTA)' },
        { label: '2027 Exam Window', value: 'Mar 2–31, 2027 (NTA Calendar)' },
        { label: 'Total Marks', value: '300 Marks (75 Compulsory MCQs)' },
        { label: 'Duration', value: '90 Minutes (1 Hour 30 Mins)' },
        { label: 'Marking Scheme', value: '+4 Correct / -1 Incorrect' },
        { label: 'Test Mode', value: 'Computer Based Test (CBT)' }
      ],
      detailedDescription: [
        'The NTA Annual Examination Calendar up to March 2027 officially schedules CUET-PG 2027 across March 2–5, 8–9, 12, 15–19, 24–25, and 29–31, 2027. Unlike undergraduate CUET-UG, recent NTA reforms removed the generic General Test Part A from standard CUET-PG papers so all 75 multiple-choice questions assess core postgraduate discipline knowledge directly in 90 minutes.',
        'Candidates apply through the official NTA portal, select eligible subject paper codes (HUQP, SCQP, COQP, MTQP, LAQP, ACQP), and after declaration of NTA scorecards, register separately on each target university counselling portal (such as DU CSAS PG or JNU admissions) for program-wise merit lists.'
      ]
    },

    pattern: {
      mode: 'Computer Based Test (CBT) in designated shifts',
      duration: '90 Minutes (1 Hour 30 Minutes) per paper code',
      totalMarks: 300,
      totalQuestions: '75 Compulsory Multiple Choice Questions (all domain-specific in recent NTA format)',
      markingScheme: {
        correct: '+4 marks for each correct answer',
        incorrect: '-1 mark deducted for each incorrect response',
        unattempted: '0 marks (no negative penalty)'
      },
      mediumOfPaper: 'Bilingual (English and Hindi) for Humanities, General & Science papers; language-specific for Language papers; check NTA code specifics',
      sections: [
        {
          subject: 'Domain-Specific Knowledge (COQP / SCQP / HUQP / MTQP / LAQP / ACQP)',
          sectionA: '75 Compulsory MCQs testing graduation-level domain concepts',
          sectionB: 'Separate General Paper (COQP11 / COQP12) available for MBA, LL.B. & multidisciplinary degrees',
          totalMarks: 300
        }
      ],
      patternHighlights: [
        'All 75 questions are compulsory in recent NTA guidelines, removing older Part A general ability divisions for domain papers.',
        'Candidates can typically opt for up to 4 test paper codes per application cycle (verify exact limits in the official 2027 Information Bulletin).',
        'Total 300 marks with +4 / -1 scoring reward high accuracy across graduation-level core concepts.',
        'Individual universities conduct seat allocation independently after NTA publishes scorecards.'
      ]
    },

    eligibility: {
      ageLimit: 'No upper age limit set by NTA; candidates must satisfy individual university program criteria.',
      qualifyingExam: 'Bachelor’s degree or equivalent from a recognized university; final-year undergraduate candidates appearing in 2027 are eligible provisionally.',
      compulsorySubjects: ['Bachelor’s curriculum matching chosen CUET-PG subject code; DU/JNU program prerequisites vary by degree'],
      minimumMarks: 'Varies by participating university (commonly 50%–55% aggregate in graduation for General, 45%–50% for reserved categories; check target university prospectus).',
      attemptLimit: 'No attempt cap under NTA rules.',
      reservationRules: [
        'Central university seats follow statutory Central Government norms: EWS 10%, OBC-NCL 27%, SC 15%, ST 7.5%, PwD 5% horizontal reservation.',
        'Delhi University additionally reserves specific seats for DU graduates meeting merit criteria alongside open all-India CUET-PG seats.'
      ],
      detailedNotes: [
        'Always verify exact subject code mapping (e.g., COQP12 for MBA vs SCQP09 for Computer Science) in both the NTA bulletin and university PG brochure.',
        'Appearing in the wrong paper code disqualifies admission consideration for that university course.'
      ]
    },

    highYieldTopics: [
      {
        subject: 'Computer Science & Information Technology (SCQP09)',
        weightage: 'High Demand Master’s Code (MCA / M.Sc. CS)',
        summary: 'Focuses on Data Structures, Operating Systems, DBMS, Digital Logic, and Engineering Mathematics.',
        chapters: [
          { name: 'Data Structures & Algorithms', focusAreas: 'Arrays, linked lists, trees, sorting complexity, graph traversal, hashing' },
          { name: 'Operating Systems & DBMS', focusAreas: 'Process scheduling, deadlocks, virtual memory paging, normalization, SQL relational algebra' },
          { name: 'Thinking & Analytical Math', focusAreas: 'Set theory, probability, matrices, coordinate geometry, logical reasoning' }
        ]
      },
      {
        subject: 'General MBA & LL.B. Paper (COQP11 / COQP12)',
        weightage: 'Popular Interdisciplinary Code',
        summary: 'Evaluates Reading Comprehension, Quantitative Ability, Logical Reasoning, and General Awareness.',
        chapters: [
          { name: 'Verbal & Comprehension', focusAreas: 'Grammar correction, passages, para-jumbles, idiomatic usage' },
          { name: 'Quantitative Aptitude & Data Interpretation', focusAreas: 'Percentages, profit-loss, ratios, equations, bar/pie charts' },
          { name: 'Logical Reasoning & Computer Basics', focusAreas: 'Syllogisms, coding-decoding, series, OS & networking fundamentals' }
        ]
      },
      {
        subject: 'Humanities & Social Sciences (HUQP Codes)',
        weightage: 'DU / JNU / BHU Core M.A. Codes',
        summary: 'Covers canonical undergraduate honours syllabi in Economics, Political Science, History, Psychology, and English.',
        chapters: [
          { name: 'Core Theoretical Frameworks', focusAreas: 'Micro/Macroeconomics, Political thinkers, Modern Indian History, research methodology' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Stage 1: Paper Code Audit & Undergraduate Syllabus Consolidation',
        timeline: 'Months 1 to 2',
        milestones: [
          'Verify target universities (DU, JNU, BHU) and lock exact CUET-PG paper code prerequisites.',
          'Consolidate Semester 1–6 undergraduate core notes and standard university textbooks.',
          'List weak graduation units requiring conceptual revision.'
        ],
        recommendedStrategy: 'Cover 100% of graduation core theory before practicing full 90-minute speed mocks.'
      },
      {
        phase: 'Stage 2: Previous Papers & 90-Minute CBT Drills',
        timeline: 'Final 4 to 8 Weeks',
        milestones: [
          'Solve past NTA CUET-PG papers to gauge difficulty across all 75 domain questions.',
          'Maintain strict +4/-1 accuracy discipline, skipping low-confidence guesses.',
          'Track official NTA portal for city slips, admit cards, and university CSAS registrations.'
        ],
        recommendedStrategy: 'Target 55–62 high-accuracy attempts inside 90 minutes to stay competitive for top central campuses.'
      }
    ],

    examDayGuidelines: [
      'Carry printed NTA Admit Card, valid original government photo ID, and two passport photographs.',
      'Reach center 90 minutes prior to shift timing for biometric check and terminal verification.',
      'Electronic gadgets, calculators, and watches are prohibited inside the CBT hall.'
    ],

    faqs: [
      {
        question: 'When is CUET-PG 2027 scheduled to be held?',
        answer: 'Per the official NTA Annual Examination Calendar up to March 2027, CUET-PG 2027 is scheduled across March 2–5, 8–9, 12, 15–19, 24–25, and 29–31, 2027. Check exams.nta.nic.in for individual subject date sheets.'
      },
      {
        question: 'How many questions are asked in CUET-PG 2027?',
        answer: 'CUET-PG features 75 compulsory questions carrying 300 total marks in 90 minutes (+4 for correct answers, -1 for wrong answers).'
      },
      {
        question: 'Is there a common counselling portal after CUET-PG results?',
        answer: 'No. NTA only declares the normalized CUET-PG scorecard. Candidates must apply separately to Delhi University (CSAS PG), JNU, BHU, or other participating universities.'
      }
    ],

    relatedPlatformTools: [
      { title: 'CUET Papers & Pattern Guide', description: 'Compare CUET-UG and postgraduate exam formats.', href: '/papers/cuet', ctaText: 'Explore CUET Papers' },
      { title: 'IIT JAM 2027 Science PG Hub', description: 'Check confirmed Feb 14 IIT JAM M.Sc. exam dates & pattern.', href: '/exams/iit-jam', ctaText: 'View IIT JAM 2027' },
      { title: '2027 Official Exam Calendar', description: 'Track NTA dates across CUET-PG, GATE and IIT JAM.', href: '/exam-calendar', ctaText: 'View Exam Calendar' },
      { title: 'CUET-UG Hub Comparison', description: 'Explore NTA undergraduate CUET-UG rules & marking.', href: '/exams/cuet-ug', ctaText: 'View CUET-UG Guide' },
      { title: 'CareerPilot AI Advisor', description: 'Discuss M.A./M.Sc. vs MBA career tracks (AI guidance).', href: '/ai-chat', ctaText: 'Ask AI Advisor' }
    ],

    directAnswerFacts: [
      { question: 'When is CUET-PG 2027 held?', shortAnswer: 'NTA Annual Calendar schedules CUET-PG 2027 across March 2027 test windows (check exams.nta.nic.in for exact paper-code date sheets).' },
      { question: 'What is the CUET-PG 2027 paper pattern and total marks?', shortAnswer: '75 compulsory domain MCQs totaling 300 marks in 90 minutes (+4/-1), bilingual English & Hindi (except language, M.Tech & Acharya papers).' },
      { question: 'Does NTA allot DU or JNU PG seats automatically?', shortAnswer: 'No. Apply individually on university portals (DU CSAS PG, JNU, BHU) after NTA declares scorecards.' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'Based on recent NTA cycles (India, General): typically up to 2 test papers (~₹1,200–₹1,400 Gen, concessions for OBC/EWS/SC/ST/PwD; confirm 2027 bulletin).',
      requiredDocuments: [
        'Graduation semester mark sheets / final degree certificate (final-year appearing proof for 2027 grads)',
        'Government photo ID, crisp signature & photograph scans matching NTA bulletin size limits',
        'Valid EWS / OBC-NCL / SC / ST / PwD certificate matching central format'
      ],
      applicationSteps: [
        'Select target university + subject paper codes carefully (SCQP, HUQP, COQP, MTQP, LAQP) via exams.nta.nic.in once registration opens.',
        'Download City Intimation Slip and Admit Card 3–5 days before March 2027 shift dates.',
        'Challenge provisional NTA response sheets within the objection window before university portal CSAS registration.'
      ],
      admitCardAndKeyGuidance: 'Bilingual English & Hindi questions appear for most domain papers (languages/M.Tech follow bulletin language rules); raw normalized NTA scores govern university merit lists.',
      counsellingAndColleges: 'No centralized counselling: register independently on DU CSAS PG, JNU Admissions, BHU CAP PG, Hyderabad University, and state university PG portals.'
    },

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-11',
      officialUrl: 'https://exams.nta.nic.in/cuet-pg/',
      sourceNote: 'Last checked: 2026-12-11. Source: exams.nta.nic.in/cuet-pg/ (HTTP 200) and NTA Annual Examination Calendar up to March 2027 (Mar 2–5, 8–9, 12, 15–19, 24–25 & 29–31 slots). Exact registration & admit card dates await the official CUET-PG 2027 bulletin.',
      events: [
        { event: 'Exam Dates (NTA Calendar)', date: 'March 2–5, 8–9, 12, 15–19, 24–25 & 29–31, 2027', officialUrl: 'https://exams.nta.nic.in/cuet-pg/', status: 'confirmed' },
        { event: 'Registration Window', date: 'Not yet announced; check the official portal', officialUrl: 'https://exams.nta.nic.in/cuet-pg/', status: 'not yet announced' },
        { event: 'Admit Card & Result', date: 'Not yet announced; check the official portal', officialUrl: 'https://exams.nta.nic.in/cuet-pg/', status: 'not yet announced' }
      ]
    },

    relatedExamSlugs: ['cuet-ug', 'gate', 'cat']
  },

  'mht-cet': {
    slug: 'mht-cet',
    name: 'MHT-CET',
    shortName: 'MHT-CET',
    officialTitle: 'Maharashtra Health and Technical Common Entrance Test',
    conductingAuthority: 'State Common Entrance Test Cell, Maharashtra',
    officialPortal: 'https://cetcell.mahacet.org',
    category: 'State Engineering & Pharmacy',
    tagline: 'Complete MHT-CET 2027 guide: confirmed two-attempt April/May dates for PCB & PCM groups, 200-mark zero negative marking pattern, COEP/VJTI cutoffs, and CAP guide.',
    metaTitle: 'MHT CET 2027: Two-Attempt Dates, Pattern & CAP | CareerPilot',
    metaDescription: 'MHT CET 2027 official schedule (Apr–May two attempts): 200 marks, zero negative marking, 20% Class 11 + 80% Class 12 syllabus, COEP/VJTI cutoffs & CAP.',
    primaryTargetKeyword: 'mht cet 2027 exam dates pattern and syllabus',
    lastUpdated: '2026-12-09',
    datePublished: '2026-12-09',

    overview: {
      purpose: 'MHT-CET is Maharashtra’s statutory state-level computer-based entrance examination conducted annually by the State Common Entrance Test Cell for B.E./B.Tech, B.Pharm, and Pharm.D admissions across government, autonomous (COEP, VJTI, ICT Mumbai, SPIT), and private engineering institutes through the centralized CAP admissions process.',
      admissionScope: [
        'Primary state quota gateway for COEP Technological University Pune, VJTI Mumbai, ICT Mumbai, SPIT Mumbai, PICT Pune, and Walchand College of Engineering Sangli',
        'Governs 85% Maharashtra State candidature seats and CAP counselling allocations across 300+ engineering and pharmacy institutes',
        'Separates Physics-Chemistry-Mathematics (PCM) scores for Engineering and Physics-Chemistry-Biology (PCB) scores for Pharmacy & Agriculture',
        'Features a two-attempt examination window in 2027 allowing candidates to improve percentiles across Attempt 1 and Attempt 2'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'State CET Cell, Maharashtra' },
        { label: 'PCM 2027 Dates', value: 'Apr 16–26 & May 10–15, 2027' },
        { label: 'PCB 2027 Dates', value: 'Apr 8–13 & May 6–8, 2027' },
        { label: 'Total Marks', value: '200 Marks (150 MCQs)' },
        { label: 'Negative Marking', value: 'ZERO Negative Marking' },
        { label: 'Syllabus Split', value: '20% Class 11 + 80% Class 12' }
      ],
      detailedDescription: [
        'For the 2027 cycle, the Maharashtra State Common Entrance Test Cell introduced a two-attempt schedule across April and May 2027 (PCB Group: April 8–13 & May 6–8, 2027; PCM Group: April 16–26 & May 10–15, 2027). Having zero negative marking makes question selection and rapid speed accuracy critical—top CSE branches at COEP and VJTI regularly demand 99.5+ MHT-CET percentiles.',
        'Questions draw strictly 20% weightage from Maharashtra State Board Class 11 chapters and 80% from Class 12 textbooks, with Mathematics carrying 2 marks per question (100 marks total for 50 Math questions) compared to 1 mark each in Physics and Chemistry (100 questions combined).'
      ]
    },

    pattern: {
      mode: 'Online Computer Based Test (CBT)',
      duration: '180 Minutes total: First 90 mins locked to Physics + Chemistry; Final 90 mins locked to Mathematics (PCM) or Biology (PCB)',
      totalMarks: 200,
      totalQuestions: '150 MCQs (PCM: 50 Physics, 50 Chemistry, 50 Mathematics; PCB: 50 Physics, 50 Chemistry, 100 Biology)',
      markingScheme: {
        correct: '+2 marks per Mathematics MCQ; +1 mark per Physics, Chemistry & Biology MCQ',
        incorrect: 'Zero negative marking (0 penalty)',
        unattempted: '0 marks'
      },
      mediumOfPaper: 'English, Marathi, and Urdu (Mathematics is in English only)',
      sections: [
        { subject: 'Section 1A: Physics', sectionA: '10 Class 11 Qs + 40 Class 12 Qs (1 mark each)', sectionB: '90-minute shared timer with Chemistry', totalMarks: 50 },
        { subject: 'Section 1B: Chemistry', sectionA: '10 Class 11 Qs + 40 Class 12 Qs (1 mark each)', sectionB: '90-minute shared timer with Physics', totalMarks: 50 },
        { subject: 'Section 2: Mathematics (PCM)', sectionA: '10 Class 11 Qs + 40 Class 12 Qs (2 marks each)', sectionB: 'Strict separate 90-minute timer', totalMarks: 100 }
      ],
      patternHighlights: [
        'Strict 90 + 90 minute sectional switching lock: candidates cannot use unused Physics/Chemistry time for Mathematics.',
        'Mathematics contributes 50% of the total 200-mark score (2 marks per MCQ).',
        'Zero negative marking means students should attempt 100% of questions strategically without penalty.',
        'Multi-shift raw marks are converted to percentile scores using normalization.'
      ]
    },

    eligibility: {
      ageLimit: 'No age limit for MHT-CET entrance exam.',
      qualifyingExam: 'Passed or appearing in Class 12 (HSC/CBSE/ISC or equivalent) with Physics & Mathematics plus Chemistry/Biotech/Biology/Technical Vocational subject.',
      compulsorySubjects: ['Physics & Mathematics (PCM Engineering) or Physics, Chemistry & Biology (PCB Pharmacy)'],
      minimumMarks: 'Typically 45% aggregate in Class 12 (40% for Maharashtra reserved/EWS/PwD candidates) in PCM/PCB subjects for CAP admissions.',
      attemptLimit: 'Two official attempts available in 2027 (April and May windows); verify best-of-two CAP rules in CET Cell brochure.',
      reservationRules: [
        '85% Maharashtra State seats follow state statutory reservations (SC, ST, VJ/DT-NT, OBC, SBC, SEBC/EWS as notified).',
        'Remaining 15% All India Quota seats allow candidates applying via JEE Main Paper 1 or MHT-CET merit rules as governed by State CET Cell.'
      ],
      detailedNotes: [
        'Non-Maharashtra candidates are eligible for All India seats; CAP Type A/B/C/D/E domicile rules govern home-university quota allocations.',
        'Read the official 2027 CAP Information Brochure carefully before document verification at FC centers.'
      ]
    },

    highYieldTopics: [
      {
        subject: 'Mathematics (100 Marks — High Weightage)',
        weightage: '50% of total score (80% Class 12 HSC weightage)',
        summary: 'Requires fast integration shortcuts, vector calculation fluency, and trigonometric precision in 90 minutes.',
        chapters: [
          { name: 'Calculus & Differential Equations', focusAreas: 'Derivatives, applications of derivatives, definite integration, area & differential equations' },
          { name: 'Vectors, 3D Geometry & Line/Plane', focusAreas: 'Dot/cross product, scalar triple product, pair of straight lines' },
          { name: 'Probability Distribution & Matrices', focusAreas: 'Binomial/Bernoulli distributions, adjoint & inverse matrices, logic' }
        ]
      },
      {
        subject: 'Physics & Chemistry (100 Marks Combined)',
        weightage: '50% combined; rapid 54-second-per-question pace',
        summary: 'Close alignment with Maharashtra HSC State Board textbooks (Balbharti) plus NCERT fundamentals.',
        chapters: [
          { name: 'Class 12 Rotational Dynamics & Thermodynamics', focusAreas: 'Moment of inertia, KTG, wave optics, current electricity, electrostatics' },
          { name: 'HSC Chemistry Solutions & Organic Conversions', focusAreas: 'Solid state, chemical kinetics, coordination compounds, aldehydes, ketones & carboxylic acids' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Stage 1: HSC Class 12 Textbook Line-by-Line Mastery',
        timeline: 'Months 1 to 3',
        milestones: [
          'Read Maharashtra State Board Class 12 Physics, Chemistry, and Maths textbooks thoroughly alongside Class 11 20%-weightage chapters.',
          'Build rapid one-line formula recall sheets for 1-minute speed.'
        ],
        recommendedStrategy: 'Direct State Board textbook statements frequently appear as MHT-CET Chemistry/Physics MCQs.'
      },
      {
        phase: 'Stage 2: 90+90 Timer Simulation & Shift PYQs',
        timeline: 'Final 6 Weeks before April & May Shifts',
        milestones: [
          'Practice 20+ full mocks adhering strictly to the 90-minute Physics+Chemistry lock followed by 90-minute Mathematics.',
          'Practice solving 50 Maths MCQs cleanly within 80 minutes leaving 10 minutes to bubble/mark remaining answers.'
        ],
        recommendedStrategy: 'Because negative marking is ZERO, mark educated guesses in the final 2 minutes of each timer block—never leave bubbles blank.'
      }
    ],

    examDayGuidelines: [
      'Carry MHT-CET Admit Card, valid original Government Photo ID, and check reporting time cleanly.',
      'Rough sheets are provided; complete all calculations cleanly inside the 90+90 min session.'
    ],

    faqs: [
      {
        question: 'When is MHT-CET 2027 scheduled?',
        answer: 'State CET Cell Maharashtra announced a two-attempt schedule for 2027: PCB Group on April 8–13 and May 6–8, 2027; PCM Group on April 16–26 and May 10–15, 2027.'
      },
      {
        question: 'Is there negative marking in MHT-CET 2027?',
        answer: 'No. MHT-CET has zero negative marking. Physics, Chemistry, and Biology carry 1 mark per correct MCQ, and Mathematics carries 2 marks per correct MCQ.'
      },
      {
        question: 'What is the Class 11 vs Class 12 syllabus split in MHT-CET?',
        answer: 'Approximately 20% weightage comes from selected Class 11 syllabus chapters and 80% weightage comes from the Class 12 Maharashtra HSC curriculum.'
      }
    ],

    relatedPlatformTools: [
      { title: 'MHT-CET College Cutoff Predictor', description: 'Estimate COEP, VJTI & Maharashtra CAP closing percentiles and ranks.', href: '/colleges/predictor?exam=MHT-CET', ctaText: 'Check CAP Cutoffs' },
      { title: 'Maharashtra Colleges Directory', description: 'Browse AISHE engineering & pharmacy institutions across Pune, Mumbai & Nagpur.', href: '/colleges', ctaText: 'Explore Colleges' },
      { title: '2027 Official Exam Calendar', description: 'Track MHT-CET PCB & PCM dates alongside JEE Main.', href: '/exam-calendar', ctaText: 'View Exam Calendar' },
      { title: 'JEE Main 2027 Guide', description: 'Compare JEE Main All-India quota & overlap topics.', href: '/exams/jee-main', ctaText: 'Read JEE Main Guide' },
      { title: 'Engineering PYQ Blueprints', description: 'Practice PCM speed drills across previous exam shifts.', href: '/papers/jee', ctaText: 'Explore Papers' }
    ],

    directAnswerFacts: [
      { question: 'When is MHT-CET 2027 scheduled?', shortAnswer: 'State CET Cell Maharashtra sets two attempts: PCB Apr 8–13 & May 6–8, 2027; PCM Apr 16–26 & May 10–15, 2027.' },
      { question: 'Is there negative marking in MHT-CET?', shortAnswer: 'Zero negative marking across all 150 MCQs (200 total marks: Physics & Chem +1 each; Math +2 per MCQ).' },
      { question: 'What is the Class 11 vs Class 12 syllabus split?', shortAnswer: '20% weightage from Maharashtra State Board Class 11 chapters and 80% from Class 12 HSC curriculum.' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'Based on Maharashtra State CET Cell cycles: ~₹1,000 General/OMS and ~₹800 Maharashtra reserved categories per group (verify 2027 CAP/CET brochure).',
      requiredDocuments: [
        'Maharashtra Domicile / Birth Certificate / School Leaving Certificate for State Type-A/B candidature',
        'Non-Creamy Layer (NCL valid till March 31 of admission year), EWS, or Caste Validity Certificate',
        'HSC Class 12 & SSC Class 10 mark sheets for Facilitation Center (FC) verification during CAP'
      ],
      applicationSteps: [
        'Register on cetcell.mahacet.org when 2027 CAP CET forms open and pick PCM, PCB, or both attempts.',
        'Lock 90+90 locked section mock timing (Physics+Chemistry 90 min, Math 90 min).',
        'After percentile normalization declaration, register separately for CAP centralized allotment.'
      ],
      admitCardAndKeyGuidance: 'Download shift admit cards via CET Cell login; challenge question keys during grievance window prior to multi-shift normalized percentiles.',
      counsellingAndColleges: 'CAP Rounds 1–3 allocate COEP Technological University, VJTI Mumbai, ICT Mumbai, PICT Pune, SPIT Mumbai & 300+ institutes via Home University (70%) and Other-than-HU (30%) Maharashtra quotas + 15% All India JEE/CET seats.'
    },

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-11',
      officialUrl: 'https://cetcell.mahacet.org',
      sourceNote: 'Last updated: 2026-12-09. Source: State Common Entrance Test Cell Maharashtra (cetcell.mahacet.org) 2027 examination schedule covering two attempts.',
      events: [
        { event: 'PCB Attempt 1 & Attempt 2 Dates', date: 'April 8–13, 2027 (Attempt 1) & May 6–8, 2027 (Attempt 2)', officialUrl: 'https://cetcell.mahacet.org', status: 'confirmed' },
        { event: 'PCM Attempt 1 & Attempt 2 Dates', date: 'April 16–26, 2027 (Attempt 1) & May 10–15, 2027 (Attempt 2)', officialUrl: 'https://cetcell.mahacet.org', status: 'confirmed' },
        { event: 'Registration & Admit Card Dates', date: 'Not yet announced; check the official portal', officialUrl: 'https://cetcell.mahacet.org', status: 'not yet announced' }
      ]
    },

    relatedExamSlugs: ['jee-main', 'bitsat', 'wbjee']
  },

  'viteee': {
    slug: 'viteee',
    name: 'VITEEE',
    shortName: 'VITEEE',
    officialTitle: 'Vellore Institute of Technology Engineering Entrance Examination',
    conductingAuthority: 'Vellore Institute of Technology (VIT)',
    officialPortal: 'https://viteee.vit.ac.in',
    category: 'Private Engineering Entrance',
    tagline: 'Complete VITEEE 2027 guide: active B.Tech 2027–28 applications, April 27–May 2 exam window, 125-question MPCEA/BPCEA pattern, eligibility, and VIT campus counselling.',
    metaTitle: 'VITEEE 2027: Application Open, Dates & Pattern | CareerPilot',
    metaDescription: 'VITEEE 2027 guide: active applications on viteee.vit.ac.in, Apr 27–May 2 CBT window, 125-Q CBT format, zero negative marking (verify brochure) & VIT fees.',
    primaryTargetKeyword: 'viteee 2027 exam dates pattern and application',
    lastUpdated: '2026-12-09',
    datePublished: '2026-12-09',

    overview: {
      purpose: 'The VIT Engineering Entrance Examination (VITEEE), conducted nationally by Vellore Institute of Technology, is an online computer-based test for B.Tech 2027–28 admission across VIT Vellore, Chennai, AP, and Bhopal campuses, assessing Physics, Chemistry, Mathematics or Biology, Aptitude, and English in 150 minutes.',
      admissionScope: [
        'Sole entrance test for B.Tech degrees across VIT Vellore, VIT Chennai, VIT-AP, and VIT Bhopal across 40+ engineering specializations',
        'Supports Category 1 to Category 5 tuition fee tiers ranked transparently by VITEEE rank order during online choice filling',
        'Allows PCM applicants (MPCEA) for all core engineering/CSE programs and PCB applicants (BPCEA) for Bio-engineering & Health Sciences B.Tech streams'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'VIT Vellore' },
        { label: 'Application Status', value: 'Open Now (2027–28 Cycle)' },
        { label: 'Test Window', value: 'Apr 27 – May 2, 2027 (Portal)' },
        { label: 'Total Questions', value: '125 MCQs (150 Minutes)' },
        { label: 'Mode', value: 'Online CBT (OTBS Slot Booking)' },
        { label: 'Eligibility', value: '60% PCM/PCB Class 12 (50% Reserved)' }
      ],
      detailedDescription: [
        'VITEEE 2027–28 B.Tech applications are officially open on viteee.vit.ac.in. Students pick preferred test cities and self-book their computer-based test slot through the Online Test Booking System (OTBS) ahead of the late April–early May test window.',
        'Wait carefully before memorizing historical marking formulas: candidates must verify the final 2027 Information Bulletin on viteee.vit.ac.in for any updates regarding negative marking or slot timing before exam day.'
      ]
    },

    pattern: {
      mode: 'Online CBT via test centers; slot selection via OTBS',
      duration: '2 Hours 30 Minutes (150 Minutes)',
      totalMarks: 125,
      totalQuestions: '125 Questions (Maths/Bio 40, Physics 35, Chemistry 35, Aptitude 10, English 5)',
      markingScheme: {
        correct: '+1 mark per MCQ (125 total in standard blueprint; verify 2027 brochure)',
        incorrect: 'Historically 0 negative marking (verify 2027 Information Bulletin carefully)',
        unattempted: '0 marks'
      },
      mediumOfPaper: 'English only',
      sections: [
        { subject: 'Mathematics (or Biology)', sectionA: '40 MCQs (NCERT Class 11–12 applied)', sectionB: 'Includes calculus, algebra & coordinate basics', totalMarks: 40 },
        { subject: 'Physics & Chemistry', sectionA: '35 Physics + 35 Chemistry MCQs', sectionB: 'NCERT concept & numerical recall', totalMarks: 70 },
        { subject: 'Aptitude & English', sectionA: '10 Quantitative/Data Aptitude + 5 English Qs', sectionB: 'Speed scoring section', totalMarks: 15 }
      ],
      patternHighlights: [
        '150 minutes for 125 MCQs rewards fast NCERT formula mastery.',
        'OTBS slot booking runs first-come, first-served prior to admit card download.'
      ]
    },

    eligibility: {
      ageLimit: 'Check exact birth-date cutoff (e.g., born on/after July 1, 2005 for 2027 cycle) directly in the 2027 VITEEE brochure.',
      qualifyingExam: 'Class 12 / 10+2 pass or appearing in 2027 with PCM (or PCB for select Bio branches).',
      compulsorySubjects: ['Physics, Chemistry, and Mathematics/Biology'],
      minimumMarks: '60% aggregate in PCM/PCB (50% for SC/ST and candidates from Jammu & Kashmir/Ladakh & North Eastern states).',
      attemptLimit: 'Annual admission cycle based on Class 12 eligibility.',
      reservationRules: ['Category relaxation (50% Class 12 PCM/PCB threshold) applies as notified by VIT Admissions.'],
      detailedNotes: ['VIT expressly warns applicants against fraudulent direct-admission claims; admissions strictly run via merit rank on viteee.vit.ac.in.']
    },

    highYieldTopics: [
      {
        subject: 'NCERT PCM + Aptitude Speed Focus',
        weightage: 'Core 125-MCQ Breakdown',
        summary: 'Focuses strongly on standard JEE Main Level-1 & NCERT examples across Physics, Chemistry, and Math.',
        chapters: [
          { name: 'Mathematics High Weightage', focusAreas: 'Differential equations, matrices, probability, vector algebra, conic sections' },
          { name: 'Chemistry & Aptitude', focusAreas: 'Electrochemistry, thermodynamics, carbonyls, data interpretation, syllogisms' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Stage 1: Parallel Prep Alongside JEE Session 2 & Boards',
        timeline: 'January to April 2027',
        milestones: [
          'Apply early on viteee.vit.ac.in and complete OTBS slot booking immediately upon notification.',
          'Leverage JEE Main & CBSE NCERT revision alongside 150-minute 125-question speed drills.'
        ],
        recommendedStrategy: 'Keep 10–15 timed mocks focusing on Aptitude + Chemistry quick sweeps.'
      }
    ],

    examDayGuidelines: [
      'Carry VITEEE e-admit card downloaded post-OTBS booking and original school/govt photo ID.',
      'Rough sheets provided inside test center.'
    ],

    faqs: [
      { question: 'Have VITEEE 2027 applications started?', answer: 'Yes, viteee.vit.ac.in confirms B.Tech 2027-28 VITEEE applications are open.' },
      { question: 'When is the expected VITEEE 2027 exam window?', answer: 'Public announcements indicate an April 27 to May 2, 2027 test window; verify your booked slot date directly on viteee.vit.ac.in.' }
    ],

    relatedPlatformTools: [
      { title: 'Compare JEE Main & BITSAT', description: 'Map engineering entrance overlaps across April–May 2027.', href: '/exams/bitsat', ctaText: 'View BITSAT Guide' },
      { title: 'COMEDK UGET 2027 Comparison', description: 'Explore 150+ Karnataka private engineering colleges via single CBT.', href: '/exams/comedk', ctaText: 'View COMEDK Guide' },
      { title: '2027 Official Exam Calendar', description: 'Track all 2027 engineering dates together.', href: '/exam-calendar', ctaText: 'Open Calendar' },
      { title: 'Engineering Papers Archive', description: 'Practice speed MCQs for engineering CBT exams.', href: '/papers/jee', ctaText: 'Browse Papers' },
      { title: 'AISHE College Directory', description: 'Compare engineering campuses across Tamil Nadu & India.', href: '/colleges', ctaText: 'Find Colleges' }
    ],

    directAnswerFacts: [
      { question: 'Is VITEEE 2027 registration open?', shortAnswer: 'Yes. B.Tech 2027–28 applications are currently active on viteee.vit.ac.in, with tentative exam window Apr 27 – May 2, 2027.' },
      { question: 'Does VITEEE have negative marking?', shortAnswer: 'Historically VITEEE carries 125 MCQs (+1/-0 with zero negative penalty; verify exact 2027 information brochure updates on viteee.vit.ac.in).' },
      { question: 'How are VIT tuition fee categories allotted?', shortAnswer: 'Counselling ranks allot Tuition Categories 1 to 5 across Vellore, Chennai, AP & Bhopal campuses based strictly on VITEEE rank.' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'Non-refundable VITEEE 2027 online application fee applies on viteee.vit.ac.in (₹1,450; apply before March 31, 2027; verify portal checkout).',
      requiredDocuments: [
        'Class 10 certificate + Class 12 PCM/PCB marks (60% PCM/PCB aggregate required for general admission; 50% reserved)',
        'Digital photo & signature matching VIT portal specs + Valid Photo ID during OTBS slot booking'
      ],
      applicationSteps: [
        'Apply early on viteee.vit.ac.in before March 2027 closing deadline to secure priority OTBS slot selection.',
        'Use the Online Test Booking System (OTBS) window to lock preferred test city, date, and shift timing.',
        'Verify tuition Category 1–5 financial commitment prior to online choice locking.'
      ],
      admitCardAndKeyGuidance: 'e-Admit card generates immediately upon OTBS slot confirmation; VIT publishes ranks directly (no public response key or raw marks sheet).',
      counsellingAndColleges: 'Centralized online counselling runs in phases strictly ordered by VITEEE AIR rank across VIT Vellore, VIT Chennai, VIT-AP, and VIT Bhopal.'
    },

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-11',
      officialUrl: 'https://viteee.vit.ac.in',
      sourceNote: 'Last checked: 2026-12-11. Source: viteee.vit.ac.in confirms B.Tech 2027-28 applications opened Oct 20, 2026 through Mar 31, 2027.',
      events: [
        { event: 'B.Tech 2027–28 Applications', date: 'Open now through March 31, 2027 (Fee ₹1,450 on viteee.vit.ac.in)', officialUrl: 'https://viteee.vit.ac.in', status: 'confirmed' },
        { event: 'CBT Exam Window', date: 'April 27 – May 2, 2027 (verify final slot details via OTBS/portal)', officialUrl: 'https://viteee.vit.ac.in', status: 'confirmed' },
        { event: 'Result & Counselling', date: 'Not yet announced; check the official portal', officialUrl: 'https://viteee.vit.ac.in', status: 'not yet announced' }
      ]
    },

    relatedExamSlugs: ['bitsat', 'jee-main', 'mht-cet']
  },

  'xat': {
    slug: 'xat',
    name: 'XAT',
    shortName: 'XAT',
    officialTitle: 'Xavier Aptitude Test',
    conductingAuthority: 'XLRI — Xavier School of Management, Jamshedpur',
    officialPortal: 'https://xatonline.in',
    category: 'Management',
    tagline: 'Definitive XAT 2027 guide: January 3, 2027 exam schedule, unique Decision Making section strategy, +1/-0.25 & unattempted penalty rules, and XLRI cutoffs.',
    metaTitle: 'XAT 2027: Jan 3 Date, DM & XLRI Cutoffs | CareerPilot',
    metaDescription: 'XAT 2027 guide for XLRI MBA: Jan 3, 2027 CBT schedule, Decision Making strategy, +1/-0.25 negative marking, unattempted rules & 160+ B-school cutoffs.',
    primaryTargetKeyword: 'xat 2027 exam pattern decision making and cutoffs',
    lastUpdated: '2026-12-12',
    datePublished: '2026-12-09',

    overview: {
      purpose: 'The Xavier Aptitude Test (XAT), conducted annually by XLRI Jamshedpur on xatonline.in, is India’s premier national MBA/PGDM entrance exam accepted by XLRI Jamshedpur/Delhi-NCR, XIMB, IMT Ghaziabad, and 160+ associate B-schools, testing Verbal & Logical Ability, Decision Making, Quantitative & Data Interpretation, and General Knowledge.',
      admissionScope: [
        'Primary entrance test for XLRI Jamshedpur and XLRI Delhi-NCR (BM, HRM & PGDM programs)',
        'Accepted by 160+ leading management institutions including XIMB, IMT Ghaziabad, TAPMI Manipal, MICA, GIM Goa, Great Lakes, and IRMA',
        'Distinct Decision Making (DM) case-study section tests ethical judgment, stakeholder balance, and business reasoning unlike speed-only tests'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'XLRI Jamshedpur' },
        { label: '2027 Exam Date', value: 'January 3, 2027 (Confirmed)' },
        { label: 'Part 1 + Part 2', value: '180 Minutes CBT Total' },
        { label: 'Marking Scheme', value: '+1 Correct / -0.25 Wrong' },
        { label: 'Unattempted Rule', value: '-0.10 after 8 Consecutive Skips' },
        { label: 'Key Differentiator', value: 'Decision Making Caselets' }
      ],
      detailedDescription: [
        'Scheduled on January 3, 2027 on xatonline.in, XAT offers major non-IIM admission redemption for CAT aspirants alongside distinctive scoring mechanics: every incorrect MCQ deducts 0.25 marks, while leaving more than 8 questions unattempted cumulatively triggers a -0.10 penalty per additional unattempted question.',
        'Because Part 2 General Knowledge carries zero negative marking and contributes during final XLRI interview selection rather than the Part 1 cutoff percentile, candidates focus maximum accuracy on Part 1 VALR, Decision Making, and QADI.'
      ]
    },

    pattern: {
      mode: 'Computer Based Test (CBT)',
      duration: '180 Minutes total across Part 1 & Part 2 GK (verify exact bulletin slot breakdown on xatonline.in)',
      totalMarks: 95,
      totalQuestions: 'Core Part 1 (VALR + Decision Making + QADI) + Part 2 General Knowledge',
      markingScheme: {
        correct: '+1 mark for every correct Part 1 answer',
        incorrect: '-0.25 mark penalty per wrong answer; GK has zero negative marking',
        unattempted: 'First 8 unattempted questions exempt; -0.10 per question beyond 8 unattempted'
      },
      mediumOfPaper: 'English only',
      sections: [
        { subject: 'Verbal & Logical Ability (VALR)', sectionA: 'Critical reasoning, poems, RC passages & grammar', sectionB: 'Higher conceptual inference than CAT', totalMarks: 26 },
        { subject: 'Decision Making (DM)', sectionA: 'Ethical dilemmas, HR conflicts, corporate caselets', sectionB: 'Requires balanced practical decisions avoiding extremes', totalMarks: 21 },
        { subject: 'Quantitative Ability & DI (QADI)', sectionA: 'Geometry, numbers, algebra, functions & multi-table DI', sectionB: 'Longer multi-concept questions with zero rush', totalMarks: 28 },
        { subject: 'Part 2: General Knowledge (GK)', sectionA: 'Current affairs, economy & business static trivia', sectionB: 'No negative marking; used at XLRI PI stage', totalMarks: 20 }
      ],
      patternHighlights: [
        'Manage the 8-unattempted-question exemption intentionally so penalties do not erode percentile.',
        'Part 1 alone governs primary shortlisting percentiles; GK is evaluated separately by XLRI.'
      ]
    },

    eligibility: {
      ageLimit: 'No upper age limit.',
      qualifyingExam: 'Recognized Bachelor’s degree of minimum 3 years in any discipline; final-year 2027 graduating students can apply.',
      compulsorySubjects: ['Graduation in any stream'],
      minimumMarks: 'Graduation pass (no minimum % cap to sit XAT; institute criteria vary).',
      attemptLimit: 'Unlimited attempts.',
      reservationRules: ['Individual associate institutions follow their respective institutional norms; check xatonline.in for XLRI seat policies.'],
      detailedNotes: ['XAT scores remain a primary backup and standalone goal for Tier-1 MBA/HRM admits alongside CAT.']
    },

    highYieldTopics: [
      {
        subject: 'Decision Making Mastery',
        weightage: '21 Questions — Decisive Sectional Hurdle',
        summary: 'Practice past 10 years of official XLRI Decision Making papers to calibrate ethical & stakeholder neutrality.',
        chapters: [
          { name: 'Ethical & HR Dilemmas', focusAreas: 'Long-term legal compliance, customer trust, employee fairness without extreme assumptions' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Stage 1: Past XAT Decision Making & QADI Deepening (Post-CAT Sprint)',
        timeline: 'December 2026',
        milestones: [
          'Solve 8–10 official XAT previous papers focusing exclusively on DM answer logic and VALR poem/RC inference.',
          'Practice full 3-hour stamina tests with unattempted penalty tracking ahead of January 3, 2027.'
        ],
        recommendedStrategy: 'Avoid aggressive wild guessing, but target leaving at most 8–12 unattempted items total across Part 1.'
      }
    ],

    examDayGuidelines: [
      'Carry XAT Admit Card, valid original photo ID, and verify January 3, 2027 test center reporting window.'
    ],

    faqs: [
      { question: 'When is XAT 2027 held?', answer: 'XAT 2027 is scheduled for January 3, 2027 as published on xatonline.in.' },
      { question: 'How does the XAT unattempted penalty work?', answer: 'The first 8 unattempted questions incur zero penalty; each unattempted question in Part 1 beyond 8 incurs a -0.10 mark deduction.' }
    ],

    relatedPlatformTools: [
      { title: 'Compare CAT & IIM Eligibility', description: 'Review MBA percentiles, 204-mark pattern & profile scoring.', href: '/exams/cat', ctaText: 'View CAT Hub' },
      { title: 'CMAT 2027 (Open till Dec 20)', description: 'NTA national MBA exam scheduled February 11, 2027.', href: '/exams/cmat', ctaText: 'View CMAT Guide' },
      { title: 'CAT & Management Papers', description: 'Review MBA question patterns across sections.', href: '/papers/cat', ctaText: 'Practice MBA Papers' },
      { title: '2027 Exam Calendar', description: 'Track all 2027 MBA entrance portals.', href: '/exam-calendar', ctaText: 'View Calendar' },
      { title: 'CA + MBA Finance Track', description: 'Explore Chartered Accountant + MBA dual options.', href: '/careers/chartered-accountant', ctaText: 'Explore Career Guide' }
    ],

    directAnswerFacts: [
      { question: 'When is XAT 2027 exam date?', shortAnswer: 'XLRI Jamshedpur conducts XAT 2027 on Sunday, January 3, 2027 across 110+ test cities.' },
      { question: 'How does XAT unattempted negative marking work?', shortAnswer: 'Up to 8 skipped questions carry zero penalty; every unattempted question beyond 8 in Part 1 deducts -0.10 mark (wrong MCQs deduct -0.25).' },
      { question: 'Does XLRI count GK in initial interview shortlists?', shortAnswer: 'No. GK (Part 2) carries zero negative marking and enters evaluation during XLRI GD-PI selection rather than initial BM/HRM percentile cutoffs.' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'XAT 2027 base registration ₹2,300 plus ₹200 per XLRI program (BM/HRM) via xatonline.in (extended Dec 11, 2026 deadline has passed; verify latest portal status before submitting).',
      requiredDocuments: [
        'Graduation marksheets & degree certificate + Class 10/12 scores for XLRI program shortlisting',
        'XAT Admit Card & valid original Photo ID at center',
        'Work experience documentation for XLRI interview rounds'
      ],
      applicationSteps: [
        'Complete registration on xatonline.in and apply explicitly to XAMI partner institutes (XIMB, IMT Ghaziabad, GIM Goa, TAPMI, Great Lakes).',
        'Practice Decision Making (DM) caselets separating stakeholder ethics, legality & business viability.',
        'Reconcile unattempted penalty budget inside Part 1 so no random guesses leak -0.25 marks unnecessarily.'
      ],
      admitCardAndKeyGuidance: 'Download XAT 2027 Admit Card from xatonline.in dashboard ahead of Jan 3, 2027; response sheets and normalized percentiles declare before XLRI GD-PI shortlists.',
      counsellingAndColleges: 'Scores govern XLRI Jamshedpur & XLRI Delhi-NCR (BM and flagship HRM) plus 160+ associate MBA institutes running independent GD-PI rounds.'
    },

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-12',
      officialUrl: 'https://xatonline.in',
      sourceNote: 'Last checked: 2026-12-12. Source: xatonline.in (extended registration deadline Dec 11, 2026 has passed; Admit Card expected ~Dec 20; Exam Jan 3, 2027).',
      events: [
        { event: 'Extended Registration Window', date: 'Extended till 11 December 2026 (deadline passed; Fee ₹2,300 + ₹200/XLRI program)', officialUrl: 'https://xatonline.in', status: 'confirmed' },
        { event: 'XAT 2027 Exam Date', date: 'January 3, 2027 (2:00 PM – 5:00 PM)', officialUrl: 'https://xatonline.in', status: 'confirmed' },
        { event: 'Admit Card & Result', date: 'Admit card expected Dec 20, 2026 on xatonline.in', officialUrl: 'https://xatonline.in', status: 'confirmed' }
      ]
    },

    relatedExamSlugs: ['cat', 'cuet-pg']
  },

  'cbse-boards': {
    slug: 'cbse-boards',
    name: 'CBSE Boards',
    shortName: 'CBSE Boards',
    officialTitle: 'CBSE Class 10 & Class 12 Board Examinations 2027',
    conductingAuthority: 'Central Board of Secondary Education (CBSE)',
    officialPortal: 'https://www.cbse.gov.in',
    category: 'School Boards',
    tagline: 'Official CBSE Class 10 & 12 Board Exam 2027 date sheet guide: February 16 start date (10:30 AM IST), passing norms, NCERT focus, and post-board stream/exam roadmaps.',
    metaTitle: 'CBSE Board Exam 2027: Class 10 & 12 Date Sheet | CareerPilot',
    metaDescription: 'Official CBSE Class 10 & 12 2027 Board Exam guide: exams begin Feb 16, 2027 at 10:30 AM (Mar 9 / Apr 9 close), 75% entrance link & stream roadmap.',
    primaryTargetKeyword: 'cbse class 10 and 12 board exam 2027 date sheet',
    lastUpdated: '2026-12-09',
    datePublished: '2026-11-06',

    overview: {
      purpose: 'The Central Board of Secondary Education (CBSE) Class 10 (Secondary) and Class 12 (Senior School) 2027 examinations evaluate student mastery across NCERT curricula nationwide beginning February 16, 2027 at 10:30 AM IST (published under official circular dated November 6, 2026), directly unlocking post-10th stream selection and Class 12 entrance eligibility (75% NIT/IIT/BITS norms).',
      admissionScope: [
        'Class 10 (Feb 16 – Mar 9, 2027, 83 subjects): governs Class 11 stream eligibility across Science (PCM/PCB/PCMB), Commerce, and Humanities; pair with our Class 10 Stream Selector tool below',
        'Class 12 (Feb 16 – Apr 9, 2027, 121 subjects): satisfies mandatory entrance bars — 75% (65% SC/ST) or Top 20 percentile for NITs/IIITs/IITs via JoSAA, BITSAT PCM 75% rules, and 50% PCB for NEET UG',
        'Class 12 NCERT syllabi directly power JEE Main, NEET UG, CUET UG, and CLAT examinations',
        'Consolidated Class 10 & 12 architecture: identical timing, passing bylaws, and DigiLocker credentials live cleanly together while linking tailored post-10th and post-12th pathways'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'CBSE (cbse.gov.in)' },
        { label: 'Start Date (10 & 12)', value: 'February 16, 2027 (10:30 AM)' },
        { label: 'Class 10 End Date', value: 'March 9, 2027 (83 Subjects)' },
        { label: 'Class 12 End Date', value: 'April 9, 2027 (121 Subjects)' },
        { label: 'Passing Criteria', value: '33% Combined/Practical Rules' },
        { label: 'NCERT Alignment', value: 'Feeds JEE, NEET & CUET' }
      ],
      detailedDescription: [
        'Official CBSE 2027 circulars on cbse.gov.in schedule Class 10 written exams from February 16 to March 9, 2027 and Class 12 board exams from February 16 to April 9, 2027, starting uniformly at 10:30 AM IST. Synchronizing board revision cleanly between January JEE Session 1 and May NEET/CUET protects both percentile targets and the 75% Class 12 admission bar.',
        'CBSE competency-based items (case studies, assertion-reasoning, source-based questions) now carry increased weightage alongside descriptive derivations—making official CBSE Sample Question Papers and NCERT Exemplar sets indispensable.'
      ]
    },

    pattern: {
      mode: 'Offline Descriptive + Objective Competency Pen-and-Paper Board Examination',
      duration: '3 Hours (10:30 AM – 1:30 PM IST) with 15-minute reading window (10:15 AM – 10:30 AM)',
      totalMarks: 100,
      totalQuestions: 'Theory (70/80 marks) + Internal Assessment / Practical Project (20/30 marks) = 100 marks per subject',
      markingScheme: {
        correct: 'Step-wise CBSE official marking scheme awards partial credit for intermediate derivations and diagrams',
        incorrect: 'Zero negative marking across all MCQs and subjective sections',
        unattempted: '0 marks'
      },
      mediumOfPaper: 'English and Hindi',
      sections: [
        { subject: 'Section A: Competency & MCQs', sectionA: 'MCQs & Assertion-Reasoning (1 mark each)', sectionB: 'Zero negative marking; tests NCERT line clarity', totalMarks: 20 },
        { subject: 'Sections B–D: Short & Long Answers', sectionA: '2, 3 & 5-mark analytical derivations', sectionB: 'Follow step-wise CBSE marking keywords', totalMarks: 48 },
        { subject: 'Section E: Case-Based / Source Passages', sectionA: 'Applied 4-mark scenario sub-questions', sectionB: 'Bridges NCERT theory to real applications', totalMarks: 12 }
      ],
      patternHighlights: [
        'Use the 10:15 AM – 10:30 AM reading window strictly to plan choices and verify case-study comprehension.',
        'In Class 12 Physics, Chemistry, and Biology (70 theory + 30 practical), students must pass theory and practical components separately per CBSE rules.'
      ]
    },

    eligibility: {
      ageLimit: 'Minimum secondary attendance & school registration via CBSE Pariksha Sangam portal.',
      qualifyingExam: '75% mandatory minimum attendance recorded up to January 1 (medical/board exemptions apply under CBSE bylaws).',
      compulsorySubjects: ['Minimum 5 core subjects registered in Class 10/12; optional 6th/7th subject permitted per CBSE scheme'],
      minimumMarks: '33% aggregate overall (and separately in theory + practical for Class 12 practical subjects).',
      attemptLimit: 'Compartment / Improvement exam provisions available post-results per CBSE rules.',
      reservationRules: ['PwD / CWSN exemptions (scribe, compensatory time, optional subject accommodations) provided under official CBSE notifications.'],
      detailedNotes: ['Check specific 75% aggregate entrance criteria carefully (NIT/IIT JoSAA top-20 percentile vs aggregate; BITSAT requires 75% PCM aggregate AND 60% individual marks).']
    },

    highYieldTopics: [
      {
        subject: 'Class 12 PCM / PCB Bridge to 2027 Entrances',
        weightage: 'High Dual-Benefit Coverage',
        summary: 'NCERT Class 12 Organic Chemistry, Electrochemistry, Optics, Calculus, and Genetics serve both Board 95%+ scores and CUET/NEET/JEE.',
        chapters: [
          { name: 'CBSE Sample Papers & Marking Scheme', focusAreas: 'Official cbseacademic.nic.in Sample Question Papers (SQP) and Previous Year Board Paper marking keys' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Stage 1: CBSE Pre-Boards & Sample Paper Mastery',
        timeline: 'December 2026 – January 2027',
        milestones: [
          'Solve 5 years of CBSE Board papers and official SQPs in exact 10:30 AM–1:30 PM windows.',
          'Complete practical file submissions, viva preparation, and internal assessments on schedule.'
        ],
        recommendedStrategy: 'Class 12 JEE aspirants should finish Session 1 by Jan 28 and pivot immediately into 2 weeks of subjective CBSE derivation & diagram practice.'
      }
    ],

    examDayGuidelines: [
      'Carry original signed CBSE Admit Card, school ID card, and transparent stationery pouch.',
      'Reach exam venue by 9:45 AM; entry gates typically close strictly at 10:00 AM prior to question paper reading at 10:15 AM.'
    ],

    faqs: [
      { question: 'When do CBSE Class 10 and 12 Board Exams 2027 begin?', answer: 'Both CBSE Class 10 and Class 12 2027 written board examinations begin on February 16, 2027 at 10:30 AM IST. Class 10 ends March 9, 2027 and Class 12 ends April 9, 2027.' },
      { question: 'What percentage is required in CBSE Class 12 for NITs, IITs, and BITS?', answer: 'CBSE requires 33% to pass boards, but JoSAA/IIT/NIT admission requires 75% Class 12 aggregate (65% SC/ST) or Top 20 percentile, while BITSAT requires 75% PCM aggregate with 60% in each subject.' }
    ],

    relatedPlatformTools: [
      { title: 'Class 10 Stream Selector', description: 'Compare PCM, PCB, Commerce & Humanities after Class 10.', href: '/tools/stream-selector', ctaText: 'Launch Stream Selector' },
      { title: 'PCM vs PCB vs PCMB Guide', description: 'Compare Class 11–12 workload & entrance options.', href: '/guides/pcm-vs-pcb-vs-pcmb', ctaText: 'Read Stream Guide' },
      { title: 'CBSE & School Question Papers', description: 'Review school & board paper formats.', href: '/papers/school', ctaText: 'Explore Board Papers' },
      { title: 'CUET-UG 2027 Guide', description: 'Turn Class 12 NCERT mastery into DU/Central University admits.', href: '/exams/cuet-ug', ctaText: 'View CUET-UG Guide' }
    ],

    directAnswerFacts: [
      { question: 'When was the CBSE 2027 date sheet released and when do exams begin?', shortAnswer: 'CBSE released official circulars on November 6, 2026 (cbse.gov.in). Both Class 10 & Class 12 begin February 16, 2027 at 10:30 AM IST.' },
      { question: 'When do CBSE Class 10 and Class 12 2027 exams end?', shortAnswer: 'Class 10 (83 subjects) concludes March 9, 2027; Class 12 (121 subjects) concludes April 9, 2027.' },
      { question: 'Why keep Class 10 and Class 12 in one CBSE hub?', shortAnswer: 'Over 80% of statutory exam-day timing, 33% passing rules, Competency SQP format & DigiLocker verification are identical; distinct post-10th Stream Selector & post-12th CUET/JEE paths link cleanly below.' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'LOC / Registration processed strictly through CBSE-affiliated schools (private candidates apply directly via CBSE portal in Sep–Oct ahead of February boards).',
      requiredDocuments: [
        'Original School-Signed CBSE Admit Card (carry every exam morning before 10:00 AM gate lock)',
        'School Photo ID Card + transparent stationery pouch without electronic watches/devices',
        'DigiLocker account linked with Aadhaar/Mobile for instant post-result Pass Certificate & Migration access'
      ],
      applicationSteps: [
        'Verify LOC subject codes carefully on school records well before practical exams begin in Jan–Feb 2027.',
        'Download official CBSE Sample Question Papers (cbseacademic.nic.in) to practice competency & case-study sections.',
        'Class 12 candidates balance Jan JEE Session 1 cleanly before Feb 16–Apr 9 board descriptive papers.'
      ],
      admitCardAndKeyGuidance: 'CBSE distributes physical/signed Admit Cards exclusively via schools (private candidates download from cbse.gov.in); verification, photocopy & re-evaluation windows open strictly per notified post-result schedule.',
      counsellingAndColleges: 'Class 10 graduates choose streams via our Stream Selector (/tools/stream-selector); Class 12 students preserve 75% (JoSAA/BITSAT) marks & pivot immediately to CUET-UG, NEET-UG, JEE Main April & CLAT pathways.'
    },

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-11',
      officialUrl: 'https://www.cbse.gov.in',
      sourceNote: 'Last checked: 2026-12-11. Source: CBSE Circular CBSE/Date Sheet/X-XII/2026-27 (published Nov 6, 2026 on cbse.gov.in).',
      events: [
        { event: 'Official 2027 Date Sheet Released', date: 'November 6, 2026 (Class X & XII Circulars)', officialUrl: 'https://www.cbse.gov.in', status: 'confirmed' },
        { event: 'Board Exam Start Date (10 & 12)', date: 'February 16, 2027 (10:30 AM IST daily)', officialUrl: 'https://www.cbse.gov.in', status: 'confirmed' },
        { event: 'Class 10 Concluding Date', date: 'March 9, 2027 (covering 83 subjects)', officialUrl: 'https://www.cbse.gov.in', status: 'confirmed' },
        { event: 'Class 12 Concluding Date', date: 'April 9, 2027 (covering 121 subjects)', officialUrl: 'https://www.cbse.gov.in', status: 'confirmed' },
        { event: 'Results', date: 'Not yet announced; check the official portal', officialUrl: 'https://www.cbse.gov.in', status: 'not yet announced' }
      ]
    },

    relatedExamSlugs: ['cuet-ug', 'jee-main', 'neet-ug']
  },

  'comedk': {
    slug: 'comedk',
    name: 'COMEDK UGET',
    shortName: 'COMEDK UGET',
    officialTitle: 'Consortium of Medical, Engineering and Dental Colleges of Karnataka Under Graduate Entrance Test',
    conductingAuthority: 'COMEDK (Consortium of Karnataka Institutions)',
    officialPortal: 'https://www.comedk.org',
    category: 'Engineering',
    tagline: 'Complete COMEDK UGET 2027 guide: 180-MCQ zero-negative-marking CBT, Bengaluru engineering college cutoffs (RVCE, BMSCE, MSRIT), and fee rules.',
    metaTitle: 'COMEDK UGET 2027: Pattern, RVCE Cutoffs & Guide | CareerPilot',
    metaDescription: 'COMEDK UGET 2027 guide: 180-MCQ CBT (zero negative marking), PCM syllabus, RVCE/BMSCE/MSRIT CSE cutoffs & centralized counselling guide.',
    primaryTargetKeyword: 'comedk uget 2027 exam pattern and cutoffs',
    lastUpdated: '2026-12-09',
    datePublished: '2026-12-09',

    overview: {
      purpose: 'COMEDK UGET is the national merit-based computer-based entrance test conducted for B.E./B.Tech admissions across 150+ private unaided engineering colleges in Bengaluru and Karnataka — opening direct All-India non-domicile admission pathways to premier tech-corridor institutes including RVCE, BMSCE, MSRIT, Dayananda Sagar, and NIE Mysuru.',
      admissionScope: [
        'All-India non-Karnataka students can compete fairly without state domicile restrictions for Bengaluru tech campuses (RVCE, BMSCE, BMSIT, MSRIT, SJCE/JSS Mysuru)',
        'Over 20,000 B.E./B.Tech seats filled annually via single-window transparent centralized online COMEDK counselling',
        'Distinct from KCET (which restricts General Engineering government/quota seats strictly to Karnataka domicile students)',
        'Tests pure NCERT Class 11 & 12 PCM speed across 180 minutes with ZERO negative marking'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'COMEDK Bengaluru' },
        { label: 'Total Marks', value: '180 Marks (180 MCQs)' },
        { label: 'Negative Marking', value: 'ZERO Negative Marking' },
        { label: 'Duration', value: '180 Minutes (1 min / Q)' },
        { label: 'Participating Colleges', value: '150+ Karnataka Institutes' },
        { label: '2027 Schedule', value: 'Awaiting Official Notice' }
      ],
      detailedDescription: [
        'For engineering aspirants across India targeting Bengaluru’s software ecosystem, COMEDK UGET provides one of the highest-ROI backup pathways alongside JEE Main and BITSAT. Unlike JEE Main’s 75-question conceptual rigor, COMEDK tests speed and recall across 180 direct multiple-choice questions (60 each in Physics, Chemistry, Mathematics) inside 180 minutes — exactly 60 seconds per question.',
        'The official COMEDK 2027 notification on comedk.org is awaited (historically opening registration in February for a May CBT test date). Monitoring exact tuition fee caps and round-wise cancellation penalties before participating in centralized counselling prevents heavy forfeiture fees.'
      ]
    },

    pattern: {
      mode: 'Online Computer Based Test (CBT) at pan-India test centers',
      duration: '3 Hours (180 Minutes)',
      totalMarks: 180,
      totalQuestions: '180 Mandatory MCQs (60 Physics, 60 Chemistry, 60 Mathematics)',
      markingScheme: {
        correct: '+1 mark per correct MCQ response',
        incorrect: 'ZERO negative marking (0 penalty)',
        unattempted: '0 marks'
      },
      mediumOfPaper: 'English only',
      sections: [
        { subject: 'Physics', sectionA: '60 Single-Choice MCQs (NCERT Class 11 & 12)', sectionB: 'Speed calculation drills', totalMarks: 60 },
        { subject: 'Chemistry', sectionA: '60 Single-Choice MCQs (Organic, Inorganic, Physical)', sectionB: 'High accuracy NCERT recall', totalMarks: 60 },
        { subject: 'Mathematics', sectionA: '60 Single-Choice MCQs (Calculus, Algebra, Coordinate)', sectionB: 'Time-management anchor', totalMarks: 60 }
      ],
      patternHighlights: [
        'Exactly 1 minute per question across 180 questions without sectional locks.',
        'Zero negative marking requires attempting all 180 MCQs before final submission.',
        'Tie-breakers use total Chemistry+Physics percentile/marks or lowest negative/least wrong attempts as defined in brochure.'
      ]
    },

    eligibility: {
      ageLimit: 'No upper age limit; follow Class 12 engineering council norms.',
      qualifyingExam: 'Class 12 / 2nd PUC with Physics, Mathematics and English compulsory + Chemistry/Biotech/Biology/CS/Electronics.',
      compulsorySubjects: ['Physics', 'Mathematics', 'English'],
      minimumMarks: '45% aggregate in PCM/specified subjects (40% for Karnataka SC/ST/OBC candidates). Check official 2027 brochure.',
      attemptLimit: 'No restriction on repeat attempts; valid only for current admission academic year.',
      reservationRules: ['COMEDK general merit seats do not apply central OBC/EWS reservations; KKR (Kalyana-Karnataka Region) has designated institutional quota buckets where verified.'],
      detailedNotes: ['Check comedk.org official 2027 Information Brochure once published for exact KKR documentation and Uni-GAUGE separation rules.']
    },

    highYieldTopics: [
      {
        subject: 'Speed PCM Strategy (All 3 Subjects Equal 60 Marks)',
        weightage: 'Equal 33.3% Share Each',
        summary: 'Because Physics, Chemistry, and Mathematics hold equal weightage, finishing Chemistry in 30–35 minutes creates crucial margin for lengthy Mathematics integrations.',
        chapters: [
          { name: 'Physical & Organic Chemistry Quick Recall', focusAreas: 'NCERT Electrochemistry, Coordination Compounds, Aldehydes/Ketones, Biomolecules, Chemical Kinetics' },
          { name: 'Mathematics Matrices, Vectors & Integrals', focusAreas: 'Standard definite integral shortcuts, determinants, 3D lines/planes, complex numbers' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Stage 1: Complete JEE Main Session 1 Syllabus Before Pacing COMEDK Speed Sets',
        timeline: 'Jan – Mar 2027',
        milestones: [
          'Build complete Class 11 + 12 NCERT concept coverage via JEE Main prep.',
          'Practice 60-second MCQ mental arithmetic without relying on multi-step JEE Advanced derivations.'
        ],
        recommendedStrategy: 'Score 125–140+/180 in mocks to target CSE/ISE branches inside RVCE, BMSCE, or MSRIT (historically under top 1,500–3,000 ranks).'
      }
    ],

    examDayGuidelines: [
      'Carry TAT (Test Admission Ticket) downloaded from comedk.org + two recent passport photographs + original Photo ID.',
      'Attempt 100% of MCQs cleanly; reserve final 4 minutes strictly for guessing unresolved items.'
    ],

    faqs: [
      { question: 'Is COMEDK UGET open to students outside Karnataka?', answer: 'Yes. COMEDK UGET is open nationwide to Indian citizens regardless of state domicile across 150+ Karnataka private engineering colleges.' },
      { question: 'Is there negative marking in COMEDK UGET?', answer: 'No. Every correct answer earns +1 mark and wrong or unanswered items incur zero penalty.' }
    ],

    relatedPlatformTools: [
      { title: 'Compare JEE Main & BITSAT', description: 'Compare COMEDK PCM speed format against JEE Main and MHT-CET.', href: '/exams/jee-main', ctaText: 'View JEE Main Hub' },
      { title: 'Karnataka Engineering Directory', description: 'Browse AISHE-listed colleges in Bengaluru, Mysuru & Karnataka.', href: '/colleges/state/karnataka', ctaText: 'Explore Karnataka Colleges' },
      { title: 'Engineering PYQ Archive', description: 'Build speed across PCM formula questions.', href: '/papers/jee', ctaText: 'Explore Papers' },
      { title: '2027 Official Exam Calendar', description: 'Monitor official comedk.org announcement dates.', href: '/exam-calendar', ctaText: 'Open Calendar' }
    ],

    directAnswerFacts: [
      { question: 'Has COMEDK UGET 2027 date been released?', shortAnswer: 'Not yet. COMEDK UGET 2027 registration & May exam notification are awaiting official publication on comedk.org.' },
      { question: 'What is COMEDK pattern and negative marking?', shortAnswer: '180 MCQs (60 Physics, 60 Chemistry, 60 Mathematics) in 180 minutes for 180 total marks with ZERO negative marking.' },
      { question: 'Can non-Karnataka students write COMEDK?', shortAnswer: 'Yes, COMEDK accepts all Indian Class 12 PCM candidates nationwide without Karnataka domicile constraints.' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'Based on recent COMEDK UGET cycles: ~₹1,800 (+ convenience tax) for COMEDK-only application on comedk.org (verify 2027 brochure).',
      requiredDocuments: [
        'Class 10/SSLC & Class 12 PCM marks card + Unique ID Proof (Aadhaar/Passport/Voter/PAN)',
        'Digital signature, candidate photo & parent signature uploaded to exact portal dimension rules'
      ],
      applicationSteps: [
        'Apply strictly on comedk.org once Feb/Mar registration opens and lock three city preferences.',
        'Download Test Admission Ticket (TAT) prior to May CBT test and preserve invigilator-signed copy till counselling.',
        'Upload documents carefully during online COMEDK Verification Portal before Round 1 choice filling.'
      ],
      admitCardAndKeyGuidance: 'COMEDK publishes Provisional Answer Keys within days of CBT completion with challenge window prior to Final Answer Key and Rank Card.',
      counsellingAndColleges: '3 centralized online counselling rounds fill B.E./B.Tech seats at RVCE, BMSCE, MSRIT, BIT, DSCE, SJCE/JSS Mysuru & 150+ Karnataka private institutes — review "Reject & Upgrade" / "Accept & Freeze" rules carefully before Round 2/3.'
    },

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-11',
      officialUrl: 'https://www.comedk.org',
      sourceNote: 'Last updated: 2026-12-09. Source: comedk.org. Official COMEDK UGET 2027 brochure & exam schedule await publication.',
      events: [
        { event: 'Registration & Brochure Release', date: 'Not yet announced; check the official portal', officialUrl: 'https://www.comedk.org', status: 'not yet announced' },
        { event: 'COMEDK UGET 2027 Exam Date', date: 'Not yet announced; check the official portal', officialUrl: 'https://www.comedk.org', status: 'not yet announced' }
      ]
    },

    relatedExamSlugs: ['jee-main', 'mht-cet', 'viteee', 'bitsat']
  },

  'iit-jam': {
    slug: 'iit-jam',
    name: 'IIT JAM',
    shortName: 'IIT JAM',
    officialTitle: 'Joint Admission Test for Masters',
    conductingAuthority: 'IIT Kharagpur (Organizing Institute 2027)',
    officialPortal: 'https://jam.iitkgp.ac.in',
    category: 'Postgraduate Admissions',
    tagline: 'Official IIT JAM 2027 guide (IIT Kharagpur): confirmed Feb 14 exam date, Mar 18 result, 7 test papers, MCQ+MSQ+NAT pattern & JOAPS M.Sc. admissions.',
    metaTitle: 'IIT JAM 2027: Feb 14 Date, 7 Papers & JOAPS | CareerPilot',
    metaDescription: 'IIT JAM 2027 official guide (IIT Kharagpur): Feb 14, 2027 CBT, Mar 18 result, 60-Q (100 marks) MCQ/MSQ/NAT format & IIT/IISc M.Sc. cutoffs.',
    primaryTargetKeyword: 'iit jam 2027 exam date syllabus and pattern',
    lastUpdated: '2026-12-09',
    datePublished: '2026-12-09',

    overview: {
      purpose: 'IIT JAM (Joint Admission Test for Masters), organized for the 2027 cycle by IIT Kharagpur, is India’s flagship national CBT gateway to M.Sc., M.Sc. (Tech.), Joint M.Sc.-Ph.D., and Dual-Degree programs across 21 IITs and IISc Bengaluru, plus NITs/CFTIs via CCMN counselling.',
      admissionScope: [
        'Pure Sciences & Applied M.Sc. across IIT Bombay, IIT Delhi, IIT Madras, IIT Kanpur, IIT Kharagpur, IIT Roorkee & IISc Bengaluru via JOAPS',
        '7 distinct subjects: Biotechnology (BT), Chemistry (CY), Economics (EN), Geology (GG), Mathematics (MA), Mathematical Statistics (MS), and Physics (PH)',
        'Qualifying JAM scores also unlock NIT & IIEST M.Sc. seats through centralized CCMN counselling and IISER Integrated Ph.D. interviews'
      ],
      keyStats: [
        { label: 'Organizing IIT', value: 'IIT Kharagpur' },
        { label: 'Exam Date 2027', value: 'February 14, 2027 (Confirmed)' },
        { label: 'Result Date', value: 'March 18, 2027' },
        { label: 'Total Marks', value: '100 Marks (60 Questions)' },
        { label: 'Duration', value: '3 Hours (180 Minutes)' },
        { label: 'Test Papers', value: '7 Subjects (Up to 2 Chosen)' }
      ],
      detailedDescription: [
        'Organized by IIT Kharagpur (jam.iitkgp.ac.in), IIT JAM 2027 is officially confirmed for Sunday, February 14, 2027 across two 3-hour shifts — Forenoon 9:30 AM–12:30 PM (Chemistry CY, Geology GG, Mathematics MA) and Afternoon 2:30 PM–5:30 PM (Biotechnology BT, Economics EN, Mathematical Statistics MS, Physics PH) — with results scheduled for March 18, 2027.',
        'The 60-question, 100-mark exam combines negative-marked single-choice MCQs (Section A) with zero-negative-marking MSQs (Section B) and Numerical Answer Type questions (Section C), testing deep conceptual command rather than formula memorization.'
      ]
    },

    pattern: {
      mode: 'Online Computer Based Test (CBT) with virtual scientific calculator',
      duration: '3 Hours (180 Minutes)',
      totalMarks: 100,
      totalQuestions: '60 Questions across Sections A (30 MCQ), B (10 MSQ), and C (20 NAT)',
      markingScheme: {
        correct: 'Section A: +1 (10 Qs) / +2 (20 Qs); Section B: +2 each; Section C: +1 (10 Qs) / +2 (10 Qs)',
        incorrect: 'Section A MCQ ONLY: -1/3 for 1-mark & -2/3 for 2-mark. ZERO negative marking in Section B (MSQ) and Section C (NAT).',
        unattempted: '0 marks'
      },
      mediumOfPaper: 'English only',
      sections: [
        { subject: 'Section A: 30 MCQs', sectionA: '10 x 1m + 20 x 2m (Single correct)', sectionB: '-1/3 & -2/3 negative penalty', totalMarks: 50 },
        { subject: 'Section B: 10 MSQs', sectionA: '10 x 2m (Multiple options correct)', sectionB: 'Zero partial marks; Zero negative marking', totalMarks: 20 },
        { subject: 'Section C: 20 NATs', sectionA: '10 x 1m + 10 x 2m (Virtual keypad numeric)', sectionB: 'Zero negative marking', totalMarks: 30 }
      ],
      patternHighlights: [
        'Section B (MSQ) + Section C (NAT) make up 50 out of 100 marks with zero negative marking penalty.',
        'No physical calculators allowed; master the IIT JAM virtual scientific calculator ahead of Feb 14.'
      ]
    },

    eligibility: {
      ageLimit: 'No age limit. Foreign nationals with Indian degrees/eligible criteria also follow brochure norms.',
      qualifyingExam: 'Bachelor’s degree completed or appearing in final year of 2027 examinations across qualifying science/economics/technology streams.',
      compulsorySubjects: ['Check exact IIT program-level Class 12 / UG subject prerequisites (e.g. Math for Economics/CS) in JAM 2027 Information Brochure'],
      minimumMarks: 'Program-specific minimum CGPA/percentage requirements verified during JOAPS admission offer (no flat bar to sit JAM itself).',
      attemptLimit: 'Unlimited attempts.',
      reservationRules: ['Central Government EWS (10%), OBC-NCL (27%), SC (15%), ST (7.5%) and PwD (5% horizontal) quotas apply on IIT/NIT seats.'],
      detailedNotes: ['Check JOAPS seat allocation matrix carefully because qualifying JAM rank alone does not bypass specific IIT program UG subject constraints.']
    },

    highYieldTopics: [
      {
        subject: 'Core Science Conceptual & NAT Precision (PH / CY / MA / BT / EN)',
        weightage: '50% Zero-Negative MSQ+NAT Core',
        summary: 'Consistent accuracy in MSQs (exact complete option identification) and unit/sign precision in NAT questions separates top 200 AIR ranks from general qualifiers.',
        chapters: [
          { name: 'Mathematics / Physics Core Derivations', focusAreas: 'Linear Algebra, Real Analysis, Differential Equations; Quantum Mechanics, Electromagnetism, Statistical Physics' },
          { name: 'Chemistry / Biotechnology / Economics Core', focusAreas: 'Organic mechanisms, Physical Thermodynamics, Quantum Chemistry; Biochemistry, Genetics; Econometrics & Macroeconomics' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Final Countdown (Dec 2026 – Feb 14, 2027)',
        timeline: 'Final 9 Weeks',
        milestones: [
          'Solve 10 years of IIT JAM subject PYQs exclusively with the virtual calculator.',
          'Eliminate silly sign/rounding errors on Section C NAT inputs and strict subset checks in MSQ.'
        ],
        recommendedStrategy: 'Target 55–65+ raw marks out of 100 in most science papers (check subject difficulty trends) to unlock top-5 IIT M.Sc. seats.'
      }
    ],

    examDayGuidelines: [
      'Download IIT JAM 2027 Admit Card from JOAPS (jam.iitkgp.ac.in) and carry the identical Photo ID uploaded on form.',
      'Reach center 90 minutes before Forenoon / Afternoon session shift.'
    ],

    faqs: [
      { question: 'When is IIT JAM 2027 exam and result declared?', answer: 'IIT Kharagpur conducts IIT JAM 2027 on February 14, 2027 and declares official results on March 18, 2027.' },
      { question: 'How is IIT JAM different from CUET-PG?', answer: 'IIT JAM admits directly into M.Sc. & Integrated Ph.D. programs across IITs, IISc & NITs (via JOAPS/CCMN), whereas CUET-PG governs Central Universities like DU, JNU & BHU.' }
    ],

    relatedPlatformTools: [
      { title: 'Compare CUET-PG 2027', description: 'Prepare simultaneously for Central University MA/M.Sc. in March 2027.', href: '/exams/cuet-pg', ctaText: 'View CUET-PG Guide' },
      { title: 'Compare GATE 2027', description: 'Check 3-year GATE Science/CS pathway for M.Tech & Ph.D.', href: '/exams/gate', ctaText: 'View GATE Guide' },
      { title: 'Data Scientist Career Roadmap', description: 'M.Sc. Mathematics/Statistics to Quantitative & Data Science careers.', href: '/careers/data-scientist', ctaText: 'Read Data Science Guide' },
      { title: '2027 Official Exam Calendar', description: 'Track JAM Feb 14 & CUET-PG March dates side by side.', href: '/exam-calendar', ctaText: 'Open Calendar' }
    ],

    directAnswerFacts: [
      { question: 'When is IIT JAM 2027 held?', shortAnswer: 'Sunday, February 14, 2027 (organized by IIT Kharagpur), with official results declared on March 18, 2027.' },
      { question: 'What is IIT JAM marking scheme and negative marking?', shortAnswer: '60 questions / 100 marks in 3h: Section A MCQs have -1/3 & -2/3 negative marking, while Section B (MSQ) & C (NAT) have ZERO negative marking.' },
      { question: 'Which colleges accept IIT JAM 2027 scores?', shortAnswer: '21 IITs + IISc Bengaluru via JOAPS, plus NITs & IIEST Shibpur via CCMN centralized M.Sc. counselling.' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'GOAPS/JOAPS fee for IIT JAM 2027 (registration closed): ~₹1,800 (1 paper) / ~₹2,500 (2 papers) Unreserved; reduced fee for Female/SC/ST/PwD.',
      requiredDocuments: [
        'B.Sc. / UG Semester transcripts (proof of qualifying pass + CGPA submitted during JOAPS April–May deadline)',
        'Original photo ID matching JOAPS profile + Valid EWS / OBC-NCL / SC / ST / PwD certificate'
      ],
      applicationSteps: [
        'Download IIT JAM 2027 Admit Card from jam.iitkgp.ac.in in January 2027 ahead of Feb 14 exam.',
        'Check candidate response sheet & challenge provisional answer key on JOAPS before March 18 results.',
        'Submit JOAPS Admission Form (IITs) + separate CCMN application (NITs) after scorecard release.'
      ],
      admitCardAndKeyGuidance: 'IIT Kharagpur publishes response sheets & answer keys shortly after Feb 14, declaring final merit ranks on March 18, 2027.',
      counsellingAndColleges: 'JOAPS runs 4 rounds of IIT seat allotment (Freeze / Float / Withdraw); CCMN separately fills M.Sc. seats across 20+ NITs and CFTIs.'
    },

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-11',
      officialUrl: 'https://jam.iitkgp.ac.in',
      sourceNote: 'Last checked: 2026-12-11. Source: IIT Kharagpur Official JAM 2027 Portal & Information Brochure (Aug 31, 2026).',
      events: [
        { event: 'IIT JAM 2027 Exam Date', date: '14 February 2027 (Sunday)', officialUrl: 'https://jam.iitkgp.ac.in', status: 'confirmed' },
        { event: 'IIT JAM 2027 Result', date: '18 March 2027', officialUrl: 'https://jam.iitkgp.ac.in', status: 'confirmed' }
      ]
    },

    relatedExamSlugs: ['cuet-pg', 'gate', 'cat']
  },

  'cmat': {
    slug: 'cmat',
    name: 'CMAT',
    shortName: 'CMAT',
    officialTitle: 'Common Management Admission Test',
    conductingAuthority: 'National Testing Agency (NTA)',
    officialPortal: 'https://cmat.nta.nic.in/',
    category: 'Management',
    tagline: 'Official CMAT 2027 guide (Registration OPEN till Dec 20, 2026): Feb 11 CBT schedule, 400-mark 5-section pattern, Innovation & Entrepreneurship, & B-schools.',
    metaTitle: 'CMAT 2027: Reg Open Till Dec 20, Feb 11 Exam | CareerPilot',
    metaDescription: 'Official CMAT 2027 NTA guide: Apply till Dec 20, 2026 (Exam Feb 11, 2027). Full 400-mark 5-section pattern, JBIMS/SIMSREE/KJ Somaiya cutoffs & guide.',
    primaryTargetKeyword: 'cmat 2027 registration last date exam date and pattern',
    lastUpdated: '2026-12-09',
    datePublished: '2026-12-09',

    overview: {
      purpose: 'The Common Management Admission Test (CMAT), conducted by the National Testing Agency (NTA), is a premier 3-hour national MBA/PGDM entrance examination accepted by over 1,300 AICTE-approved management institutions across India, highlighted by top high-ROI Mumbai/Pune/Delhi campuses including JBIMS (All India quota), SIMSREE, PUMBA, KJ Somaiya, Welingkar, and GIM.',
      admissionScope: [
        'Primary national MBA option with ACTIVE registration open right now until December 20, 2026 (cmat.nta.nic.in/)',
        'Accepted across Maharashtra MBA CAP (JBIMS, SIMSREE, PUMBA All-India seats), KJ Somaiya, Great Lakes, BIMTECH, IFMR & 1,300+ AICTE institutes',
        'Tests 5 balanced sections including Unique Innovation & Entrepreneurship (20 MCQs) with 180 total minutes and ZERO sectional timing lock'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'NTA' },
        { label: 'Reg Deadline', value: 'Dec 20, 2026 (OPEN NOW)' },
        { label: 'Confirmed Exam Date', value: 'February 11, 2027' },
        { label: 'Total Marks', value: '400 Marks (100 MCQs)' },
        { label: 'Duration', value: '3 Hours (180 Mins)' },
        { label: 'Marking Rule', value: '+4 Correct / -1 Incorrect' }
      ],
      detailedDescription: [
        'Per the active NTA CMAT 2027 public notice on cmat.nta.nic.in/, online applications remain open through December 20, 2026 (with late fee payment Dec 22–25 and correction window Dec 26–28, 2026), Admit Cards issue February 4, 2027, and the Computer Based Test takes place on February 11, 2027 (superseding the initial Feb 7 draft calendar slot).',
        'Unlike CAT or XAT, CMAT has ZERO strict sectional time caps: students freely allocate 180 minutes across 20 Quantitative Techniques, 20 Logical Reasoning, 20 Language Comprehension, 20 General Awareness, and 20 Innovation & Entrepreneurship questions.'
      ]
    },

    pattern: {
      mode: 'Online Computer Based Test (CBT)',
      duration: '3 Hours (180 Minutes — flexible across all 5 sections)',
      totalMarks: 400,
      totalQuestions: '100 Compulsory MCQs (20 per section across 5 sections)',
      markingScheme: {
        correct: '+4 marks per correct MCQ',
        incorrect: '-1 mark penalty per incorrect answer',
        unattempted: '0 marks'
      },
      mediumOfPaper: 'English only',
      sections: [
        { subject: 'Quantitative Techniques & Data Interpretation', sectionA: '20 MCQs (Arithmetic, Algebra, DI tables)', sectionB: '80 Marks', totalMarks: 80 },
        { subject: 'Logical Reasoning', sectionA: '20 MCQs (Arrangements, Blood Relations, Syllogisms)', sectionB: '80 Marks', totalMarks: 80 },
        { subject: 'Language Comprehension', sectionA: '20 MCQs (RC passages, Idioms, Grammar)', sectionB: '80 Marks', totalMarks: 80 },
        { subject: 'General Awareness + Innovation & Entrepreneurship', sectionA: '20 GK + 20 Innovation/Startup MCQs', sectionB: '160 Marks Combined', totalMarks: 160 }
      ],
      patternHighlights: [
        'Unrestricted intra-section movement inside 180 minutes — finish GK + Innovation in 25 minutes leaving 150+ minutes for QA/LR/RC.',
        '99.9+ percentile unlocks All-India seats at JBIMS & SIMSREE through Maharashtra MBA CAP.'
      ]
    },

    eligibility: {
      ageLimit: 'No age restriction.',
      qualifyingExam: 'Recognized Bachelor’s Degree in any discipline; final-year 2027 graduating students eligible.',
      compulsorySubjects: ['Any recognized undergraduate degree stream (BA, B.Com, B.Sc, B.Tech, BBA)'],
      minimumMarks: 'Pass in graduation to sit CMAT (participating B-schools require 50% Gen / 45% reserved during admission).',
      attemptLimit: 'Unlimited attempts.',
      reservationRules: ['AICTE/Maharashtra CAP/Central university quotas applied at individual institute admission portals.'],
      detailedNotes: ['Check active NTA CMAT 2027 Information Bulletin on cmat.nta.nic.in/ prior to locking December 20 form.']
    },

    highYieldTopics: [
      {
        subject: 'Innovation & Entrepreneurship + Static/Business GK (160/400 Marks)',
        weightage: '40% Scoring Anchor',
        summary: 'Unlike CAT, 40% of CMAT marks come from Business GK and Startup/Innovation frameworks (angel funding, incubators, MSME/DPIIT terms, IP concepts) solvable at high accuracy.',
        chapters: [
          { name: 'Innovation & Entrepreneurship Frameworks', focusAreas: 'Bootstrapping, Venture Capital stages, Patents/Trademarks, Design Thinking, Lean Startup, Indian MSME schemes' },
          { name: 'Arithmetic & LR Speed Modules', focusAreas: 'Ratio, Percentage, Profit/Loss, Linear Arrangements, Coding-Decoding' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: '60-Day Sprint (Dec 2026 – Feb 11, 2027)',
        timeline: 'Final 9 Weeks',
        milestones: [
          'Complete NTA CMAT 2027 registration before December 20, 2026 deadline.',
          'Dedicate 30 mins daily to Business/Current GK + Innovation concepts alongside CAT/XAT Quant revision.'
        ],
        recommendedStrategy: 'Targeting 315–340+ out of 400 puts candidates strongly into the 99.5+ percentile bracket.'
      }
    ],

    examDayGuidelines: [
      'Download NTA CMAT Admit Card on February 4, 2027 and carry identical government photo ID.',
      'Check response sheet & provisional key on cmat.nta.nic.in/ post-exam.'
    ],

    faqs: [
      { question: 'What is the CMAT 2027 registration last date and exam date?', answer: 'CMAT 2027 online registration is OPEN until December 20, 2026 (late fee Dec 22–25; corrections Dec 26–28), Admit Card releases February 4, 2027, and the exam is scheduled for February 11, 2027.' },
      { question: 'Does JBIMS accept CMAT scores?', answer: 'Yes, All-India seats across JBIMS, SIMSREE, and Maharashtra B-schools under MAH-MBA CAP accept high CMAT scores (typically 99.9+ percentile for JBIMS).' }
    ],

    relatedPlatformTools: [
      { title: 'Compare CAT 2026 / 2027 Hub', description: 'Compare CMAT 400-mark format with IIM CAT 204-mark structure.', href: '/exams/cat', ctaText: 'View CAT Hub' },
      { title: 'XAT 2027 MBA Guide', description: 'Check XLRI Jamshedpur January 3 MBA test.', href: '/exams/xat', ctaText: 'View XAT 2027 Guide' },
      { title: 'MBA Question Papers', description: 'Inspect past management QA, LR & RC patterns.', href: '/papers/cat', ctaText: 'Browse MBA Papers' },
      { title: '2027 Official Exam Calendar', description: 'Track Dec 20 CMAT registration & Feb 11 test.', href: '/exam-calendar?category=management', ctaText: 'Open Calendar' }
    ],

    directAnswerFacts: [
      { question: 'Is CMAT 2027 registration open?', shortAnswer: 'Yes! Active till Dec 20, 2026 on cmat.nta.nic.in/ (Admit Feb 4; Exam Feb 11, 2027).' },
      { question: 'What are CMAT total marks and sections?', shortAnswer: '400 marks across 100 MCQs (20 each in QT/DI, LR, English, GK, and Innovation & Entrepreneurship) in 180 minutes (+4/-1).' },
      { question: 'Is there sectional time limit in CMAT?', shortAnswer: 'No — candidates move freely across all 5 sections during the full 180 minutes.' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'NTA CMAT 2027 Bulletin (p. 4): General Male ₹2,500; General Female / Gen-EWS / SC / ST / PwD / OBC-NCL / Third Gender ₹1,250. Apply before Dec 20, 2026; optional late fee window Dec 22–25 (+₹500); correction window Dec 26–28.',
      requiredDocuments: ['Degree/appearing academic records, signature & photo scans, Aadhaar/ID + Category/UDID certificate if applicable.'],
      applicationSteps: [
        'Apply at cmat.nta.nic.in/ before Dec 20, 2026 (correction window Dec 26–28).',
        'Download Admit Card Feb 4, 2027; take Feb 11 CBT.',
        'Apply individually to non-CAP B-schools + Maharashtra MAH-CET CAP (May–June) with final scorecard.'
      ],
      admitCardAndKeyGuidance: 'Admit card releases Feb 4, 2027; NTA releases response sheets + challenge key prior to percentile score declaration.',
      counsellingAndColleges: 'Apply individually to KJ Somaiya, Great Lakes, Welingkar, GIM, IMT Nagpur/Hyderabad AND register under MAH-MBA CAP for All-India seats at JBIMS & SIMSREE.'
    },

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-11',
      officialUrl: 'https://cmat.nta.nic.in/',
      sourceNote: 'Last checked: 2026-12-11. Source: NTA CMAT 2027 Public Notice & Info Bulletin p. 4 (Nov 23, 2026; Gen Male ₹2,500 / Female & Reserved ₹1,250; active registration till Dec 20, 2026; Exam Date Feb 11, 2027).',
      events: [
        { event: 'Registration Window (OPEN NOW)', date: 'Open till 20 December 2026 (late fee 22–25 Dec)', officialUrl: 'https://cmat.nta.nic.in/', status: 'confirmed' },
        { event: 'Correction Window', date: '26 – 28 December 2026', officialUrl: 'https://cmat.nta.nic.in/', status: 'confirmed' },
        { event: 'Admit Card Release', date: '4 February 2027', officialUrl: 'https://cmat.nta.nic.in/', status: 'confirmed' },
        { event: 'CMAT 2027 Exam Date', date: '11 February 2027', officialUrl: 'https://cmat.nta.nic.in/', status: 'confirmed' }
      ]
    },

    relatedExamSlugs: ['cat', 'xat', 'cuet-pg']
  },

  'ailet': {
    slug: 'ailet',
    name: 'AILET',
    shortName: 'AILET',
    officialTitle: 'All India Law Entrance Test',
    conductingAuthority: 'National Law University, Delhi (NLU Delhi)',
    officialPortal: 'https://nationallawuniversitydelhi.in',
    category: 'Law',
    tagline: 'Official AILET 2027 guide (NLU Delhi): Dec 13, 2026 test schedule (2–4 PM), 150-MCQ pattern (+1/-0.25), zero Legal Reasoning section, & cutoffs.',
    metaTitle: 'AILET 2027 (NLU Delhi): Dec 13 Date & Pattern | CareerPilot',
    metaDescription: 'AILET 2027 guide for NLU Delhi BA LLB: Dec 13, 2026 (2–4 PM) test, 150 MCQs (English 50, GK 30, Logical 70), -0.25 penalty & seat matrix.',
    primaryTargetKeyword: 'ailet 2027 exam pattern date and cutoffs nlu delhi',
    lastUpdated: '2026-12-09',
    datePublished: '2026-12-09',

    overview: {
      purpose: 'The All India Law Entrance Test (AILET) is conducted exclusively by National Law University, Delhi (NLU Delhi) for admission to its undergraduate B.A. LL.B. (Hons.), postgraduate LL.M., and doctoral Ph.D. programs across 150 objective multiple-choice questions — standing completely independent from the 26-NLU CLAT Consortium seat allotment.',
      admissionScope: [
        'Sole national gateway to National Law University Delhi (Consortium of NLUs / CLAT scores are NOT accepted by NLU Delhi)',
        'Approximately ~110–120 B.A. LL.B. (Hons.) seats making it one of India’s most selective undergraduate legal tests',
        'Unique 3-section speed format weighting Logical Reasoning at 70/150 marks without any separate Legal Reasoning section'
      ],
      keyStats: [
        { label: 'Conducting Body', value: 'NLU Delhi' },
        { label: 'AILET 2027 Date', value: 'Dec 13, 2026 (2–4 PM)' },
        { label: 'Total Marks', value: '150 Marks (150 MCQs)' },
        { label: 'Duration', value: '120 Minutes (1.25Q/min)' },
        { label: 'Negative Marking', value: '+1 / -0.25 Penalty' },
        { label: 'Separate Legal Section', value: 'Removed (Merged in LR)' }
      ],
      detailedDescription: [
        'Scheduled for Sunday, December 13, 2026 from 2:00 PM to 4:00 PM IST across designated offline OMR centers, AILET 2027 features 150 objective MCQs totaling 150 marks inside 120 minutes: English Language (50 marks), Current Affairs & General Knowledge (30 marks), and Logical Reasoning (70 marks).',
        'Because there is no separate Quantitative Techniques or standalone Legal Knowledge section, speed and critical-reasoning endurance across long passages — balanced against -0.25 negative marking — govern shortlisting to NLU Delhi Sector 14, Dwarka.'
      ]
    },

    pattern: {
      mode: 'Offline Pen-and-Paper OMR Examination',
      duration: '120 Minutes (2 Hours — 2:00 PM to 4:00 PM IST)',
      totalMarks: 150,
      totalQuestions: '150 MCQs (50 English + 30 GK/CA + 70 Logical Reasoning)',
      markingScheme: {
        correct: '+1 mark per correct MCQ',
        incorrect: '-0.25 mark penalty per wrong answer',
        unattempted: '0 marks'
      },
      mediumOfPaper: 'English only',
      sections: [
        { subject: 'Section A: English Language', sectionA: '50 MCQs (Passage reading, Inference, Vocabulary)', sectionB: 'Critical reading core', totalMarks: 50 },
        { subject: 'Section B: Current Affairs & General Knowledge', sectionA: '30 MCQs (1-line national, legal, intl events)', sectionB: 'Finish in 10 minutes', totalMarks: 30 },
        { subject: 'Section C: Logical Reasoning', sectionA: '70 MCQs (Critical Reasoning + Analytical Reasoning; includes legal-principle logic)', sectionB: 'Primary rank driver (46.7%)', totalMarks: 70 }
      ],
      patternHighlights: [
        'No separate Quantitative or standalone Legal GK section; legal-principle arguments are tested strictly as Logical Reasoning.',
        'Tie-breaking prioritizes higher marks in Logical Reasoning, then age.'
      ]
    },

    eligibility: {
      ageLimit: 'No upper age limit for BA LLB (Hons.).',
      qualifyingExam: 'Senior Secondary School Examination (Class 12 or equivalent) with minimum qualifying aggregate percentage.',
      compulsorySubjects: ['Any Class 12 stream (Arts, Commerce, Science)'],
      minimumMarks: 'Minimum 45% in Class 12 (42% OBC; 40% SC/ST/PwD) per NLU Delhi brochure.',
      attemptLimit: 'No attempt limit.',
      reservationRules: ['NLU Delhi statutory quotas (SC, ST, OBC-NCL, EWS, PwD, Kashmiri Migrants & Foreign Nationals as per official notice).'],
      detailedNotes: ['Check nationallawuniversitydelhi.in official AILET 2027 merit list & invite list timelines post-December 13.']
    },

    highYieldTopics: [
      {
        subject: '70-Mark Logical Reasoning + 50-Mark English Endurance',
        weightage: '80% of Paper (120 / 150 Marks)',
        summary: 'Solving 150 Qs in 120 minutes requires under 45 seconds average per English/LR question while saving 10 quick minutes for 30 GK items.',
        chapters: [
          { name: 'Critical & Principle-Based Reasoning', focusAreas: 'Strengthening/weakening arguments, assumptions, paradox resolution, legal principle application' },
          { name: 'Speed Current Affairs (Last 12 Months)', focusAreas: 'Supreme Court constitutional judgments, international treaties, awards, bills' }
        ]
      }
    ],

    preparationRoadmap: [
      {
        phase: 'Final 4-Day Execution Plan (Before Dec 13, 2026)',
        timeline: 'Final Week',
        milestones: [
          'Take 2 OMR mocks strictly during 2:00 PM – 4:00 PM afternoon focus slot.',
          'Revise Legal & Constitutional Current Affairs facts without overloading new GK.'
        ],
        recommendedStrategy: 'Keep accuracy >= 82% in English and Logical Reasoning instead of blind OMR bubbling under -0.25 risk.'
      }
    ],

    examDayGuidelines: [
      'Carry NLU Delhi AILET 2027 Admit Card + Original Photo ID + Black/Blue Ballpoint Pen before 1:30 PM gate check.',
      'Confirm OMR bubbling circle cleanly; tie-breaking favors Logical Reasoning section score.'
    ],

    faqs: [
      { question: 'When is AILET 2027 scheduled?', answer: 'AILET 2027 for NLU Delhi takes place on Sunday, December 13, 2026 from 2:00 PM to 4:00 PM IST.' },
      { question: 'Does NLU Delhi accept CLAT scores?', answer: 'No. NLU Delhi conducts AILET separately and admits B.A. LL.B. & LL.M. students exclusively via AILET ranks.' }
    ],

    relatedPlatformTools: [
      { title: 'Compare CLAT 2027 Guide', description: 'Compare 26-NLU Consortium CLAT Dec 6 format with NLU Delhi AILET.', href: '/exams/clat', ctaText: 'View CLAT Guide' },
      { title: 'Commercial Lawyer Roadmap', description: 'Explore NLU graduation, judicial clerkships & corporate Big Law tracks.', href: '/careers/commercial-lawyer', ctaText: 'Read Law Roadmap' },
      { title: 'Law Entrance PYQ Formats', description: 'Review passage comprehension & legal argument benchmarks.', href: '/papers/clat', ctaText: 'Explore Law Papers' },
      { title: '2027 Official Exam Calendar', description: 'Track AILET Dec 13 test & Dec result notices.', href: '/exam-calendar?category=law', ctaText: 'Open Calendar' }
    ],

    directAnswerFacts: [
      { question: 'When is AILET 2027 exam held?', shortAnswer: 'Sunday, December 13, 2026 (2:00 PM – 4:00 PM IST) exclusively for NLU Delhi.' },
      { question: 'What is AILET 2027 total marks and pattern?', shortAnswer: '150 MCQs for 150 marks in 120 minutes: English (50), GK (30), Logical Reasoning (70), with +1/-0.25 negative marking.' },
      { question: 'Is there a separate Legal Reasoning section in AILET?', shortAnswer: 'No standalone Legal Reasoning or Math section; legal-principle logic appears inside the 70-mark Logical Reasoning block.' }
    ],

    lifecycleChecklist: {
      applicationFeeSummary: 'NLU Delhi registration closed Nov 2026; typical fee ~₹3,500 Gen (~₹1,500 SC/ST/PwD; BPL exempt).',
      requiredDocuments: ['Class 10/12 certificates, Category/EWS/PwD docs + AILET Admit Card + counselling invite fee at merit list publication.'],
      applicationSteps: [
        'Download AILET 2027 Admit Card from nationallawuniversitydelhi.in.',
        'Check Provisional Answer Key objections immediately following Dec 13 exam.',
        'Register for NLU Delhi Online Counselling immediately upon Merit/Invite List announcement.'
      ],
      admitCardAndKeyGuidance: 'NLU Delhi issues provisional master answer key & invites objections within 48 hours of Dec 13 test before final merit list.',
      counsellingAndColleges: 'Strictly NLU Delhi (Sector 14 Dwarka, New Delhi) admissions via AILET Invite & Waitlist rounds.'
    },

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-11',
      officialUrl: 'https://nationallawuniversitydelhi.in',
      sourceNote: 'Last checked: 2026-12-11. Source: NLU Delhi Official Portal confirming AILET 2027 Admit Card open till Dec 13 (1:30 PM) & Exam Dec 13, 2026 (2–4 PM).',
      events: [
        { event: 'AILET 2027 Exam Date', date: '13 December 2026 (2:00 PM – 4:00 PM IST)', officialUrl: 'https://nationallawuniversitydelhi.in', status: 'confirmed' },
        { event: 'Provisional Key & Merit List', date: 'Not yet announced; check the official portal', officialUrl: 'https://nationallawuniversitydelhi.in', status: 'not yet announced' }
      ]
    },

    relatedExamSlugs: ['clat', 'cuet-ug', 'upsc-cse']
  }
};
