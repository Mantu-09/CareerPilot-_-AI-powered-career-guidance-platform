import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Star,
  Filter,
  GraduationCap,
  Globe,
  IndianRupee,
  DollarSign,
  Building2,
  BookOpen,
  Users,
  Award,
  X,
  Heart,
  ExternalLink,
  TrendingUp,
  Calendar,
  CheckCircle,
  Sparkles,
  FileText,
  Briefcase,
  Clock,
  Bookmark,
  Send,
  Laptop
} from 'lucide-react';

interface College {
  id: string;
  name: string;
  location: string;
  country: string;
  region: 'india' | 'world';
  type: 'university' | 'college' | 'iit' | 'iim' | 'nit' | 'iiit' | 'medical' | 'law';
  ranking: number;
  globalRanking?: number;
  rating: number;
  reviews: number;
  image: string;
  courses: string[];
  fees: { min: number; max: number; currency: string };
  intake: string[];
  established: number;
  accreditation: string[];
  facilities: string[];
  placement: { average: number; highest: number; currency: string };
  description: string;
  website: string;
  acceptanceRate?: number;
  studentCount?: number;
}

const collegesData: College[] = [
  // Indian Institutions
  {
    id: '1',
    name: 'Indian Institute of Technology (IIT) Bombay',
    location: 'Mumbai, Maharashtra',
    country: 'India',
    region: 'india',
    type: 'iit',
    ranking: 1,
    globalRanking: 149,
    rating: 4.9,
    reviews: 2456,
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=400',
    courses: ['Computer Science', 'Mechanical Engineering', 'Electrical Engineering', 'Chemical Engineering', 'Aerospace Engineering'],
    fees: { min: 200000, max: 250000, currency: 'INR' },
    intake: ['July'],
    established: 1958,
    accreditation: ['NAAC A++', 'NBA', 'AICTE'],
    facilities: ['Research Labs', 'Library', 'Sports Complex', 'Hostels', 'Incubation Center'],
    placement: { average: 2100000, highest: 27500000, currency: 'INR' },
    description: 'Premier engineering institution known for excellence in technical education and research.',
    website: 'https://www.iitb.ac.in',
    acceptanceRate: 2,
    studentCount: 16000
  },
  {
    id: '2',
    name: 'Indian Institute of Technology (IIT) Delhi',
    location: 'New Delhi',
    country: 'India',
    region: 'india',
    type: 'iit',
    ranking: 2,
    globalRanking: 174,
    rating: 4.9,
    reviews: 2189,
    image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=400',
    courses: ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Biotechnology', 'Mathematics'],
    fees: { min: 200000, max: 250000, currency: 'INR' },
    intake: ['July'],
    established: 1961,
    accreditation: ['NAAC A++', 'NBA', 'AICTE'],
    facilities: ['Research Centers', 'Innovation Hub', 'Central Library', 'Sports Facilities'],
    placement: { average: 2000000, highest: 25000000, currency: 'INR' },
    description: 'Leading institution for engineering and technology education in India.',
    website: 'https://www.iitd.ac.in',
    acceptanceRate: 1.5,
    studentCount: 17000
  },
  {
    id: '3',
    name: 'Indian Institute of Management (IIM) Ahmedabad',
    location: 'Ahmedabad, Gujarat',
    country: 'India',
    region: 'india',
    type: 'iim',
    ranking: 1,
    globalRanking: 31,
    rating: 4.9,
    reviews: 1876,
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400',
    courses: ['MBA', 'PGPX', 'PhD in Management', 'Executive Education'],
    fees: { min: 2300000, max: 2500000, currency: 'INR' },
    intake: ['June'],
    established: 1961,
    accreditation: ['AACSB', 'EQUIS', 'AMBA'],
    facilities: ['Case Study Rooms', 'Bloomberg Terminal', 'Sports Complex', 'Entrepreneurship Cell'],
    placement: { average: 3200000, highest: 75000000, currency: 'INR' },
    description: 'India\'s premier business school, ranked among the best in Asia.',
    website: 'https://www.iima.ac.in',
    acceptanceRate: 0.5,
    studentCount: 1200
  },
  {
    id: '4',
    name: 'All India Institute of Medical Sciences (AIIMS) Delhi',
    location: 'New Delhi',
    country: 'India',
    region: 'india',
    type: 'medical',
    ranking: 1,
    rating: 4.9,
    reviews: 3456,
    image: 'https://images.unsplash.com/photo-1551076805-e1869033e561?w=400',
    courses: ['MBBS', 'MD', 'MS', 'MCh', 'Nursing', 'Paramedical'],
    fees: { min: 6000, max: 50000, currency: 'INR' },
    intake: ['August'],
    established: 1956,
    accreditation: ['NMC', 'NAAC A++'],
    facilities: ['Super Specialty Hospital', 'Research Labs', 'Trauma Center', 'Library'],
    placement: { average: 1500000, highest: 5000000, currency: 'INR' },
    description: 'Premier medical institution and hospital of national importance.',
    website: 'https://www.aiims.edu',
    acceptanceRate: 0.1,
    studentCount: 5000
  },
  {
    id: '5',
    name: 'National Law School of India University (NLSIU)',
    location: 'Bangalore, Karnataka',
    country: 'India',
    region: 'india',
    type: 'law',
    ranking: 1,
    rating: 4.8,
    reviews: 987,
    image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400',
    courses: ['BA LLB', 'LLM', 'PhD in Law', 'Diploma Courses'],
    fees: { min: 250000, max: 300000, currency: 'INR' },
    intake: ['August'],
    established: 1987,
    accreditation: ['BCI', 'UGC', 'NAAC A'],
    facilities: ['Moot Court', 'Legal Aid Clinic', 'Library', 'Research Center'],
    placement: { average: 2000000, highest: 4500000, currency: 'INR' },
    description: 'India\'s premier law school and pioneer of five-year integrated law programs.',
    website: 'https://www.nls.ac.in',
    acceptanceRate: 1,
    studentCount: 800
  },
  {
    id: '6',
    name: 'National Institute of Technology (NIT) Trichy',
    location: 'Tiruchirappalli, Tamil Nadu',
    country: 'India',
    region: 'india',
    type: 'nit',
    ranking: 1,
    globalRanking: 801,
    rating: 4.7,
    reviews: 1567,
    image: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=400',
    courses: ['Computer Science', 'ECE', 'Mechanical', 'Civil', 'Chemical Engineering'],
    fees: { min: 150000, max: 200000, currency: 'INR' },
    intake: ['July'],
    established: 1964,
    accreditation: ['NAAC A++', 'NBA', 'AICTE'],
    facilities: ['Central Library', 'Research Labs', 'Hostels', 'Sports Complex'],
    placement: { average: 1200000, highest: 5000000, currency: 'INR' },
    description: 'Premier NIT known for quality technical education and research.',
    website: 'https://www.nitt.edu',
    acceptanceRate: 5,
    studentCount: 7000
  },
  {
    id: '7',
    name: 'Delhi University',
    location: 'New Delhi',
    country: 'India',
    region: 'india',
    type: 'university',
    ranking: 5,
    globalRanking: 521,
    rating: 4.5,
    reviews: 4567,
    image: 'https://images.unsplash.com/photo-1607013251379-e6eecfffe234?w=400',
    courses: ['Arts', 'Commerce', 'Science', 'Law', 'Management', 'Education'],
    fees: { min: 15000, max: 100000, currency: 'INR' },
    intake: ['July'],
    established: 1922,
    accreditation: ['NAAC A++', 'UGC'],
    facilities: ['Central Library', 'Sports Complex', 'Museums', 'Research Centers'],
    placement: { average: 800000, highest: 3000000, currency: 'INR' },
    description: 'One of the largest and most prestigious universities in India.',
    website: 'https://www.du.ac.in',
    acceptanceRate: 10,
    studentCount: 700000
  },
  // World Universities
  {
    id: '8',
    name: 'Massachusetts Institute of Technology (MIT)',
    location: 'Cambridge, Massachusetts',
    country: 'United States',
    region: 'world',
    type: 'university',
    ranking: 1,
    globalRanking: 1,
    rating: 5.0,
    reviews: 5678,
    image: 'https://images.unsplash.com/photo-1564981797816-1043664bf78d?w=400',
    courses: ['Computer Science', 'Engineering', 'Physics', 'Economics', 'Biology', 'Mathematics'],
    fees: { min: 55000, max: 60000, currency: 'USD' },
    intake: ['September', 'January'],
    established: 1861,
    accreditation: ['NEASC', 'ABET'],
    facilities: ['Research Labs', 'Innovation Hub', 'Libraries', 'Athletics', 'Media Lab'],
    placement: { average: 120000, highest: 400000, currency: 'USD' },
    description: 'World\'s leading university for science, technology, and innovation.',
    website: 'https://www.mit.edu',
    acceptanceRate: 4,
    studentCount: 11500
  },
  {
    id: '9',
    name: 'Stanford University',
    location: 'Stanford, California',
    country: 'United States',
    region: 'world',
    type: 'university',
    ranking: 2,
    globalRanking: 2,
    rating: 5.0,
    reviews: 4890,
    image: 'https://images.unsplash.com/photo-1580537659466-0a9bfa916a54?w=400',
    courses: ['Computer Science', 'Business', 'Engineering', 'Medicine', 'Law', 'Humanities'],
    fees: { min: 56000, max: 62000, currency: 'USD' },
    intake: ['September'],
    established: 1885,
    accreditation: ['WASC', 'AACSB', 'ABA'],
    facilities: ['Research Parks', 'Libraries', 'Hospital', 'Athletics', 'Arts Center'],
    placement: { average: 130000, highest: 500000, currency: 'USD' },
    description: 'Elite research university known for entrepreneurship and Silicon Valley connections.',
    website: 'https://www.stanford.edu',
    acceptanceRate: 4,
    studentCount: 17000
  },
  {
    id: '10',
    name: 'University of Oxford',
    location: 'Oxford',
    country: 'United Kingdom',
    region: 'world',
    type: 'university',
    ranking: 3,
    globalRanking: 3,
    rating: 4.9,
    reviews: 4123,
    image: 'https://images.unsplash.com/photo-1580537659466-0a9bfa916a54?w=400',
    courses: ['PPE', 'Law', 'Medicine', 'Engineering', 'Computer Science', 'Humanities'],
    fees: { min: 28000, max: 45000, currency: 'GBP' },
    intake: ['October'],
    established: 1096,
    accreditation: ['QAA'],
    facilities: ['Bodleian Library', 'Museums', 'Research Centers', 'College System'],
    placement: { average: 50000, highest: 200000, currency: 'GBP' },
    description: 'World\'s oldest English-speaking university with 900+ years of academic excellence.',
    website: 'https://www.ox.ac.uk',
    acceptanceRate: 17,
    studentCount: 26000
  },
  {
    id: '11',
    name: 'University of Cambridge',
    location: 'Cambridge',
    country: 'United Kingdom',
    region: 'world',
    type: 'university',
    ranking: 4,
    globalRanking: 5,
    rating: 4.9,
    reviews: 3987,
    image: 'https://images.unsplash.com/photo-1520483691742-bada60a1edd6?w=400',
    courses: ['Natural Sciences', 'Engineering', 'Mathematics', 'Economics', 'Law', 'Medicine'],
    fees: { min: 24000, max: 40000, currency: 'GBP' },
    intake: ['October'],
    established: 1209,
    accreditation: ['QAA'],
    facilities: ['Libraries', 'Museums', 'Science Parks', 'College System', 'Sports'],
    placement: { average: 48000, highest: 180000, currency: 'GBP' },
    description: 'Renowned institution with exceptional research and Nobel laureate alumni.',
    website: 'https://www.cam.ac.uk',
    acceptanceRate: 21,
    studentCount: 24000
  },
  {
    id: '12',
    name: 'Harvard University',
    location: 'Cambridge, Massachusetts',
    country: 'United States',
    region: 'world',
    type: 'university',
    ranking: 5,
    globalRanking: 4,
    rating: 5.0,
    reviews: 5234,
    image: 'https://images.unsplash.com/photo-1559135197-8a45ea74d367?w=400',
    courses: ['Business', 'Law', 'Medicine', 'Government', 'Arts & Sciences', 'Engineering'],
    fees: { min: 54000, max: 58000, currency: 'USD' },
    intake: ['September'],
    established: 1636,
    accreditation: ['NEASC', 'ABA', 'LCME'],
    facilities: ['Libraries', 'Museums', 'Research Centers', 'Athletics', 'Hospital'],
    placement: { average: 110000, highest: 450000, currency: 'USD' },
    description: 'America\'s oldest and most prestigious university.',
    website: 'https://www.harvard.edu',
    acceptanceRate: 3,
    studentCount: 23000
  },
  {
    id: '13',
    name: 'National University of Singapore (NUS)',
    location: 'Singapore',
    country: 'Singapore',
    region: 'world',
    type: 'university',
    ranking: 1,
    globalRanking: 11,
    rating: 4.8,
    reviews: 2345,
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=400',
    courses: ['Computing', 'Engineering', 'Business', 'Law', 'Medicine', 'Design'],
    fees: { min: 30000, max: 45000, currency: 'SGD' },
    intake: ['August', 'January'],
    established: 1905,
    accreditation: ['AACSB', 'EQUIS', 'AMBA'],
    facilities: ['Research Centers', 'Libraries', 'Sports', 'Entrepreneurship Hub'],
    placement: { average: 60000, highest: 150000, currency: 'SGD' },
    description: 'Asia\'s leading global university known for innovation and research.',
    website: 'https://www.nus.edu.sg',
    acceptanceRate: 10,
    studentCount: 43000
  },
  {
    id: '14',
    name: 'ETH Zurich',
    location: 'Zurich',
    country: 'Switzerland',
    region: 'world',
    type: 'university',
    ranking: 1,
    globalRanking: 7,
    rating: 4.9,
    reviews: 1876,
    image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=400',
    courses: ['Engineering', 'Computer Science', 'Physics', 'Mathematics', 'Architecture'],
    fees: { min: 1500, max: 2000, currency: 'CHF' },
    intake: ['September', 'February'],
    established: 1855,
    accreditation: ['Swiss Government'],
    facilities: ['Research Labs', 'Libraries', 'Innovation Park', 'Sports'],
    placement: { average: 90000, highest: 200000, currency: 'CHF' },
    description: 'Europe\'s leading technical university with world-class research.',
    website: 'https://www.ethz.ch',
    acceptanceRate: 27,
    studentCount: 24000
  },
  {
    id: '15',
    name: 'University of Toronto',
    location: 'Toronto, Ontario',
    country: 'Canada',
    region: 'world',
    type: 'university',
    ranking: 1,
    globalRanking: 21,
    rating: 4.7,
    reviews: 2987,
    image: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=400',
    courses: ['Computer Science', 'Engineering', 'Business', 'Medicine', 'Arts', 'Law'],
    fees: { min: 45000, max: 60000, currency: 'CAD' },
    intake: ['September', 'January'],
    established: 1827,
    accreditation: ['AACSB', 'EQUIS'],
    facilities: ['Libraries', 'Research Centers', 'Athletics', 'Innovation Hub'],
    placement: { average: 70000, highest: 180000, currency: 'CAD' },
    description: 'Canada\'s top university known for research and diverse community.',
    website: 'https://www.utoronto.ca',
    acceptanceRate: 43,
    studentCount: 97000
  },
  {
    id: '16',
    name: 'University of Melbourne',
    location: 'Melbourne, Victoria',
    country: 'Australia',
    region: 'world',
    type: 'university',
    ranking: 1,
    globalRanking: 14,
    rating: 4.7,
    reviews: 2654,
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400',
    courses: ['Arts', 'Science', 'Engineering', 'Medicine', 'Business', 'Law'],
    fees: { min: 35000, max: 50000, currency: 'AUD' },
    intake: ['February', 'July'],
    established: 1853,
    accreditation: ['TEQSA', 'AACSB'],
    facilities: ['Libraries', 'Research Centers', 'Sports', 'Arts Precinct'],
    placement: { average: 65000, highest: 150000, currency: 'AUD' },
    description: 'Australia\'s leading university with global reputation for excellence.',
    website: 'https://www.unimelb.edu.au',
    acceptanceRate: 70,
    studentCount: 65000
  }
];

