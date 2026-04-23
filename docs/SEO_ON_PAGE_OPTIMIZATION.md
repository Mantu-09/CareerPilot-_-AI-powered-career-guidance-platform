# CareerPilot On-Page SEO Optimization Guide

**Document:** Complete on-page SEO metadata for all 11 major features  
**Version:** 1.0  
**Last Updated:** April 23, 2026

---

## How to Use This Guide

For each page, update the corresponding route in `/frontend/src/seo/metadata/seoConfig.ts` with the provided metadata.

Each section includes:
- **Title Tag** (58 characters max for desktop display)
- **Meta Description** (155-160 characters)
- **H1 Tag** (primary heading, unique per page)
- **H2 Tags** (3 secondary headings)
- **Primary Keyword** (main search intent)
- **LSI Keywords** (semantic variations)

---

## 1. HOME PAGE

**Route:** `/`

### Meta Tags
```
Title: CareerPilot - AI Career Guidance for Indian Students
Description: Get personalized career guidance powered by AI. Discover colleges, prepare for exams (JEE, NEET), find tutors, and plan your future with CareerPilot.
```

### Content Structure
```html
<h1>Start Your Perfect Career Journey Today</h1>

<h2>Discover Your Ideal Career Path with AI Guidance</h2>
<h2>Find and Compare 10,000+ Colleges in India</h2>
<h2>Connect with Expert Tutors and Counselors</h2>
```

### Keywords
- **Primary Keyword:** `career guidance for students`
- **LSI Keywords:**
  - career planning india
  - career counseling online
  - career advice for students
  - future career planning

### Recommended Sections
1. Hero section with CTA
2. Feature highlights (AI Chat, College Finder, Assessments)
3. Statistics (10,000+ colleges, 50,000+ tutors, etc.)
4. Testimonials from students
5. FAQ section (triggers FAQ schema)
6. Call to action for registration

---

## 2. COLLEGE FINDER

**Route:** `/colleges`

### Meta Tags
```
Title: Find Best Colleges in India - 10,000+ Options
Description: Search and compare 10,000+ colleges across India. Filter by location, course, fees, and placement. Get admission requirements and cutoffs.
```

### Content Structure
```html
<h1>Find Your Perfect College in India</h1>

<h2>Search 10,000+ Colleges by Location and Course</h2>
<h2>Compare Fees, Cutoffs, and Placement Records</h2>
<h2>Get Admission Requirements and Contact Information</h2>
```

### Keywords
- **Primary Keyword:** `colleges in india`
- **LSI Keywords:**
  - best engineering colleges india
  - medical colleges admission
  - college comparison tool
  - college cutoff marks jee
  - college fees structure

### On-Page Elements
- Search/filter interface (high prominence)
- Top 20 trending colleges
- College statistics card (placement rate, avg fees)
- State and city guides
- Comparison table feature
- User reviews and ratings

### Dynamic College Pages Pattern
```
URL: /colleges/{state}/{city}/{college-name}

Title: {College Name}, {City} - Fees, Cutoff, Placements & Admission
Description: Get detailed information about {College Name} in {City}. Check course offerings, fees, cutoff marks, placement records, and admission process.

H1: {College Name} - Admissions, Fees & Placements
H2: Courses and Programs Offered
H2: Fees Structure and Eligibility
H2: Placement Record and Alumni Network
```

---

## 3. AI CAREER GUIDE / CHATBOT

**Route:** `/ai-chat`

### Meta Tags
```
Title: AI Career Guide - Ask About Your Future Career Path
Description: Chat with CareerPilot's AI advisor powered by GPT-4 and RAG. Get personalized career recommendations, college suggestions, and exam prep strategies 24/7.
```

### Content Structure
```html
<h1>Get Personalized Career Guidance from AI</h1>

<h2>Ask Your Career Questions to AI Powered by GPT-4</h2>
<h2>Receive Personalized Recommendations Based on Your Profile</h2>
<h2>Access Career Guidance Anytime, Anywhere</h2>
```

### Keywords
- **Primary Keyword:** `ai career advisor`
- **LSI Keywords:**
  - career guidance chatbot
  - career counseling online
  - career advice ai
  - personalized career recommendations
  - gpt4 career guidance

### Features to Highlight
- Real-time conversational AI
- 24/7 availability
- Personalization based on profile
- Multi-language support (future)
- Example questions
- Success stories

---

## 4. PSYCHOMETRIC ASSESSMENT

**Route:** `/assessment`

### Meta Tags
```
Title: Career Assessment Test - Discover Your Best Career Path
Description: Take our AI-powered psychometric assessment to discover your career strengths, interests, and best-fit professions. Get a personalized career roadmap in 30 minutes.
```

