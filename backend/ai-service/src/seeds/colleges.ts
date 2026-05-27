export interface SeedDocument {
  entityType: string;
  entityId: string;
  contentTitle: string;
  contentSummary: string;
  contentText: string;
  urlPath: string;
  metadata: Record<string, any>;
}

export const collegeSeeds: SeedDocument[] = [
  {
    entityType: 'knowledge_college',
    entityId: 'iit-bombay',
    contentTitle: 'IIT Bombay — Indian Institute of Technology, Bombay',
    contentSummary: 'IIT Bombay is ranked #1 in India by NIRF 2024. Premier engineering institute in Mumbai, Maharashtra.',
    contentText: `IIT Bombay is India's top-ranked engineering institution, ranked #1 by NIRF 2024 and in the top 150 globally by QS World Rankings 2025. Located in Powai, Mumbai, Maharashtra.
Annual fees: ₹2.3L per year (B.Tech). Total seats: ~1000 B.Tech seats across all branches.
JEE Advanced cutoff 2024: General category rank 1-200 for Computer Science, 200-600 for Electrical, 600-1500 for Mechanical.
Top branches: Computer Science (CSE), Electrical Engineering (EE), Mechanical, Chemical, Aerospace.
Placement 2024: 95%+ placement rate. Average package: ₹21 LPA. Highest package: ₹2.8 Cr (International offer, Jane Street).
Notable alumni: Manohar Parrikar, Nandan Nilekani, Mukesh Ambani (dropout).
Hostel: Available for all students. Campus: 550 acres lakeside campus.
Research: 200+ labs, ₹300 Cr+ annual research funding.
M.Tech/PhD: Strong postgraduate programs. GATE score required.
Type: Government (IIT). Founded: 1958.`,
    urlPath: '/colleges/iit-bombay',
    metadata: { type: 'IIT', state: 'Maharashtra', city: 'Mumbai', nirf_rank: 1, category: 'engineering', exam: 'JEE Advanced' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'iit-delhi',
    contentTitle: 'IIT Delhi — Indian Institute of Technology, Delhi',
    contentSummary: 'IIT Delhi ranked #2 in India (NIRF 2024). Premier engineering institute in New Delhi.',
    contentText: `IIT Delhi is ranked #2 in India by NIRF 2024 and among the top 200 globally. Located in Hauz Khas, New Delhi.
Annual fees: ₹2.3L per year (B.Tech). Total B.Tech seats: ~850.
JEE Advanced cutoff 2024: General rank 1-150 for CSE, 150-500 for EE, 500-1200 for Mechanical.
Top branches: Computer Science, Electrical, Mechanical, Production & Industrial Engineering, Chemistry.
Placement 2024: Average package ₹18 LPA. Highest: ₹1.2 Cr (Google India). Over 400 companies visited.
Hostel: Fully residential campus. 320-acre campus in South Delhi.
Research: IIT Delhi Innovation Foundation, 180+ startup companies from alumni.
MBA equivalent: MBA (Technology Management) program available.
Notable alumni: Vinod Khosla (Sun Microsystems co-founder), Sachin Bansal (Flipkart).
Type: Government (IIT). Founded: 1961.`,
    urlPath: '/colleges/iit-delhi',
    metadata: { type: 'IIT', state: 'Delhi', city: 'New Delhi', nirf_rank: 2, category: 'engineering', exam: 'JEE Advanced' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'iit-madras',
    contentTitle: 'IIT Madras — Indian Institute of Technology, Madras',
    contentSummary: 'IIT Madras ranked #1 NIRF overall 2024 (7th consecutive year). Top engineering institute in Chennai, Tamil Nadu.',
    contentText: `IIT Madras holds the distinction of being ranked #1 overall by NIRF 2024 for the 7th year in a row. Located in Chennai, Tamil Nadu.
Annual fees: ₹2.3L per year (B.Tech). B.Tech seats: ~900.
JEE Advanced cutoff 2024: CSE General rank 1-150, Electrical 200-600, Naval Architecture 3000-5000.
Top branches: CS, Electrical, Mechanical, Chemical, Ocean Engineering.
Placement 2024: Average ₹16 LPA, Highest ₹1.8 Cr (international). 300+ companies.
BS Data Science: IIT Madras offers an online BS in Data Science open to any Class 12 pass student via entrance exam. Very affordable (₹2L total). Highly recommended.
Research: One of India's top research institutions, National Centre for Combustion Research.
Campus: 620-acre urban jungle campus inside Chennai.
Notable alumni: Sundar Pichai (CEO Google), Muthaiah Vanitha.
Type: Government (IIT). Founded: 1959.`,
    urlPath: '/colleges/iit-madras',
    metadata: { type: 'IIT', state: 'Tamil Nadu', city: 'Chennai', nirf_rank: 1, category: 'engineering', exam: 'JEE Advanced' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'iit-kharagpur',
    contentTitle: 'IIT Kharagpur — Indian Institute of Technology, Kharagpur',
    contentSummary: 'Oldest IIT in India, ranked #4 NIRF 2024. Located in West Bengal.',
    contentText: `IIT Kharagpur is the oldest and largest IIT, established in 1951. Ranked #4 by NIRF 2024. Located in Kharagpur, West Bengal.
Annual fees: ₹2.3L per year (B.Tech). Largest IIT with 10,000+ students.
B.Tech seats: 1200+ across 19 departments including unique programs like Ocean Engineering, Rubber Technology, Agricultural Engineering.
JEE Advanced cutoff 2024: CSE General rank 200-350, unique branches like Mining Engineering rank 8000-12000.
Placement 2024: Average package ₹16 LPA, Highest ₹1.5 Cr. Microsoft, Google, Goldman Sachs top recruiters.
Integrated dual degree (B.Tech + M.Tech): Available in 5 years.
Research: 2200+ faculty, IIT KGP has the most PhDs among all IITs.
Campus: 2100-acre residential campus (largest in India), essentially a self-contained township.
Law School: Rajiv Gandhi School of Intellectual Property Law on campus.
Type: Government (IIT). Founded: 1951.`,
    urlPath: '/colleges/iit-kharagpur',
    metadata: { type: 'IIT', state: 'West Bengal', city: 'Kharagpur', nirf_rank: 4, category: 'engineering', exam: 'JEE Advanced' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'nit-trichy',
    contentTitle: 'NIT Trichy — National Institute of Technology, Tiruchirappalli',
    contentSummary: 'NIT Trichy ranked #9 NIRF 2024. Top NIT in Tamil Nadu with excellent placements.',
    contentText: `NIT Trichy (NITT) is ranked #9 by NIRF 2024, consistently the top-ranked NIT in India. Located in Tiruchirappalli, Tamil Nadu.
Annual fees: ₹1.4L per year (B.Tech, General category). SC/ST fees heavily subsidized.
B.Tech seats: 840 across 11 branches.
JEE Main cutoff 2024: CSE General category 97-99 percentile, Electronics 94-97 percentile, Mechanical 90-93 percentile, Civil 85-88 percentile.
Home state quota: 50% seats reserved for Tamil Nadu students with lower cutoffs.
Top branches: Computer Science, Electronics and Communication, Mechanical, Production Engineering.
Placement 2024: 95% placement rate. Average package ₹8.2 LPA. Highest: ₹72 LPA (Qualcomm). 300+ companies.
Hostel: Fully residential, AC and non-AC options.
Campus: 800-acre campus in Tiruchirappalli city.
Research: Strong in manufacturing, automation, and materials science.
M.Tech: Available via GATE. Excellent research opportunities.
Type: Government (NIT). Founded: 1964.`,
    urlPath: '/colleges/nit-trichy',
    metadata: { type: 'NIT', state: 'Tamil Nadu', city: 'Tiruchirappalli', nirf_rank: 9, category: 'engineering', exam: 'JEE Main' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'nit-warangal',
    contentTitle: 'NIT Warangal — National Institute of Technology, Warangal',
    contentSummary: 'NIT Warangal ranked #26 NIRF 2024. Top NIT in Telangana with strong placements.',
    contentText: `NIT Warangal (NITW) is ranked #26 by NIRF 2024 and is one of the oldest NITs. Located in Warangal, Telangana.
Annual fees: ₹1.4L per year (B.Tech). Seats: 960 across 12 branches.
JEE Main cutoff 2024: CSE General 96-98 percentile, Mechanical 88-92 percentile, Civil 82-86 percentile.
Home state (Telangana/AP) quota: Lower cutoffs apply.
Top branches: CSE, ECE, Mechanical, Chemical Engineering.
Placement 2024: Average package ₹7.8 LPA. Highest ₹58 LPA. Companies: Amazon, Microsoft, Infosys.
Hostel: All students can get hostel accommodation.
Campus: 147-acre campus, one of the most beautiful NIT campuses.
Special: Strong alumni network in Hyderabad tech corridor.
Type: Government (NIT). Founded: 1959.`,
    urlPath: '/colleges/nit-warangal',
    metadata: { type: 'NIT', state: 'Telangana', city: 'Warangal', nirf_rank: 26, category: 'engineering', exam: 'JEE Main' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'nit-surathkal',
    contentTitle: 'NIT Surathkal — National Institute of Technology Karnataka',
    contentSummary: 'NIT Surathkal (NITK) ranked #19 NIRF 2024. Premier NIT on Karnataka coast.',
    contentText: `NIT Karnataka Surathkal (NITK) is ranked #19 by NIRF 2024. Located in Surathkal, Mangalore district, Karnataka.
Annual fees: ₹1.4L per year. Seats: 780 across 10 branches.
JEE Main cutoff 2024: CSE General 96-98.5 percentile, ECE 92-95 percentile, Mechanical 87-90 percentile.
Top branches: CSE, ECE, Mechanical, Civil, Chemical, Mining Engineering.
Placement 2024: Average ₹7.2 LPA. Highest ₹55 LPA (Rubrik). Companies include Infosys, Cisco, DE Shaw.
Campus: 295-acre campus on the Arabian Sea coast. Known for beautiful location.
Research: Strong in coastal engineering, ocean technology, materials.
Hostel: Mandatory for first year, available for all years.
Alumni: Strong Bangalore tech industry presence.
Type: Government (NIT). Founded: 1960.`,
    urlPath: '/colleges/nit-surathkal',
    metadata: { type: 'NIT', state: 'Karnataka', city: 'Mangalore', nirf_rank: 19, category: 'engineering', exam: 'JEE Main' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'bits-pilani',
    contentTitle: 'BITS Pilani — Birla Institute of Technology and Science, Pilani',
    contentSummary: 'BITS Pilani is India\'s top private engineering university. Admission via BITSAT.',
    contentText: `BITS Pilani is India's premier private engineering institution, ranked #26 by NIRF 2024 Engineering. No JEE required — admission via BITSAT.
Annual fees: ₹5.5L per year (B.E.). No scholarship based on entrance but merit scholarships available.
Campuses: Pilani (main), Goa, Hyderabad, Dubai.
BITSAT cutoff 2024: CSE 375-390/450, ECE 340-360, Mechanical 300-320.
Top branches: CSE, ECE, Mechanical, Chemical, Pharmacy, MSc programs.
Dual degree: Unique B.E. + M.Sc. 5-year dual degree in engineering + science combinations.
Placement 2024: Average ₹15 LPA (Pilani campus), Highest ₹65 LPA. Microsoft, Google, Goldman Sachs recruit heavily.
Practice School (PS): Compulsory industry internship for 5-6 months — outstanding industry connections.
Work Integrated Learning (WILP): Part-time degree for working professionals.
Hostel: Fully residential, excellent campus life.
Type: Deemed Private University. Founded: 1964.`,
    urlPath: '/colleges/bits-pilani',
    metadata: { type: 'Deemed', state: 'Rajasthan', city: 'Pilani', nirf_rank: 26, category: 'engineering', exam: 'BITSAT' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'vit-vellore',
    contentTitle: 'VIT Vellore — Vellore Institute of Technology',
    contentSummary: 'VIT Vellore is India\'s top private engineering college by placements. Admission via VITEEE.',
    contentText: `VIT Vellore is ranked among India's top private engineering institutions. Known for excellent placements and international exposure. Located in Vellore, Tamil Nadu.
Annual fees: ₹2.2L per year (B.Tech). Very large institution: 15,000+ students per year.
Admission: VITEEE (VIT Engineering Entrance Examination) — no JEE required.
VITEEE 2024 cutoff: CSE rank 1-5000, ECE 5000-15000, Mechanical 15000-40000.
Top branches: CSE (especially CSE with specializations in AI/ML, Cybersecurity, Data Science).
Placement 2024: 13,000+ job offers. Average ₹6.5 LPA. Highest ₹52 LPA. Top recruiters: Wipro, TCS, Infosys, Amazon, Microsoft.
Specializations: CSE-AI, CSE-Cybersecurity, CSE-Data Science — very industry-relevant.
International exposure: 400+ MoUs with foreign universities.
Hostel: 60+ hostels on campus, excellent mess facilities.
Campuses: Vellore (main), Chennai, Amaravati (AP), Bhopal.
Honest assessment: Great for placements and industry connections. Research is average. Better than many NITs for job offers volume.
Type: Deemed Private. Founded: 1984.`,
    urlPath: '/colleges/vit-vellore',
    metadata: { type: 'Private Deemed', state: 'Tamil Nadu', city: 'Vellore', category: 'engineering', exam: 'VITEEE' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'manipal-institute',
    contentTitle: 'Manipal Institute of Technology (MIT) — Manipal Academy of Higher Education',
    contentSummary: 'MIT Manipal is a top private engineering college in Karnataka. Admission via MET.',
    contentText: `Manipal Institute of Technology (MIT) is part of Manipal Academy of Higher Education (MAHE), one of India's top private universities. Located in Manipal, Karnataka (coastal town near Udupi).
Annual fees: ₹4.5L per year (B.Tech). International-standard campus and facilities.
Admission: MET (Manipal Entrance Test) or Class 12 merit. No JEE required.
Top branches: CSE, ECE, Mechanical, Biomedical Engineering, Information Technology.
Placement 2024: Average ₹7.8 LPA. Highest ₹42 LPA. Companies: Microsoft, Oracle, Deloitte, Qualcomm.
International: Strong focus on global education, semester exchange programs with foreign universities.
Campus life: Excellent, 650-acre campus with beach nearby. Known for best college life in India.
Medical & More: MAHE also has Manipal College of Medical Sciences (MBBS admission via NEET).
Hostel: Available and well-maintained.
Honest assessment: Fees are high but the experience, campus life, and brand are worth it if you can afford it. Strong alumni network.
Type: Deemed Private. Founded: 1957.`,
    urlPath: '/colleges/manipal-mit',
    metadata: { type: 'Private Deemed', state: 'Karnataka', city: 'Manipal', category: 'engineering', exam: 'MET' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'srm-institute',
    contentTitle: 'SRM Institute of Science and Technology, Kattankulathur',
    contentSummary: 'SRM is one of India\'s largest private engineering universities. Admission via SRMJEEE.',
    contentText: `SRM Institute of Science and Technology is one of India's largest private universities with 50,000+ students. Main campus in Kattankulathur, Chennai, Tamil Nadu.
Annual fees: ₹2.3L - 3.8L per year (B.Tech, varies by branch and merit scholarship).
Admission: SRMJEEE or Class 12 merit cutoff. No JEE required.
Merit scholarships: Top SRMJEEE rankers get significant fee waivers (up to 100%).
Top branches: CSE (various specializations), ECE, Mechanical, Biomedical.
Placement 2024: 12,000+ offers. Average ₹5.2 LPA. Highest ₹44 LPA. TCS, Wipro, Infosys, CTS are top recruiters.
Research: Improving — SRM has 2000+ publications per year. SRM has PhD programs.
Campuses: Kattankulathur (main), Delhi-NCR, Andhra Pradesh, Sonepat.
Honest assessment: Good for those who don't get top NITs. Fees are reasonable with scholarships. Volume placements are strong. Research culture is weak.
Type: Deemed Private. Founded: 1985.`,
    urlPath: '/colleges/srm-kattankulathur',
    metadata: { type: 'Private Deemed', state: 'Tamil Nadu', city: 'Chennai', category: 'engineering', exam: 'SRMJEEE' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'anna-university',
    contentTitle: 'Anna University — College of Engineering, Guindy (CEG)',
    contentSummary: 'Anna University is Tamil Nadu\'s premier state engineering university. Admission via TNEA.',
    contentText: `Anna University's flagship campus, College of Engineering Guindy (CEG), is one of India's oldest and most prestigious engineering colleges. Located in Chennai, Tamil Nadu.
Annual fees: ₹55,000 per year (B.E., government quota). Extremely affordable.
Admission: TNEA (Tamil Nadu Engineering Admissions) based on Class 12 marks. No entrance exam.
TNEA cutoff 2024: CSE around 197/200 (PCM) for CEG. Other branches 180-195.
Anna University affiliates 500+ engineering colleges in Tamil Nadu — CEG is the main campus.
Top branches: CSE, ECE, Mechanical, Civil, Information Technology.
Placement 2024: CEG average ₹6.5 LPA. Highest ₹38 LPA. TCS, Cognizant, HCL, Zoho recruit heavily.
Government jobs: Many Anna University graduates opt for TNPSC/UPSC.
Research: Active research in 50+ departments with international collaborations.
Hostel: Available. Campus in heart of Chennai (Guindy).
Honest assessment: Exceptional value for money. If you're from Tamil Nadu and can get CEG, it rivals many NITs in outcomes.
Type: State Government University. Founded: 1794 (as Survey School, CEG engineering since 1859).`,
    urlPath: '/colleges/anna-university-ceg',
    metadata: { type: 'State Government', state: 'Tamil Nadu', city: 'Chennai', category: 'engineering', exam: 'TNEA' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'delhi-university',
    contentTitle: 'Delhi University (DU) — Top Colleges for Arts, Commerce, Science',
    contentSummary: 'Delhi University is India\'s top central university for humanities, commerce, and sciences. CUET admission.',
    contentText: `Delhi University (University of Delhi) is India's most prestigious central university for arts, commerce, and sciences. Home to 90 colleges including top-tier institutions.
Admission: CUET (Common University Entrance Test) from 2022 onwards.
Top colleges under DU: St. Stephen's (Arts/Science), Miranda House (Women's), Lady Shri Ram (LSR, Women's), Hindu College, Kirori Mal, SRCC (Commerce).
Top programs: B.Com (Hons) at SRCC — cutoff 99%+. B.A. English at Miranda House — 99%+. B.Sc Physics at St. Stephen's — 98%+.
Fees: ₹10,000-30,000 per year (very affordable for central university quality).
Placement: DU colleges don't have formal placement cells but students get excellent jobs via Delhi's network. SRCC alumni at Goldman Sachs, McKinsey. Stephen's alumni in civil services.
North Campus vs South Campus: North Campus (Hindu, Kirori Mal, Hansraj) and South Campus (Jesus and Mary, Venkateshwara, Gargi).
For MBA after DU: IIM-A, B, C accept DU graduates routinely. Strong CAT performance.
Type: Central University. Founded: 1922.`,
    urlPath: '/colleges/delhi-university',
    metadata: { type: 'Central University', state: 'Delhi', city: 'New Delhi', category: 'arts_commerce_science', exam: 'CUET' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'st-stephens-delhi',
    contentTitle: "St. Stephen's College, Delhi — Premier Arts and Science College",
    contentSummary: "St. Stephen's is India's most prestigious liberal arts college under DU. CUET + interview.",
    contentText: `St. Stephen's College is DU's crown jewel, established in 1881. Consistently ranked #1 among DU colleges.
Admission: CUET score + college-specific interview/aptitude test. Very selective.
Programs: B.A. (English, History, Philosophy, Economics), B.Sc (Physics, Chemistry, Maths, Statistics).
CUET cutoff 2024: 97-99 percentile across subjects. Interview adds another filter.
Annual fees: ₹20,000-25,000 (heavily subsidized central university rates).
Minority institution: 50% seats reserved for Christian minority. 50% open category.
Placement: No formal placement cell but exceptional alumni network. Many go to Oxford, Cambridge, Harvard for postgrad. Civil services (IAS) selection rate extremely high.
Alumni: Amartya Sen (Nobel Laureate), Manmohan Singh, Khushwant Singh.
Culture: Known for intense intellectual culture, debates, drama. Strong co-curricular.
Honest assessment: If you want a liberal arts education rivaling the best in India, this is it. Excellent for UPSC prep, research, or humanities careers.
Type: Autonomous (under DU, Central University). Founded: 1881.`,
    urlPath: '/colleges/st-stephens-delhi',
    metadata: { type: 'Autonomous College', state: 'Delhi', city: 'New Delhi', category: 'arts_science', exam: 'CUET' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'miranda-house-delhi',
    contentTitle: "Miranda House, Delhi — Top Women's College (DU)",
    contentSummary: "Miranda House is India's #1 ranked college (NIRF 2024). Top women's college in Delhi University.",
    contentText: `Miranda House is ranked #1 among all colleges in India by NIRF 2024. Located in North Campus, Delhi University. Women-only institution.
Admission: CUET scores. Very competitive cutoffs.
Programs: B.A. (Economics, English, History, Political Science, Hindi, Sanskrit, Philosophy), B.Sc (Physics, Chemistry, Maths, Life Sciences, Computer Science).
CUET cutoff 2024: Economics 98-99 percentile, English 97-99 percentile, Physics 96-98 percentile.
Annual fees: ₹15,000-20,000 per year. Exceptional value.
Scholarships: Multiple merit and need-based scholarships available.
Placement: Strong in academia, civil services, media, corporate. Graduates at KPMG, McKinsey, BBC, The Hindu.
Research: Best research output among DU colleges. Faculty are published academics.
Campus life: Rich cultural activities, debate societies, theatre, NSS.
Postgrad options: Most students pursue PG at JNU, DU, or abroad.
UPSC: Very high IAS selection rate among alumni.
Honest assessment: If you're a woman scoring well in CUET and want humanities/science education, Miranda House is arguably the best undergraduate experience in India.
Type: Autonomous College (Women's, under DU). Founded: 1948.`,
    urlPath: '/colleges/miranda-house',
    metadata: { type: 'Autonomous Women\'s College', state: 'Delhi', city: 'New Delhi', nirf_rank: 1, category: 'arts_science', exam: 'CUET' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'lsr-delhi',
    contentTitle: 'Lady Shri Ram College (LSR), Delhi — Top Women\'s College for Humanities',
    contentSummary: "LSR Delhi is India's top college for humanities and social sciences. Under DU, women only.",
    contentText: `Lady Shri Ram College (LSR) is one of India's most prestigious institutions for humanities, economics, and social sciences. Women-only. Located in South Delhi (Lajpat Nagar area).
Admission: CUET. Among the highest cutoffs in DU South Campus.
Programs: B.A. Economics, English, History, Political Science, Psychology, Journalism, Social Work. B.Com.
CUET cutoff 2024: Economics 98-99 percentile, English 96-98 percentile.
Annual fees: ₹20,000 per year. Very affordable.
Reputation: Known for producing journalists, civil servants, and corporate leaders.
Notable alumni: Sheila Dikshit, Arundhati Roy, Barkha Dutt, Naina Lal Kidwai.
Placement: Economics and Journalism students placed at NDTV, Times Group, BCG, Deloitte.
Campus: South Delhi. Beautiful campus. Very active student body (known for Model UNs, debates).
MBA: Many LSR graduates go to top IIMs.
Honest assessment: LSR is the DU equivalent of a liberal arts powerhouse. If SRCC is for commerce, LSR is for humanities and social sciences.
Type: Autonomous Women's College (under DU). Founded: 1956.`,
    urlPath: '/colleges/lsr-delhi',
    metadata: { type: 'Autonomous Women\'s College', state: 'Delhi', city: 'New Delhi', category: 'humanities', exam: 'CUET' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'christ-university',
    contentTitle: 'Christ University, Bangalore — Top Private University for Commerce, Humanities, Sciences',
    contentSummary: 'Christ University Bangalore is a top private deemed university. Known for BBA, BCom, BCA, BA programs.',
    contentText: `Christ University is one of India's top private deemed universities, consistently ranked among the best. Located in Bangalore, Karnataka.
Annual fees: ₹1.5L-2.5L per year depending on program (private university rates).
Admission: Christ University Entrance Test (CUET-Christ) + interview for most programs.
Top programs: BBA, BCom (with specializations), BA (Psychology, Economics, English), BCA, BSc (Computer Science).
Cutoffs: Very competitive for flagship programs. CUET-Christ Math 85%+, Verbal 80%+ typical.
Placement 2024: BBA average ₹5.2 LPA, BCom average ₹4.8 LPA. Top companies: Deloitte, PwC, KPMG, Amazon.
MBA after Christ: Many students go to XLRI, IIMB, SCMHRD after BBA/BCom.
Campus: Central campus in BTM Layout, Bangalore. 5 other campuses including Pune, Delhi NCR.
Accreditation: NAAC A++ grade. Deemed University status.
Honest assessment: Excellent for non-engineering students wanting a premium private education in Bangalore. Strong industry connections. High fees but worth it if you can afford it.
Type: Deemed Private University. Founded: 1969.`,
    urlPath: '/colleges/christ-university',
    metadata: { type: 'Deemed Private', state: 'Karnataka', city: 'Bangalore', category: 'arts_commerce_science', exam: 'Christ Entrance Test' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'symbiosis-pune',
    contentTitle: 'Symbiosis International University, Pune — Top Private University',
    contentSummary: 'Symbiosis Pune is a top private university for law (SLAT), management (SNAP), media, and liberal arts.',
    contentText: `Symbiosis International University (SIU) is one of India's premier private universities with 16 institutes across various fields. Located in Pune, Maharashtra.
Key institutes: Symbiosis Law School (SLS), Symbiosis Centre for Management & HR (SCMHRD), Symbiosis Institute of Business Management (SIBM), Symbiosis School of Liberal Arts.
Admission: SNAP (for MBA programs), SLAT (for law), SSET (for engineering), SET (for other programs).
BBA/BCom: Annual fees ₹1.5L-2L. SNAP not required.
Law (BA LLB): 5-year program via SLAT. Ranked among India's top law schools.
MBA at SCMHRD/SIBM: Highly reputed. Average ₹12-16 LPA. Companies: Deloitte, Amazon, Accenture.
Liberal Arts: Symbiosis School of Liberal Arts offers flexible interdisciplinary programs.
Campus: Beautiful Lavale campus outside Pune. Pune city campus also available.
International: Strong international exchange programs with 300+ universities worldwide.
Honest assessment: Symbiosis offers a premium private education experience. Law and MBA programs are excellent. Fees are high for engineering. Best for management, law, and liberal arts aspirants.
Type: Deemed Private University. Founded: 2002 (as university, colleges since 1971).`,
    urlPath: '/colleges/symbiosis-pune',
    metadata: { type: 'Deemed Private', state: 'Maharashtra', city: 'Pune', category: 'management_law_arts', exam: 'SNAP/SLAT/SET' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'amity-university',
    contentTitle: 'Amity University — Large Private University (Multiple Campuses)',
    contentSummary: 'Amity University is a large private university with campuses across India. Good for certain programs.',
    contentText: `Amity University is one of India's largest private universities with campuses in Noida (main), Mumbai, Jaipur, Kolkata, and abroad.
Annual fees: ₹2L-4L per year depending on program and campus.
Admission: Amity JEE (for engineering) or merit-based for most programs.
Strengths: Mass Communication (Amity School of Communication), Law (Amity Law School), Business (Amity Business School), Film & Television.
Engineering: Amity engineering is average. Consider NITs/VIT/Manipal over Amity for engineering.
MBA: Amity Business School is decent but not top-tier. AAACSB accredited.
Placement 2024: Average ₹4.5 LPA across all programs. Varies significantly by department.
Brand value: Amity brand is strong in North India. Less recognized in South India tech circles.
International: Good for students wanting international exposure — Amity has UK, Dubai, Singapore campuses.
Honest assessment: Amity is a mixed bag. Excellent for media, law, and management. Average for engineering. Choose program carefully. Research before enrolling in any Amity engineering branch.
Type: Private University. Founded: 2003.`,
    urlPath: '/colleges/amity-university',
    metadata: { type: 'Private University', state: 'Uttar Pradesh', city: 'Noida', category: 'management_law_media', exam: 'Merit/Amity JEE' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'nmims-mumbai',
    contentTitle: 'NMIMS Mumbai — Narsee Monjee Institute of Management Studies',
    contentSummary: 'NMIMS Mumbai is a top private institute for MBA, BBA, engineering, and pharmacy.',
    contentText: `NMIMS (Narsee Monjee Institute of Management Studies) Mumbai is ranked among India's top 20 management institutes. Located in Vile Parle, Mumbai.
MBA admission: CAT/NMAT scores. NMAT by GMAC is NMIMS's own exam. NMAT cutoff: 215-230/360.
Undergraduate: BBA, BCom, B.Sc Actuarial Science via NPAT.
MBA avg package 2024: ₹16.2 LPA. Companies: HDFC Bank, Goldman Sachs, McKinsey, Amazon.
Engineering: Mukesh Patel School of Technology Management & Engineering (MPSTME) — decent but not top-tier.
Pharmacy: NMIMS has an excellent School of Pharmacy, ranked top 5 in India.
Fees: MBA ₹6.5L per year. Very expensive but placement ROI is good.
Campus: Multiple campuses — Mumbai (main), Shirpur, Bengaluru, Hyderabad, Navi Mumbai.
AACSB accredited — globally recognized business school accreditation.
Honest assessment: Excellent for MBA and BBA if you have strong NMAT scores. Among the most affordable top B-schools. The Mumbai location provides outstanding industry access.
Type: Deemed University. Founded: 1981.`,
    urlPath: '/colleges/nmims-mumbai',
    metadata: { type: 'Deemed University', state: 'Maharashtra', city: 'Mumbai', category: 'management', exam: 'NMAT/NPAT' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'ipm-iim-indore',
    contentTitle: 'IPM IIM Indore — Integrated Programme in Management (5-year BBA+MBA)',
    contentSummary: 'IIM Indore IPM is India\'s only direct IIM program after Class 12. Admission via IPMAT.',
    contentText: `IIM Indore's Integrated Programme in Management (IPM) is the only way to enter an IIM directly after Class 12 without needing a graduation degree. 5-year BBA + MBA dual degree.
Admission: IPMAT (Integrated Programme Management Aptitude Test) conducted by IIM Indore.
IPMAT 2024 cutoff: Around 99+ percentile. Approximately 5000-7000 students per seat.
Seats: 120 seats at IIM Indore. 60 seats at IIM Rohtak (similar program).
Fees: ₹6.5L per year (₹32.5L total for 5 years). Expensive but includes MBA.
MBA equivalent: Graduates get the same IIM Indore PGP certificate as regular MBA students.
Placement 2024 (5th year batch): Average ₹23 LPA. Companies: BCG, McKinsey, Goldman Sachs, Amazon.
Curriculum: First 3 years BBA-style (Economics, Maths, Business), Last 2 years MBA-style.
Campus: IIM Indore's beautiful 193-acre residential campus.
Also check: IIM Rohtak (IPMAT), IIM Jammu, IIM Ranchi, IIM Bodh Gaya have similar programs.
Honest assessment: If you're commerce/economics-focused and can crack IPMAT, this is the ultimate shortcut to an IIM degree without CAT. Extremely worth the fees given placement outcomes.
Type: IIM (Autonomous Institute of National Importance). Program duration: 5 years.`,
    urlPath: '/colleges/ipm-iim-indore',
    metadata: { type: 'IIM', state: 'Madhya Pradesh', city: 'Indore', category: 'management', exam: 'IPMAT' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'aiims-delhi',
    contentTitle: 'AIIMS Delhi — All India Institute of Medical Sciences, New Delhi',
    contentSummary: 'AIIMS Delhi is India\'s #1 medical college. MBBS admission via NEET UG top ranks.',
    contentText: `AIIMS New Delhi is consistently ranked #1 in medical education in India by NIRF. World-class research and teaching hospital. Located in Ansari Nagar, New Delhi.
MBBS seats: 107 MBBS seats at AIIMS Delhi. Among the most competitive in the world.
NEET UG cutoff 2024: General category rank 1-50 (out of 24 lakh candidates). Extremely selective.
Annual fees: ₹1,628 per year for MBBS (almost free! Government subsidized). Hostel included.
Duration: 5.5 years (4.5 MBBS + 1 year internship).
Specialties: All medical specialties. Research institute of international repute.
MD/MS: Highly competitive postgraduate seats. AIIMS PG entrance exam separate.
Alumni: Leading doctors, researchers, health policymakers worldwide.
Other AIIMS campuses: 25 AIIMS across India (Jodhpur, Bhopal, Patna, Rishikesh, Bhubaneswar, etc.) with higher cutoffs.
Honest assessment: If you score in top 50 NEET ranks, AIIMS Delhi is the obvious choice. For ranks 50-1500, other AIIMS campuses. For ranks 1500-10000, top state government medical colleges.
Type: Institute of National Importance (Autonomous). Founded: 1956.`,
    urlPath: '/colleges/aiims-delhi',
    metadata: { type: 'AIIMS', state: 'Delhi', city: 'New Delhi', nirf_rank: 1, category: 'medical', exam: 'NEET UG' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'cmc-vellore',
    contentTitle: 'CMC Vellore — Christian Medical College, Vellore',
    contentSummary: 'CMC Vellore is India\'s most respected private medical college. NEET admission.',
    contentText: `Christian Medical College (CMC) Vellore is one of India's oldest and most respected medical institutions. Consistently ranked #2-3 in India for medical education.
MBBS seats: 100 seats. 50% for Christian community, 50% open (reserved seat pool varies).
NEET UG cutoff 2024: General open category around rank 500-2000 (varies year to year due to minority reservation).
Annual fees: ₹80,000 per year (extremely affordable for private medical college).
Hospital: 2800-bed hospital, one of Asia's largest. Exceptional clinical exposure.
Specializations: Strong in surgery, medicine, infectious diseases, community health.
Research: Outstanding research output. ICMR-funded projects, international collaborations.
MD/MS: CMC PG programs are top-ranked. Very competitive.
Christian community seats: CMC gives priority to Christian students from economically weaker backgrounds. Noble mission.
Honest assessment: If you can get CMC Vellore, it's arguably better training than most AIIMS campuses in terms of clinical exposure and values. The fees are also shockingly low for what you get.
Type: Private (Minority Institution). Founded: 1900.`,
    urlPath: '/colleges/cmc-vellore',
    metadata: { type: 'Private Medical College', state: 'Tamil Nadu', city: 'Vellore', category: 'medical', exam: 'NEET UG' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'jipmer-puducherry',
    contentTitle: 'JIPMER Puducherry — Jawaharlal Institute of Postgraduate Medical Education and Research',
    contentSummary: 'JIPMER is a premier medical institute (like AIIMS). MBBS via NEET, central govt institute.',
    contentText: `JIPMER (Jawaharlal Institute of Postgraduate Medical Education and Research) is a premier central government medical institution equivalent to AIIMS. Located in Puducherry.
MBBS seats: 150 seats (previously had own entrance, now under NEET UG).
NEET UG cutoff 2024: General category rank approximately 200-800.
Annual fees: ₹1,000-5,000 per year (central government institute, almost free).
Hospital: 2000-bed tertiary care hospital with excellent clinical training.
Specializations: Excellent in General Medicine, Surgery, Obstetrics, Paediatrics.
Research: ICMR-designated research center. International research collaborations.
Location: Puducherry (Union Territory), pleasant coastal city. Good quality of life.
MD/MS: JIPMER conducts its own PG entrance test. Highly competitive.
Honest assessment: JIPMER Puducherry is top 5 medical colleges in India. If your NEET rank is 200-800, this is often the best option if AIIMS campuses are filled.
Type: Institute of National Importance (Central Govt). Founded: 1823.`,
    urlPath: '/colleges/jipmer',
    metadata: { type: 'Central Govt Medical Institute', state: 'Puducherry', city: 'Puducherry', category: 'medical', exam: 'NEET UG' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'jadavpur-university',
    contentTitle: 'Jadavpur University, Kolkata — Top State Engineering University',
    contentSummary: 'Jadavpur University is West Bengal\'s top engineering and arts university. Free for state residents.',
    contentText: `Jadavpur University is ranked #9 in Engineering and #5 overall by NIRF 2024. Located in Kolkata, West Bengal. Legendary for its academic culture and alumni.
Annual fees: ₹1,500-2,000 per year for engineering! Essentially free for West Bengal residents.
Admission: WBJEE (West Bengal Joint Entrance Examination) for engineering. Merit for arts/science.
WBJEE cutoff 2024: CSE at JU requires rank 1-200 out of ~60,000 candidates.
B.E. seats: 1500+ across 16 engineering departments.
Also offers: B.Sc, M.Sc, MA in sciences, arts, humanities.
Placement 2024: Average ₹7.5 LPA for engineering. Highest ₹45 LPA. TCS, Infosys, Wipro, Deloitte recruit.
Research: Exceptional. JU has 100+ funded research projects. Faculty are globally published.
Alumni: Famous for producing thinkers, researchers, writers, and engineers. Strong in Kolkata corporate scene.
Honest assessment: Unbelievably good value. If you're from West Bengal and can score WBJEE top 200, Jadavpur CSE rivals many NITs at 1/50th the cost.
Type: State University. Founded: 1905.`,
    urlPath: '/colleges/jadavpur-university',
    metadata: { type: 'State University', state: 'West Bengal', city: 'Kolkata', nirf_rank: 9, category: 'engineering', exam: 'WBJEE' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'coep-pune',
    contentTitle: 'COEP Technological University, Pune — Top State Engineering College in Maharashtra',
    contentSummary: 'COEP Pune (College of Engineering Pune) is Maharashtra\'s oldest and top engineering college.',
    contentText: `COEP Technological University (formerly College of Engineering, Pune) is the oldest engineering college in Asia (1854). Autonomous university since 2023. Located in Shivajinagar, Pune.
Annual fees: ₹80,000-1.5L per year (government-aided). Very affordable.
Admission: MHT CET (Maharashtra Common Entrance Test) for state students. JEE Main for outside Maharashtra.
MHT CET cutoff 2024: CSE requires 99+ percentile. ECE/Mechanical 97-99 percentile.
B.E. seats: 720 across various departments.
Top branches: Computer Engineering, E&TC, Mechanical, Civil, ENTC.
Placement 2024: Average ₹8 LPA. Highest ₹45 LPA. Strong Pune IT industry ties. Infosys, TCS, KPIT, Persistent Systems.
Campus: 36-acre campus in heart of Pune city.
Research: Growing research culture with autonomous university status.
Honest assessment: Maharashtra's best-value engineering college. If you're scoring 99+ in MHT CET, COEP rivals many NITs. Don't overlook this gem due to lack of national visibility.
Type: Autonomous Technological University (State-aided). Founded: 1854.`,
    urlPath: '/colleges/coep-pune',
    metadata: { type: 'State Autonomous University', state: 'Maharashtra', city: 'Pune', category: 'engineering', exam: 'MHT CET' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'vjti-mumbai',
    contentTitle: 'VJTI Mumbai — Veermata Jijabai Technological Institute',
    contentSummary: 'VJTI is one of Mumbai\'s top engineering colleges. Autonomous. Affordable fees via MHT CET.',
    contentText: `VJTI (Veermata Jijabai Technological Institute) is Mumbai's premier autonomous engineering institution. Located in Matunga, Central Mumbai.
Annual fees: ₹1L-1.5L per year. Government-aided, very affordable.
Admission: MHT CET (Maharashtra state students), JEE Main (all India quota).
MHT CET cutoff 2024: CSE General 99+ percentile, Mechanical 96-98 percentile, Civil 92-95 percentile.
B.Tech seats: 1080 across multiple departments.
Top branches: Computer Engineering, Mechanical, Electrical, Electronics & Telecom.
Placement 2024: Average ₹7.5 LPA for engineering. Highest ₹38 LPA. Mumbai industry connections are excellent.
Campus: 43-acre urban campus in South Mumbai.
Advantages: Mumbai location means exceptional internship and placement opportunities. Tata, Mahindra, L&T, TCS recruit heavily.
Alumni: Strong in Mumbai's corporate and startup scene.
Honest assessment: Best government engineering option in Mumbai city proper. MHT CET 99+ percentile required for CSE. Excellent ROI.
Type: Autonomous Institute (State Government). Founded: 1887.`,
    urlPath: '/colleges/vjti-mumbai',
    metadata: { type: 'State Autonomous Institute', state: 'Maharashtra', city: 'Mumbai', category: 'engineering', exam: 'MHT CET' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'pec-chandigarh',
    contentTitle: 'PEC Chandigarh — Punjab Engineering College, Chandigarh',
    contentSummary: 'PEC Chandigarh is North India\'s top state engineering college. JEE Main admission.',
    contentText: `Punjab Engineering College (PEC) is Chandigarh's premier engineering institution, ranked consistently among India's top 50 engineering colleges. Chandigarh (UT).
Annual fees: ₹1.5L per year. Government-aided, very affordable.
Admission: JEE Main (national level) for all categories. No state quota complexity.
JEE Main cutoff 2024: CSE General 94-96 percentile, Mechanical 85-88 percentile, Aerospace 80-84 percentile.
B.Tech seats: 750 across 11 departments including unique Aerospace Engineering program.
Top branches: CSE, Mechanical, ECE, Electrical, Aerospace Engineering.
Placement 2024: Average ₹7 LPA. Highest ₹32 LPA. Companies: Google (rarely), Microsoft, TCS, Infosys.
Campus: 160-acre beautiful Chandigarh campus. Well-maintained.
Location advantage: Chandigarh — clean, planned city with good quality of life.
Alumni: Good presence in Chandigarh's growing IT ecosystem and Delhi NCR.
Honest assessment: Excellent option for JEE Main 94-96 percentile students from North India who don't get top NITs.
Type: Autonomous Institution (UT Government). Founded: 1947.`,
    urlPath: '/colleges/pec-chandigarh',
    metadata: { type: 'Government Autonomous', state: 'Chandigarh', city: 'Chandigarh', category: 'engineering', exam: 'JEE Main' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'thapar-patiala',
    contentTitle: 'Thapar Institute of Engineering and Technology, Patiala',
    contentSummary: 'Thapar is a top private engineering university in Punjab with strong placements.',
    contentText: `Thapar Institute of Engineering and Technology is one of India's top private engineering universities. Located in Patiala, Punjab.
Annual fees: ₹3.2L per year (private institution). Merit scholarships available.
Admission: JEE Main cutoff for all programs (unlike most private colleges). This makes it credible.
JEE Main cutoff 2024: CSE General 90-94 percentile, ECE 82-86 percentile, Mechanical 75-80 percentile.
B.E. seats: 3500+ across all programs.
Top branches: CSE, CSE (AI/ML), ECE, Electrical, Mechanical.
Placement 2024: Average ₹8.5 LPA. Highest ₹52 LPA (DE Shaw). Strong in Chandigarh/Punjab industry.
Campus: 250-acre residential campus in Patiala. Good infrastructure.
Research: Thapar has active research groups. PhD programs available.
Partnerships: Strong ties with ISRO, DRDO, and private corporations.
Honest assessment: One of the best private engineering options in North India. Better than most state NITs for certain branches. JEE-based admission keeps quality high. Good ROI.
Type: Deemed Private University. Founded: 1956.`,
    urlPath: '/colleges/thapar-patiala',
    metadata: { type: 'Deemed Private', state: 'Punjab', city: 'Patiala', category: 'engineering', exam: 'JEE Main' },
  },
  {
    entityType: 'knowledge_college',
    entityId: 'lpu-phagwara',
    contentTitle: 'Lovely Professional University (LPU), Phagwara — Large Private University',
    contentSummary: 'LPU is India\'s largest private university. Good for certain programs but research culture is weak.',
    contentText: `Lovely Professional University (LPU) is the largest private university in India by enrollment (35,000+ students). Located in Phagwara, Punjab.
Annual fees: ₹1.8L-2.8L per year depending on merit scholarship received.
Scholarships: LPU offers substantial merit scholarships — JEE Main rank, board percentage. Top students may get near-full fee waiver.
Admission: Direct admission based on 12th marks or LPU NEST exam. No JEE required (though JEE rank gets scholarships).
Programs: Engineering, Management, Law, Agriculture, Design, Hotel Management, Film.
Top programs: CSE specializations (AI, Data Science, Cybersecurity), Hotel Management, Agriculture.
Placement 2024: Claimed 25,000+ placements. Average ₹4.5 LPA. Highest ₹42 LPA. Volume placements at TCS, Wipro, Infosys.
Campus: Massive 600-acre campus with own bus system, hospital, courts.
International: Strong global connections, student exchange, international faculty.
Honest assessment: LPU is polarizing. It's excellent for students who can negotiate large scholarships — you effectively get decent infrastructure for very low cost. Research culture is weak. Not comparable to NITs/IITs academically. But for volume placements at IT companies, it delivers. Best suited for engineering + scholarship combo.
Type: Private University. Founded: 2005.`,
    urlPath: '/colleges/lpu',
    metadata: { type: 'Private University', state: 'Punjab', city: 'Phagwara', category: 'engineering_management', exam: 'LPU NEST / Merit' },
  },
];
