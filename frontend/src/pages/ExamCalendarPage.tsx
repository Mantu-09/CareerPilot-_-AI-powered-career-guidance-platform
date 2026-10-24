import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  ExternalLink,
  Bell,
  Filter,
  Search,
  BookOpen,
  GraduationCap,
  Briefcase,
  Scale,
  Palette,
  Shield,
  Building,
  Award,
  Info,
  X,
} from 'lucide-react';
import { getSEOMetadata, useSEO } from '../seo';
import { AdBannerHorizontal, AdBannerAuto } from '../components/ads/AdUnit';

// â”€â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
interface Exam {
  id: string;
  name: string;
  shortName: string;
  category: ExamCategory;
  registrationStart: string;
  registrationEnd: string;
  examDate: string; // "2025-01-15" or "2025-01-15 to 2025-01-30" for multi-day
  resultDate?: string;
  eligibility: string;
  seats?: string;
  website: string;
  color: string;
  description: string;
  keyFacts: string[];
}

type ExamCategory =
  | 'engineering'
  | 'medical'
  | 'management'
  | 'law'
  | 'design'
  | 'defence'
  | 'civil'
  | 'banking';

// â”€â”€â”€ Data â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const EXAM_DATA: Exam[] = [
  // Engineering
  {
    id: 'jee-main-1',
    name: 'JEE Main Session 1',
    shortName: 'JEE Main 1',
    category: 'engineering',
    registrationStart: '2024-10-28',
    registrationEnd: '2024-11-22',
    examDate: '2025-01-22',
    resultDate: '2025-02-12',
    eligibility: 'Class 12 (PCM), Min 75% marks',
    seats: '~31.5 Lakh applications',
    website: 'https://jeemain.nta.ac.in',
    color: 'blue',
    description: 'Gateway to NITs, IIITs, GFTIs and eligibility for JEE Advanced (IITs)',
    keyFacts: [
      'Conducted by NTA twice a year',
      'Best of 2 sessions score is considered',
      'Paper 1 (B.E/B.Tech): PCM based',
      'Paper 2A (B.Arch) & 2B (B.Planning)',
    ],
  },
  {
    id: 'jee-main-2',
    name: 'JEE Main Session 2',
    shortName: 'JEE Main 2',
    category: 'engineering',
    registrationStart: '2025-02-01',
    registrationEnd: '2025-03-01',
    examDate: '2025-04-01',
    resultDate: '2025-04-30',
    eligibility: 'Class 12 (PCM), Min 75% marks',
    seats: '~31.5 Lakh applications',
    website: 'https://jeemain.nta.ac.in',
    color: 'blue',
    description: 'Second session for JEE Main â€” best score of both sessions counts',
    keyFacts: [
      'Top 2.5L JEE Main qualifiers appear for JEE Advanced',
      'Mandatory for JEE Advanced eligibility',
      'General: 75% in Class 12 | SC/ST: 65%',
    ],
  },
  {
    id: 'jee-advanced',
    name: 'JEE Advanced',
    shortName: 'JEE Advanced',
    category: 'engineering',
    registrationStart: '2025-04-23',
    registrationEnd: '2025-04-28',
    examDate: '2025-05-18',
    resultDate: '2025-06-09',
    eligibility: 'Top 2.5L from JEE Main; max 2 attempts; DOB after Oct 1, 2000',
    seats: '~17,385 seats across 23 IITs',
    website: 'https://jeeadv.ac.in',
    color: 'blue',
    description: 'Flagship exam for admission to IITs â€” one of the hardest exams in the world',
    keyFacts: [
      '~1.5L appear, ~15K qualify',
      '2 papers of 3 hours each on same day',
      'Organized by one IIT on rotation',
      'Foreign nationals can also apply',
    ],
  },
  {
    id: 'bitsat',
    name: 'BITSAT',
    shortName: 'BITSAT',
    category: 'engineering',
    registrationStart: '2025-01-22',
    registrationEnd: '2025-03-16',
    examDate: '2025-05-20',
    resultDate: '2025-06-01',
    eligibility: 'Class 12 PCM, Min 75% aggregate',
    seats: '~2000 seats at BITS Pilani, Goa, Hyderabad',
    website: 'https://www.bitsadmission.com',
    color: 'blue',
    description: 'Online computer-based test for BITS Pilani, Goa & Hyderabad campuses',
    keyFacts: [
      '130 questions in 3 hours',
      'Includes English Proficiency & Logical Reasoning',
      'No negative marking for bonus questions',
      'Scores considered for Integrated First Degree programs',
    ],
  },
  {
    id: 'viteee',
    name: 'VITEEE',
    shortName: 'VITEEE',
    category: 'engineering',
    registrationStart: '2024-11-01',
    registrationEnd: '2025-03-31',
    examDate: '2025-04-19',
    resultDate: '2025-05-05',
    eligibility: 'Class 12 PCM/PCB, Min 60%',
    seats: '~15,000+ seats at VIT campuses',
    website: 'https://viteee.vit.ac.in',
    color: 'blue',
    description: 'Entrance exam for VIT Vellore, Chennai, Bhopal, AP campuses',
    keyFacts: [
      'Online exam across 200+ cities',
      'No negative marking',
      'Slot booking after form submission',
    ],
  },
  // Medical
  {
    id: 'neet-ug',
    name: 'NEET-UG',
    shortName: 'NEET-UG',
    category: 'medical',
    registrationStart: '2025-02-07',
    registrationEnd: '2025-03-07',
    examDate: '2025-05-04',
    resultDate: '2025-06-14',
    eligibility: 'Class 12 PCB, Min 50% (Gen), 40% (SC/ST/OBC)',
    seats: '~55,000 MBBS (Govt) + 30,000 MBBS (Private)',
    website: 'https://neet.nta.nic.in',
    color: 'green',
    description: 'Single national entrance test for all medical (MBBS, BDS, BAMS, BHMS, BVSc) admissions',
    keyFacts: [
      '18+ lakh students compete annually',
      '1 attempt per year since 2022',
      '720 marks | 180 MCQs | 3.5 hours',
      'Required for MBBS abroad too (in most countries)',
    ],
  },
  {
    id: 'aiims-pg',
    name: 'AIIMS PG Entrance',
    shortName: 'AIIMS PG',
    category: 'medical',
    registrationStart: '2025-01-10',
    registrationEnd: '2025-01-31',
    examDate: '2025-03-09',
    resultDate: '2025-03-24',
    eligibility: 'MBBS degree with 1-year internship completion',
    seats: '~250 MD/MS seats at AIIMS campuses',
    website: 'https://www.aiimsexams.ac.in',
    color: 'green',
    description: 'Prestigious postgraduate medical entrance for AIIMS institutes across India',
    keyFacts: [
      'MD/MS/MDS admissions',
      '200 questions in 3.5 hours',
      'CBT mode examination',
    ],
  },
  // Management
  {
    id: 'cat',
    name: 'CAT (Common Admission Test)',
    shortName: 'CAT',
    category: 'management',
    registrationStart: '2025-08-01',
    registrationEnd: '2025-09-12',
    examDate: '2025-11-23',
    resultDate: '2026-01-01',
    eligibility: 'Graduation (any stream) with min 50% marks (45% for SC/ST/PwD)',
    seats: '~5,300+ seats at IIMs (20 IIMs)',
    website: 'https://iimcat.ac.in',
    color: 'orange',
    description: 'Gateway to IIMs and 1200+ B-schools across India',
    keyFacts: [
      '3 sections: VARC, DILR, Quantitative Ability',
      '120 minutes total | 66 questions',
      'Conducted by IIMs on rotation',
      '~3L+ appear annually',
    ],
  },
  {
    id: 'xat',
    name: 'XAT',
    shortName: 'XAT',
    category: 'management',
    registrationStart: '2025-07-10',
    registrationEnd: '2025-11-30',
    examDate: '2026-01-05',
    resultDate: '2026-01-31',
    eligibility: 'Graduation (any stream)',
    seats: '~250+ seats at XLRI Jamshedpur, + 700+ B-schools',
    website: 'https://xatonline.in',
    color: 'orange',
    description: 'XLRI entrance exam â€” considered tougher than CAT for its Decision Making section',
    keyFacts: [
      'Unique Decision Making section',
      '3 hours 30 minutes',
      'General Knowledge section (non-scoring for XLRI)',
    ],
  },
  {
    id: 'snap',
    name: 'SNAP (Symbiosis)',
    shortName: 'SNAP',
    category: 'management',
    registrationStart: '2025-08-01',
    registrationEnd: '2025-11-22',
    examDate: '2025-12-13',
    resultDate: '2026-01-05',
    eligibility: 'Graduation with min 50% marks',
    seats: '~5000+ seats across 15 Symbiosis institutes',
    website: 'https://www.snaptest.org',
    color: 'orange',
    description: 'Gateway to all Symbiosis institutes including SIBM Pune and SCMHRD',
    keyFacts: [
      '60 minutes | 60 questions',
      'Conducted 3 times â€” best score used',
      'No essay section',
    ],
  },
  // Law
  {
    id: 'clat',
    name: 'CLAT',
    shortName: 'CLAT',
    category: 'law',
    registrationStart: '2024-11-05',
    registrationEnd: '2025-03-31',
    examDate: '2025-05-11',
    resultDate: '2025-05-31',
    eligibility: 'Class 12 with min 45% (Gen) / 40% (SC/ST). No upper age limit (UG)',
    seats: '~2500+ seats at 24 NLUs',
    website: 'https://consortiumofnlus.ac.in',
    color: 'purple',
    description: 'Common Law Admission Test for 24 National Law Universities including NLSIU Bangalore',
    keyFacts: [
      '120 questions | 2 hours | Pen-and-paper',
      '5 sections: English, GK/CA, Maths, Legal Reasoning, Logical Reasoning',
      'UG: 5-yr BA LLB | PG: 1-yr LLM',
      '~70,000 students compete for NLU seats',
    ],
  },
  {
    id: 'ailet',
    name: 'AILET (NLU Delhi)',
    shortName: 'AILET',
    category: 'law',
    registrationStart: '2025-01-10',
    registrationEnd: '2025-03-15',
    examDate: '2025-04-06',
    resultDate: '2025-04-30',
    eligibility: 'Class 12 with min 50% marks',
    seats: '~110 BA LLB seats + 70 LLM seats (NLU Delhi)',
    website: 'https://nludelhi.ac.in',
    color: 'purple',
    description: 'Separate entrance for NLU Delhi â€” one of India\'s top law schools',
    keyFacts: [
      'Conducted independently (not through CLAT)',
      '150 questions | 1.5 hours',
      'Only for NLU Delhi',
    ],
  },
  // Design
  {
    id: 'nift',
    name: 'NIFT Entrance Exam',
    shortName: 'NIFT',
    category: 'design',
    registrationStart: '2024-12-14',
    registrationEnd: '2025-01-12',
    examDate: '2025-02-09',
    resultDate: '2025-04-15',
    eligibility: 'Class 12 (any stream) for UG; Graduation for PG',
    seats: '~4000+ seats across 17 NIFT campuses',
    website: 'https://www.nift.ac.in',
    color: 'pink',
    description: 'National Institute of Fashion Technology entrance â€” India\'s premier fashion institution',
    keyFacts: [
      'CAT + GAT papers for Design programs',
      'Situation Test (hands-on) after written exam',
      '17 NIFT campuses across India',
      'Programs: Fashion Design, Textile Design, Knitwear, Fashion Communication, etc.',
    ],
  },
  {
    id: 'nid-dat',
    name: 'NID DAT (Prelims + Mains)',
    shortName: 'NID DAT',
    category: 'design',
    registrationStart: '2024-10-15',
    registrationEnd: '2024-11-30',
    examDate: '2025-01-19',
    resultDate: '2025-03-31',
    eligibility: 'Class 12 (any stream); Min 50% marks recommended',
    seats: '~100 seats across 4 NID campuses (UG)',
    website: 'https://admissions.nid.edu',
    color: 'pink',
    description: 'National Institute of Design Design Aptitude Test â€” most creative design exam in India',
    keyFacts: [
      'Tests visual thinking, creativity, problem-solving',
      'Prelims (written) â†’ Mains (studio test)',
      'Programs: Product Design, Textile Design, Communication Design, etc.',
    ],
  },
  {
    id: 'uceed',
    name: 'UCEED',
    shortName: 'UCEED',
    category: 'design',
    registrationStart: '2024-10-09',
    registrationEnd: '2024-11-10',
    examDate: '2025-01-18',
    resultDate: '2025-03-10',
    eligibility: 'Class 12 with at least 60% marks (55% for SC/ST); Max 2 attempts',
    seats: '~225 seats at IIT Bombay, Guwahati, Hyderabad, Jammu',
    website: 'https://www.uceed.iitb.ac.in',
    color: 'pink',
    description: 'Undergraduate Common Entrance Exam for Design at IITs â€” for B.Des programs',
    keyFacts: [
      'Computer-based test: 3 hours',
      'Part A: NAT + MSQ | Part B: Sketching (40 min)',
      'Negative marking in Part A',
    ],
  },
  // Defence
  {
    id: 'nda',
    name: 'NDA (National Defence Academy)',
    shortName: 'NDA',
    category: 'defence',
    registrationStart: '2025-01-11',
    registrationEnd: '2025-01-31',
    examDate: '2025-04-13',
    resultDate: '2025-06-30',
    eligibility: 'Males & Females; Class 12 (PCM for Army/Navy/Air Force); Age 16.5â€“19.5 yrs',
    seats: '~400 seats (Army ~208, Navy ~42, Air Force ~120)',
    website: 'https://www.upsc.gov.in',
    color: 'red',
    description: 'Prestigious 3-year program at NDA Pune followed by service-specific academy training',
    keyFacts: [
      'Conducted by UPSC twice a year',
      '2 papers: Mathematics (300) + GAT (600)',
      'SSB interview after written test (5-day process)',
      'One of the best-funded government education programs',
    ],
  },
  {
    id: 'cds',
    name: 'CDS (Combined Defence Services)',
    shortName: 'CDS',
    category: 'defence',
    registrationStart: '2025-05-07',
    registrationEnd: '2025-05-27',
    examDate: '2025-09-14',
    resultDate: '2026-01-15',
    eligibility: 'Graduation degree; Age varies by academy (19â€“25 yrs)',
    seats: '~350+ seats across IMA, INA, AFA, OTA',
    website: 'https://www.upsc.gov.in',
    color: 'red',
    description: 'For graduates aspiring to join Army, Navy, or Air Force as commissioned officers',
    keyFacts: [
      'Conducted twice a year by UPSC',
      '3 papers: English, GK, Elementary Maths (for IMA/INA/AFA)',
      'OTA: only English + GK (open to women)',
      'SSB interview: 5-day personality assessment',
    ],
  },
  // Civil Services
  {
    id: 'upsc-cse',
    name: 'UPSC CSE (Prelims)',
    shortName: 'UPSC Prelims',
    category: 'civil',
    registrationStart: '2025-02-22',
    registrationEnd: '2025-03-14',
    examDate: '2025-05-25',
    resultDate: '2025-07-15',
    eligibility: 'Graduation (any stream); Age 21â€“32 (relaxed for reserved categories)',
    seats: '~900+ IAS/IPS/IFS/IRS seats annually',
    website: 'https://www.upsc.gov.in',
    color: 'yellow',
    description: 'First stage of the prestigious Civil Services Examination for IAS, IPS, IFS, and allied services',
    keyFacts: [
      '~11 lakh applications, ~4.5L sit, ~10K clear Prelims',
      'Prelims â†’ Mains â†’ Personality Test (Interview)',
      'Overall success rate: ~0.1%',
      'GS Paper I (200 marks) + CSAT Paper II (qualifying, 200 marks)',
    ],
  },
  // Banking
  {
    id: 'ibps-po',
    name: 'IBPS PO',
    shortName: 'IBPS PO',
    category: 'banking',
    registrationStart: '2025-07-01',
    registrationEnd: '2025-07-21',
    examDate: '2025-10-01',
    resultDate: '2026-01-15',
    eligibility: 'Graduation (any discipline); Age 20â€“30 yrs',
    seats: '~3,500+ PO vacancies in public sector banks',
    website: 'https://www.ibps.in',
    color: 'teal',
    description: 'Common Written Examination for Probationary Officers in nationalized banks',
    keyFacts: [
      'Prelims â†’ Mains â†’ Interview',
      'Validity: 1 year across participating banks',
      '11 Public Sector Banks use IBPS scores',
    ],
  },
  {
    id: 'sbi-po',
    name: 'SBI PO',
    shortName: 'SBI PO',
    category: 'banking',
    registrationStart: '2025-09-01',
    registrationEnd: '2025-09-30',
    examDate: '2025-12-01',
    resultDate: '2026-03-01',
    eligibility: 'Graduation (any discipline); Age 21â€“30 yrs',
    seats: '~2000 PO vacancies',
    website: 'https://sbi.co.in/careers',
    color: 'teal',
    description: 'Probationary Officer recruitment in State Bank of India â€” India\'s largest bank',
    keyFacts: [
      'Prelims â†’ Mains â†’ GD + Interview',
      'Most prestigious banking exam in India',
      'SBI sets its own exam independently (not IBPS)',
    ],
  },
  {
    id: 'ssc-cgl',
    name: 'SSC CGL',
    shortName: 'SSC CGL',
    category: 'banking',
    registrationStart: '2025-05-01',
    registrationEnd: '2025-05-25',
    examDate: '2025-09-01',
    resultDate: '2026-01-01',
    eligibility: 'Graduation (any discipline); Age 18â€“32 yrs',
    seats: '~10,000+ vacancies in Group B & C posts',
    website: 'https://ssc.gov.in',
    color: 'teal',
    description: 'Staff Selection Commission Combined Graduate Level â€” gateway to central government jobs',
    keyFacts: [
      'Tier 1 â†’ Tier 2 (CBT) â†’ Tier 3 (descriptive)',
      'Posts: Inspector, Auditor, Tax Officer, etc.',
      '~30 lakh applications annually',
    ],
  },
  // Additional important exams
  {
    id: 'gate',
    name: 'GATE',
    shortName: 'GATE',
    category: 'engineering',
    registrationStart: '2024-08-24',
    registrationEnd: '2024-09-26',
    examDate: '2025-02-01',
    resultDate: '2025-03-19',
    eligibility: 'B.E/B.Tech/B.Sc(Research)/B.S or final year students',
    seats: 'M.Tech admission at IITs/NITs + PSU recruitment',
    website: 'https://gate2025.iitroorkee.ac.in',
    color: 'blue',
    description: 'Graduate Aptitude Test in Engineering â€” for M.Tech, PSU jobs, and PhD programs',
    keyFacts: [
      '30 disciplines; 3-hour online exam',
      'Valid for 3 years for PSU recruitment',
      'PSUs: NTPC, BHEL, IOCL, ONGC, GAIL, etc.',
      'GATE score = shortcut to â‚¹60K+/month PSU jobs',
    ],
  },
  {
    id: 'cuet-ug',
    name: 'CUET-UG',
    shortName: 'CUET-UG',
    category: 'management',
    registrationStart: '2025-02-01',
    registrationEnd: '2025-03-15',
    examDate: '2025-05-13',
    resultDate: '2025-06-30',
    eligibility: 'Class 12 (any board); No minimum percentage',
    seats: '~300+ central universities including DU, JNU, BHU',
    website: 'https://cuet.nta.nic.in',
    color: 'orange',
    description: 'Common entrance test for all Central University UG admissions â€” replaces DU entrance',
    keyFacts: [
      'Mandatory for 250+ central universities',
      'Domain subjects + General Test + Language',
      'Replaces DU cut-off system',
      'Computer-based test',
    ],
  },
];