// Jobs & Internships
interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  country: string;
  domain: string;
  type: 'Internship' | 'Full-time' | 'Part-time' | 'Contract';
  workMode: 'Onsite' | 'Remote' | 'Hybrid';
  stipend?: number;
  salary?: number;
  eligibility: 'students' | 'graduates' | 'both';
  durationMonths?: number;
  description: string;
  applyUrl?: string;
  postedDate: string;
  skills: string[];
}

const jobsData: Job[] = [
  {
    id: 'j1',
    title: 'Frontend Developer Intern',
    company: 'InnoTech Labs',
    location: 'Bengaluru, Karnataka',
    country: 'India',
    domain: 'Software Development',
    type: 'Internship',
    workMode: 'Hybrid',
    stipend: 20000,
    eligibility: 'students',
    durationMonths: 3,
    description: 'Work on React components and assist with frontend features for our SaaS products. Learn modern development practices.',
    applyUrl: 'https://inno.tech/careers/1',
    postedDate: '2024-01-15',
    skills: ['React', 'TypeScript', 'CSS', 'Git']
  },
  {
    id: 'j2',
    title: 'Data Science Intern',
    company: 'HealthInsights AI',
    location: 'Remote',
    country: 'India',
    domain: 'Data Science',
    type: 'Internship',
    workMode: 'Remote',
    stipend: 25000,
    eligibility: 'students',
    durationMonths: 6,
    description: 'Assist in building ML models for healthcare analytics. Work with real patient data (anonymized) to improve diagnostics.',
    applyUrl: 'https://healthinsights.ai/jobs/23',
    postedDate: '2024-01-10',
    skills: ['Python', 'Machine Learning', 'Pandas', 'SQL']
  },
  {
    id: 'j3',
    title: 'Mechanical Design Engineer',
    company: 'AutoMech Engineering',
    location: 'Pune, Maharashtra',
    country: 'India',
    domain: 'Mechanical Engineering',
    type: 'Full-time',
    workMode: 'Onsite',
    salary: 600000,
    eligibility: 'graduates',
    durationMonths: 12,
    description: 'Design mechanical assemblies for automotive components. Work with CAD tools and collaborate with manufacturing.',
    applyUrl: 'https://automech.example/apply/3',
    postedDate: '2024-01-08',
    skills: ['AutoCAD', 'SolidWorks', 'GD&T', 'Manufacturing']
  },
  {
    id: 'j4',
    title: 'Research Intern - Biotechnology',
    company: 'BioGen Research',
    location: 'Chennai, Tamil Nadu',
    country: 'India',
    domain: 'Biotechnology',
    type: 'Internship',
    workMode: 'Onsite',
    stipend: 15000,
    eligibility: 'students',
    durationMonths: 4,
    description: 'Lab research work focused on gene expression analysis. Hands-on experience with PCR and gel electrophoresis.',
    applyUrl: 'https://biogen.example/careers/45',
    postedDate: '2024-01-12',
    skills: ['Molecular Biology', 'PCR', 'Lab Techniques', 'Research']
  },
  {
    id: 'j5',
    title: 'Associate Product Manager',
    company: 'EduWave',
    location: 'Bengaluru, Karnataka',
    country: 'India',
    domain: 'Product Management',
    type: 'Full-time',
    workMode: 'Hybrid',
    salary: 1200000,
    eligibility: 'graduates',
    durationMonths: 12,
    description: 'Work with cross-functional teams to define product roadmap for edtech products. Drive user research and analytics.',
    applyUrl: 'https://eduwave.example/jobs/pm',
    postedDate: '2024-01-05',
    skills: ['Product Strategy', 'Analytics', 'User Research', 'Agile']
  },
  {
    id: 'j6',
    title: 'Marketing Intern',
    company: 'MarketEdge',
    location: 'Hyderabad, Telangana',
    country: 'India',
    domain: 'Marketing',
    type: 'Internship',
    workMode: 'Onsite',
    stipend: 10000,
    eligibility: 'both',
    durationMonths: 2,
    description: 'Support social media campaigns and content creation for growth marketing initiatives.',
    applyUrl: 'https://marketedge.example/careers/9',
    postedDate: '2024-01-14',
    skills: ['Social Media', 'Content Writing', 'Analytics', 'Canva']
  },
  {
    id: 'j7',
    title: 'Full Stack Developer',
    company: 'GlobalSoft Solutions',
    location: 'Mumbai, Maharashtra',
    country: 'India',
    domain: 'Software Development',
    type: 'Full-time',
    workMode: 'Remote',
    salary: 1500000,
    eligibility: 'both',
    durationMonths: 12,
    description: 'Build and maintain web applications using Node.js and React. Work on microservices architecture.',
    applyUrl: 'https://globalsoft.example/careers/fullstack',
    postedDate: '2024-01-11',
    skills: ['Node.js', 'React', 'MongoDB', 'AWS']
  },
  {
    id: 'j8',
    title: 'Civil Engineering Intern',
    company: 'BuildRight Construction',
    location: 'New Delhi',
    country: 'India',
    domain: 'Civil Engineering',
    type: 'Internship',
    workMode: 'Onsite',
    stipend: 12000,
    eligibility: 'students',
    durationMonths: 3,
    description: 'Assist in site surveys, structural analysis, and project documentation for construction projects.',
    applyUrl: 'https://buildright.example/intern',
    postedDate: '2024-01-09',
    skills: ['AutoCAD', 'Structural Analysis', 'Site Survey', 'MS Office']
  },
  {
    id: 'j9',
    title: 'UI/UX Design Intern',
    company: 'DesignCraft Studio',
    location: 'Bengaluru, Karnataka',
    country: 'India',
    domain: 'Design',
    type: 'Internship',
    workMode: 'Hybrid',
    stipend: 18000,
    eligibility: 'students',
    durationMonths: 4,
    description: 'Create user interfaces and conduct user research. Work on mobile and web app designs.',
    applyUrl: 'https://designcraft.example/careers',
    postedDate: '2024-01-13',
    skills: ['Figma', 'Adobe XD', 'User Research', 'Prototyping']
  },
  {
    id: 'j10',
    title: 'Finance Analyst',
    company: 'CapitalWise',
    location: 'Mumbai, Maharashtra',
    country: 'India',
    domain: 'Finance',
    type: 'Full-time',
    workMode: 'Onsite',
    salary: 900000,
    eligibility: 'graduates',
    durationMonths: 12,
    description: 'Analyze financial data, prepare reports, and support investment decisions for portfolio management.',
    applyUrl: 'https://capitalwise.example/jobs/analyst',
    postedDate: '2024-01-07',
    skills: ['Financial Analysis', 'Excel', 'SQL', 'Tableau']
  }
];

