/**
 * Upcoming exam calendar data for India's major competitive, board, and college exams.
 * Dates are approximate and based on typical annual schedules.
 * Update this file each year or replace with an API call.
 */

export interface ExamEvent {
  id: string;
  name: string;
  shortName: string;
  category: 'competitive' | 'school' | 'college';
  date: string;          // ISO date string
  endDate?: string;      // for multi-day exams
  registrationDeadline?: string;
  mode: 'online' | 'offline' | 'both';
  website: string;
  description: string;
  color: string;         // Tailwind color class (bg-*)
  icon: string;          // emoji
  tags: string[];
}

// Current year for dynamic dates
const Y = new Date().getFullYear();
const NY = Y + 1; // next year

export const EXAM_CALENDAR: ExamEvent[] = [
  // ── Competitive Exams ──────────────────────────────────────────────────────
  {
    id: 'jee-main-jan',
    name: 'JEE Main Session 1',
    shortName: 'JEE Main',
    category: 'competitive',
    date: `${Y}-01-22`,
    endDate: `${Y}-01-31`,
    registrationDeadline: `${Y}-11-30`,
    mode: 'online',
    website: 'https://jeemain.nta.nic.in',
    description: 'Joint Entrance Examination Main — gateway to NITs, IIITs and CFTIs',
    color: 'bg-orange-500',
    icon: '🔬',
    tags: ['Engineering', 'B.Tech', 'NIT', 'IIIT'],
  },
  {
    id: 'jee-main-apr',
    name: 'JEE Main Session 2',
    shortName: 'JEE Main S2',
    category: 'competitive',
    date: `${Y}-04-01`,
    endDate: `${Y}-04-15`,
    registrationDeadline: `${Y}-03-02`,
    mode: 'online',
    website: 'https://jeemain.nta.nic.in',
    description: 'Second session of JEE Main — best score is considered',
    color: 'bg-orange-500',
    icon: '🔬',
    tags: ['Engineering', 'B.Tech'],
  },
  {
    id: 'jee-advanced',
    name: 'JEE Advanced',
    shortName: 'JEE Adv.',
    category: 'competitive',
    date: `${Y}-05-18`,
    registrationDeadline: `${Y}-05-06`,
    mode: 'online',
    website: 'https://jeeadv.ac.in',
    description: 'Entrance to IITs — only JEE Main top 2.5 lakh are eligible',
    color: 'bg-red-600',
    icon: '🏛️',
    tags: ['IIT', 'Engineering', 'Premium'],
  },
  {
    id: 'neet-ug',
    name: 'NEET-UG',
    shortName: 'NEET',
    category: 'competitive',
    date: `${Y}-05-04`,
    registrationDeadline: `${Y}-03-07`,
    mode: 'offline',
    website: 'https://neet.nta.nic.in',
    description: 'National Eligibility cum Entrance Test for MBBS/BDS admissions',
    color: 'bg-emerald-600',
    icon: '🩺',
    tags: ['Medical', 'MBBS', 'BDS', 'AIIMS'],
  },
  {
    id: 'cuet-ug',
    name: 'CUET-UG',
    shortName: 'CUET',
    category: 'competitive',
    date: `${Y}-05-15`,
    endDate: `${Y}-05-31`,
    registrationDeadline: `${Y}-04-05`,
    mode: 'online',
    website: 'https://cuet.samarth.ac.in',
    description: 'Common University Entrance Test for central universities',
    color: 'bg-violet-600',
    icon: '🎓',
    tags: ['Central Universities', 'DU', 'BHU'],
  },
  {
    id: 'upsc-prelims',
    name: 'UPSC CSE Prelims',
    shortName: 'UPSC',
    category: 'competitive',
    date: `${Y}-05-25`,
    registrationDeadline: `${Y}-02-20`,
    mode: 'offline',
    website: 'https://upsc.gov.in',
    description: 'Civil Services Examination Preliminary — first stage for IAS/IPS',
    color: 'bg-blue-700',
    icon: '🏛️',
    tags: ['IAS', 'IPS', 'Civil Services', 'UPSC'],
  },
  {
    id: 'ssc-cgl-tier1',
    name: 'SSC CGL Tier I',
    shortName: 'SSC CGL',
    category: 'competitive',
    date: `${Y}-09-09`,
    endDate: `${Y}-09-27`,
    registrationDeadline: `${Y}-08-05`,
    mode: 'online',
    website: 'https://ssc.nic.in',
    description: 'Staff Selection Commission Combined Graduate Level Examination',
    color: 'bg-teal-600',
    icon: '📋',
    tags: ['Government Job', 'Group B', 'Group C'],
  },
  {
    id: 'cat',
    name: 'CAT 2025',
    shortName: 'CAT',
    category: 'competitive',
    date: `${Y}-11-30`,
    registrationDeadline: `${Y}-09-15`,
    mode: 'online',
    website: 'https://iimcat.ac.in',
    description: 'Common Admission Test for IIMs and top MBA programmes',
    color: 'bg-indigo-600',
    icon: '📊',
    tags: ['MBA', 'IIM', 'Management'],
  },
  {
    id: 'gate',
    name: 'GATE 2026',
    shortName: 'GATE',
    category: 'competitive',
    date: `${NY}-02-01`,
    endDate: `${NY}-02-16`,
    registrationDeadline: `${Y}-10-10`,
    mode: 'online',
    website: 'https://gate2026.iitr.ac.in',
    description: 'Graduate Aptitude Test in Engineering for M.Tech and PSU jobs',
    color: 'bg-cyan-600',
    icon: '⚙️',
    tags: ['M.Tech', 'PSU', 'Research', 'Engineering'],
  },
  // ── School Board Exams ─────────────────────────────────────────────────────
  {
    id: 'cbse-10-boards',
    name: 'CBSE Class 10 Boards',
    shortName: 'CBSE 10',
    category: 'school',
    date: `${Y}-02-15`,
    endDate: `${Y}-03-18`,
    mode: 'offline',
    website: 'https://cbse.gov.in',
    description: 'Central Board of Secondary Education Class 10 examinations',
    color: 'bg-blue-500',
    icon: '📝',
    tags: ['Class 10', 'CBSE', 'Matriculation'],
  },
  {
    id: 'cbse-12-boards',
    name: 'CBSE Class 12 Boards',
    shortName: 'CBSE 12',
    category: 'school',
    date: `${Y}-02-15`,
    endDate: `${Y}-04-02`,
    mode: 'offline',
    website: 'https://cbse.gov.in',
    description: 'Central Board of Secondary Education Class 12 examinations',
    color: 'bg-blue-600',
    icon: '📚',
    tags: ['Class 12', 'CBSE', 'Higher Secondary'],
  },
  // ── College Exams ──────────────────────────────────────────────────────────
  {
    id: 'clat',
    name: 'CLAT 2026',
    shortName: 'CLAT',
    category: 'college',
    date: `${Y}-12-01`,
    registrationDeadline: `${Y}-10-15`,
    mode: 'online',
    website: 'https://consortiumofnlus.ac.in',
    description: 'Common Law Admission Test for NLUs across India',
    color: 'bg-amber-600',
    icon: '⚖️',
    tags: ['Law', 'NLU', 'LLB'],
  },
  {
    id: 'nata',
    name: 'NATA 2025',
    shortName: 'NATA',
    category: 'college',
    date: `${Y}-04-05`,
    registrationDeadline: `${Y}-03-10`,
    mode: 'both',
    website: 'https://nata.in',
    description: 'National Aptitude Test in Architecture for B.Arch admissions',
    color: 'bg-pink-600',
    icon: '🏗️',
    tags: ['Architecture', 'B.Arch', 'Design'],
  },
];

// ─── Helper: Get upcoming exams (next 60 days by default) ───────────────────
export const getUpcomingExams = (days = 90, category?: string): ExamEvent[] => {
  const now = new Date();
  const cutoff = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  return EXAM_CALENDAR
    .filter(e => {
      const examDate = new Date(e.date);
      const inRange = examDate >= now && examDate <= cutoff;
      const matchCat = !category || e.category === category;
      return inRange && matchCat;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

// ─── Helper: Days until exam ────────────────────────────────────────────────
export const daysUntil = (dateStr: string): number => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const examDate = new Date(dateStr);
  examDate.setHours(0, 0, 0, 0);
  return Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
};