const CATEGORIES: { id: ExamCategory | 'all'; label: string; icon: React.ReactNode; color: string }[] = [
  { id: 'all', label: 'All Exams', icon: <Award className="w-4 h-4" />, color: 'gray' },
  { id: 'engineering', label: 'Engineering', icon: <Building className="w-4 h-4" />, color: 'blue' },
  { id: 'medical', label: 'Medical', icon: <BookOpen className="w-4 h-4" />, color: 'green' },
  { id: 'management', label: 'Management', icon: <Briefcase className="w-4 h-4" />, color: 'orange' },
  { id: 'law', label: 'Law', icon: <Scale className="w-4 h-4" />, color: 'purple' },
  { id: 'design', label: 'Design', icon: <Palette className="w-4 h-4" />, color: 'pink' },
  { id: 'defence', label: 'Defence', icon: <Shield className="w-4 h-4" />, color: 'red' },
  { id: 'civil', label: 'Civil Services', icon: <GraduationCap className="w-4 h-4" />, color: 'yellow' },
  { id: 'banking', label: 'Banking/SSC', icon: <Building className="w-4 h-4" />, color: 'teal' },
];

const COLOR_MAP: Record<string, { bg: string; border: string; text: string; light: string }> = {
  blue: { bg: 'bg-blue-500', border: 'border-blue-200 dark:border-blue-800', text: 'text-blue-700 dark:text-blue-300', light: 'bg-blue-50 dark:bg-blue-900/20' },
  green: { bg: 'bg-green-500', border: 'border-green-200 dark:border-green-800', text: 'text-green-700 dark:text-green-300', light: 'bg-green-50 dark:bg-green-900/20' },
  orange: { bg: 'bg-orange-500', border: 'border-orange-200 dark:border-orange-800', text: 'text-orange-700 dark:text-orange-300', light: 'bg-orange-50 dark:bg-orange-900/20' },
  purple: { bg: 'bg-purple-500', border: 'border-purple-200 dark:border-purple-800', text: 'text-purple-700 dark:text-purple-300', light: 'bg-purple-50 dark:bg-purple-900/20' },
  pink: { bg: 'bg-pink-500', border: 'border-pink-200 dark:border-pink-800', text: 'text-pink-700 dark:text-pink-300', light: 'bg-pink-50 dark:bg-pink-900/20' },
  red: { bg: 'bg-red-500', border: 'border-red-200 dark:border-red-800', text: 'text-red-700 dark:text-red-300', light: 'bg-red-50 dark:bg-red-900/20' },
  yellow: { bg: 'bg-yellow-500', border: 'border-yellow-200 dark:border-yellow-800', text: 'text-yellow-700 dark:text-yellow-300', light: 'bg-yellow-50 dark:bg-yellow-900/20' },
  teal: { bg: 'bg-teal-500', border: 'border-teal-200 dark:border-teal-800', text: 'text-teal-700 dark:text-teal-300', light: 'bg-teal-50 dark:bg-teal-900/20' },
  gray: { bg: 'bg-gray-500', border: 'border-gray-200 dark:border-gray-700', text: 'text-gray-700 dark:text-gray-300', light: 'bg-gray-50 dark:bg-gray-800' },
};

