import { RAGDocument } from '../types';

/**
 * Sample knowledge base documents for RAG
 * In production, this would be loaded from a database or files
 */
export const knowledgeBaseDocuments: RAGDocument[] = [
  // Career Information
  {
    content: `
**Software Engineering Career Path in India**

Software Engineering is one of the most sought-after careers in India with excellent job prospects and high salaries.

**Educational Requirements:**
- Bachelor's degree: B.Tech/BE in Computer Science, IT, or related field
- Alternative: BCA followed by MCA
- Top colleges: IITs, NITs, BITS Pilani, IIIT Hyderabad

**Skills Required:**
- Programming languages: Java, Python, C++, JavaScript
- Data structures and algorithms
- Problem-solving and logical thinking
- Communication and teamwork

**Career Progression:**
- Junior Developer (0-2 years): ₹3-6 LPA
- Mid-level Developer (2-5 years): ₹6-15 LPA
- Senior Developer (5-8 years): ₹15-30 LPA
- Tech Lead/Architect (8+ years): ₹30-60 LPA

**Job Market:**
- High demand in IT hubs: Bangalore, Hyderabad, Pune, NCR
- Top recruiters: Google, Microsoft, Amazon, TCS, Infosys, Wipro
- Remote work opportunities available
- Startup ecosystem growing rapidly

**Entrance Exams:**
- JEE Main and JEE Advanced for IITs
- State-level engineering exams (MHT-CET, KCET, WBJEE)
- BITSAT for BITS Pilani
    `,
    metadata: {
      category: 'career',
      source: 'career_database',
      lastUpdated: new Date('2024-01-01'),
      importance: 9,
      region: 'all',
      tags: ['software', 'engineering', 'it', 'programming'],
    },
  },
  
  {
    content: `
**Medical Career Path (MBBS) in India**

Medicine is a prestigious and stable career choice in India, requiring dedication and long-term commitment.

**Educational Requirements:**
- MBBS (5.5 years including internship)
- Followed by MD/MS for specialization (3 years)
- Total: 8.5+ years of study

**Entrance Exam:**
- NEET-UG (National Eligibility cum Entrance Test)
- All-India quota and state quota seats
- Cutoff varies by category and college

**Top Medical Colleges:**
- AIIMS Delhi, AIIMS Jodhpur, AIIMS Bhopal
- JIPMER Puducherry
- Maulana Azad Medical College, Delhi
- CMC Vellore
- State government medical colleges

**Career Options:**
- General Physician
- Specialist (Cardiology, Neurology, Pediatrics, etc.)
- Surgeon
- Medical Officer in government hospitals
- Private practice

**Salary Range:**
- Intern: ₹20,000-30,000 per month
- Junior Resident: ₹60,000-80,000 per month
- Senior Resident: ₹1-1.5 LPA
- Specialist: ₹10-25 LPA
- Private practice: Highly variable

**Pros:**
- High social status and respect
- Job security (government sector)
- Opportunity to help people
- Stable income

**Cons:**
- Long duration of study
- High course fees (₹50,000-₹25 lakhs per year)
- Competitive entrance exam
- Stressful work environment
    `,
    metadata: {
      category: 'career',
      source: 'career_database',
      lastUpdated: new Date('2024-01-01'),
      importance: 9,
      region: 'all',
      tags: ['medical', 'mbbs', 'neet', 'doctor', 'healthcare'],
    },
  },
  
  // College Information
  {
    content: `
**IIT Delhi - Indian Institute of Technology Delhi**

**Overview:**
IIT Delhi is one of the premier engineering institutes in India, consistently ranked in top 2 nationally.

**Location:** Hauz Khas, New Delhi

**Admission:**
- Through JEE Advanced (after qualifying JEE Main)
- Cutoff rank (General): 300-2000 (varies by branch)
- Total seats: ~1200 per year

**Popular Branches:**
- Computer Science & Engineering (Cutoff: ~100-300 rank)
- Electrical Engineering (Cutoff: ~300-600 rank)
- Mechanical Engineering (Cutoff: ~600-1000 rank)
- Civil Engineering (Cutoff: ~1200-1800 rank)

**Fees:**
- Tuition: ~₹2 lakh per year
- Hostel: ~₹20,000 per year
- Total 4-year cost: ~₹8.5 lakhs

**Placements (2023):**
- Highest package: ₹2.2 Crore (International)
- Average package: ₹19.2 LPA
- Median package: ₹16.5 LPA
- Top recruiters: Google, Microsoft, Goldman Sachs, Amazon

**Campus Facilities:**
- Hostel accommodation for all students
- 20+ departments and centers
- World-class labs and research facilities
- Sports complex, gym, swimming pool

**Student Life:**
- Active cultural fest (Rendezvous) and technical fest (Tryst)
- 100+ clubs and societies
- Strong alumni network
    `,
    metadata: {
      category: 'college',
      source: 'college_database',
      lastUpdated: new Date('2024-01-01'),
      importance: 10,
      region: 'north',
      tags: ['iit', 'engineering', 'delhi', 'jee'],
    },
  },
  
  // Stream Selection Guidance
  {
    content: `
**Science Stream (PCM vs PCB) - Complete Guide**

After Class 10, students choosing Science stream must decide between PCM (Physics, Chemistry, Mathematics) or PCB (Physics, Chemistry, Biology).

**PCM (Physics, Chemistry, Mathematics):**

**Career Options:**
- Engineering (B.Tech/BE)
- Architecture (B.Arch)
- Pure Sciences (BSc Physics, Chemistry, Mathematics)
- Defense services (NDA)
- Merchant Navy
- Commercial Pilot
- Computer Applications (BCA)

**Entrance Exams:**
- JEE Main, JEE Advanced (Engineering)
- NATA (Architecture)
- BITSAT, VITEEE, SRMJEEE (Private colleges)

**Best For:**
- Students strong in Mathematics
- Interest in problem-solving and logical thinking
- Aspiring engineers and tech professionals
- Those who enjoy abstract concepts

**Job Market:**
- High demand in IT and engineering sectors
- Starting salary: ₹3-8 LPA
- Growth potential: Excellent
- Job opportunities: Abundant

---

**PCB (Physics, Chemistry, Biology):**

**Career Options:**
- Medicine (MBBS, BDS, BAMS, BHMS)
- Pharmacy (B.Pharm)
- Nursing (B.Sc Nursing)
- Biotechnology
- Physiotherapy
- Agriculture
- Veterinary Science
- Life Sciences research

**Entrance Exams:**
- NEET-UG (Medicine, Dentistry, AYUSH)
- NEET-PG (after MBBS)
- Various state-level exams

**Best For:**
- Students interested in biology and life sciences
- Aspiring doctors and healthcare professionals
- Interest in research and patient care
- Good memory and dedication

**Job Market:**
- Stable and respected careers
- Starting salary: ₹4-10 LPA (varies by field)
- Government job opportunities: Good
- Private practice potential: High

---

**PCM + Biology (All 4 subjects):**
Some students take all four subjects to keep both options open. This is challenging but provides flexibility.

**Pros:**
- Can appear for both JEE and NEET
- Maximum career options
- Can decide later in Class 12

**Cons:**
- Heavy workload
- Requires excellent time management
- May affect scores in competitive exams
- Not all boards allow 4 subjects

**Decision Factors:**
1. Interest and aptitude
2. Career goals
3. Academic strengths
4. Long-term commitment (medicine needs 8+ years)
5. Financial considerations (medical education is expensive)
6. Job market and opportunities
    `,
    metadata: {
      category: 'stream',
      source: 'guidance_database',
      lastUpdated: new Date('2024-01-01'),
      importance: 10,
      region: 'all',
      tags: ['stream', 'pcm', 'pcb', 'science', '10th', 'class10'],
    },
  },
  
  // Exam Preparation
  {
    content: `
**JEE Main Preparation Strategy - Complete Guide**

JEE Main is the gateway exam for engineering admissions in India.

**Exam Pattern:**
- Total questions: 90 (30 each from Physics, Chemistry, Maths)
- Questions to attempt: 75
- Duration: 3 hours
- Total marks: 300
- Type: Multiple choice and numerical

**Section-wise Strategy:**

**Physics:**
- Focus on conceptual clarity
- Important topics: Mechanics, Electrodynamics, Modern Physics
- Practice numerical problems daily
- Revise formulas regularly

**Chemistry:**
- Inorganic: Memorization-heavy (30% weightage)
- Organic: Reaction mechanisms and name reactions (30% weightage)
- Physical: Numerical and concepts (40% weightage)
- NCERT is crucial for inorganic chemistry

**Mathematics:**
- Highest scoring if prepared well
- Important topics: Calculus, Algebra, Coordinate Geometry
- Practice diverse problem types
- Speed and accuracy are key

**Recommended Study Plan (1 Year):**

**Months 1-6:**
- Complete syllabus topic-wise
- Study 4-5 hours daily
- Focus on NCERT first, then reference books

**Months 7-9:**
- Revision of all topics
- Solve previous year papers (last 10 years)
- Identify weak areas and strengthen them

**Months 10-12:**
- Take full-length mock tests (at least 20)
- Analyze performance after each test
- Quick revision of formulas and concepts
- Maintain error log

**Best Books:**
- Physics: HC Verma, DC Pandey
- Chemistry: NCERT, OP Tandon (Physical), MS Chauhan (Organic)
- Mathematics: RD Sharma, Cengage series

**Online Resources:**
- Khan Academy (concepts)
- YouTube channels: Physics Wallah, Unacademy
- Mock test platforms: NTA Abhyas, EduRev

**Time Management:**
- Physics: 60 minutes
- Chemistry: 45 minutes
- Mathematics: 75 minutes
- Attempt easy questions first

**Common Mistakes to Avoid:**
- Skipping NCERT
- Not practicing enough mock tests
- Ignoring time management
- Lack of revision
- Comparing with peers (focus on self-improvement)

**Target Score:**
- For NIT: 95+ percentile
- For Top NITs: 98+ percentile
- For IITs (via JEE Advanced): 97+ percentile in JEE Main
    `,
    metadata: {
      category: 'exam',
      source: 'exam_preparation',
      lastUpdated: new Date('2024-01-01'),
      importance: 9,
      region: 'all',
      tags: ['jee', 'jee-main', 'engineering', 'exam', 'preparation'],
    },
  },
  
  // Financial Aid
  {
    content: `
**Education Loans and Scholarships in India - Complete Guide**

**Government Scholarships:**

**1. National Scholarship Portal (NSP):**
- Pre-Matric Scholarship (Class 9-10): Up to ₹10,000/year
- Post-Matric Scholarship (Class 11-12, Graduation): Up to ₹20,000/year
- Eligibility: SC/ST/OBC/Minority students
- Income limit: ₹2.5 lakh per year

**2. Merit-cum-Means Scholarship:**
- For students from families with income < ₹6 lakh
- Amount: ₹20,000-₹30,000 per year
- For professional courses

**3. PM Scholarship Scheme:**
- For wards of ex-servicemen and armed forces
- Amount: ₹25,000-₹30,000 per year
- Merit-based selection

**4. AICTE Pragati Scholarship:**
- For girl students in technical education
- Amount: ₹50,000 per year
- 5,000 scholarships annually

**5. State-specific Scholarships:**
- Each state has its own schemes
- Check state scholarship portals

---

**Education Loans:**

**Best Banks for Education Loans:**
1. SBI Student Loan
2. HDFC Credila
3. Axis Bank Education Loan
4. IDBI Bank
5. PNB Education Loan

**Loan Amount:**
- For studies in India: Up to ₹10-20 lakhs
- For studies abroad: Up to ₹30-40 lakhs

**Interest Rates (2024):**
- Public sector banks: 7.5%-9.5%
- Private banks: 9.5%-12%
- Women borrowers: 0.5% concession

**Loan Coverage:**
- Tuition fees
- Hostel fees
- Books and equipment
- Travel expenses (for abroad)

**Repayment:**
- Moratorium period: Course duration + 6 months to 1 year
- Repayment period: 10-15 years
- EMI starts after moratorium

**Collateral:**
- Up to ₹7.5 lakhs: No collateral required
- Above ₹7.5 lakhs: Collateral or co-borrower needed

**Documents Required:**
- Admission letter
- Fee structure
- Academic records
- Income proof of parents
- Identity and address proof
- Collateral documents (if applicable)

**Tax Benefits:**
- Interest paid on education loan is tax-deductible under Section 80E
- No limit on deduction amount
- Available for 8 years

---

**Private Scholarships:**

1. **Tata Trusts Scholarships:** ₹50,000-₹2 lakh/year
2. **Reliance Foundation:** Various amounts
3. **Google India Scholarship:** For CS students
4. **Microsoft Scholarship:** For women in tech
5. **Kishore Vaigyanik Protsahan Yojana (KVPY):** ₹5,000-₹7,000/month

**Tips for Getting Financial Aid:**
- Apply early (deadlines are strict)
- Keep all documents ready
- Maintain good academic record
- Write strong scholarship essays
- Apply to multiple scholarships
    `,
    metadata: {
      category: 'financial',
      source: 'financial_aid',
      lastUpdated: new Date('2024-01-01'),
      importance: 8,
      region: 'all',
      tags: ['scholarship', 'loan', 'financial-aid', 'education-loan'],
    },
  },
];

/**
 * Function to load documents from JSON files
 * (For production use)
 */
export async function loadKnowledgeBase(): Promise<RAGDocument[]> {
  // In production, load from database or files
  return knowledgeBaseDocuments;
}