### Content Structure
```html
<h1>Find Your Perfect Career with Psychometric Assessment</h1>

<h2>Discover Your Career Strengths and Interests</h2>
<h2>Get Personalized Career Recommendations</h2>
<h2>Receive a Detailed Career Roadmap and Action Plan</h2>
```

### Keywords
- **Primary Keyword:** `career assessment test`
- **LSI Keywords:**
  - aptitude test for career
  - personality assessment career
  - career interest test
  - skill assessment test
  - career aptitude quiz

### Assessment Features to Highlight
- Duration and structure (30 mins, 50 questions, etc.)
- Assessment methodology
- Results components
- Career recommendations
- Study plan integration
- Post-assessment counseling option

---

## 5. TEACHER DIRECTORY

**Route:** `/teachers`

### Meta Tags
```
Title: Find Qualified Teachers & Coaching Institutes Near You
Description: Browse 50,000+ verified teachers and coaching centers. Filter by subject, location, qualifications, rates. Read reviews and book tuition sessions online.
```

### Content Structure
```html
<h1>Find Expert Teachers and Coaching Institutes in Your Area</h1>

<h2>Search 50,000+ Verified Teachers by Subject and Location</h2>
<h2>Compare Qualifications, Experience, and Student Reviews</h2>
<h2>Book Tuition Sessions and Connect with Coaches</h2>
```

### Keywords
- **Primary Keyword:** `teachers near me`
- **LSI Keywords:**
  - private tuition
  - coaching institutes
  - home tuition services
  - online tuition classes
  - best tutors in my area
  - tutor ratings and reviews

### Features to Highlight
- Search and filtering
- Teacher verification badges
- Reviews and ratings
- Availability calendar
- Price comparison
- Specialization tags
- Response time metrics

### Dynamic Teacher Pages Pattern
```
URL: /teachers/{city}/{subject}/{teacher-name-slug}

Title: {Teacher Name} - {Subject} Tutor in {City}
Description: Hire {Teacher Name} for {Subject} tuition in {City}. Check qualifications, experience, rates, and book online today.

H1: {Teacher Name} - Certified {Subject} Tutor
H2: Qualifications and Experience
H2: Subject Expertise and Teaching Style
H2: Reviews from Students and Booking Information
```

---

## 6. HOME TUITION FINDER

**Route:** `/home-tutors`

### Meta Tags
```
Title: Home Tuition for All Subjects - Certified Tutors Near You
Description: Find experienced home tutors for Classes 1-12 and entrance exams. Browse profiles, compare rates, read reviews, and book affordable tuition sessions.
```

### Content Structure
```html
<h1>Get Expert Home Tuition for All Subjects and Classes</h1>

<h2>Find Certified Home Tutors by Subject and Grade Level</h2>
<h2>Compare Qualifications, Rates, and Student Reviews</h2>
<h2>Book Home Tuition Sessions with Verified Educators</h2>
```

### Keywords
- **Primary Keyword:** `home tuition`
- **LSI Keywords:**
  - home tutors near me
  - private tutoring at home
  - affordable home tuition
  - one-on-one tuition
  - home teaching services
  - class 12 home tuition

### Special Consideration: City-Specific Pages
```
URL: /home-tutors/{city}

Title: Home Tuition in {City} - Expert Tutors Online & Offline
Description: Find verified home tutors in {City} for all subjects. Classes 1-12 and entrance exam prep. Book affordable sessions today.

Primary Keyword: home tuition in {city}
LSI Keywords: tutors in {city}, private coaching {city}, tuition classes {city}, online tutoring {city}
```

**Cities to target (high student population):**
- Delhi, Gurgaon, Noida
- Mumbai, Pune, Navi Mumbai
- Bangalore, Hyderabad, Vijayawada
- Chennai, Coimbatore
- Kolkata, Jaipur
- Lucknow, Chandigarh

---

## 7. PREVIOUS YEAR PAPERS

**Route:** `/papers`

### Meta Tags
```
Title: Previous Year Question Papers - Free Download with Solutions
Description: Download previous year papers for JEE, NEET, CUET, GATE, UPSC, CBSE, ICSE exams. Solved solutions, topic-wise papers, and practice tests for effective exam prep.
```

### Content Structure
```html
<h1>Master Exams with Previous Year Question Papers</h1>

<h2>Download Previous Year Papers for All Major Exams</h2>
<h2>Solve Topic-Wise Papers with Detailed Solutions</h2>
<h2>Practice with Authentic Exam Questions and Answers</h2>
```

### Keywords
- **Primary Keyword:** `previous year papers`
- **LSI Keywords:**
  - jee mains papers
  - neet question papers
  - cbse board papers
  - cuet previous year papers
  - solved exam papers
  - practice question papers

