/**
 * Entrance exam directory data for India's major competitive, board, and college exams.
 * Note: CareerPilot does not hardcode examination schedules. Candidates must always
 * check the official exam authority portals linked below for active registration windows.
 */

export interface ExamEvent {
  id: string;
  name: string;
  shortName: string;
  category: 'competitive' | 'school' | 'college';
  mode: 'online' | 'offline' | 'both';
  website: string;
  description: string;
  color: string;
  icon: string;
  tags: string[];
}

export const EXAM_CALENDAR: ExamEvent[] = [
  // Competitive Exams
  {
    id: 'jee-main-session-1',
    name: 'JEE Main Session 1',
    shortName: 'JEE Main',
    category: 'competitive',
    mode: 'online',
    website: 'https://jeemain.nta.nic.in',
    description: 'Joint Entrance Examination Main — gateway to NITs, IIITs and CFTIs',
    color: 'bg-orange-500',
    icon: '🔬',
    tags: ['Engineering', 'B.Tech', 'NIT', 'IIIT'],
  },
  {
    id: 'jee-main-session-2',
    name: 'JEE Main Session 2',
    shortName: 'JEE Main S2',
    category: 'competitive',
    mode: 'online',
    website: 'https://jeemain.nta.nic.in',
    description: 'Second session of JEE Main — best score of the two sessions is considered',
    color: 'bg-orange-500',
    icon: '🔬',
    tags: ['Engineering', 'B.Tech'],
  },
  {
    id: 'jee-advanced',
    name: 'JEE Advanced',
    shortName: 'JEE Adv.',
    category: 'competitive',
    mode: 'online',
    website: 'https://jeeadv.ac.in',
    description: 'Entrance to IITs — top qualifiers of JEE Main are eligible to register',
    color: 'bg-red-600',
    icon: '🏛️',
    tags: ['IIT', 'Engineering', 'Premium'],
  },
  {
    id: 'neet-ug',
    name: 'NEET-UG',
    shortName: 'NEET',
    category: 'competitive',
    mode: 'offline',
    website: 'https://neet.nta.nic.in',
    description: 'National Eligibility cum Entrance Test for MBBS and BDS admissions across India',
    color: 'bg-emerald-600',
    icon: '🩺',
    tags: ['Medical', 'MBBS', 'BDS', 'AIIMS'],
  },
  {
    id: 'cuet-ug',
    name: 'CUET-UG',
    shortName: 'CUET',
    category: 'competitive',
    mode: 'online',
    website: 'https://cuet.nta.nic.in',
    description: 'Common University Entrance Test for admission to central and participating universities',
    color: 'bg-violet-600',
    icon: '🎓',
    tags: ['Central Universities', 'DU', 'BHU'],
  },
  {
    id: 'upsc-prelims',
    name: 'UPSC CSE Prelims',
    shortName: 'UPSC',
    category: 'competitive',
    mode: 'offline',
    website: 'https://upsc.gov.in',
    description: 'Civil Services Examination Preliminary — first stage for IAS, IPS, and IFS',
    color: 'bg-blue-700',
    icon: '🏛️',
    tags: ['IAS', 'IPS', 'Civil Services', 'UPSC'],
  },
  {
    id: 'ssc-cgl-tier1',
    name: 'SSC CGL Tier I',
    shortName: 'SSC CGL',
    category: 'competitive',
    mode: 'online',
    website: 'https://ssc.gov.in',
    description: 'Staff Selection Commission Combined Graduate Level Examination',
    color: 'bg-teal-600',
    icon: '📋',
    tags: ['Government Job', 'Group B', 'Group C'],
  },
  {
    id: 'cat',
    name: 'CAT',
    shortName: 'CAT',
    category: 'competitive',
    mode: 'online',
    website: 'https://iimcat.ac.in',
    description: 'Common Admission Test for IIMs and premier MBA and PGDM institutions',
    color: 'bg-indigo-600',
    icon: '📊',
    tags: ['MBA', 'IIM', 'Management'],
  },
  {
    id: 'gate',
    name: 'GATE',
    shortName: 'GATE',
    category: 'competitive',
    mode: 'online',
    website: '',
    description: 'The organising institute and official website are announced for each cycle; check the official GATE announcements',
    color: 'bg-cyan-600',
    icon: '⚙️',
    tags: ['M.Tech', 'PSU', 'Research', 'Engineering'],
  },
  // School Board Exams
  {
    id: 'cbse-10-boards',
    name: 'CBSE Class 10 Boards',
    shortName: 'CBSE 10',
    category: 'school',
    mode: 'offline',
    website: 'https://cbse.gov.in',
    description: 'Central Board of Secondary Education Secondary School Examination',
    color: 'bg-blue-500',
    icon: '📝',
    tags: ['Class 10', 'CBSE', 'Secondary'],
  },
  {
    id: 'cbse-12-boards',
    name: 'CBSE Class 12 Boards',
    shortName: 'CBSE 12',
    category: 'school',
    mode: 'offline',
    website: 'https://cbse.gov.in',
    description: 'Central Board of Secondary Education Senior School Certificate Examination',
    color: 'bg-blue-600',
    icon: '📚',
    tags: ['Class 12', 'CBSE', 'Senior Secondary'],
  },
  // College Exams
  {
    id: 'clat',
    name: 'CLAT',
    shortName: 'CLAT',
    category: 'college',
    mode: 'online',
    website: 'https://consortiumofnlus.ac.in',
    description: 'Common Law Admission Test for undergraduate and postgraduate law programmes at 24 NLUs',
    color: 'bg-amber-600',
    icon: '⚖️',
    tags: ['Law', 'NLU', 'LLB'],
  },
  {
    id: 'nata',
    name: 'NATA',
    shortName: 'NATA',
    category: 'college',
    mode: 'both',
    website: 'https://nata.in',
    description: 'National Aptitude Test in Architecture conducted by the Council of Architecture',
    color: 'bg-pink-600',
    icon: '🏗️',
    tags: ['Architecture', 'B.Arch', 'Design'],
  },
];
