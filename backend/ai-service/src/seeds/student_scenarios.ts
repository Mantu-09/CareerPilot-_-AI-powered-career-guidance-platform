import { SeedDocument } from './colleges';

export const studentScenarioSeeds: SeedDocument[] = [
  {
    entityType: 'knowledge_scenario',
    entityId: 'jee-99-percentile-cse',
    contentTitle: 'Student Scenario: JEE Main 99 Percentile — What Are My Best Options for CSE?',
    contentSummary: 'Guidance for students who scored 99 percentile in JEE Main and want Computer Science.',
    contentText: `Scenario: I scored 99 percentile in JEE Main. I want to study Computer Science. What are my best options?
Analysis: 99 percentile in JEE Main is exceptional. It typically corresponds to JEE Main rank approximately 8,000-12,000 out of 12 lakh candidates. This score makes you eligible for:

JEE Advanced eligibility: Yes, you qualify. You should appear for JEE Advanced.
If JEE Advanced gives you rank below 5,000: IIT CSE is accessible at IIT Bombay/Delhi/Madras/Kharagpur/Kanpur. This is the gold standard.
If JEE Advanced rank is 5,000-15,000: IIT CSE at IIT Roorkee, IIT Guwahati, IIT Hyderabad, IIT BHU. Still excellent.
If JEE Advanced doesn't go well: Don't worry. With JEE Main 99 percentile:
- NIT Trichy CSE: Possible (cutoff 97-99 percentile, so borderline — depends on state quota if Tamil Nadu student)
- NIT Warangal CSE: Possible (cutoff 96-98 percentile)
- NIT Surathkal CSE: Possible
- BITS Pilani CSE: Achievable with BITSAT 370-380 (separate exam)
- VIT Vellore CSE: Guaranteed rank 1-1000 in VITEEE

Recommendation priority:
1. Take JEE Advanced — don't skip it. IIT is always better than NIT for same branch.
2. If IIT not achieved, target top NITs (Trichy, Warangal, Surathkal, Calicut).
3. Take BITSAT as backup — BITS Pilani CSE is excellent.
4. Don't default to VIT/SRM unless finances are a concern — NITs are better with lower fees.

Branch matters: At NITs, CSE at a top-5 NIT is far better than CS at a mid-ranked IIT (Tirupati, Palakkad, etc.). Choose wisely.`,
    urlPath: '/scenarios/jee-99-percentile-cse',
    metadata: { exam_score: 'JEE Main 99 percentile', branch_preference: 'CSE', scenario_type: 'college_selection' },
  },
  {
    entityType: 'knowledge_scenario',
    entityId: 'neet-rank-5000-mbbs',
    contentTitle: 'Student Scenario: NEET Rank 5000 — Which Medical College Should I Choose?',
    contentSummary: 'Guidance for students with NEET rank around 5000 choosing between government and private MBBS options.',
    contentText: `Scenario: I got NEET rank 5000. Which MBBS college should I choose? Government or private?
Analysis: NEET rank 5000 is a very strong score. Here's what's accessible:

Definitely accessible (rank 5000 General):
- AIIMS campuses (not Delhi — that needs rank 1-50) — AIIMS Jodhpur, Bhopal, Bhubaneswar, Rishikesh cutoffs are rank 500-2000 typically. Just missed.
- JIPMER Puducherry — cutoff around rank 200-800. Just missed.
- Top state government medical colleges (like KGMU Lucknow, Osmania Medical College Hyderabad, Grant Medical College Mumbai, Stanley Medical College Chennai) — cutoff typically rank 3,000-8,000 for state quota.

With state quota (home state advantage):
If you're from a state, your state's government medical colleges will have lower cutoffs for state quota students. Rank 5000 qualifies for excellent state government MBBS in most states.

Government MBBS recommendation: Always prioritize state government MBBS over private MBBS. Government MBBS fees are ₹10,000-50,000 per year vs ₹15-80 lakh per year at private colleges. The quality of clinical training is also generally superior at government hospitals.

Private MBBS: Only consider if you don't get any government seat. Minimum fee private MBBS is ₹15 lakh/year (₹75+ lakh total). Ensure it's MCI/NMC approved. Avoid colleges with poor facilities.

Counseling process: NEET counseling is through MCC (Medical Counseling Committee) for central seats and state counseling for 85% state quota. Participate in both.

Recommendation: With rank 5000, target state government medical colleges first. If AIIMS or JIPMER seats come via MCC, take them immediately — they're rare opportunities.`,
    urlPath: '/scenarios/neet-rank-5000-mbbs',
    metadata: { exam_score: 'NEET rank 5000', branch_preference: 'MBBS', scenario_type: 'college_selection' },
  },
  {
    entityType: 'knowledge_scenario',
    entityId: 'arts-student-career-options',
    contentTitle: 'Student Scenario: Arts Stream Student — Career Options After Class 12',
    contentSummary: 'Comprehensive career guidance for Class 12 Arts/Humanities students in India.',
    contentText: `Scenario: I'm a Class 12 Arts student. Everyone says arts has no future. What are my career options?
This is completely wrong. Arts stream opens many excellent career paths.

Top career paths after Arts:

1. Civil Services (IAS/IPS/IFS): Arts students often have an advantage in UPSC — subjects like History, Political Science, Geography, Public Administration are popular optionals. Many IAS toppers are arts graduates.

2. Law (LLB/BA LLB): CLAT exam for National Law Universities. 5-year BA LLB program. Excellent career in litigation, corporate law, judiciary. NLU graduates start at ₹15-22 LPA at top law firms.

3. Journalism and Mass Communication: IIMC Delhi, ACJ Chennai. Exciting, socially impactful career.

4. Economics (Honors): Delhi University, JNU, Presidency for BSc/BA Economics. Gateway to MBA (IIM), banking, research, World Bank/RBI careers.

5. Psychology: B.Sc/BA Psychology + M.Sc/MA + PG Diploma in Clinical Psychology or Counseling. Growing mental health sector.

6. Design (NID/NIFT): Arts background is helpful for NID/NIFT entrance. Creative and lucrative career.

7. Hotel Management: NCHMCT JEE for government hotel management colleges. Excellent international career prospects.

8. Fashion Design (NIFT): Great for students with creative/artistic talent.

9. MBA after Graduation: Any arts graduate can take CAT. IIMs don't discriminate by stream. Economics/Sociology graduates with good CAT scores can get IIM calls.

10. Teaching/Academia: BA → MA → PhD/NET → Professor. Stable, fulfilling career.

11. Media and Content: Booming digital economy creates huge demand for writers, content creators, video editors.

12. Political Science → Think Tanks: ORF, Brookings India, IDSA for policy research roles.

Honest message: Stop listening to people who say arts has no future. The issue is usually lack of information, not lack of opportunity. Arts stream students with clear career goals outperform science/commerce students who chose those streams without clarity.`,
    urlPath: '/scenarios/arts-student-career-options',
    metadata: { stream: 'arts', class: '12', scenario_type: 'career_guidance' },
  },
  {
    entityType: 'knowledge_scenario',
    entityId: 'low-jee-score-engineering',
    contentTitle: 'Student Scenario: JEE Main 70-80 Percentile — Engineering Options',
    contentSummary: 'College options for engineering aspirants who scored 70-80 percentile in JEE Main.',
    contentText: `Scenario: I scored 70-80 percentile in JEE Main. I want to do engineering. What are my options?
Analysis: 70-80 percentile in JEE Main means you are in the top 20-30% of 12 lakh candidates. This is not a bad score — it just doesn't qualify for the top NITs.

What you can target:

State-level engineering colleges (best value):
- Use state entrance exams: MHT CET (Maharashtra), KCET (Karnataka), AP EAMCET (Andhra Pradesh), TANCET/TNEA (Tamil Nadu), WBJEE (West Bengal), OJEE (Odisha).
- Good state government engineering colleges accept students who score well on these state exams, regardless of JEE Main score.
- Examples: COEP Pune (MHT CET 95+), Jadavpur University (WBJEE top 2000), RVCE Bangalore (KCET top 1000).

Private engineering colleges:
- VIT Vellore via VITEEE — highly achievable with 70-80 JEE percentile. Strong placements.
- SRM Kattankulathur via SRMJEEE — good scholarship opportunities.
- Manipal Institute of Technology via MET — premium campus experience.
- Thapar Patiala — takes JEE Main, 80 percentile qualifies for non-CSE branches.

Branch strategy: At this score level, reconsider if you must do CSE. Mechanical, Civil, ECE in a good college often beats CSE in a mediocre college.

Alternative path: Consider B.Sc (CS, IT, Math) from a good university + MCA (Master of Computer Applications) if you want software career without engineering. IIT MCA programs via NIMCET are excellent.

Don't rush: If engineering from a top institution matters to you, drop a year, improve JEE preparation, and reattempt. But only do this with a clear plan and strong support system.

Honest assessment: The college name matters less than your skills and portfolio for software roles. Many 70-80 percentile students from state colleges or VIT have excellent careers because they focused on skills.`,
    urlPath: '/scenarios/low-jee-score-engineering',
    metadata: { exam_score: 'JEE Main 70-80 percentile', stream: 'PCM', scenario_type: 'college_selection' },
  },
  {
    entityType: 'knowledge_scenario',
    entityId: 'commerce-student-after-12',
    contentTitle: 'Student Scenario: Commerce Student — Best Career Options After Class 12',
    contentSummary: 'Career paths for Class 12 Commerce students — CA, MBA, banking, economics, and more.',
    contentText: `Scenario: I'm a Class 12 Commerce student. What are the best career options?

Top career paths for Commerce students:

1. Chartered Accountancy (CA): Most prestigious commerce qualification. 5-7 years. ICAI. Salary ₹6-50+ LPA. Hard exam but top credential.

2. MBA (after graduation): Take CAT after BCom/BBA. IIM admission gives ₹20-30 LPA starting salary. Commerce background is actually an advantage in finance specialization.

3. B.Com + MBA path: BCom (H) from SRCC/DU → CA or MBA from IIM. Most common high-achieving commerce path.

4. IPM (IIM after 12th): IPMAT exam for IIM Indore/Rohtak's 5-year BBA+MBA. Direct IIM entry after Class 12. 120 seats. Extremely competitive but excellent if you crack it.

5. BBA (Bachelor of Business Administration): Christ University, Symbiosis, NMIMS via NPAT. Good foundation for MBA. Salary after MBA from SIBM/SCMHRD: ₹12-16 LPA.

6. Investment Banking: CA + CFA or IIM MBA. Most lucrative finance career. ₹25-80 LPA at foreign banks.

7. Banking sector (IBPS/SBI): IBPS PO, SBI PO after graduation. Government banking career. ₹40,000-80,000/month.

8. Company Secretary (CS): ICSI qualification. Works in company law compliance. ₹5-25 LPA.

9. Economics (B.Sc Hons): JNU, Delhi School of Economics, Presidency. PhD path → research/policy. RBI Grade B is excellent for economics graduates.

10. Cost and Management Accountant (CMA): ICAI (Cost) qualification. Complementary to CA. Used in manufacturing and cost management.

11. Financial Markets: CFA (Chartered Financial Analyst, 3 levels). Equity research, portfolio management, ₹8-40 LPA.

12. Digital Marketing/E-commerce: BCom + digital marketing certification. Growing demand in every industry.

Advice: Commerce is the most versatile stream for business careers. Unlike arts or science, the path from commerce to most business roles is relatively clear. CA or MBA (or both) are the two most powerful qualifications to target.`,
    urlPath: '/scenarios/commerce-student-after-12',
    metadata: { stream: 'commerce', class: '12', scenario_type: 'career_guidance' },
  },
  {
    entityType: 'knowledge_scenario',
    entityId: 'drop-year-decision',
    contentTitle: 'Should I Take a Drop Year? Decision Framework for Indian Students',
    contentSummary: 'Honest guidance on when to take a drop year for JEE, NEET, or other exams — and when not to.',
    contentText: `Scenario: I didn't get a good college this year. Should I take a drop year and try again?
This is one of the most important decisions a student can make. Here's an honest framework:

DROP YEAR IS WORTH IT when:
- You missed a top college by a small margin (e.g., JEE 96 percentile but want NIT Trichy CSE at 97)
- You have a specific goal (AIIMS, IIT Bombay CSE) and the gap is realistic to close with more preparation
- Your Class 12 performance was affected by illness, personal crisis, or genuine under-preparation
- You have family support (financial and emotional) for the year
- You can honestly commit to 8-10 hours of daily study for 10-12 months

DROP YEAR IS NOT WORTH IT when:
- You're taking a drop because you're unsure what you want — clarity won't come with more study time
- Your gap is too large (e.g., NEET rank 1,00,000 but want AIIMS — almost impossible to jump that far in one year)
- You have mental health challenges or family pressure that will make the year miserable
- You're comparing yourself to others without genuine analysis of your own potential
- You already have a decent college option (e.g., NIT Warangal Mechanical) that you're rejecting for vague reasons

Statistics: Approximately 35-40% of JEE drop students improve significantly. 20-25% of NEET drop students crack AIIMS after a drop year.

Alternative to drop year: Join whatever college you got. Prepare for GATE (engineering) or NEET PG (medical) after your degree to get into your dream field via a different route. Many IITians got their "IIT dream" via GATE M.Tech, not JEE.

Important: Mental health during drop year is crucial. Isolation can be dangerous. Maintain social connections, have a fixed schedule, take breaks. If you struggle, seek help.

Honest recommendation: If the gap between where you are and where you want to go is realistic (10-20 percentile improvement), and you have genuine internal motivation (not just parental pressure), a single drop year can be worthwhile. Never take a second drop year — the diminishing returns are severe.`,
    urlPath: '/scenarios/drop-year-decision',
    metadata: { scenario_type: 'decision_framework', concern: 'drop_year' },
  },
  {
    entityType: 'knowledge_scenario',
    entityId: 'engineering-vs-medicine',
    contentTitle: 'Engineering vs Medicine — How to Decide Between JEE and NEET',
    contentSummary: 'Framework to help PCM/PCB students choose between engineering and medicine careers.',
    contentText: `Scenario: I'm in Class 11. My parents want me to do both JEE and NEET preparation. Which should I focus on?
Attempting both JEE and NEET seriously is extremely difficult and usually leads to mediocre performance in both. Here's how to decide:

Choose Engineering (JEE) if:
- You genuinely enjoy mathematics and enjoy solving mathematical problems
- You like building, designing, or programming things
- You're more interested in technology, computers, physics applications
- You're willing to work in a team environment (engineering is highly collaborative)
- You want faster financial returns (engineering jobs start quicker than medical income)

Choose Medicine (NEET) if:
- You genuinely enjoy biology and life sciences
- You feel called to patient care and healing
- You can commit to a very long training period (MBBS 5.5 years + MD/MS 3 years = 8.5 years minimum for a specialist)
- You can handle emotionally demanding situations (patient death, difficult diagnoses)
- You're willing to delay peak earning to your mid-30s

Red flags for medicine choice:
- Choosing medicine only because "doctor is prestigious" — not enough motivation for 8+ years of intense training
- Choosing medicine because you failed JEE — wrong reason entirely
- Expecting quick money — medicine doesn't work that way in India

Red flags for engineering choice:
- Choosing engineering only because it's a "sure job" — core engineering jobs are competitive too
- No real interest in maths — you will struggle for 4 years

Both are excellent choices if you choose for genuine reasons. Both have bad outcomes if you choose for wrong reasons.

Practical advice: If you're genuinely uncertain in Class 11, keep PCM (Physics, Chemistry, Maths) in Class 12 but also study Biology as an additional subject. You can appear for both JEE and NEET. Decide based on mock test performance and genuine interest in each subject area.`,
    urlPath: '/scenarios/engineering-vs-medicine',
    metadata: { scenario_type: 'decision_framework', concern: 'stream_selection' },
  },
  {
    entityType: 'knowledge_scenario',
    entityId: 'mba-without-experience',
    contentTitle: 'Should I Do MBA Right After Graduation? Work vs Direct MBA',
    contentSummary: 'Guidance on timing of MBA — immediately after graduation vs with work experience.',
    contentText: `Scenario: I'm about to complete my graduation. Should I do MBA immediately or work first?
This is one of the most common career dilemmas. Here's a complete analysis:

IIM/Top B-schools strongly prefer work experience:
- IIM Ahmedabad, Bangalore, Calcutta average work experience: 24-30 months (median ~26 months per recent batch data)
- IIM Ahmedabad: Only ~5% freshers in the class. The rest have 2-5 years of experience.
- IIM Lucknow, Indore, Kotak: Accept more freshers but experienced candidates still preferred.
- Reason: MBA case studies, group projects, and networking become far more valuable when you bring real-world perspective.

Fresh MBA (no experience):
- FMS Delhi: Accepts freshers. Cost ₹2L total. Excellent ROI.
- IIM Indore IPM alumni: Already have 5-year integrated program, so some freshers there.
- NMIMS: More open to freshers. NMAT-based admission.
- XLRI BM program: Prefers 2+ years experience. HRM program more open.

Recommendation for most students: Work for 2-3 years first, then MBA.
Benefits of working first:
1. CAT scores improve because you understand real business problems
2. Your GD/PI performance improves with work stories
3. You understand what you want to specialize in (Finance, Marketing, HR, Operations)
4. Your MBA ROI is higher — you return to work at a higher level
5. IIM calls are more likely with competitive profile

What to do immediately after graduation:
- Join a reputable company (Big 4, consulting, banking, tech, FMCG)
- Excel at work — strong performance reviews help MBA application
- Prepare for CAT simultaneously during Year 2-3 of work

Exception: If you can get IIM Calcutta/Bangalore directly from campus with strong academics + CAT, the immediate MBA can work. But this is very rare.`,
    urlPath: '/scenarios/mba-without-experience',
    metadata: { scenario_type: 'decision_framework', concern: 'mba_timing' },
  },
  {
    entityType: 'knowledge_scenario',
    entityId: 'science-student-non-engineering',
    contentTitle: 'Student Scenario: PCM Student Who Does Not Want Engineering — Alternative Paths',
    contentSummary: 'Career paths for Class 12 PCM students who don\'t want to do engineering or medicine.',
    contentText: `Scenario: I'm a Class 12 PCM student but I don't want to do engineering. What else can I do?
Many students with PCM feel forced into engineering. This is wrong — PCM opens many non-engineering paths.

Excellent alternatives to engineering with PCM:

1. Pure Sciences (B.Sc Physics/Chemistry/Maths):
- IISc Bangalore BS (best science undergraduate in India) via KVPY/JEE
- IIT B.Sc Research programs via JEE
- NIT B.Sc programs
- Central Universities (DU, BHU, Hyderabad University) via CUET
- BSc Hons at St. Stephen's, Miranda House via CUET
Career: Research, PhD, data science, teaching, civil services

2. Statistics/Mathematics:
- ISI (Indian Statistical Institute) via ISI entrance — premier for statistics
- CMI (Chennai Mathematical Institute) via CMI entrance — premier for mathematics
- B.Stat + M.Stat → Research or actuarial science or data science
Career: Data scientist, actuary, researcher, quantitative analyst

3. B.Sc Computer Science (not engineering):
- Good option at top universities (DU, BITS Pilani, Presidency, NIIT University)
- Leads to the same software careers as B.Tech at many companies
Career: Software engineer, data analyst, web developer

4. Merchant Navy / Maritime:
- Physics + Chemistry + Maths required
- Admission via IMU CET (Indian Maritime University)
- Salary: ₹30,000-3 Lakh/month depending on rank
- Career: Officer on commercial ships (Merchant Marine)

5. BCA (Bachelor of Computer Applications):
- 3-year program, many good colleges
- MCA after BCA opens software career paths
- IIT Guwahati MCA via NIMCET — excellent option

6. Defense via NDA:
- PCM students can apply for Navy/Air Force wings
- Navy or Air Force officer career after NDA training
- Very prestigious career

7. Architecture (B.Arch):
- JEE Paper 2 (AAT) or NATA exam
- 5-year B.Arch program
- Career: Architect, urban planner, interior designer

Important message: Your PCM background is an asset, not a constraint. You don't have to be an engineer. Choose based on your genuine interest.`,
    urlPath: '/scenarios/science-student-non-engineering',
    metadata: { stream: 'PCM', class: '12', scenario_type: 'career_guidance' },
  },
  {
    entityType: 'knowledge_scenario',
    entityId: 'career-change-engineering-to-software',
    contentTitle: 'Career Switch: Mechanical/Civil Engineer Wants to Move to Software',
    contentSummary: 'Roadmap for non-CS engineers who want to transition into software development or data science.',
    contentText: `Scenario: I'm a Mechanical/Civil/Electrical engineer. I want to switch to software development. Is it possible? How?
Yes, this is absolutely possible and extremely common in India. Many software engineers at top companies come from non-CS engineering backgrounds.

Why this works: Companies like Amazon, Google, Microsoft hire based on coding skills + problem-solving ability, not your engineering branch. They don't care if you're a mechanical engineer — they care if you can write good code and solve algorithmic problems.

Step-by-step roadmap (6-12 months):

Step 1: Learn programming fundamentals (Month 1-2):
- Python or Java (choose one and stick with it)
- Resources: CS50 Harvard (free), Python for Everybody (Coursera), Java Bootcamp (Udemy)
- Goal: Comfortable writing basic programs, understanding OOP

Step 2: Learn Data Structures & Algorithms (Month 3-5):
- This is the key to cracking interviews at product companies
- Resources: Abdul Bari DSA YouTube, Striver's A2Z DSA Sheet (free), LeetCode
- Practice: 150-200 LeetCode problems (focus on Easy to Medium)

Step 3: Build projects (Month 4-6, parallel with DSA):
- Full-stack web project: Choose React (frontend) + Node.js/Django (backend)
- One meaningful project (not a to-do app) — e.g., a real API, a web app, a tool
- Host on GitHub with good README

Step 4: Resume + apply (Month 6-12):
- Highlight coding skills, projects, GitHub link
- Apply for SDE1 roles at product companies and service companies
- Consider service companies first (TCS, Infosys, Wipro) if no product company responses — they are more flexible

Success stories: Very common. Most 2-3 year experienced non-CS engineers who prepare properly land software roles.

Also consider: M.Tech CS via GATE from IIT/NIT (2 years), or MCA (3 years). These give formal CS degrees that eliminate any uncertainty.

Timeline: With dedicated 4-6 hours/day preparation, 8-12 months is realistic. Don't give up — the first rejection doesn't mean failure.`,
    urlPath: '/scenarios/career-change-engineering-to-software',
    metadata: { scenario_type: 'career_transition', background: 'non_cs_engineer', target: 'software_engineering' },
  },
];
