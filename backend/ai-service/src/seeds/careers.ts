import { SeedDocument } from './colleges';

export const careerSeeds: SeedDocument[] = [
  {
    entityType: 'knowledge_career',
    entityId: 'software-engineer',
    contentTitle: 'Software Engineering — Career Path, Salary, and Skills in India',
    contentSummary: 'Software engineering is India\'s largest career field. High demand, good salary, multiple paths.',
    contentText: `Software engineering is India's most popular career for STEM graduates. Covers roles from web development to machine learning, cloud computing to systems design.
Entry-level (0-3 years): ₹4-12 LPA at service companies (TCS, Infosys, Wipro). ₹10-25 LPA at product companies (Amazon, Google, Microsoft). ₹6-15 LPA at startups.
Mid-level (3-7 years): ₹15-40 LPA at product companies. Senior Software Engineer at Google India: ₹50-80 LPA.
Senior (7+ years): Engineering Manager/Principal Engineer: ₹60-1.5 Cr at top companies.
FAANG India packages (2024): Google L3 (entry): ₹25-40 LPA. Amazon SDE1: ₹20-30 LPA. Microsoft SDE1: ₹18-25 LPA.
Top skills in demand: Python, JavaScript/TypeScript, Java, Go, Kubernetes, AWS/GCP/Azure, System Design, DSA (Data Structures & Algorithms).
Education path: B.Tech CSE/IT → Campus placement or off-campus. Non-CS branches can upskill and switch.
Upskilling: DSA practice (LeetCode), system design, full-stack web development, cloud certifications (AWS SAA, GCP ACE).
Key companies in India: Product (Google, Microsoft, Amazon, Adobe, Atlassian, Uber), Service (TCS, Infosys, Wipro, HCL, Cognizant), Unicorn startups (CRED, PhonePe, Zepto, Swiggy, Zomato).
Career switch: Many non-CS engineers successfully switch to software by building portfolio projects and clearing DSA rounds. 6-12 months of preparation needed.
Remote work: Post-COVID, many product companies offer remote/hybrid. Some startups are fully remote.
Growth trajectory: Junior Dev → Senior Dev → Tech Lead → Engineering Manager → VP Engineering → CTO.`,
    urlPath: '/careers/software-engineer',
    metadata: { field: 'technology', education: 'B.Tech/BCA/BSc CS', avg_salary_lpa: 12, growth: 'very_high', demand: 'very_high' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'data-scientist',
    contentTitle: 'Data Science & Machine Learning — Career Path and Salary in India',
    contentSummary: 'Data science is the hottest emerging career in India. Combines statistics, programming, and domain knowledge.',
    contentText: `Data Science involves extracting insights from large datasets using statistics, machine learning, and programming. One of the fastest-growing fields in India.
Entry-level Data Analyst/Scientist: ₹5-15 LPA. Data Analyst at TCS/Infosys: ₹5-8 LPA. Data Scientist at startup: ₹10-18 LPA.
Mid-level (3-5 years): ₹18-40 LPA. Senior Data Scientist at product company.
Senior/Lead (5+ years): ₹40-1 Cr as ML Engineer, AI/ML Lead, or Head of Data Science.
Top companies hiring: Flipkart (AI/ML team), Swiggy (data science), Ola, Paytm, Google India (DeepMind), Mu Sigma, Fractal Analytics, ThoughtWorks.
Core skills required: Python (Pandas, NumPy, Scikit-learn, TensorFlow/PyTorch), SQL, Statistics & Probability, Machine Learning algorithms, Data Visualization (Tableau, Power BI), Big Data (Spark, Hadoop — optional).
Education path: B.Tech/BSc Statistics/Maths + self-study OR M.Tech Data Science/AI OR MCA.
IIT Madras BS Data Science: Online program, ₹2L total, 3-year degree. Gateway to data science careers.
Certifications: Google Data Analytics (Coursera), IBM Data Science Professional, AWS Machine Learning Specialty.
GenAI skills 2024: Prompt engineering, LangChain, RAG (Retrieval Augmented Generation), fine-tuning LLMs are highly valued.
Reality check: Many "Data Analyst" roles are actually SQL + Excel reporting. True ML Engineering requires strong math foundations (linear algebra, calculus, probability).
Transition tips: Non-data-science graduates should build a portfolio of 3-5 ML projects on GitHub, complete Kaggle competitions, and do an online course (Andrew Ng's ML course on Coursera).`,
    urlPath: '/careers/data-scientist',
    metadata: { field: 'technology', education: 'B.Tech/BSc Maths-Stats/MCA', avg_salary_lpa: 14, growth: 'very_high', demand: 'very_high' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'civil-services-ias',
    contentTitle: 'Civil Services (IAS/IPS/IFS) — Career Path and Preparation Guide',
    contentSummary: 'IAS/IPS/IFS is India\'s most prestigious career. UPSC CSE exam. High responsibility, excellent benefits.',
    contentText: `The Indian Administrative Service (IAS), Indian Police Service (IPS), and Indian Foreign Service (IFS) are India's elite civil services, selected via UPSC Civil Services Examination.
Salary: IAS starting pay ₹56,100/month + DA + HRA. Cabinet Secretary (top IAS): ₹2,50,000/month. Effective compensation with perks (bungalow, car, staff) equivalent to ₹40-60 LPA corporate equivalent.
IPS: Same pay structure. Additional risk allowance. Commands police forces.
IFS: Foreign postings with allowances. Can be 2-3x salary equivalent when posted abroad.
UPSC exam: Prelims → Mains → Interview. 3-stage process over 12-18 months.
Selection rate: Less than 0.1% of applicants become IAS/IPS/IFS. Approximately 1000 total selections, 80 IAS posts per year.
Age and attempts: 21-32 years. 6 attempts (General), 9 (OBC), unlimited (SC/ST till age 37).
Preparation time: Average successful candidate prepares for 3-5 years. Many take 2-3 attempts.
Optional subjects: Choose wisely. Sociology, Geography, Public Administration, History, Political Science are popular.
Sources: NCERT 6-12 (foundation), The Hindu newspaper (daily), Laxmikanth for Polity, Bipan Chandra for History, Ramesh Singh for Economy.
Coaching: Optional. Delhi coaching hubs (Vajiram & Ravi, Chanakya IAS, Forum IAS) charge ₹1-3L. Self-study with test series is viable.
After selection: 2-year training (LBSNAA Mussoorie for IAS, NPA Hyderabad for IPS). Then posted to cadre state.
Career progression: SDM → Collector/DC → Division Commissioner → Secretary → Additional Chief Secretary → Chief Secretary (state) or Joint Secretary → Additional Secretary → Secretary (central govt).
Honest assessment: Most fulfilling career if you have genuine public service motivation. Not recommended for salary maximization — private sector pays more. Excellent work-life balance at senior levels, poor at junior postings.`,
    urlPath: '/careers/civil-services-ias',
    metadata: { field: 'government', education: 'Any graduation', avg_salary_lpa: 8, growth: 'steady', demand: 'high_competition' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'doctor-mbbs',
    contentTitle: 'Medicine (MBBS/MD) — Career Path and Salary for Doctors in India',
    contentSummary: 'Medicine is a highly respected career in India. NEET for MBBS. Long training but excellent long-term outcomes.',
    contentText: `Medicine (MBBS) is one of India's most respected careers. Long training period (5.5 years MBBS + 3 years MD/MS) but excellent long-term salary and social status.
MBBS qualification: 4.5 years study + 1 year compulsory rotatory internship.
After MBBS: Options include postgraduation (MD/MS/DNB), general practice, government service, private practice, corporate hospitals.
Salary during internship: ₹10,000-30,000/month stipend (varies by college/state).
MBBS + MD/MS (postgraduate): Most high-paying specialist doctors have completed PG.
Specialist salary: Cardiologist ₹30-100 LPA, Surgeon ₹20-70 LPA, Radiologist ₹25-80 LPA, General Physician ₹10-30 LPA.
Government service: UPSC CMS (Combined Medical Services) for central govt medical officer. ₹70,000-1.2L/month.
Corporate hospital salary: Apollo, Fortis, Max — ₹15-60 LPA depending on specialty and experience.
Private practice: Can earn ₹50L-2 Cr per year with established practice. Takes 10+ years to build.
NEET PG: Highly competitive postgraduate entrance. AIIMS PG, JIPMER PG are the most prestigious.
Superspecialty (DM/MCh): After MD/MS, 3 more years. Cardiologist, Neurosurgeon, Gastroenterologist.
MBBS abroad: MBBS from Russia, Ukraine, China, Philippines. Must pass FMGE (Foreign Medical Graduate Exam) to practice in India. Pass rate is 15-25%. Risky option.
Honest assessment: Medicine is a marathon, not a sprint. If you have genuine passion for patient care and science, it's deeply fulfilling. Financial returns come after age 35+. Don't choose only for money — the training is grueling.
Required qualities: Empathy, scientific curiosity, resilience, communication skills, ethical judgment.`,
    urlPath: '/careers/doctor-mbbs',
    metadata: { field: 'healthcare', education: 'MBBS (NEET UG)', avg_salary_lpa: 18, growth: 'stable_high', demand: 'always_high' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'chartered-accountant',
    contentTitle: 'Chartered Accountancy (CA) — Career Path, Exams, and Salary in India',
    contentSummary: 'CA is India\'s most prestigious finance qualification. ICAI exam. High demand across industries.',
    contentText: `Chartered Accountancy (CA) is India's most respected finance and accounting qualification, awarded by ICAI (Institute of Chartered Accountants of India).
CA exam structure: CA Foundation → CA Intermediate → CA Final → Practical Training (Articleship 3 years).
Total time: Minimum 4.5-5 years after Class 12. Average student takes 5-7 years due to multiple attempts.
CA Foundation: After Class 12. 4 papers. Attempt rate: 400,000+ per year.
CA Final pass rate: 10-15% in single attempt. Very tough exam.
CA Salary after qualifying: ₹6-15 LPA in first job. Big 4 (Deloitte, EY, PwC, KPMG): ₹7-12 LPA fresh CA.
Experience matters greatly: 5-year CA: ₹25-50 LPA in corporate. CFO role: ₹50 LPA-2 Cr.
Own practice: Many CAs start their own firm after 5-10 years. Income highly variable ₹5-50 LPA.
Top roles: Auditor (Big 4, internal audit), Financial Controller, CFO, Tax Consultant, Cost Accountant.
Industries: Banking/Finance, manufacturing, FMCG, IT companies, consulting, government PSUs.
Articleship: Mandatory 3-year practical training under a CA. Stipend ₹3,000-15,000/month. Learn real-world accounting, audit, taxation.
ICAI rank holders: Top 50 in CA Final get recognized — opens doors at Big 4 and Investment Banks.
CPA/ACCA alternative: For international career, US CPA or UK ACCA alongside CA helps significantly.
Honest assessment: CA is a marathon of an exam but the designation commands immense respect in India. If you're good with numbers, detail-oriented, and want a finance career without an MBA, CA is the most credible path.`,
    urlPath: '/careers/chartered-accountant',
    metadata: { field: 'finance', education: 'Class 12 + CA Course (ICAI)', avg_salary_lpa: 10, growth: 'stable_high', demand: 'very_high' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'lawyer-advocate',
    contentTitle: 'Law and Legal Career — Path from LLB to Advocate/Corporate Lawyer in India',
    contentSummary: 'Law offers careers in litigation, corporate law, judiciary, and legal advisory. High earning potential.',
    contentText: `Law is a broad field in India with multiple career tracks: litigation (courts), corporate law (law firms), in-house counsel (companies), judiciary (judicial services), and legal academia.
Education: 5-year BA LLB (after Class 12 via CLAT/AILET) or 3-year LLB (after any graduation).
Top law schools: NLSIU Bangalore, NALSAR Hyderabad, NUJS Kolkata, NLU Delhi, NLU Jodhpur (CLAT-based admission).
After graduation: Enroll with State Bar Council → Advocate designation. Can appear in courts.
Litigation track: Junior to a senior advocate for 3-5 years. Income: ₹15,000-50,000/month initially. Senior advocates: ₹50 LPA-5 Cr+ per year. Long gestation period.
Corporate law track: Join a law firm after LLB. Top firms: AZB & Partners, Cyril Amarchand Mangaldas, Trilegal, Khaitan & Co.
Law firm freshers (NLU grads): ₹15-22 LPA at top tier law firms. Very competitive entry.
In-house counsel: Join companies as Legal Counsel. Tech companies, banks, PSUs. ₹8-25 LPA depending on company.
Judiciary: Judicial Services exam (state-level) for becoming a Munsiff/Civil Judge. ₹50,000-1.2L/month. Prestigious government career.
UPSC after law: Many lawyers appear for UPSC. Law optional is a popular choice. Some IAS/IPS officers are law graduates.
LLM: Masters in Law. Important for academia or international law careers. LLM from UK/US opens doors.
Skills needed: Strong reading and writing, logical thinking, research skills, confidence in verbal communication.
Honest assessment: Litigation has a slow start but no ceiling on income. Corporate law starts high but has intense work hours (80+ hours/week at top firms). Choose based on whether you prefer courtroom work or transactional work.`,
    urlPath: '/careers/lawyer-advocate',
    metadata: { field: 'law', education: 'LLB / BA LLB (CLAT)', avg_salary_lpa: 8, growth: 'steady', demand: 'steady' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'fashion-designer',
    contentTitle: 'Fashion Design — Career Path, Salary, and Opportunities in India',
    contentSummary: 'Fashion design is a creative career in India\'s growing ₹8 lakh crore textile industry. NIFT/NID admission.',
    contentText: `Fashion design is a creative career spanning garment design, textile design, fashion styling, merchandising, and retail management. India's fashion industry is among the world's largest.
Education: NIFT (National Institute of Fashion Technology), NID Ahmedabad, Pearl Academy, Symbiosis (Pune) are top colleges. NIFT admission via NIFT entrance test.
NIFT programs: B.Des (Fashion Design, Textile Design, Leather Design, Accessory Design, Fashion Communication), B.FTech (Fashion Technology).
Salary — fresh graduate: ₹3-8 LPA at brands, garment exporters, or fashion houses.
Mid-level (5 years): ₹10-25 LPA as Senior Designer or Product Manager at retail brands.
Senior/Creative Director: ₹30-80 LPA at major fashion brands (Zara India, H&M India, Raymond).
Own label: Many designers start their own label after 5-10 years. Income varies widely.
Top employers: Zara, H&M, Myntra, FabIndia, Nykaa Fashion, Raymond, Arvind Group, W/Biba, Manyavar.
Specializations: Womenswear, Menswear, Sportswear, Bridal, Accessories, Textile printing, Surface ornamentation, Sustainable fashion.
Fashion styling: Related field. Stylists earn ₹5-30 LPA depending on clients (film industry pays the most).
Fashion merchandising/buying: More business-oriented, ₹6-20 LPA. Good for those who love fashion but prefer business side.
International opportunities: Milan, Paris, New York fashion internships through NIFT exchange programs.
Honest assessment: Fashion design requires genuine passion and creative talent — it's not just about liking clothes. The entry-level salaries are lower than engineering, but mid-career growth is excellent. NIFT brand opens doors no other fashion college can match.
Required qualities: Creativity, trend awareness, technical drawing skills, sewing/pattern making, attention to detail.`,
    urlPath: '/careers/fashion-designer',
    metadata: { field: 'design_creative', education: 'NIFT/NID/Pearl Academy', avg_salary_lpa: 6, growth: 'moderate_high', demand: 'moderate' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'product-designer-ux',
    contentTitle: 'Product Design & UX Design — Career Path and Salary in India',
    contentSummary: 'UX/Product design is one of the most sought-after creative-tech careers. Excellent salary at tech companies.',
    contentText: `Product design (UX/UI design, interaction design) is the practice of creating digital products that are usable, beautiful, and solve real user problems. Extremely in demand at tech companies.
Entry-level UX Designer/Product Designer: ₹5-15 LPA. Junior at Swiggy/CRED/Zomato: ₹8-15 LPA. At Infosys Design Studio or Accenture Song: ₹6-10 LPA.
Mid-level (3-5 years): ₹18-40 LPA as Senior UX Designer at product companies.
Senior/Lead Designer (5+ years): ₹40-80 LPA as Lead Designer, Design Manager, or Head of Design at tech unicorns.
FAANG: Google UX Designer India: ₹40-70 LPA. Meta Product Designer: ₹50-80 LPA.
Education: B.Des from IIT (UCEED), NID, NIFT (communication design). Also from IDC IIT Bombay (M.Des). Many designers are self-taught or from engineering backgrounds.
Key skills: Figma (essential), user research, wireframing, prototyping, visual design principles, design systems, usability testing.
No design degree? Bootcamps like Designboat, HackDesign, or self-teaching via YouTube + building portfolio can work.
Portfolio is everything: A strong portfolio of 3-5 case studies beats any degree. Each case study should show problem identification → research → ideation → prototyping → testing → outcome.
Top companies hiring: Google, Microsoft, Amazon, Flipkart, Swiggy, CRED, Razorpay, PhonePe, Zomato, Meesho, Urban Company.
Growth path: Junior Designer → Senior Designer → Lead Designer → Design Manager → Head of Design → Chief Design Officer (CDO).
Honest assessment: Product design sits perfectly at the intersection of creativity and technology. If you're creative but also analytical and love solving problems, this is a phenomenal career. Demand is growing rapidly and supply of skilled designers is short.`,
    urlPath: '/careers/product-designer-ux',
    metadata: { field: 'design_technology', education: 'B.Des/M.Des or portfolio', avg_salary_lpa: 14, growth: 'very_high', demand: 'very_high' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'investment-banker',
    contentTitle: 'Investment Banking — Career Path and Salary in India',
    contentSummary: 'Investment banking offers the highest entry-level salaries in India. Intense work hours, high reward.',
    contentText: `Investment banking involves raising capital, mergers & acquisitions (M&A), IPOs, and financial advisory for corporates and governments. India's fastest-growing high-paying career.
Entry paths: Top IIM MBA with finance specialization, CA+CFA combination, or top NLU for legal advisory roles.
Entry-level (Analyst, 0-2 years): ₹15-30 LPA at domestic banks. ₹30-60 LPA at foreign banks (Goldman Sachs, Morgan Stanley, JP Morgan, Citibank India).
Associate (post-MBA, 3-5 years): ₹30-70 LPA at domestic. ₹60-1.5 Cr at foreign banks.
VP/Director (5-10 years): ₹60 LPA-3 Cr.
MD/Managing Director (10+ years): ₹2-10 Cr per year including bonuses.
Top banks in India: Goldman Sachs (Bengaluru office), Morgan Stanley, JP Morgan, Deutsche Bank, UBS, Kotak Investment Banking, Axis Capital, ICICI Securities.
Work hours: 80-100 hours/week during deals. Culture is intense. High burnout risk.
CFA: CFA Institute qualification. Preferred for equity research, asset management. 3 levels.
Entry from non-IIM: Some boutique firms recruit from top NITs/IITs for quant/tech roles. Goldman Sachs Bengaluru recruits heavily from IITs for tech roles (not banking roles).
Lateral moves: After 2-3 years in IB, many move to PE (Private Equity) or VC (Venture Capital) for better work-life balance with similar pay.
Skills: Financial modeling (DCF, LBO, Comps), Excel proficiency, PowerPoint, valuation, understanding of industries.
Honest assessment: Investment banking is for high-achievers who want maximum financial compensation and can handle brutal work hours in the first 3-5 years. Not for everyone — requires genuine interest in finance and extraordinary resilience.`,
    urlPath: '/careers/investment-banker',
    metadata: { field: 'finance', education: 'IIM MBA / CA+CFA', avg_salary_lpa: 25, growth: 'high', demand: 'moderate_competitive' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'entrepreneur-startup',
    contentTitle: 'Entrepreneurship & Startups — Building a Startup in India',
    contentSummary: 'India is the world\'s 3rd largest startup ecosystem. Guidance on building ventures, funding, and failure rates.',
    contentText: `India is the world's 3rd largest startup ecosystem with 100,000+ DPIIT-recognized startups, 100+ unicorns, and a thriving venture capital scene. Entrepreneurship is a legitimate career path.
Current ecosystem: Bengaluru, Mumbai, Delhi NCR are top startup hubs. Hyderabad, Pune, Chennai growing fast.
Funding landscape: Seed funding (₹50L-5 Cr from angels/family offices), Series A (₹10-50 Cr from VCs), Series B+ (₹100 Cr+).
Major VCs in India: Sequoia India (Peak XV), Accel India, Blume Ventures, Elevation Capital, Nexus Venture Partners, Matrix Partners India.
Startup incubators: IIT/IIM incubators, T-Hub Hyderabad, NASSCOM 10000 Startups, SIDBI Fund.
Government support: Startup India program — tax exemptions, funding via SIDBI, easy company registration.
Reality check: 90% of startups fail within 5 years. 99% never raise VC funding. This is normal globally.
Most successful Indian founders went to IITs/IIMs: Sachin Bansal (IIT Delhi, Flipkart), Bhavish Aggarwal (IIT Bombay, Ola), Vijay Shekhar Sharma (Delhi College, Paytm). But dropouts also succeed (Ritesh Agarwal, OYO).
Before starting: Work 2-5 years in industry to understand how businesses function. Most successful founders started between age 25-35.
Sectors with opportunity 2024: AI/ML SaaS, AgriTech, HealthTech, EdTech (pivoted), FinTech (B2B), EV/CleanTech, D2C consumer brands.
Skills for founders: Product thinking, sales, basic financial literacy, ability to hire and retain talent, resilience.
Financial reality: Most founders pay themselves below-market salaries for 3-7 years. Personal financial runway of 18-24 months recommended before starting.`,
    urlPath: '/careers/entrepreneur-startup',
    metadata: { field: 'entrepreneurship', education: 'Any', avg_salary_lpa: 0, growth: 'high_risk_high_reward', demand: 'ecosystem_growing' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'mechanical-engineer',
    contentTitle: 'Mechanical Engineering — Career Path and Salary in India',
    contentSummary: 'Mechanical engineering is a versatile field with career paths in manufacturing, design, automotive, and research.',
    contentText: `Mechanical engineering is one of India's largest engineering disciplines, with applications in manufacturing, automotive, aerospace, energy, HVAC, and robotics.
Entry-level (0-3 years): ₹3.5-8 LPA at manufacturing companies. ₹5-12 LPA at aerospace/defense. ₹4-9 LPA at automotive companies.
Mid-level (3-7 years): ₹10-25 LPA. Senior Design Engineer or Project Manager.
Senior (7+ years): ₹25-60 LPA as Engineering Manager, VP Engineering in manufacturing firms.
Core industries: Automotive (Tata Motors, Mahindra, Maruti Suzuki, Hero MotoCorp), Aerospace (HAL, ISRO, Boeing India, Airbus India), Defense (DRDO, BEML), Energy (BHEL, NTPC, ONGC), FMCG equipment.
Government PSUs: ISRO, DRDO, ONGC, BHEL via GATE exam. Salary ₹8-20 LPA with excellent job security and perks.
High-value specializations: Robotics/Automation (₹15-40 LPA), CAD/CAE (ANSYS, CATIA — ₹8-25 LPA), Manufacturing Process Engineering, HVAC design.
M.Tech after BTech: GATE score for IIT M.Tech in Mechanical gives access to research and academic roles. Manufacturing/Robotics specializations are hot.
MBA after Mechanical: Many mechanical engineers do MBA from IIMs and move to consulting (McKinsey, BCG, Bain recruit heavily from IITs for operations/manufacturing practice).
Emerging areas: Electric vehicle (EV) manufacturing, renewable energy systems, additive manufacturing (3D printing).
Honest assessment: Mechanical engineering core jobs pay less than software roles at the same experience level. However, the field is extremely stable and has meaningful manufacturing impact. If you like physical systems and hands-on work, it's deeply satisfying. Upskilling in automation/robotics or moving to management can significantly boost compensation.`,
    urlPath: '/careers/mechanical-engineer',
    metadata: { field: 'engineering', education: 'B.Tech Mechanical', avg_salary_lpa: 6, growth: 'moderate', demand: 'steady' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'civil-engineer',
    contentTitle: 'Civil Engineering — Career Path and Salary in India',
    contentSummary: 'Civil engineering powers India\'s infrastructure growth. Good government and private sector opportunities.',
    contentText: `Civil engineering is one of India's oldest and most important engineering disciplines, covering construction, infrastructure, transportation, water resources, structural design, and environmental engineering.
Entry-level: ₹3-7 LPA at construction companies, consulting firms, or government PSUs. CPWD, PWD, NHAI via GATE/SSC.
Mid-level (5 years): ₹10-20 LPA as Site Engineer, Project Manager, or Structural Designer.
Senior (10+ years): ₹25-60 LPA as Sr. Project Manager, Director of Engineering at large construction firms.
Government (very popular): UPSC IES (Indian Engineering Services), SSC JE, GATE for PSUs (NHAI, CPWD, AAI). Job security, perks, ₹8-20 LPA equivalent.
Government PSUs: NHAI (road infrastructure), AAI (airports), RVNL (railways), DMRC (metro) — all use GATE scores.
Private sector: L&T Construction, Shapoorji Pallonji, DLF, Godrej Properties are top employers.
Consulting: AECOM, Jacobs, WSP, STUP Consultants — design-oriented roles. ₹6-20 LPA.
Specializations in demand: Structural Engineering (high-rises, bridges), Transportation Engineering (metro, highway), Water Resources, Environmental Engineering.
M.Tech: IIT M.Tech in Structural/Environmental/Geotechnical via GATE. Opens research and senior consulting roles.
Abroad: Civil engineers can work in Gulf countries (Dubai, Qatar, Saudi) with 2-3x Indian salaries. Very popular.
Honest assessment: Civil engineering salaries in India start lower than IT but have excellent long-term stability. Government jobs are very sought-after. Infrastructure boom (PM Gati Shakti, Smart Cities, Metro expansion) means decade-long demand surge.`,
    urlPath: '/careers/civil-engineer',
    metadata: { field: 'engineering', education: 'B.Tech Civil', avg_salary_lpa: 5, growth: 'moderate_high', demand: 'high_govt' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'teacher-professor',
    contentTitle: 'Teaching and Academia — Career Path for Educators in India',
    contentSummary: 'Teaching at school or college level. Stable career with social impact. NET/SET/PhD required for higher levels.',
    contentText: `Teaching is India's second-largest employment sector. Ranges from school teacher to IIT professor, with varied salaries and requirements.
School teaching — Government: TGT (Trained Graduate Teacher) via state board exams. ₹30,000-60,000/month. Excellent job security and pension.
School teaching — Private (CBSE/ICSE): ₹20,000-50,000/month in average schools. Top international schools: ₹50,000-1.5L/month.
Qualification: B.Ed (Bachelor of Education) mandatory for school teaching. + CTET/TET for government schools.
College lecturer/Assistant Professor: Requires UGC-NET (National Eligibility Test) qualification. Starting ₹56,000-1L/month at government colleges (7th Pay Commission).
IIT/NIT Professor: PhD mandatory. Postdoc experience (2-5 years) often needed. Starting salary ₹80,000-1.5L/month. Research allowances add significantly. Plus 200-day academic calendar.
Career path (academia): BA/BSc → MA/MSc → PhD (5-6 years) → Postdoc → Assistant Professor → Associate Professor → Professor.
PhD fellowships: JRF (Junior Research Fellowship) via CSIR-NET or UGC-NET. ₹31,000-35,000/month stipend. Government pays for your PhD.
Research vs teaching: Research universities (IITs, IISc, top central universities) require research output (papers, grants). Teaching-focused colleges value classroom skills more.
Competitive exams: KVPY, CSIR-NET, UGC-NET, GATE (for engineering teaching) — these determine academic career trajectory.
Honest assessment: Teaching is deeply fulfilling for those who love their subject and mentoring others. Government college jobs provide exceptional job security and leave. Private school salaries are a real concern. IIT/IISc professorship is extremely competitive and respected.`,
    urlPath: '/careers/teacher-professor',
    metadata: { field: 'education', education: 'B.Ed / NET / PhD', avg_salary_lpa: 6, growth: 'stable', demand: 'always_high' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'management-consultant',
    contentTitle: 'Management Consulting — Career at McKinsey, BCG, Bain and Top Firms in India',
    contentSummary: 'Management consulting is a high-prestige, high-salary career solving business problems for top companies.',
    contentText: `Management consulting involves advising organizations on strategy, operations, technology, and transformation. MBB (McKinsey, BCG, Bain) are the elite.
Entry paths: Top IIM MBA (most common), IIT/BITS undergrad for select firms, CA+MBA combination.
Analyst (undergrad at some firms): ₹15-25 LPA at MBB. ₹10-18 LPA at Big 4 consulting (Deloitte, EY, KPMG, PwC strategy).
Associate/Consultant (post-MBA): ₹30-50 LPA at MBB. ₹20-35 LPA at Big 4.
Senior levels (5-10 years): ₹60 LPA-2 Cr as Project Leader/Principal/Engagement Manager.
Partner: ₹2-10 Cr per year.
Firms in India: McKinsey (Mumbai, Delhi, Bengaluru), BCG (Mumbai, Delhi, Bengaluru), Bain (Mumbai, Bengaluru), Big 4 strategy arms (Deloitte S&O, EY-Parthenon, KPMG Advisory, PwC Strategy&), Accenture Strategy, Kearney.
Work: 60-80 hours/week. Extensive travel to client sites. Project duration 3 months to 1 year.
Skills: Structured problem-solving, data analysis, communication (written and verbal), Excel, PowerPoint, client management.
Case interviews: Consulting interviews are case-based. McKinsey-style problems. Practice is essential — 50-100 cases before interviews.
Resources: Case in Point (book), Victor Cheng YouTube, CaseCoach, MBA consulting clubs.
Exit opportunities: Many consultants exit after 2-5 years to PE/VC, startups (C-suite), or corporates (strategy roles). The consulting exit is often better than staying.
Honest assessment: Management consulting is demanding but provides unmatched learning in the early career. Exposure to diverse industries accelerates career growth. Best suited for analytical thinkers who love variety and fast-paced problem-solving.`,
    urlPath: '/careers/management-consultant',
    metadata: { field: 'consulting', education: 'IIM MBA preferred', avg_salary_lpa: 25, growth: 'high', demand: 'competitive' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'banking-finance',
    contentTitle: 'Banking and Financial Services Career in India',
    contentSummary: 'Banking covers retail banking, corporate banking, wealth management, insurance. IBPS/SBI exams for government jobs.',
    contentText: `Banking and financial services is India's largest employment sector, covering public sector banks, private banks, NBFCs, insurance, and mutual funds.
Public sector banking career: IBPS PO/Clerk (for 11 PSBs), SBI PO/Clerk, RBI Grade B/Assistant. Salary ₹40,000-1L/month. Excellent job security.
Private banking career: Axis Bank, HDFC Bank, ICICI Bank, Kotak Mahindra. Entry via campus or lateral hiring. ₹4-12 LPA entry. High sales targets but better growth.
RBI Grade B: Premium government banking role. ₹60,000+ per month. Requires graduation + economics/finance knowledge. Highly competitive.
NBFC: Bajaj Finance, Mahindra Finance, Shriram Finance. Better growth than PSBs but less security.
Wealth Management/Private Banking: ₹6-30 LPA. Managing HNI client portfolios. Requires CFA or MBA Finance.
Mutual Fund/Asset Management: AMFI-registered distributors, Fund Managers. ₹8-50 LPA depending on level.
Insurance: LIC (government), private life/general insurance. Agent to Branch Manager career. Income variable.
Investment research/Equity Research: Analyst at brokerages (Motilal Oswal, HDFC Securities). ₹5-20 LPA. CFA preferred.
Credit analyst: Banks, rating agencies (CRISIL, ICRA). ₹6-18 LPA. Analyzing company financials for lending decisions.
Skills: Financial analysis, Excel, credit evaluation, customer relationship, knowledge of RBI regulations.
JAIIB/CAIIB: Banking certifications by IIBF. Mandatory for promotion in PSBs.
Honest assessment: Public sector banking is highly competitive to enter but offers excellent stability once in. Private banking has better growth but demanding targets. If you're finance-oriented without a CA/MBA, IBPS PO is the clearest path to a good government job.`,
    urlPath: '/careers/banking-finance',
    metadata: { field: 'finance', education: 'Any graduation + IBPS/CA/MBA', avg_salary_lpa: 7, growth: 'steady', demand: 'very_high' },
  },
  {
    entityType: 'knowledge_career',
    entityId: 'journalist-media',
    contentTitle: 'Journalism and Media — Career Path in India',
    contentSummary: 'Journalism covers print, TV, digital, and radio. Creative career with social impact. IIMC for top jobs.',
    contentText: `Journalism and mass communication is a dynamic field covering print journalism, television news, digital media, radio, documentary filmmaking, and public relations.
Top colleges: IIMC (Indian Institute of Mass Communication, Delhi), ACJ Chennai, Symbiosis Pune (Mass Communication), AJK-MCRC Jamia Millia, SIMC. Also: FTII Pune (film/documentary).
Programs: BA/MA Mass Communication, BA Journalism, PG Diploma in Journalism (1-year IIMC).
IIMC admission: Entrance test + interview. Highly competitive. Best gateway to national TV/print jobs.
Salary — fresh journalist: ₹2.5-6 LPA at regional newspapers/news channels. ₹6-15 LPA at national English media (The Hindu, Times Now, NDTV).
Senior journalist (5+ years): ₹15-40 LPA as Senior Correspondent, Bureau Chief, or Editor.
Digital journalism: Growing rapidly. Portals like The Wire, Scroll, Quint. Better work-life balance than TV.
Content creation: YouTubers, podcasters, newsletter writers — independent journalism with direct monetization. Income ranges from ₹0 to ₹1 Cr+ depending on audience.
PR and Corporate Communication: Many journalism graduates move to PR. ₹4-15 LPA. Less stressful than active journalism.
Political journalism: Covering Parliament, state politics. Prestigious but demanding. Delhi-based opportunities.
Sports journalism: Cricinfo, Sports Tak, Star Sports. Growing field.
Skills: Writing (English and/or Hindi), research, interviewing, video editing (basic), social media, deadline management.
Honest assessment: Journalism is deeply meaningful if you believe in public interest reporting. However, media industry salaries in India are below average for the skills required. Many journalists transition to PR, content marketing, or digital media for better pay. Best if you have genuine passion for news and don't prioritize only salary.`,
    urlPath: '/careers/journalist-media',
    metadata: { field: 'media_communication', education: 'BA/MA Mass Communication / IIMC', avg_salary_lpa: 5, growth: 'moderate_changing', demand: 'moderate' },
  },
];