// â”€â”€â”€ Utilities â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function parseDate(str: string): Date {
  return new Date(str + 'T00:00:00');
}

function formatDate(str: string): string {
  const d = parseDate(str);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function getDaysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = parseDate(dateStr);
  return Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
}

function getCountdownLabel(days: number): { label: string; color: string } {
  if (days < 0) return { label: 'Past', color: 'text-gray-400' };
  if (days === 0) return { label: 'TODAY', color: 'text-red-600 dark:text-red-400 font-bold' };
  if (days <= 7) return { label: `${days}d left`, color: 'text-red-500 font-semibold' };
  if (days <= 30) return { label: `${days}d left`, color: 'text-orange-500 font-medium' };
  if (days <= 90) return { label: `${days}d left`, color: 'text-yellow-600 dark:text-yellow-400' };
  return { label: `${days}d left`, color: 'text-gray-500 dark:text-gray-400' };
}

// â”€â”€â”€ Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const ExamCalendarPage: React.FC = () => {
  useSEO(getSEOMetadata('/exam-calendar'));

  const [selectedCategory, setSelectedCategory] = useState<ExamCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [viewMode, setViewMode] = useState<'cards' | 'timeline'>('cards');
  const [showOnlyUpcoming, setShowOnlyUpcoming] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filteredExams = useMemo(() => {
    return EXAM_DATA.filter((exam) => {
      const matchCategory = selectedCategory === 'all' || exam.category === selectedCategory;
      const matchSearch =
        !searchQuery ||
        exam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchUpcoming = !showOnlyUpcoming || getDaysUntil(exam.examDate) >= 0;
      return matchCategory && matchSearch && matchUpcoming;
    }).sort((a, b) => parseDate(a.examDate).getTime() - parseDate(b.examDate).getTime());
  }, [selectedCategory, searchQuery, showOnlyUpcoming]);

  // Group by month for timeline view
  const examsByMonth = useMemo(() => {
    const groups: Record<string, Exam[]> = {};
    filteredExams.forEach((exam) => {
      const key = parseDate(exam.examDate).toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
      });
      if (!groups[key]) groups[key] = [];
      groups[key].push(exam);
    });
    return groups;
  }, [filteredExams]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-primary-700 via-blue-700 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white dark:bg-gray-800/20 rounded-2xl flex items-center justify-center">
                <Calendar className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Exam Calendar 2025</h1>
                <p className="text-blue-200 text-sm">
                  All major Indian entrance exams â€” dates, deadlines, and key facts
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
              {[
                { label: 'Exams Listed', value: EXAM_DATA.length.toString(), icon: <Award className="w-5 h-5" /> },
                { label: 'Categories', value: '8', icon: <Filter className="w-5 h-5" /> },
                { label: 'Upcoming (6mo)', value: EXAM_DATA.filter(e => getDaysUntil(e.examDate) >= 0 && getDaysUntil(e.examDate) <= 180).length.toString(), icon: <Clock className="w-5 h-5" /> },
                { label: 'Nearest Exam', value: filteredExams.find(e => getDaysUntil(e.examDate) > 0)?.shortName || 'â€”', icon: <Bell className="w-5 h-5" /> },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * i }}
                  className="bg-white dark:bg-gray-800/10 backdrop-blur rounded-xl p-4"
                >
                  <div className="flex items-center gap-2 text-blue-200 mb-1">
                    {stat.icon}
                    <span className="text-xs">{stat.label}</span>
                  </div>
                  <p className="text-xl font-bold truncate">{stat.value}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="exam-search"
                type="text"
                placeholder="Search exams... (JEE, NEET, CAT, GATE)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent placeholder-gray-400"
              />
            </div>
            {/* Toggles */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
                <div
                  className={`w-9 h-5 rounded-full transition-colors ${showOnlyUpcoming ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'} relative`}
                  onClick={() => setShowOnlyUpcoming(!showOnlyUpcoming)}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white dark:bg-gray-800 rounded-full shadow transition-transform ${showOnlyUpcoming ? 'translate-x-4' : ''}`}
                  />
                </div>
                Upcoming only
              </label>
              <div className="flex rounded-lg border dark:border-gray-700 border-gray-200 dark:border-gray-600 overflow-hidden">
                <button
                  onClick={() => setViewMode('cards')}
                  className={`h-10 px-3 py-2 text-xs font-medium touch-manipulation transition-colors ${viewMode === 'cards' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-600'}`}
                >
                  Cards
                </button>
                <button
                  onClick={() => setViewMode('timeline')}
                  className={`h-10 px-3 py-2 text-xs font-medium touch-manipulation transition-colors ${viewMode === 'timeline' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-600'}`}
                >
                  Timeline
                </button>
              </div>
            </div>
          </div>

          {/* Category pills */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
            {CATEGORIES.map((cat) => {
              const colors = COLOR_MAP[cat.color] || COLOR_MAP.gray;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id as ExamCategory | 'all')}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium touch-manipulation transition-all ${
                    isActive
                      ? `${colors.bg} text-white shadow-md`
                      : `${colors.light} ${colors.text} border dark:border-gray-700 ${colors.border} hover:shadow-sm`
                  }`}
                >
                  {cat.icon}
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Showing <strong>{filteredExams.length}</strong> exam{filteredExams.length !== 1 ? 's' : ''}
            {selectedCategory !== 'all' && ` in ${CATEGORIES.find(c => c.id === selectedCategory)?.label}`}
          </p>
        </div>

        {/* ── AdSense Banner — between filters and exam grid ── */}
        <AdBannerHorizontal adSlot="1265536666" className="mb-8" />

        {/* Cards View */}
        {viewMode === 'cards' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence mode="popLayout">
              {filteredExams.map((exam, i) => {
                const colors = COLOR_MAP[exam.color] || COLOR_MAP.gray;
                const daysUntilExam = getDaysUntil(exam.examDate);
                const countdown = getCountdownLabel(daysUntilExam);
                const regDays = getDaysUntil(exam.registrationEnd);

                return (
                  <React.Fragment key={exam.id}>
                    <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: Math.min(i * 0.03, 0.3) }}
                    className={`bg-white dark:bg-gray-800 rounded-2xl shadow-soft border dark:border-gray-700 ${colors.border} overflow-hidden cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group`}
                    onClick={() => setSelectedExam(exam)}
                  >
                    {/* Color bar */}
                    <div className={`h-1.5 ${colors.bg}`} />

                    <div className="p-5">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div>
                          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${colors.light} ${colors.text} capitalize`}>
                            {exam.category}
                          </span>
                          <h3 className="text-base font-bold text-gray-900 dark:text-white mt-2 group-hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400 dark:group-hover:text-primary-400 transition-colors">
                            {exam.name}
                          </h3>
                        </div>
                        <span className={`text-sm flex-shrink-0 ${countdown.color}`}>
                          {countdown.label}
                        </span>
                      </div>

                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 leading-relaxed line-clamp-2">
                        {exam.description}
                      </p>

                      {/* Key dates */}
                      <div className="space-y-2">
                        {regDays >= 0 && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                              <Clock className="w-3.5 h-3.5" />
                              Reg. closes
                            </span>
                            <span className={`font-medium ${regDays <= 7 ? 'text-red-500' : 'text-gray-700 dark:text-gray-300'}`}>
                              {formatDate(exam.registrationEnd)}
                              {regDays <= 7 && regDays > 0 && ` (${regDays}d!)`}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                            <Calendar className="w-3.5 h-3.5" />
                            Exam date
                          </span>
                          <span className="font-semibold text-gray-800 dark:text-gray-200">
                            {formatDate(exam.examDate)}
                          </span>
                        </div>
                        {exam.seats && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                              <GraduationCap className="w-3.5 h-3.5" />
                              Seats
                            </span>
                            <span className="text-gray-700 dark:text-gray-300 text-right max-w-[55%] truncate">
                              {exam.seats}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between mt-4 pt-4 border-t dark:border-gray-700">
                        <button
                          className={`text-xs font-medium ${colors.text} flex items-center gap-1 hover:underline`}
                          onClick={(e) => { e.stopPropagation(); setSelectedExam(exam); }}
                        >
                          <Info className="w-3.5 h-3.5" />
                          Details
                        </button>
                        <a
                          href={exam.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400 dark:hover:text-primary-400 transition-colors"
                        >
                          Official site
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                    {/* In-feed ad after every 8th exam card */}
                    {(i + 1) % 8 === 0 && (
                      <div className="col-span-1 sm:col-span-2 lg:col-span-3">
                        <AdBannerAuto adSlot="1918328690" />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </AnimatePresence>

            {filteredExams.length === 0 && (
              <div className="col-span-3 text-center py-20">
                <Calendar className="w-16 h-16 text-gray-300 dark:text-gray-600 dark:text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400 mb-2">No exams found</h3>
                <p className="text-sm text-gray-400 dark:text-gray-500 dark:text-gray-400">
                  Try adjusting your filters or search query
                </p>
              </div>
            )}
          </div>
        )}

        {/* Timeline View */}
        {viewMode === 'timeline' && (
          <div className="space-y-8">
            {Object.entries(examsByMonth).map(([month, exams]) => (
              <motion.div key={month} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-lg font-bold text-gray-800 dark:text-white">{month}</h2>
                  <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                  <span className="text-sm text-gray-500 dark:text-gray-400 flex-shrink-0">
                    {exams.length} exam{exams.length > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {exams.map((exam) => {
                    const colors = COLOR_MAP[exam.color] || COLOR_MAP.gray;
                    const daysUntilExam = getDaysUntil(exam.examDate);
                    const countdown = getCountdownLabel(daysUntilExam);
                    return (
                      <div
                        key={exam.id}
                        className={`flex gap-3 p-4 bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 ${colors.border} cursor-pointer hover:shadow-md transition-all`}
                        onClick={() => setSelectedExam(exam)}
                      >
                        <div className={`w-1 rounded-full flex-shrink-0 ${colors.bg}`} />
                        <div className="min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate">{exam.shortName}</h3>
                            <span className={`text-xs flex-shrink-0 ${countdown.color}`}>{countdown.label}</span>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{formatDate(exam.examDate)}</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-1">{exam.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Exam Detail Modal */}
      <AnimatePresence>
        {selectedExam && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
              onClick={() => setSelectedExam(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed inset-x-4 top-12 bottom-12 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-2xl z-50 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-auto"
            >
              {(() => {
                const exam = selectedExam;
                const colors = COLOR_MAP[exam.color] || COLOR_MAP.gray;
                const daysUntilExam = getDaysUntil(exam.examDate);
                const countdown = getCountdownLabel(daysUntilExam);

                return (
                  <>
                    {/* Modal Header */}
                    <div className={`${colors.bg} p-6 text-white relative`}>
                      <button
                        onClick={() => setSelectedExam(null)}
                        className="absolute top-4 right-4 h-11 w-11 flex items-center justify-center bg-white dark:bg-gray-800/20 hover:bg-white dark:bg-gray-800/30 rounded-lg transition-colors touch-manipulation"
                      >
                        <X className="w-5 h-5" />
                      </button>
                      <span className="text-sm font-medium opacity-80 capitalize">{exam.category}</span>
                      <h2 className="text-2xl font-bold mt-1 pr-10">{exam.name}</h2>
                      <p className="text-white/80 text-sm mt-2">{exam.description}</p>
                      <div className="flex items-center gap-3 mt-4">
                        <span className={`text-base font-bold ${daysUntilExam <= 30 && daysUntilExam >= 0 ? 'text-yellow-300' : 'text-white'}`}>
                          {countdown.label}
                        </span>
                        <span className="text-white/60">Â·</span>
                        <span className="text-white/80 text-sm">Exam: {formatDate(exam.examDate)}</span>
                      </div>
                    </div>

                    {/* Modal Body */}
                    <div className="p-6 space-y-6">
                      {/* Key Dates */}
                      <div>
                        <h3 className="font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-primary-500" />
                          Key Dates
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { label: 'Registration Opens', date: exam.registrationStart },
                            { label: 'Registration Closes', date: exam.registrationEnd },
                            { label: 'Exam Date', date: exam.examDate },
                            ...(exam.resultDate ? [{ label: 'Result Date', date: exam.resultDate }] : []),
                          ].map((item, i) => {
                            const days = getDaysUntil(item.date);
                            const isPast = days < 0;
                            return (
                              <div key={i} className={`p-3 rounded-xl ${colors.light} border dark:border-gray-700 ${colors.border}`}>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{item.label}</p>
                                <p className={`font-semibold text-sm ${isPast ? 'text-gray-400 line-through' : 'text-gray-800 dark:text-gray-200'}`}>
                                  {formatDate(item.date)}
                                </p>
                                {!isPast && days <= 30 && (
                                  <p className="text-xs text-red-500 font-medium mt-0.5">{days === 0 ? 'Today!' : `${days} days left`}</p>
                                )}
                                {isPast && <p className="text-xs text-gray-400 mt-0.5">Passed</p>}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Eligibility */}
                      <div>
                        <h3 className="font-semibold text-gray-800 dark:text-white mb-2 flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-primary-500" />
                          Eligibility
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-xl p-3">
                          {exam.eligibility}
                        </p>
                      </div>

                      {/* Seats */}
                      {exam.seats && (
                        <div>
                          <h3 className="font-semibold text-gray-800 dark:text-white mb-2 flex items-center gap-2">
                            <Award className="w-4 h-4 text-primary-500" />
                            Seats / Competition
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-xl p-3">
                            {exam.seats}
                          </p>
                        </div>
                      )}

                      {/* Key Facts */}
                      <div>
                        <h3 className="font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                          <Info className="w-4 h-4 text-primary-500" />
                          Key Facts
                        </h3>
                        <ul className="space-y-2">
                          {exam.keyFacts.map((fact, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-sm text-gray-600 dark:text-gray-400">
                              <span className={`w-5 h-5 flex-shrink-0 rounded-full ${colors.bg} flex items-center justify-center text-white text-xs font-bold mt-0.5`}>
                                {i + 1}
                              </span>
                              {fact}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-3 pt-2">
                        <a
                          href={exam.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl ${colors.bg} text-white font-medium hover:opacity-90 transition-opacity text-sm`}
                        >
                          <ExternalLink className="w-4 h-4" />
                          Official Website
                        </a>
                        <a
                          href={`/ai-chat?q=Tell me about ${encodeURIComponent(exam.name)} preparation strategy`}
                          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors text-sm"
                        >
                          Ask CareerPilot AI
                        </a>
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ExamCalendarPage;

