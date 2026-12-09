import type { ExamHubDetail } from './examHubData';

export const EXAM_HUBS_2027: Record<string, ExamHubDetail> = {
  'cuet-pg': {
    slug: 'cuet-pg',
    name: 'CUET-PG',
    shortName: 'CUET-PG',
    officialTitle: 'Common University Entrance Test (Postgraduate)',
    conductingAuthority: 'National Testing Agency (NTA)',
    officialPortal: 'https://exams.nta.nic.in/',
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
      { title: '2027 Official Exam Calendar', description: 'Track NTA dates across CUET-PG, GATE and IIT JAM.', href: '/exam-calendar', ctaText: 'View Exam Calendar' },
      { title: 'CUET-UG Hub Comparison', description: 'Explore NTA undergraduate CUET-UG rules & marking.', href: '/exams/cuet-ug', ctaText: 'View CUET-UG Guide' },
      { title: 'CareerPilot AI Advisor', description: 'Discuss M.A./M.Sc. vs MBA career tracks (AI guidance).', href: '/ai-chat', ctaText: 'Ask AI Advisor' }
    ],

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-09',
      officialUrl: 'https://exams.nta.nic.in/',
      sourceNote: 'Last updated: 2026-12-09. Source: NTA Annual Examination Calendar up to March 2027 (confirmed CBT exam windows). Exact registration & admit card dates await detailed NTA CUET-PG 2027 bulletin.',
      events: [
        { event: 'Exam Dates (NTA Calendar)', date: 'March 2–5, 8–9, 12, 15–19, 24–25 & 29–31, 2027', officialUrl: 'https://exams.nta.nic.in/', status: 'confirmed' },
        { event: 'Registration Window', date: 'Not yet announced; check the official portal', officialUrl: 'https://exams.nta.nic.in/', status: 'not yet announced' },
        { event: 'Admit Card & Result', date: 'Not yet announced; check the official portal', officialUrl: 'https://exams.nta.nic.in/', status: 'not yet announced' }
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
      { title: 'Maharashtra Colleges Directory', description: 'Browse AISHE engineering & pharmacy institutions across Pune, Mumbai & Nagpur.', href: '/colleges', ctaText: 'Explore Colleges' },
      { title: '2027 Official Exam Calendar', description: 'Track MHT-CET PCB & PCM dates alongside JEE Main.', href: '/exam-calendar', ctaText: 'View Exam Calendar' },
      { title: 'JEE Main 2027 Guide', description: 'Compare JEE Main All-India quota & overlap topics.', href: '/exams/jee-main', ctaText: 'Read JEE Main Guide' },
      { title: 'Engineering PYQ Blueprints', description: 'Practice PCM speed drills across previous exam shifts.', href: '/papers/jee', ctaText: 'Explore Papers' }
    ],

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-09',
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
      { title: '2027 Official Exam Calendar', description: 'Track all 2027 engineering dates together.', href: '/exam-calendar', ctaText: 'Open Calendar' },
      { title: 'Engineering Papers Archive', description: 'Practice speed MCQs for engineering CBT exams.', href: '/papers/jee', ctaText: 'Browse Papers' },
      { title: 'AISHE College Directory', description: 'Compare engineering campuses across Tamil Nadu & India.', href: '/colleges', ctaText: 'Find Colleges' }
    ],

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-09',
      officialUrl: 'https://viteee.vit.ac.in',
      sourceNote: 'Last updated: 2026-12-09. Source: viteee.vit.ac.in confirms B.Tech 2027-28 applications are open.',
      events: [
        { event: 'B.Tech 2027–28 Applications', date: 'Open now on viteee.vit.ac.in', officialUrl: 'https://viteee.vit.ac.in', status: 'confirmed' },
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
    lastUpdated: '2026-12-09',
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
      { title: 'CAT & Management Papers', description: 'Review MBA question patterns across sections.', href: '/papers/cat', ctaText: 'Practice MBA Papers' },
      { title: '2027 Exam Calendar', description: 'Track all 2027 MBA entrance portals.', href: '/exam-calendar', ctaText: 'View Calendar' },
      { title: 'CA + MBA Finance Track', description: 'Explore Chartered Accountant + MBA dual options.', href: '/careers/chartered-accountant', ctaText: 'Explore Career Guide' }
    ],

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-09',
      officialUrl: 'https://xatonline.in',
      sourceNote: 'Last updated: 2026-12-09. Source: xatonline.in (XLRI Jamshedpur XAT 2027 portal).',
      events: [
        { event: 'XAT 2027 Exam Date', date: 'January 3, 2027', officialUrl: 'https://xatonline.in', status: 'confirmed' },
        { event: 'Admit Card & Result', date: 'Check official xatonline.in candidate dashboard', officialUrl: 'https://xatonline.in', status: 'confirmed' }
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
    datePublished: '2026-12-09',

    overview: {
      purpose: 'The Central Board of Secondary Education (CBSE) Class 10 (Secondary) and Class 12 (Senior School) 2027 examinations evaluate student mastery across NCERT curricula nationwide beginning February 16, 2027 at 10:30 AM IST, directly unlocking post-10th stream selection and Class 12 entrance eligibility (75% NIT/IIT/BITS norms).',
      admissionScope: [
        'Class 10 Board results govern Class 11 stream eligibility across Science (PCM/PCB/PCMB), Commerce, and Humanities across CBSE schools',
        'Class 12 aggregate percentages enforce mandatory entrance eligibility criteria: 75% (or Top 20 percentile) for NITs/IIITs/IITs via JoSAA & BITSAT PCM 75% rules, plus minimum 50% PCB for NEET UG',
        'Class 12 NCERT syllabi serve as the direct foundation for JEE Main, NEET UG, CUET UG, and CLAT examinations'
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

    importantDates: {
      cycle: '2027 Cycle',
      checkedDate: '2026-12-09',
      officialUrl: 'https://www.cbse.gov.in',
      sourceNote: 'Last updated: 2026-12-09. Source: Central Board of Secondary Education (cbse.gov.in) Class X & XII 2027 Date Sheet Circulars.',
      events: [
        { event: 'Board Exam Start Date (10 & 12)', date: 'February 16, 2027 (10:30 AM IST daily)', officialUrl: 'https://www.cbse.gov.in', status: 'confirmed' },
        { event: 'Class 10 Concluding Date', date: 'March 9, 2027 (covering 83 subjects)', officialUrl: 'https://www.cbse.gov.in', status: 'confirmed' },
        { event: 'Class 12 Concluding Date', date: 'April 9, 2027 (covering 121 subjects)', officialUrl: 'https://www.cbse.gov.in', status: 'confirmed' },
        { event: 'Results', date: 'Not yet announced; check the official portal', officialUrl: 'https://www.cbse.gov.in', status: 'not yet announced' }
      ]
    },

    relatedExamSlugs: ['cuet-ug', 'jee-main', 'neet-ug']
  }
};