const CollegeSearchPage: React.FC = () => {
  // Tab state
  const [activeTab, setActiveTab] = useState<'colleges' | 'jobs'>('colleges');
  
  // College search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<'all' | 'india' | 'world'>('all');
  const [selectedType, setSelectedType] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCollege, setSelectedCollege] = useState<College | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'ranking' | 'rating' | 'fees'>('ranking');

  // Job search states
  const [jobSearchQuery, setJobSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedJobLocation, setSelectedJobLocation] = useState('');
  const [selectedJobType, setSelectedJobType] = useState('');
  const [selectedWorkMode, setSelectedWorkMode] = useState('');
  const [selectedEligibility, setSelectedEligibility] = useState<'all' | 'students' | 'graduates' | 'both'>('all');
  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // Load saved jobs from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('savedJobs');
    if (stored) setSavedJobs(JSON.parse(stored));
  }, []);

  // Persist saved jobs
  useEffect(() => {
    localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
  }, [savedJobs]);

  const countries = useMemo(() => {
    const countrySet = new Set(collegesData.map(c => c.country));
    return Array.from(countrySet).sort();
  }, []);

  const courses = useMemo(() => {
    const courseSet = new Set(collegesData.flatMap(c => c.courses));
    return Array.from(courseSet).sort();
  }, []);

  const types = [
    { value: '', label: 'All Types' },
    { value: 'iit', label: 'IIT' },
    { value: 'iim', label: 'IIM' },
    { value: 'nit', label: 'NIT' },
    { value: 'iiit', label: 'IIIT' },
    { value: 'medical', label: 'Medical' },
    { value: 'law', label: 'Law' },
    { value: 'university', label: 'University' },
    { value: 'college', label: 'College' }
  ];

  const filteredColleges = useMemo(() => {
    let result = collegesData.filter(college => {
      const matchesSearch = college.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        college.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        college.courses.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesRegion = selectedRegion === 'all' || college.region === selectedRegion;
      const matchesType = !selectedType || college.type === selectedType;
      const matchesCountry = !selectedCountry || college.country === selectedCountry;
      const matchesCourse = !selectedCourse || college.courses.includes(selectedCourse);

      return matchesSearch && matchesRegion && matchesType && matchesCountry && matchesCourse;
    });

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'ranking') return a.ranking - b.ranking;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'fees') return a.fees.min - b.fees.min;
      return 0;
    });

    return result;
  }, [searchQuery, selectedRegion, selectedType, selectedCountry, selectedCourse, sortBy]);

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const formatCurrency = (amount: number, currency: string) => {
    if (currency === 'INR') return `₹${(amount / 100000).toFixed(1)}L`;
    if (currency === 'USD') return `$${(amount / 1000).toFixed(0)}K`;
    if (currency === 'GBP') return `£${(amount / 1000).toFixed(0)}K`;
    return `${currency} ${amount.toLocaleString()}`;
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedRegion('all');
    setSelectedType('');
    setSelectedCountry('');
    setSelectedCourse('');
  };

  // Job domain options
  const jobDomains = useMemo(() => {
    const domains = new Set(jobsData.map(j => j.domain));
    return Array.from(domains).sort();
  }, []);

  // Job location options
  const jobLocations = useMemo(() => {
    const locs = new Set(jobsData.map(j => j.location));
    return Array.from(locs).sort();
  }, []);

  // Filtered jobs
  const filteredJobs = useMemo(() => {
    return jobsData.filter(job => {
      const matchesSearch = !jobSearchQuery ||
        job.title.toLowerCase().includes(jobSearchQuery.toLowerCase()) ||
        job.company.toLowerCase().includes(jobSearchQuery.toLowerCase()) ||
        job.skills.some(s => s.toLowerCase().includes(jobSearchQuery.toLowerCase()));
      
      const matchesDomain = !selectedDomain || job.domain === selectedDomain;
      const matchesLocation = !selectedJobLocation || job.location === selectedJobLocation;
      const matchesType = !selectedJobType || job.type === selectedJobType;
      const matchesWorkMode = !selectedWorkMode || job.workMode === selectedWorkMode;
      const matchesEligibility = selectedEligibility === 'all' ||
        job.eligibility === selectedEligibility ||
        job.eligibility === 'both';

      return matchesSearch && matchesDomain && matchesLocation && matchesType && matchesWorkMode && matchesEligibility;
    });
  }, [jobSearchQuery, selectedDomain, selectedJobLocation, selectedJobType, selectedWorkMode, selectedEligibility]);

  const toggleSaveJob = (id: string) => {
    setSavedJobs(prev =>
      prev.includes(id) ? prev.filter(j => j !== id) : [...prev, id]
    );
  };

  const clearJobFilters = () => {
    setJobSearchQuery('');
    setSelectedDomain('');
    setSelectedJobLocation('');
    setSelectedJobType('');
    setSelectedWorkMode('');
    setSelectedEligibility('all');
  };

  const formatJobSalary = (job: Job) => {
    if (job.stipend) return `₹${(job.stipend / 1000).toFixed(0)}K/month`;
    if (job.salary) return `₹${(job.salary / 100000).toFixed(1)}L/year`;
    return 'Not disclosed';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        <div className="absolute top-10 left-10 w-32 h-32 bg-white dark:bg-gray-800/10 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-pink-400/20 rounded-full blur-3xl animate-pulse"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center text-white"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800/10 backdrop-blur-sm rounded-full text-sm mb-6">
              <Sparkles className="w-4 h-4" />
              {activeTab === 'colleges' ? 'Explore 1000+ Institutions Worldwide' : 'Find Internships & Jobs for Students'}
            </div>

            {/* Tab Switcher */}
            <div className="flex justify-center gap-4 mb-6">
              <button
                onClick={() => setActiveTab('colleges')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'colleges'
                    ? 'bg-white dark:bg-gray-800 text-purple-600 dark:text-purple-400 shadow-lg dark:shadow-gray-900/30'
                    : 'bg-white dark:bg-gray-800/20 text-white hover:bg-white dark:bg-gray-800/30'
                }`}
              >
                <GraduationCap className="w-5 h-5" />
                Colleges & Universities
              </button>
              <button
                onClick={() => setActiveTab('jobs')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'jobs'
                    ? 'bg-white dark:bg-gray-800 text-purple-600 dark:text-purple-400 shadow-lg dark:shadow-gray-900/30'
                    : 'bg-white dark:bg-gray-800/20 text-white hover:bg-white dark:bg-gray-800/30'
                }`}
              >
                <Briefcase className="w-5 h-5" />
                Jobs & Internships
                {savedJobs.length > 0 && (
                  <span className="ml-1 bg-pink-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {savedJobs.length}
                  </span>
                )}
              </button>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              {activeTab === 'colleges' ? 'Find Your Dream College' : 'Discover Career Opportunities'}
            </h1>
            <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
              {activeTab === 'colleges'
                ? 'Discover top universities and colleges in India and around the world. Compare, plan, and achieve your academic goals.'
                : 'Find internships and jobs tailored for college students and fresh graduates. Build your career with the right opportunities.'}
            </p>

            {/* Search Bar - Colleges */}
            {activeTab === 'colleges' && (
              <div className="max-w-4xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-2 shadow-xl dark:shadow-gray-900/40">
                  <div className="flex flex-col md:flex-row gap-2">
                    <div className="flex-1 flex items-center gap-3 px-4">
                      <Search className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search by college name, location, or course..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full py-3 outline-none text-base text-gray-700 dark:text-gray-300 bg-transparent"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedRegion('india')}
                        className={`px-4 py-3 rounded-xl font-medium transition-all ${
                          selectedRegion === 'india'
                            ? 'bg-orange-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                        }`}
                      >
                        🇮🇳 India
                      </button>
                      <button
                        onClick={() => setSelectedRegion('world')}
                        className={`px-4 py-3 rounded-xl font-medium transition-all ${
                          selectedRegion === 'world'
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                        }`}
                      >
                        🌍 World
                      </button>
                      <button
                        onClick={() => setSelectedRegion('all')}
                        className={`px-4 py-3 rounded-xl font-medium transition-all ${
                          selectedRegion === 'all'
                            ? 'bg-purple-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                        }`}
                      >
                        All
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Search Bar - Jobs */}
            {activeTab === 'jobs' && (
              <div className="max-w-4xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-2 shadow-xl dark:shadow-gray-900/40">
                  <div className="flex flex-col md:flex-row gap-2">
                    <div className="flex-1 flex items-center gap-3 px-4">
                      <Search className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search jobs by title, company, or skills..."
                        value={jobSearchQuery}
                        onChange={(e) => setJobSearchQuery(e.target.value)}
                        className="w-full py-3 outline-none text-base text-gray-700 dark:text-gray-300 bg-transparent"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedEligibility('students')}
                        className={`px-4 py-3 rounded-xl font-medium transition-all ${
                          selectedEligibility === 'students'
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                        }`}
                      >
                        🎓 For Students
                      </button>
                      <button
                        onClick={() => setSelectedEligibility('graduates')}
                        className={`px-4 py-3 rounded-xl font-medium transition-all ${
                          selectedEligibility === 'graduates'
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                        }`}
                      >
                        🎯 For Graduates
                      </button>
                      <button
                        onClick={() => setSelectedEligibility('all')}
                        className={`px-4 py-3 rounded-xl font-medium transition-all ${
                          selectedEligibility === 'all'
                            ? 'bg-purple-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                        }`}
                      >
                        All
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {(activeTab === 'colleges' ? [
              { value: 'NIRF', label: 'Ranked Institutes', icon: Building2 },
              { value: 'Global', label: 'University Profiles', icon: Globe },
              { value: 'Curated', label: 'Course Directory', icon: BookOpen },
              { value: 'Multi-State', label: 'Institutes Across India', icon: MapPin }
            ] : [
              { value: `${jobsData.length}+`, label: 'Open Positions', icon: Briefcase },
              { value: `${jobsData.filter(j => j.type === 'Internship').length}+`, label: 'Internships', icon: GraduationCap },
              { value: `${jobDomains.length}+`, label: 'Domains', icon: Laptop },
              { value: `${savedJobs.length}`, label: 'Saved Jobs', icon: Bookmark }
            ]).map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="flex items-center justify-center gap-3"
              >
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/40 rounded-xl flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="text-left">
                  <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stat.value}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar */}
            <motion.aside
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className={`lg:w-72 ${showFilters ? 'block' : 'hidden lg:block'}`}
            >
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                    <Filter className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    Filters
                  </h3>
                  <button
                    onClick={activeTab === 'colleges' ? clearFilters : clearJobFilters}
                    className="text-sm text-purple-600 dark:text-purple-400 hover:underline"
                  >
                    Clear All
                  </button>
                </div>

                {/* College Filters */}
                {activeTab === 'colleges' && (
                  <>
                    {/* Institution Type */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Institution Type</label>
                      <select
                        value={selectedType}
                        onChange={(e) => setSelectedType(e.target.value)}
                        className="input-field"
                        aria-label="Institution Type"
                      >
                        {types.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Country */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Country</label>
                      <select
                        value={selectedCountry}
                        onChange={(e) => setSelectedCountry(e.target.value)}
                        className="input-field"
                        aria-label="Country"
                      >
                        <option value="">All Countries</option>
                        {countries.map(country => (
                          <option key={country} value={country}>{country}</option>
                        ))}
                      </select>
                    </div>

                    {/* Course */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Course/Field</label>
                      <select
                        value={selectedCourse}
                        onChange={(e) => setSelectedCourse(e.target.value)}
                        className="input-field"
                        aria-label="Course/Field"
                      >
                        <option value="">All Courses</option>
                        {courses.slice(0, 20).map(course => (
                          <option key={course} value={course}>{course}</option>
                        ))}
                      </select>
                    </div>

                    {/* Sort By */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Sort By</label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'ranking' | 'rating' | 'fees')}
                        className="input-field"
                        aria-label="Sort By"
                      >
                        <option value="ranking">Ranking</option>
                        <option value="rating">Rating</option>
                        <option value="fees">Fees (Low to High)</option>
                      </select>
                    </div>

                    {/* Study Planner CTA */}
                    <div className="pt-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                      <Link
                        to="/study-planner"
                        className="block w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white text-center py-3 rounded-xl font-medium hover:shadow-lg dark:shadow-gray-900/30 transition-shadow"
                      >
                        <FileText className="w-4 h-4 inline mr-2" />
                        Create Study Plan
                      </Link>
                    </div>
                  </>
                )}

                {/* Job Filters */}
                {activeTab === 'jobs' && (
                  <>
                    {/* Domain */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Domain</label>
                      <select
                        value={selectedDomain}
                        onChange={(e) => setSelectedDomain(e.target.value)}
                        className="input-field"
                        aria-label="Domain"
                      >
                        <option value="">All Domains</option>
                        {jobDomains.map(domain => (
                          <option key={domain} value={domain}>{domain}</option>
                        ))}
                      </select>
                    </div>

                    {/* Location */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Location</label>
                      <select
                        value={selectedJobLocation}
                        onChange={(e) => setSelectedJobLocation(e.target.value)}
                        className="input-field"
                        aria-label="Location"
                      >
                        <option value="">All Locations</option>
                        {jobLocations.map(loc => (
                          <option key={loc} value={loc}>{loc}</option>
                        ))}
                      </select>
                    </div>

                    {/* Job Type */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Job Type</label>
                      <select
                        value={selectedJobType}
                        onChange={(e) => setSelectedJobType(e.target.value)}
                        className="input-field"
                        aria-label="Job Type"
                      >
                        <option value="">All Types</option>
                        <option value="Internship">Internship</option>
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                      </select>
                    </div>

                    {/* Work Mode */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Work Mode</label>
                      <select
                        value={selectedWorkMode}
                        onChange={(e) => setSelectedWorkMode(e.target.value)}
                        className="input-field"
                        aria-label="Work Mode"
                      >
                        <option value="">All Modes</option>
                        <option value="Remote">Remote</option>
                        <option value="Onsite">Onsite</option>
                        <option value="Hybrid">Hybrid</option>
                      </select>
                    </div>

                    {/* Eligibility */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Eligibility</label>
                      <select
                        value={selectedEligibility}
                        onChange={(e) => setSelectedEligibility(e.target.value as 'all' | 'students' | 'graduates' | 'both')}
                        className="input-field"
                        aria-label="Eligibility"
                      >
                        <option value="all">All</option>
                        <option value="students">For Students</option>
                        <option value="graduates">For Graduates</option>
                        <option value="both">Open to All</option>
                      </select>
                    </div>

                    {/* Saved Jobs CTA */}
                    {savedJobs.length > 0 && (
                      <div className="pt-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                        <div className="bg-pink-50 dark:bg-pink-900/30 rounded-xl p-4 text-center">
                          <Bookmark className="w-6 h-6 mx-auto text-pink-600 dark:text-pink-400 mb-2" />
                          <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">{savedJobs.length} jobs saved</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Apply before they close!</p>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.aside>

            {/* Results */}
            <div className="flex-1">
              {/* Mobile Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden w-full mb-4 btn-secondary flex items-center justify-center gap-2 h-11 touch-manipulation"
              >
                <Filter className="w-5 h-5" />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>

              {/* Results Header - Colleges */}
              {activeTab === 'colleges' && (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <p className="text-gray-600 dark:text-gray-300">
                      Showing <span className="font-semibold text-purple-600 dark:text-purple-400">{filteredColleges.length}</span> institutions
                    </p>
                    {favorites.length > 0 && (
                      <span className="text-sm text-pink-600 dark:text-pink-400">
                        <Heart className="w-4 h-4 inline fill-pink-600" /> {favorites.length} saved
                      </span>
                    )}
                  </div>

                  {/* College Cards */}
                  {filteredColleges.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-soft">
                      <GraduationCap className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                      <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No institutions found</h3>
                      <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or filters</p>
                    </div>
                  ) : (
                    <div className="grid gap-6">
                  {filteredColleges.map((college, index) => (
                    <motion.div
                      key={college.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.05 }}
                      className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft overflow-hidden hover:shadow-xl dark:shadow-gray-900/40 transition-all cursor-pointer"
                      onClick={() => setSelectedCollege(college)}
                    >
                      <div className="flex flex-col md:flex-row">
                        {/* Image */}
                        <div className="md:w-64 h-48 md:h-auto relative">
                          <img
                            src={college.image}
                            alt={college.name}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-3 left-3">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              college.region === 'india' 
                                ? 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300' 
                                : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                            }`}>
                              {college.region === 'india' ? '🇮🇳 India' : '🌍 International'}
                            </span>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(college.id);
                            }}
                            className="absolute top-3 right-3 w-10 h-10 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                            title={favorites.includes(college.id) ? 'Remove from favorites' : 'Add to favorites'}
                          >
                            <Heart className={`w-5 h-5 ${favorites.includes(college.id) ? 'fill-pink-500 text-pink-500' : 'text-gray-400 dark:text-gray-500 dark:text-gray-400'}`} />
                          </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 p-6">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-xs font-medium rounded uppercase">
                                  {college.type}
                                </span>
                                {college.globalRanking && (
                                  <span className="px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 text-xs font-medium rounded">
                                    #{college.globalRanking} World
                                  </span>
                                )}
                              </div>
                              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">{college.name}</h3>
                              <p className="text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                                <MapPin className="w-4 h-4" />
                                {college.location}, {college.country}
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="flex items-center gap-1 text-yellow-500">
                                <Star className="w-5 h-5 fill-yellow-500" />
                                <span className="font-bold text-gray-800 dark:text-gray-100">{college.rating}</span>
                              </div>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{college.reviews.toLocaleString()} reviews</p>
                            </div>
                          </div>

                          <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">{college.description}</p>

                          {/* Quick Info */}
                          <div className="flex flex-wrap gap-4 text-sm mb-4">
                            <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                              <Calendar className="w-4 h-4" />
                              Est. {college.established}
                            </div>
                            <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                              <Users className="w-4 h-4" />
                              {college.studentCount?.toLocaleString()} students
                            </div>
                            <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                              <TrendingUp className="w-4 h-4" />
                              {college.acceptanceRate}% acceptance
                            </div>
                          </div>

                          {/* Courses */}
                          <div className="flex flex-wrap gap-2 mb-4">
                            {college.courses.slice(0, 4).map(course => (
                              <span key={course} className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded-full">
                                {course}
                              </span>
                            ))}
                            {college.courses.length > 4 && (
                              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded-full">
                                +{college.courses.length - 4} more
                              </span>
                            )}
                          </div>

                          {/* Footer */}
                          <div className="flex items-center justify-between pt-4 border-t dark:border-gray-700">
                            <div>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Annual Fees</p>
                              <p className="font-bold text-purple-600 dark:text-purple-400">
                                {formatCurrency(college.fees.min, college.fees.currency)} - {formatCurrency(college.fees.max, college.fees.currency)}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Avg. Placement</p>
                              <p className="font-bold text-green-600 dark:text-green-400">
                                {formatCurrency(college.placement.average, college.placement.currency)}
                              </p>
                            </div>
                            <button className="btn-primary text-sm py-2 px-4">
                              View Details
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                    </div>
                  )}
                </>
              )}

              {/* Results Header - Jobs */}
              {activeTab === 'jobs' && (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <p className="text-gray-600 dark:text-gray-300">
                      Showing <span className="font-semibold text-purple-600 dark:text-purple-400">{filteredJobs.length}</span> opportunities
                    </p>
                    {savedJobs.length > 0 && (
                      <span className="text-sm text-pink-600 dark:text-pink-400">
                        <Bookmark className="w-4 h-4 inline fill-pink-600" /> {savedJobs.length} saved
                      </span>
                    )}
                  </div>

                  {/* Job Cards */}
                  {filteredJobs.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-soft">
                      <Briefcase className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                      <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No jobs found</h3>
                      <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or filters</p>
                    </div>
                  ) : (
                    <div className="grid gap-6">
                      {filteredJobs.map((job, index) => (
                        <motion.div
                          key={job.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, delay: index * 0.05 }}
                          className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft overflow-hidden hover:shadow-xl dark:shadow-gray-900/40 transition-all cursor-pointer"
                          onClick={() => setSelectedJob(job)}
                        >
                          <div className="p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                    job.type === 'Internship'
                                      ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300'
                                      : job.type === 'Full-time'
                                      ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                                  }`}>
                                    {job.type}
                                  </span>
                                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                    job.workMode === 'Remote'
                                      ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300'
                                      : job.workMode === 'Hybrid'
                                      ? 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300'
                                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                                  }`}>
                                    <Laptop className="w-3 h-3 inline mr-1" />
                                    {job.workMode}
                                  </span>
                                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                    job.eligibility === 'students'
                                      ? 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300'
                                      : job.eligibility === 'graduates'
                                      ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                                      : 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300'
                                  }`}>
                                    {job.eligibility === 'students' ? '🎓 Students' : job.eligibility === 'graduates' ? '🎯 Graduates' : '👥 Open to All'}
                                  </span>
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-1">{job.title}</h3>
                                <p className="text-lg text-purple-600 dark:text-purple-400 font-medium mb-2">{job.company}</p>
                                <p className="text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                  <MapPin className="w-4 h-4" />
                                  {job.location}, {job.country}
                                </p>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSaveJob(job.id);
                                }}
                                className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center hover:bg-pink-100 dark:hover:bg-pink-900/40 dark:bg-pink-900/40 transition-colors"
                                title={savedJobs.includes(job.id) ? 'Unsave job' : 'Save job'}
                              >
                                <Bookmark className={`w-5 h-5 ${savedJobs.includes(job.id) ? 'fill-pink-500 text-pink-500' : 'text-gray-400'}`} />
                              </button>
                            </div>

                            <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">{job.description}</p>

                            {/* Skills */}
                            <div className="flex flex-wrap gap-2 mb-4">
                              {job.skills.map(skill => (
                                <span key={skill} className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded-full">
                                  {skill}
                                </span>
                              ))}
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-4 border-t dark:border-gray-700">
                              <div className="flex items-center gap-4">
                                <div>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">{job.stipend ? 'Stipend' : 'Salary'}</p>
                                  <p className="font-bold text-green-600 dark:text-green-400">{formatJobSalary(job)}</p>
                                </div>
                                {job.durationMonths && (
                                  <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Duration</p>
                                    <p className="font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                                      <Clock className="w-4 h-4" />
                                      {job.durationMonths} months
                                    </p>
                                  </div>
                                )}
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (job.applyUrl) window.open(job.applyUrl, '_blank');
                                  }}
                                  className="btn-primary text-sm py-2 px-4 flex items-center gap-1"
                                >
                                  <Send className="w-4 h-4" />
                                  Apply Now
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* College Detail Modal */}
      <AnimatePresence>
        {selectedCollege && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Header Image */}
              <div className="relative h-48 md:h-64">
                <img
                  src={selectedCollege.image}
                  alt={selectedCollege.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                <button
                  onClick={() => setSelectedCollege(null)}
                  className="absolute top-4 right-4 w-10 h-10 bg-white dark:bg-gray-800/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white dark:bg-gray-800/30"
                  title="Close"
                >
                  <X className="w-6 h-6" />
                </button>
                <div className="absolute bottom-4 left-6 right-6 text-white">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 bg-white dark:bg-gray-800/20 backdrop-blur-sm rounded-full text-sm">
                      {selectedCollege.type.toUpperCase()}
                    </span>
                    {selectedCollege.globalRanking && (
                      <span className="px-3 py-1 bg-yellow-500/90 rounded-full text-sm font-medium">
                        #{selectedCollege.globalRanking} World Ranking
                      </span>
                    )}
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold">{selectedCollege.name}</h2>
                  <p className="flex items-center gap-2 mt-1 text-white/80">
                    <MapPin className="w-4 h-4" />
                    {selectedCollege.location}, {selectedCollege.country}
                  </p>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="grid md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-purple-50 dark:bg-purple-900/30 rounded-xl p-4 text-center">
                    <Star className="w-6 h-6 mx-auto text-yellow-500 mb-2" />
                    <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{selectedCollege.rating}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{selectedCollege.reviews.toLocaleString()} reviews</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/30 rounded-xl p-4 text-center">
                    <TrendingUp className="w-6 h-6 mx-auto text-green-600 dark:text-green-400 mb-2" />
                    <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{selectedCollege.acceptanceRate}%</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Acceptance Rate</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 text-center">
                    <Users className="w-6 h-6 mx-auto text-blue-600 dark:text-blue-400 mb-2" />
                    <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{selectedCollege.studentCount?.toLocaleString()}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Students</p>
                  </div>
                  <div className="bg-orange-50 dark:bg-orange-900/30 rounded-xl p-4 text-center">
                    <Calendar className="w-6 h-6 mx-auto text-orange-600 dark:text-orange-400 mb-2" />
                    <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{selectedCollege.established}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Established</p>
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2">About</h3>
                  <p className="text-gray-600 dark:text-gray-400">{selectedCollege.description}</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Courses Offered</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedCollege.courses.map(course => (
                        <span key={course} className="px-3 py-1 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-full text-sm">
                          {course}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Accreditations</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedCollege.accreditation.map(acc => (
                        <span key={acc} className="px-3 py-1 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-full text-sm flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> {acc}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
                      {selectedCollege.fees.currency === 'INR' ? <IndianRupee className="w-5 h-5" /> : <DollarSign className="w-5 h-5" />}
                      Fee Structure
                    </h3>
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {formatCurrency(selectedCollege.fees.min, selectedCollege.fees.currency)} - {formatCurrency(selectedCollege.fees.max, selectedCollege.fees.currency)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Per Year</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
                      <Award className="w-5 h-5" />
                      Placement Statistics
                    </h3>
                    <div className="flex justify-between">
                      <div>
                        <p className="text-xl font-bold text-green-600 dark:text-green-400">
                          {formatCurrency(selectedCollege.placement.average, selectedCollege.placement.currency)}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Average Package</p>
                      </div>
                      <div>
                        <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                          {formatCurrency(selectedCollege.placement.highest, selectedCollege.placement.currency)}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Highest Package</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Facilities</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedCollege.facilities.map(facility => (
                      <span key={facility} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full text-sm">
                        {facility}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4 pt-4 border-t dark:border-gray-700">
                  <a
                    href={selectedCollege.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 btn-primary flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-5 h-5" />
                    Visit Website
                  </a>
                  <Link
                    to={`/study-planner?college=${selectedCollege.id}`}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:shadow-lg dark:shadow-gray-900/30 transition-shadow"
                  >
                    <FileText className="w-5 h-5" />
                    Create Study Plan
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Job Detail Modal */}
      <AnimatePresence>
        {selectedJob && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white relative">
                <button
                  onClick={() => setSelectedJob(null)}
                  className="absolute top-4 right-4 w-10 h-10 bg-white dark:bg-gray-800/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white dark:bg-gray-800/30"
                  title="Close"
                >
                  <X className="w-6 h-6" />
                </button>
                <div className="flex items-center gap-2 mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    selectedJob.type === 'Internship'
                      ? 'bg-white dark:bg-gray-800/20 text-white'
                      : 'bg-white dark:bg-gray-800/20 text-white'
                  }`}>
                    {selectedJob.type}
                  </span>
                  <span className="px-3 py-1 bg-white dark:bg-gray-800/20 rounded-full text-xs font-medium">
                    {selectedJob.workMode}
                  </span>
                </div>
                <h2 className="text-2xl font-bold mb-2">{selectedJob.title}</h2>
                <p className="text-lg opacity-90">{selectedJob.company}</p>
                <p className="flex items-center gap-2 mt-2 opacity-80">
                  <MapPin className="w-4 h-4" />
                  {selectedJob.location}, {selectedJob.country}
                </p>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-green-50 dark:bg-green-900/30 rounded-xl p-4 text-center">
                    <IndianRupee className="w-6 h-6 mx-auto text-green-600 dark:text-green-400 mb-2" />
                    <p className="text-xl font-bold text-gray-800 dark:text-gray-100">{formatJobSalary(selectedJob)}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{selectedJob.stipend ? 'Stipend' : 'Salary'}</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 text-center">
                    <Clock className="w-6 h-6 mx-auto text-blue-600 dark:text-blue-400 mb-2" />
                    <p className="text-xl font-bold text-gray-800 dark:text-gray-100">{selectedJob.durationMonths || '12'}mo</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Duration</p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/30 rounded-xl p-4 text-center">
                    <Users className="w-6 h-6 mx-auto text-purple-600 dark:text-purple-400 mb-2" />
                    <p className="text-xl font-bold text-gray-800 dark:text-gray-100 capitalize">{selectedJob.eligibility}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Eligibility</p>
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-2">About the Role</h3>
                  <p className="text-gray-600 dark:text-gray-400">{selectedJob.description}</p>
                </div>

                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.skills.map(skill => (
                      <span key={skill} className="px-3 py-1 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-full text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Job Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <Briefcase className="w-4 h-4" />
                      <span>{selectedJob.type}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <Laptop className="w-4 h-4" />
                      <span>{selectedJob.workMode}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <MapPin className="w-4 h-4" />
                      <span>{selectedJob.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <Calendar className="w-4 h-4" />
                      <span>Posted: {new Date(selectedJob.postedDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4 border-t dark:border-gray-700">
                  <button
                    onClick={() => toggleSaveJob(selectedJob.id)}
                    className={`flex-1 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
                      savedJobs.includes(selectedJob.id)
                        ? 'bg-pink-100 dark:bg-pink-900/40 text-pink-600 dark:text-pink-400'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                    }`}
                  >
                    <Bookmark className={`w-5 h-5 ${savedJobs.includes(selectedJob.id) ? 'fill-pink-600' : ''}`} />
                    {savedJobs.includes(selectedJob.id) ? 'Saved' : 'Save Job'}
                  </button>
                  {selectedJob.applyUrl && (
                    <a
                      href={selectedJob.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 btn-primary flex items-center justify-center gap-2"
                    >
                      <Send className="w-5 h-5" />
                      Apply Now
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CollegeSearchPage;