### Exam-Specific Pages Pattern
```
URL: /papers/{exam-name}/{year}

Title: {Exam} {Year} Question Paper - Download with Solutions
Description: Get official {Exam} {Year} question paper. Download PDF, solve, and check solutions. Topic-wise papers and answer keys included.

H1: {Exam} {Year} Question Paper with Detailed Solutions
H2: Download Full Paper and Answer Key
H2: Topic-Wise Question Breakdown
H2: Difficulty Analysis and Preparation Tips
```

**Key exams to target:**
- JEE Main & Advanced
- NEET-UG & NEET-PG
- CUET (UG & PG)
- GATE (all branches)
- UPSC (Prelims & Mains)
- CBSE & ICSE Boards
- CAT & Other MBA exams

---

## 8. FIND PG / ACCOMMODATION

**Route:** `/accommodation` (also `/pg`, `/hostels`)

### Meta Tags
```
Title: Student PG, Hostels & Accommodation - Safe & Affordable
Description: Search verified student PG, hostels, and accommodation across India. Filter by price, amenities, location, and photos. Find safe, comfortable housing for students.
```

### Content Structure
```html
<h1>Find Affordable Student PG and Accommodation</h1>

<h2>Search Verified PG Options Across All Major Cities</h2>
<h2>Filter by Price, Amenities, and Location</h2>
<h2>Read Reviews and Book Secure Housing Today</h2>
```

### Keywords
- **Primary Keyword:** `pg near me`
- **LSI Keywords:**
  - student accommodation
  - pg for rent students
  - paying guest housing
  - hostel finder
  - girls pg near me
  - boys pg near me
  - affordable pg

### City-Specific Pages (HIGH PRIORITY)
```
URL: /accommodation/{city}

Title: Student PG in {City} - Verified Rooms & Hostels
Description: Find affordable, safe PG and student accommodation in {City}. Browse rooms, amenities, prices, and book verified properties easily.

Primary Keyword: pg in {city}
LSI Keywords: accommodation {city}, hostel {city}, student housing {city}, paying guest {city}, rooms on rent {city}
```

**Top 10 cities to prioritize:**
1. Delhi/NCR (Gurgaon, Noida)
2. Mumbai (Thane, Navi Mumbai)
3. Bangalore
4. Hyderabad
5. Pune
6. Chennai
7. Kolkata
8. Jaipur
9. Lucknow
10. Chandigarh

### Dynamic PG Detail Pages
```
URL: /accommodation/{city}/{pg-name-slug}

Title: {PG Name} in {City} - Rooms, Price, Amenities & Reviews
Description: Book {PG Name} in {City}. Check room types, price (₹{price}/month), amenities, location, and verified reviews. Secure housing for students.

H1: {PG Name} - Student Accommodation in {City}
H2: Room Types and Amenities Available
H2: Pricing and Lease Terms
H2: Location and Nearby Facilities
```

---

## 9. ROOMMATE MATCHING (RENTMATE)

**Route:** `/roommates` (or `/roommate/search`)

### Meta Tags
```
Title: Find Roommates - Smart Matching Platform for Students
Description: Get matched with compatible roommates based on lifestyle, budget, and interests. Safe, verified profiles. Find your ideal co-living partner today.
```

### Content Structure
```html
<h1>Find Your Perfect Roommate with Smart Matching</h1>

<h2>Get Matched Based on Lifestyle and Preferences</h2>
<h2>Browse Verified Roommate Profiles Safely</h2>
<h2>Connect with Compatible Co-Living Partners</h2>
```

### Keywords
- **Primary Keyword:** `find roommate`
- **LSI Keywords:**
  - roommate matching
  - flatmate finder
  - co-living platform
  - shared accommodation
  - find people to live with
  - roommate search app
  - compatible roommates

### Features to Highlight
- AI-powered matching algorithm
- Verified profiles
- Preference questionnaire
- Safety features
- Integration with accommodation listings
- Success stories

---

## 10. STUDY PLANNER

**Route:** `/study-planner`

### Meta Tags
```
Title: Smart Study Planner - Create Your Personalized Study Schedule
Description: Plan your studies with AI-powered scheduling. Create custom timetables, track progress, set goals, and ace your exams. Perfect for board exams and entrance prep.
```

### Content Structure
```html
<h1>Create Your Perfect Study Plan with AI Guidance</h1>

<h2>Build Custom Study Schedules Based on Your Goals</h2>
<h2>Track Progress and Stay Motivated with Analytics</h2>
<h2>Prepare Effectively with Exam-Focused Study Plans</h2>
```

### Keywords
- **Primary Keyword:** `study planner`
- **LSI Keywords:**
  - time table maker
  - exam preparation planner
  - study schedule template
  - study tracker app
  - revision planner
  - exam countdown planner
  - personalized study plan

### Exam-Specific Planners
```
URL: /study-planner/{exam-name}

Title: {Exam} Study Plan - 6-Month Preparation Schedule
Description: Get a personalized {Exam} study plan for 6 months. Daily schedule, topic-wise breakdown, mock tests, and revision strategy.

Primary Keyword: {exam} preparation plan
LSI Keywords: {exam} study strategy, {exam} time management, {exam} revision schedule, {exam} daily timetable
```

Examples: JEE, NEET, CUET, CAT, UPSC, Board Exams

---

## 11. COUNSELOR CONNECT

**Route:** `/counselors`

### Meta Tags
```
Title: Career Counselors Online - Expert Guidance for Your Future
Description: Book sessions with certified career counselors. Get expert guidance on college selection, career choices, and entrance exam strategies. Real-time consultations.
```

### Content Structure
```html
<h1>Connect with Expert Career Counselors</h1>

<h2>Get Personalized Guidance from Certified Counselors</h2>
<h2>Discuss College Selection, Careers, and Life Choices</h2>
<h2>Book Online Sessions with Experienced Professionals</h2>
```

### Keywords
- **Primary Keyword:** `career counselor`
- **LSI Keywords:**
  - career counseling online
  - career guidance counselor
  - college selection counselor
  - career advisor near me
  - professional counseling services
  - career life coaching

### Counselor Profile Pages
```
URL: /counselors/{counselor-name-slug}

Title: {Counselor Name} - Career Counselor & Mentor Online
Description: Book a session with {Counselor Name}, career counselor with {years} years experience. Specializes in {specialization}. Available for online consultations.

H1: {Counselor Name} - Professional Career Guidance
H2: Background and Expertise
H2: Counseling Approach and Success Stories
H2: Book a Consultation Session
```

---

## 12. JOBS & INTERNSHIPS

**Route:** `/jobs` (also `/internships`, `/careers`)

### Meta Tags
```
Title: Internships & Jobs for Students - Entry-Level Opportunities
Description: Explore paid internships and jobs for students and freshers. Find opportunities in tech, finance, consulting, and 50+ industries. Apply today.
```

### Content Structure
```html
<h1>Find Internships and Jobs for Students</h1>

<h2>Browse 5,000+ Active Opportunities Across India</h2>
<h2>Filter by Location, Industry, and Experience Level</h2>
<h2>Apply Directly and Get Hired with CareerPilot</h2>
```

### Keywords
- **Primary Keyword:** `internships for students`
- **LSI Keywords:**
  - summer internship programs
  - fresher jobs
  - entry level jobs
  - student job opportunities
  - paid internships
  - campus recruitment
  - part-time jobs students

### Industry-Specific Pages (High-Value)
```
URL: /jobs/industry/{industry-name}

Title: {Industry} Jobs & Internships for Students
Description: Find {industry} jobs and internships. Start your career in {industry} with roles in {key roles}. Apply to top companies.

Primary Keyword: {industry} jobs india
LSI Keywords: {industry} internships, {industry} entry level jobs, {industry} fresher jobs
```

**Key industries to target:**
- Technology / Software Development
- Finance / Banking / Fintech
- Consulting
- E-commerce
- Healthcare / Pharma
- Media / Content / Journalism
- Product Management
- Design & UX
- Marketing & Sales
- Entrepreneurship / Startups

---

## Bonus: About & Contact Pages

### About Page
```
URL: /about

Title: About CareerPilot - Our Mission to Transform Education
Description: Learn about CareerPilot's mission to democratize career guidance in India. Meet our team and discover our vision for student empowerment.

Primary Keyword: about careerpilot
LSI Keywords: our mission, company story, team, career guidance platform
```

### Contact Page
```
URL: /contact

Title: Contact CareerPilot - We're Here to Help
Description: Have questions? Contact our support team. We're available via email, phone, and chat. Get help with careers, counseling, or any service.

Primary Keyword: contact careerpilot
LSI Keywords: customer support, contact us, feedback, help center
```

---

## Implementation Checklist

- [ ] Update SEO config for all routes
- [ ] Add H1, H2 tags to each page
- [ ] Optimize title and meta description
- [ ] Add schema markup for each page type
- [ ] Test with Google Search Console
- [ ] Verify with Rich Results Test
- [ ] Set up canonical URLs
- [ ] Configure robots.txt and sitemap
- [ ] Test with Lighthouse
- [ ] Monitor Core Web Vitals

