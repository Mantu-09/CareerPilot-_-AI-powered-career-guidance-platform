import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
  Search,
  MapPin,
  Star,
  Filter,
  BookOpen,
  Clock,
  IndianRupee,
  GraduationCap,
  Video,
  Users,
  X,
  ChevronDown,
  Heart,
  Phone,
  Mail,
  CheckCircle,
  Building2,
  Award,
  Calendar,
  ExternalLink,
  Bookmark,
  Globe,
  TrendingUp
} from 'lucide-react';

interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  subjects: string;
  grades: string;
  qualifications: string;
  experience_years: number;
  rating: number;
  total_reviews: number;
  bio: string;
  profile_image: string;
  availability: string;
  fee_range_min: number;
  fee_range_max: number;
  teaching_mode: string;
  verified: boolean;
}

interface CoachingInstitute {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  type: 'coaching' | 'tuition' | 'academy';
  specialization: string[];
  courses: string[];
  rating: number;
  totalReviews: number;
  established: number;
  image: string;
  description: string;
  facilities: string[];
  feeRange: { min: number; max: number };
  batchSize: string;
  successRate?: number;
  topRankers?: number;
  verified: boolean;
}

const TeacherSearchPage: React.FC = () => {
  // Tab state
  const [activeTab, setActiveTab] = useState<'teachers' | 'coaching'>('teachers');

  // Teacher states
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedMode, setSelectedMode] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);

  // Coaching institute states
  const [coachingSearchQuery, setCoachingSearchQuery] = useState('');
  const [selectedCoachingCity, setSelectedCoachingCity] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [selectedCoachingType, setSelectedCoachingType] = useState('');
  const [selectedInstitute, setSelectedInstitute] = useState<CoachingInstitute | null>(null);
  const [savedInstitutes, setSavedInstitutes] = useState<string[]>([]);

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English',
    'Hindi', 'Computer Science', 'Economics', 'Accountancy', 'History'
  ];

  const cities = ['Delhi', 'Mumbai', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Gurgaon', 'Patna', 'Jaipur', 'Lucknow', 'Kota', 'Ahmedabad', 'Chandigarh', 'Bhopal'];
  
  const coachingSpecializations = [
    'IAS/UPSC', 'IIT-JEE', 'NEET', 'CAT/MBA', 'Banking', 'SSC', 'GATE', 'NDA/CDS', 'CLAT', 'Board Exams', 'Foundation', 'State PSC'
  ];

  const coachingTypes = [
    { value: '', label: 'All Types' },
    { value: 'coaching', label: 'Coaching Center' },
    { value: 'tuition', label: 'Tuition Center' },
    { value: 'academy', label: 'Academy' }
  ];

  const modes = [
    { value: '', label: 'All Modes' },
    { value: 'online', label: 'Online Only' },
    { value: 'offline', label: 'Offline Only' },
    { value: 'both', label: 'Both' }
  ];

  // Demo Coaching Institutes Data
  const coachingInstitutes: CoachingInstitute[] = [
    {
      id: 'c1',
      name: 'Drishti IAS',
      city: 'Gurgaon',
      state: 'Haryana',
      address: 'Sector 14, Gurgaon, Haryana 122001',
      phone: '+91 98765 00001',
      email: 'info@drishtiias.com',
      website: 'https://www.drishtiias.com',
      type: 'coaching',
      specialization: ['IAS/UPSC', 'State PSC'],
      courses: ['UPSC CSE', 'State PCS', 'Interview Guidance', 'Test Series'],
      rating: 4.8,
      totalReviews: 2456,
      established: 1999,
      image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400',
      description: 'One of India\'s leading UPSC coaching institutes with comprehensive study material and experienced faculty. Known for producing top rankers consistently.',
      facilities: ['Library', 'AC Classrooms', 'Online Classes', 'Test Series', 'Interview Prep', 'Hostel'],
      feeRange: { min: 100000, max: 150000 },
      batchSize: '50-60 students',
      successRate: 35,
      topRankers: 150,
      verified: true
    },
    {
      id: 'c2',
      name: 'KGS Institute',
      city: 'Patna',
      state: 'Bihar',
      address: 'Boring Road, Patna, Bihar 800001',
      phone: '+91 98765 00002',
      email: 'info@kgsinstitute.com',
      website: 'https://www.kgsinstitute.com',
      type: 'coaching',
      specialization: ['IAS/UPSC', 'BPSC', 'State PSC'],
      courses: ['UPSC CSE', 'BPSC', 'JPSC', 'Foundation Course'],
      rating: 4.7,
      totalReviews: 1890,
      established: 2005,
      image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=400',
      description: 'Premier coaching institute in Bihar for civil services preparation. Known for affordable quality education and strong results in BPSC exams.',
      facilities: ['Library', 'Study Hall', 'Online Classes', 'Mock Tests', 'Current Affairs'],
      feeRange: { min: 60000, max: 90000 },
      batchSize: '40-50 students',
      successRate: 28,
      topRankers: 85,
      verified: true
    },
    {
      id: 'c3',
      name: 'Allen Career Institute',
      city: 'Kota',
      state: 'Rajasthan',
      address: 'Indra Vihar, Kota, Rajasthan 324005',
      phone: '+91 98765 00003',
      email: 'info@allen.ac.in',
      website: 'https://www.allen.ac.in',
      type: 'coaching',
      specialization: ['IIT-JEE', 'NEET'],
      courses: ['JEE Main', 'JEE Advanced', 'NEET-UG', 'Foundation', 'Dropper Batch'],
      rating: 4.9,
      totalReviews: 15678,
      established: 1988,
      image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=400',
      description: 'India\'s largest coaching institute for JEE and NEET preparation. Consistently producing top ranks including AIR 1 in multiple years.',
      facilities: ['Hostels', 'AC Classrooms', 'Library', 'Labs', 'Medical Facility', 'Sports'],
      feeRange: { min: 150000, max: 250000 },
      batchSize: '100-150 students',
      successRate: 45,
      topRankers: 500,
      verified: true
    },
    {
      id: 'c4',
      name: 'Vajiram & Ravi',
      city: 'Delhi',
      state: 'Delhi',
      address: 'Old Rajinder Nagar, New Delhi 110060',
      phone: '+91 98765 00004',
      email: 'info@vajiramandravi.com',
      website: 'https://www.vajiramandravi.com',
      type: 'coaching',
      specialization: ['IAS/UPSC'],
      courses: ['UPSC CSE', 'Interview Guidance', 'Optional Subjects', 'Test Series'],
      rating: 4.8,
      totalReviews: 3245,
      established: 1976,
      image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400',
      description: 'One of the oldest and most reputed UPSC coaching institutes in India. Known for excellent GS and optional subject preparation.',
      facilities: ['Library', 'AC Classrooms', 'Study Material', 'Test Series', 'Interview Prep'],
      feeRange: { min: 120000, max: 180000 },
      batchSize: '80-100 students',
      successRate: 40,
      topRankers: 200,
      verified: true
    },
    {
      id: 'c5',
      name: 'Resonance',
      city: 'Kota',
      state: 'Rajasthan',
      address: 'CG Tower, Kota, Rajasthan 324005',
      phone: '+91 98765 00005',
      email: 'info@resonance.ac.in',
      website: 'https://www.resonance.ac.in',
      type: 'coaching',
      specialization: ['IIT-JEE', 'NEET', 'Foundation'],
      courses: ['JEE Main', 'JEE Advanced', 'NEET', 'Pre-Foundation', 'KVPY', 'Olympiads'],
      rating: 4.7,
      totalReviews: 8956,
      established: 2001,
      image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400',
      description: 'Leading coaching for engineering and medical entrance exams with strong focus on fundamentals and concept clarity.',
      facilities: ['Hostels', 'AC Classrooms', 'Labs', 'Library', 'Recreation', 'Medical'],
      feeRange: { min: 130000, max: 200000 },
      batchSize: '80-100 students',
      successRate: 38,
      topRankers: 350,
      verified: true
    },
    {
      id: 'c6',
      name: 'Aakash Institute',
      city: 'Delhi',
      state: 'Delhi',
      address: 'Aakash Tower, Dwarka, New Delhi 110077',
      phone: '+91 98765 00006',
      email: 'info@aakash.ac.in',
      website: 'https://www.aakash.ac.in',
      type: 'coaching',
      specialization: ['NEET', 'IIT-JEE', 'Foundation'],
      courses: ['NEET-UG', 'JEE Main', 'JEE Advanced', 'Foundation', 'Olympiads'],
      rating: 4.6,
      totalReviews: 12456,
      established: 1988,
      image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=400',
      description: 'Pan-India presence with 200+ centers. Strong focus on NEET preparation with comprehensive study material.',
      facilities: ['Digital Classes', 'Test Series', 'Mobile App', 'Study Material', 'Doubt Sessions'],
      feeRange: { min: 100000, max: 180000 },
      batchSize: '60-80 students',
      successRate: 32,
      topRankers: 400,
      verified: true
    },
    {
      id: 'c7',
      name: 'Career Launcher',
      city: 'Mumbai',
      state: 'Maharashtra',
      address: 'Andheri West, Mumbai 400053',
      phone: '+91 98765 00007',
      email: 'info@careerlauncher.com',
      website: 'https://www.careerlauncher.com',
      type: 'coaching',
      specialization: ['CAT/MBA', 'Banking', 'CLAT'],
      courses: ['CAT', 'XAT', 'SNAP', 'Bank PO', 'SSC CGL', 'CLAT'],
      rating: 4.5,
      totalReviews: 5678,
      established: 1995,
      image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400',
      description: 'Premier coaching for MBA entrance exams and competitive exams. Known for innovative teaching methods.',
      facilities: ['Online Classes', 'Test Series', 'GD/PI Prep', 'Study Material', 'Mentorship'],
      feeRange: { min: 40000, max: 80000 },
      batchSize: '30-40 students',
      successRate: 35,
      topRankers: 120,
      verified: true
    },
    {
      id: 'c8',
      name: 'TIME Institute',
      city: 'Hyderabad',
      state: 'Telangana',
      address: 'Ameerpet, Hyderabad 500016',
      phone: '+91 98765 00008',
      email: 'info@time4education.com',
      website: 'https://www.time4education.com',
      type: 'coaching',
      specialization: ['CAT/MBA', 'Banking', 'GATE'],
      courses: ['CAT', 'Bank PO', 'GATE', 'GRE', 'GMAT', 'SSC'],
      rating: 4.6,
      totalReviews: 7890,
      established: 1992,
      image: 'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?w=400',
      description: 'One of India\'s largest test-prep organizations with presence across 200+ cities.',
      facilities: ['Online Platform', 'Test Series', 'Study Material', 'Mobile App', 'Doubt Support'],
      feeRange: { min: 35000, max: 70000 },
      batchSize: '40-50 students',
      successRate: 30,
      topRankers: 180,
      verified: true
    },
    {
      id: 'c9',
      name: 'Shri Ram Classes',
      city: 'Patna',
      state: 'Bihar',
      address: 'SP Verma Road, Patna 800001',
      phone: '+91 98765 00009',
      email: 'info@shriramclasses.com',
      type: 'tuition',
      specialization: ['Board Exams', 'Foundation', 'IIT-JEE'],
      courses: ['Class 9-10', 'Class 11-12', 'JEE Foundation', 'Board Prep'],
      rating: 4.4,
      totalReviews: 1234,
      established: 2010,
      image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=400',
      description: 'Quality tuition classes for school students with focus on board exams and competitive exam preparation.',
      facilities: ['Small Batches', 'Doubt Sessions', 'Regular Tests', 'Parent Meetings'],
      feeRange: { min: 15000, max: 40000 },
      batchSize: '20-25 students',
      verified: true
    },
    {
      id: 'c10',
      name: 'Chanakya IAS Academy',
      city: 'Delhi',
      state: 'Delhi',
      address: 'Mukherjee Nagar, New Delhi 110009',
      phone: '+91 98765 00010',
      email: 'info@chanakyaiasacademy.com',
      website: 'https://www.chanakyaiasacademy.com',
      type: 'academy',
      specialization: ['IAS/UPSC', 'State PSC'],
      courses: ['UPSC CSE', 'Delhi PSC', 'State PCS', 'Essay Writing'],
      rating: 4.5,
      totalReviews: 2345,
      established: 1993,
      image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400',
      description: 'Well-established IAS coaching with focus on answer writing and interview preparation.',
      facilities: ['Library', 'AC Classrooms', 'Test Series', 'Interview Guidance', 'Current Affairs'],
      feeRange: { min: 80000, max: 130000 },
      batchSize: '60-70 students',
      successRate: 25,
      topRankers: 100,
      verified: true
    },
    {
      id: 'c11',
      name: 'Physics Wallah',
      city: 'Gurgaon',
      state: 'Haryana',
      address: 'Sector 44, Gurgaon, Haryana 122003',
      phone: '+91 98765 00011',
      email: 'info@physicswallah.com',
      website: 'https://www.pw.live',
      type: 'coaching',
      specialization: ['IIT-JEE', 'NEET', 'Foundation'],
      courses: ['JEE Main', 'JEE Advanced', 'NEET', 'Foundation', 'Board Prep'],
      rating: 4.8,
      totalReviews: 25000,
      established: 2020,
      image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400',
      description: 'Revolutionary edtech company providing affordable quality education for JEE and NEET at minimal cost.',
      facilities: ['Online Classes', 'Offline Centers', 'Mobile App', 'Doubt Resolution', 'Test Series'],
      feeRange: { min: 5000, max: 50000 },
      batchSize: 'Online: Unlimited, Offline: 100-150',
      successRate: 30,
      topRankers: 200,
      verified: true
    },
    {
      id: 'c12',
      name: 'Super 30',
      city: 'Patna',
      state: 'Bihar',
      address: 'Kumhrar, Patna, Bihar 800020',
      phone: '+91 98765 00012',
      email: 'info@super30.org',
      type: 'academy',
      specialization: ['IIT-JEE'],
      courses: ['JEE Advanced', 'JEE Main'],
      rating: 4.9,
      totalReviews: 5000,
      established: 2002,
      image: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=400',
      description: 'Free IIT coaching for underprivileged students by mathematician Anand Kumar. Legendary success rate.',
      facilities: ['Free Coaching', 'Free Stay', 'Free Food', 'Mentorship'],
      feeRange: { min: 0, max: 0 },
      batchSize: '30 students',
      successRate: 95,
      topRankers: 450,
      verified: true
    }
  ];

  useEffect(() => {
    fetchTeachers();
  }, [selectedCity, selectedSubject, selectedMode]);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('type', 'teacher');
      if (selectedCity) params.append('city', selectedCity);
      if (selectedSubject) params.append('subject', selectedSubject);
      if (selectedMode) params.append('teaching_mode', selectedMode);

      const response = await axios.get(`http://localhost:3003/api/v1/teachers?${params.toString()}`);
      setTeachers(response.data.data.teachers || []);
    } catch (error) {
      console.error('Error fetching teachers:', error);
      // Set demo data if API fails
      setTeachers(demoTeachers);
    } finally {
      setLoading(false);
    }
  };

  const demoTeachers: Teacher[] = [
    {
      id: '1',
      name: 'Dr. Rajesh Kumar',
      email: 'rajesh@example.com',
      phone: '+91 98765 43210',
      city: 'Delhi',
      state: 'Delhi',
      subjects: JSON.stringify(['Mathematics', 'Physics']),
      grades: JSON.stringify(['Class 11', 'Class 12']),
      qualifications: 'PhD Mathematics, IIT Delhi',
      experience_years: 15,
      rating: 4.9,
      total_reviews: 234,
      bio: 'Passionate about making complex concepts simple. Specialized in JEE and board exam preparation.',
      profile_image: 'https://randomuser.me/api/portraits/men/1.jpg',
      availability: JSON.stringify({ days: ['Mon', 'Wed', 'Fri'], time: '4PM-8PM' }),
      fee_range_min: 800,
      fee_range_max: 1500,
      teaching_mode: 'both',
      verified: true
    },
    {
      id: '2',
      name: 'Mrs. Priya Sharma',
      email: 'priya@example.com',
      phone: '+91 98765 43211',
      city: 'Mumbai',
      state: 'Maharashtra',
      subjects: JSON.stringify(['English', 'Hindi']),
      grades: JSON.stringify(['Class 6', 'Class 7', 'Class 8']),
      qualifications: 'MA English Literature',
      experience_years: 10,
      rating: 4.8,
      total_reviews: 189,
      bio: 'Expert in language skills development with a focus on communication and creative writing.',
      profile_image: 'https://randomuser.me/api/portraits/women/2.jpg',
      availability: JSON.stringify({ days: ['Tue', 'Thu', 'Sat'], time: '10AM-2PM' }),
      fee_range_min: 500,
      fee_range_max: 1000,
      teaching_mode: 'online',
      verified: true
    },
    {
      id: '3',
      name: 'Mr. Arun Patel',
      email: 'arun@example.com',
      phone: '+91 98765 43212',
      city: 'Bangalore',
      state: 'Karnataka',
      subjects: JSON.stringify(['Chemistry', 'Biology']),
      grades: JSON.stringify(['Class 9', 'Class 10', 'Class 11', 'Class 12']),
      qualifications: 'MSc Chemistry, B.Ed',
      experience_years: 12,
      rating: 4.7,
      total_reviews: 156,
      bio: 'Making science fun and accessible. Specialized in NEET and board preparation.',
      profile_image: 'https://randomuser.me/api/portraits/men/3.jpg',
      availability: JSON.stringify({ days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], time: '5PM-9PM' }),
      fee_range_min: 600,
      fee_range_max: 1200,
      teaching_mode: 'both',
      verified: true
    }
  ];

  const parseJSON = (str: string) => {
    try {
      return JSON.parse(str);
    } catch {
      return [];
    }
  };

  const filteredTeachers = teachers.filter(teacher => 
    teacher.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    parseJSON(teacher.subjects).some((s: string) => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Filter coaching institutes
  const filteredInstitutes = coachingInstitutes.filter(institute => {
    const matchesSearch = !coachingSearchQuery ||
      institute.name.toLowerCase().includes(coachingSearchQuery.toLowerCase()) ||
      institute.city.toLowerCase().includes(coachingSearchQuery.toLowerCase()) ||
      institute.specialization.some(s => s.toLowerCase().includes(coachingSearchQuery.toLowerCase()));
    
    const matchesCity = !selectedCoachingCity || institute.city === selectedCoachingCity;
    const matchesSpecialization = !selectedSpecialization || 
      institute.specialization.includes(selectedSpecialization);
    const matchesType = !selectedCoachingType || institute.type === selectedCoachingType;

    return matchesSearch && matchesCity && matchesSpecialization && matchesType;
  });

  const clearFilters = () => {
    setSelectedCity('');
    setSelectedSubject('');
    setSelectedMode('');
    setSearchQuery('');
  };

  const clearCoachingFilters = () => {
    setCoachingSearchQuery('');
    setSelectedCoachingCity('');
    setSelectedSpecialization('');
    setSelectedCoachingType('');
  };

  const toggleSaveInstitute = (id: string) => {
    setSavedInstitutes(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const formatFee = (min: number, max: number) => {
    if (min === 0 && max === 0) return 'Free';
    if (min >= 100000) return `₹${(min / 100000).toFixed(1)}L - ₹${(max / 100000).toFixed(1)}L`;
    return `₹${(min / 1000).toFixed(0)}K - ₹${(max / 1000).toFixed(0)}K`;
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-blue-800 py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center text-white"
          >
            {/* Tab Switcher */}
            <div className="flex justify-center gap-4 mb-6">
              <button
                onClick={() => setActiveTab('teachers')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'teachers'
                    ? 'bg-white text-primary-600 shadow-lg'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                <GraduationCap className="w-5 h-5" />
                Find Teachers
              </button>
              <button
                onClick={() => setActiveTab('coaching')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'coaching'
                    ? 'bg-white text-primary-600 shadow-lg'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                <Building2 className="w-5 h-5" />
                Coaching & Tuitions
                {savedInstitutes.length > 0 && (
                  <span className="ml-1 bg-pink-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {savedInstitutes.length}
                  </span>
                )}
              </button>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              {activeTab === 'teachers' ? 'Find Your Perfect Teacher' : 'Find Top Coaching Institutes'}
            </h1>
            <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
              {activeTab === 'teachers' 
                ? 'Connect with expert educators who can help you excel in your studies'
                : 'Discover the best coaching centers, tuitions & academies near you'}
            </p>

            {/* Search Bar - Teachers */}
            {activeTab === 'teachers' && (
              <div className="max-w-3xl mx-auto">
                <div className="bg-white rounded-2xl p-2 shadow-xl flex flex-col md:flex-row gap-2">
                  <div className="flex-1 flex items-center gap-3 px-4">
                    <Search className="w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by name or subject..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full py-3 outline-none text-gray-700"
                    />
                  </div>
                  <div className="flex items-center gap-2 px-4 border-t md:border-t-0 md:border-l border-gray-200">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="py-3 outline-none text-gray-700 bg-transparent cursor-pointer"
                      aria-label="Select City"
                    >
                      <option value="">All Cities</option>
                      {cities.map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={fetchTeachers}
                    className="btn-primary m-1"
                  >
                    Search
                  </button>
                </div>
              </div>
            )}

            {/* Search Bar - Coaching */}
            {activeTab === 'coaching' && (
              <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-2xl p-2 shadow-xl flex flex-col md:flex-row gap-2">
                  <div className="flex-1 flex items-center gap-3 px-4">
                    <Search className="w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search coaching by name or city (e.g., Drishti IAS, Allen Kota...)"
                      value={coachingSearchQuery}
                      onChange={(e) => setCoachingSearchQuery(e.target.value)}
                      className="w-full py-3 outline-none text-gray-700"
                    />
                  </div>
                  <div className="flex items-center gap-2 px-4 border-t md:border-t-0 md:border-l border-gray-200">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <select
                      value={selectedCoachingCity}
                      onChange={(e) => setSelectedCoachingCity(e.target.value)}
                      className="py-3 outline-none text-gray-700 bg-transparent cursor-pointer"
                      aria-label="Select Coaching City"
                    >
                      <option value="">All Cities</option>
                      {cities.map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 px-4 border-t md:border-t-0 md:border-l border-gray-200">
                    <BookOpen className="w-5 h-5 text-gray-400" />
                    <select
                      value={selectedSpecialization}
                      onChange={(e) => setSelectedSpecialization(e.target.value)}
                      className="py-3 outline-none text-gray-700 bg-transparent cursor-pointer"
                      aria-label="Select Specialization"
                    >
                      <option value="">All Exams</option>
                      {coachingSpecializations.map(spec => (
                        <option key={spec} value={spec}>{spec}</option>
                      ))}
                    </select>
                  </div>
                  <button className="btn-primary m-1">
                    Search
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="bg-white border-b py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {(activeTab === 'teachers' ? [
              { value: `${filteredTeachers.length}+`, label: 'Teachers Found', icon: GraduationCap },
              { value: '50+', label: 'Subjects', icon: BookOpen },
              { value: '15+', label: 'Cities', icon: MapPin },
              { value: '4.5+', label: 'Avg Rating', icon: Star }
            ] : [
              { value: `${filteredInstitutes.length}+`, label: 'Institutes Found', icon: Building2 },
              { value: '12+', label: 'Exam Categories', icon: Award },
              { value: '15+', label: 'Cities', icon: MapPin },
              { value: `${savedInstitutes.length}`, label: 'Saved', icon: Bookmark }
            ]).map((stat, index) => (
              <div key={index} className="flex items-center justify-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-primary-600" />
                </div>
                <div className="text-left">
                  <div className="text-xl font-bold text-gray-800">{stat.value}</div>
                  <div className="text-xs text-gray-500">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filters & Results */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar - Teachers */}
            {activeTab === 'teachers' && (
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className={`lg:w-72 ${showFilters ? 'block' : 'hidden lg:block'}`}
              >
              <div className="bg-white rounded-2xl shadow-soft p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <Filter className="w-5 h-5" />
                    Filters
                  </h3>
                  <button
                    onClick={clearFilters}
                    className="text-sm text-primary-600 hover:underline"
                  >
                    Clear All
                  </button>
                </div>

                {/* Subject Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Subject</label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="input-field"
                    aria-label="Subject"
                  >
                    <option value="">All Subjects</option>
                    {subjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                </div>

                {/* Teaching Mode Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Teaching Mode</label>
                  <div className="space-y-2">
                    {modes.map(mode => (
                      <label key={mode.value} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="mode"
                          value={mode.value}
                          checked={selectedMode === mode.value}
                          onChange={(e) => setSelectedMode(e.target.value)}
                          className="w-4 h-4 text-primary-600"
                        />
                        <span className="text-gray-700">{mode.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="pt-6 border-t border-gray-100">
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Users className="w-5 h-5 text-primary-500" />
                    <span>{filteredTeachers.length} teachers found</span>
                  </div>
                </div>
              </div>
              </motion.aside>
            )}

            {/* Filters Sidebar - Coaching */}
            {activeTab === 'coaching' && (
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className={`lg:w-72 ${showFilters ? 'block' : 'hidden lg:block'}`}
              >
                <div className="bg-white rounded-2xl shadow-soft p-6 sticky top-24">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                      <Filter className="w-5 h-5" />
                      Filters
                    </h3>
                    <button
                      onClick={clearCoachingFilters}
                      className="text-sm text-primary-600 hover:underline"
                    >
                      Clear All
                    </button>
                  </div>

                  {/* Institute Type */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">Institute Type</label>
                    <select
                      value={selectedCoachingType}
                      onChange={(e) => setSelectedCoachingType(e.target.value)}
                      className="input-field"
                      aria-label="Institute Type"
                    >
                      {coachingTypes.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Specialization */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">Exam/Course</label>
                    <select
                      value={selectedSpecialization}
                      onChange={(e) => setSelectedSpecialization(e.target.value)}
                      className="input-field"
                      aria-label="Exam/Course"
                    >
                      <option value="">All Exams</option>
                      {coachingSpecializations.map(spec => (
                        <option key={spec} value={spec}>{spec}</option>
                      ))}
                    </select>
                  </div>

                  {/* Popular Cities */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">Popular Cities</label>
                    <div className="flex flex-wrap gap-2">
                      {['Kota', 'Delhi', 'Patna', 'Gurgaon', 'Hyderabad'].map(city => (
                        <button
                          key={city}
                          onClick={() => setSelectedCoachingCity(selectedCoachingCity === city ? '' : city)}
                          className={`px-3 py-1 rounded-full text-sm transition-all ${
                            selectedCoachingCity === city
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {city}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="pt-6 border-t border-gray-100">
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <Building2 className="w-5 h-5 text-primary-500" />
                      <span>{filteredInstitutes.length} institutes found</span>
                    </div>
                  </div>
                </div>
              </motion.aside>
            )}

            {/* Results Grid - Teachers */}
            {activeTab === 'teachers' && (
              <div className="flex-1">
                {/* Mobile Filter Toggle */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden w-full mb-4 btn-secondary flex items-center justify-center gap-2"
                >
                  <Filter className="w-5 h-5" />
                  {showFilters ? 'Hide Filters' : 'Show Filters'}
                </button>

                {loading ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="loader"></div>
                  </div>
                ) : filteredTeachers.length === 0 ? (
                  <div className="text-center py-20">
                    <GraduationCap className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No teachers found</h3>
                    <p className="text-gray-500">Try adjusting your search or filters</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-6">
                    {filteredTeachers.map((teacher, index) => (
                      <motion.div
                        key={teacher.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="card-hover"
                        onClick={() => setSelectedTeacher(teacher)}
                      >
                        <div className="flex gap-4">
                          <img
                            src={teacher.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.name)}&background=3b82f6&color=fff`}
                            alt={teacher.name}
                            className="w-20 h-20 rounded-xl object-cover"
                          />
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                                  {teacher.name}
                                  {teacher.verified && (
                                    <CheckCircle className="w-4 h-4 text-blue-500" />
                                  )}
                                </h3>
                                <p className="text-sm text-gray-500">{teacher.qualifications}</p>
                              </div>
                              <button className="p-2 hover:bg-gray-100 rounded-full transition-colors" title="Add to favorites">
                                <Heart className="w-5 h-5 text-gray-400 hover:text-red-500" />
                              </button>
                            </div>
                            
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                              <span className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                {teacher.rating} ({teacher.total_reviews})
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {teacher.city}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {parseJSON(teacher.subjects).slice(0, 3).map((subject: string) => (
                            <span
                              key={subject}
                              className="px-3 py-1 bg-primary-50 text-primary-700 text-sm rounded-full"
                            >
                              {subject}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {teacher.experience_years} yrs exp
                            </span>
                            <span className="flex items-center gap-1">
                              {teacher.teaching_mode === 'online' ? (
                                <Video className="w-4 h-4" />
                              ) : teacher.teaching_mode === 'offline' ? (
                                <Users className="w-4 h-4" />
                              ) : (
                                <BookOpen className="w-4 h-4" />
                              )}
                              {teacher.teaching_mode === 'both' ? 'Online & Offline' : teacher.teaching_mode}
                            </span>
                          </div>
                          <div className="text-primary-600 font-semibold flex items-center">
                            <IndianRupee className="w-4 h-4" />
                            {teacher.fee_range_min}-{teacher.fee_range_max}/hr
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Results Grid - Coaching Institutes */}
            {activeTab === 'coaching' && (
              <div className="flex-1">
                {/* Mobile Filter Toggle */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden w-full mb-4 btn-secondary flex items-center justify-center gap-2"
                >
                  <Filter className="w-5 h-5" />
                  {showFilters ? 'Hide Filters' : 'Show Filters'}
                </button>

                {filteredInstitutes.length === 0 ? (
                  <div className="text-center py-20">
                    <Building2 className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No institutes found</h3>
                    <p className="text-gray-500">Try adjusting your search or filters</p>
                  </div>
                ) : (
                  <div className="grid gap-6">
                    {filteredInstitutes.map((institute, index) => (
                      <motion.div
                        key={institute.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.05 }}
                        className="bg-white rounded-2xl shadow-soft overflow-hidden hover:shadow-xl transition-all cursor-pointer"
                        onClick={() => setSelectedInstitute(institute)}
                      >
                        <div className="flex flex-col md:flex-row">
                          {/* Image */}
                          <div className="md:w-64 h-48 md:h-auto relative">
                            <img
                              src={institute.image}
                              alt={institute.name}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-3 left-3">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                                institute.type === 'coaching'
                                  ? 'bg-blue-100 text-blue-700'
                                  : institute.type === 'tuition'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-purple-100 text-purple-700'
                              }`}>
                                {institute.type}
                              </span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSaveInstitute(institute.id);
                              }}
                              className="absolute top-3 right-3 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                              title={savedInstitutes.includes(institute.id) ? 'Remove from saved' : 'Save institute'}
                            >
                              <Bookmark className={`w-5 h-5 ${savedInstitutes.includes(institute.id) ? 'fill-primary-500 text-primary-500' : 'text-gray-400'}`} />
                            </button>
                          </div>

                          {/* Content */}
                          <div className="flex-1 p-6">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  {institute.verified && (
                                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded flex items-center gap-1">
                                      <CheckCircle className="w-3 h-3" /> Verified
                                    </span>
                                  )}
                                  {institute.successRate && (
                                    <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs font-medium rounded">
                                      {institute.successRate}% Success Rate
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-xl font-bold text-gray-800">{institute.name}</h3>
                                <p className="text-gray-500 flex items-center gap-1 mt-1">
                                  <MapPin className="w-4 h-4" />
                                  {institute.city}, {institute.state}
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="flex items-center gap-1 text-yellow-500">
                                  <Star className="w-5 h-5 fill-yellow-500" />
                                  <span className="font-bold text-gray-800">{institute.rating}</span>
                                </div>
                                <p className="text-xs text-gray-500">{institute.totalReviews.toLocaleString()} reviews</p>
                              </div>
                            </div>

                            <p className="text-gray-600 text-sm mb-4 line-clamp-2">{institute.description}</p>

                            {/* Specializations */}
                            <div className="flex flex-wrap gap-2 mb-4">
                              {institute.specialization.map(spec => (
                                <span key={spec} className="px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-full">
                                  {spec}
                                </span>
                              ))}
                            </div>

                            {/* Quick Info */}
                            <div className="flex flex-wrap gap-4 text-sm mb-4">
                              <div className="flex items-center gap-1 text-gray-600">
                                <Calendar className="w-4 h-4" />
                                Est. {institute.established}
                              </div>
                              <div className="flex items-center gap-1 text-gray-600">
                                <Users className="w-4 h-4" />
                                {institute.batchSize}
                              </div>
                              {institute.topRankers && (
                                <div className="flex items-center gap-1 text-gray-600">
                                  <Award className="w-4 h-4" />
                                  {institute.topRankers}+ Top Rankers
                                </div>
                              )}
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-4 border-t">
                              <div>
                                <p className="text-xs text-gray-500">Fee Range (per course)</p>
                                <p className="font-bold text-primary-600">
                                  {formatFee(institute.feeRange.min, institute.feeRange.max)}
                                </p>
                              </div>
                              <button 
                                onClick={() => setSelectedInstitute(institute)}
                                className="btn-primary text-sm py-2 px-4"
                              >
                                View Details
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Teacher Detail Modal */}
      {selectedTeacher && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex gap-4">
                  <img
                    src={selectedTeacher.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedTeacher.name)}&background=3b82f6&color=fff`}
                    alt={selectedTeacher.name}
                    className="w-24 h-24 rounded-xl object-cover"
                  />
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                      {selectedTeacher.name}
                      {selectedTeacher.verified && (
                        <CheckCircle className="w-5 h-5 text-blue-500" />
                      )}
                    </h2>
                    <p className="text-gray-600">{selectedTeacher.qualifications}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      <span className="font-semibold">{selectedTeacher.rating}</span>
                      <span className="text-gray-500">({selectedTeacher.total_reviews} reviews)</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTeacher(null)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  title="Close teacher details"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">About</h3>
                  <p className="text-gray-600">{selectedTeacher.bio}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="text-sm text-gray-500 mb-1">Experience</div>
                    <div className="font-semibold text-gray-800">{selectedTeacher.experience_years} Years</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="text-sm text-gray-500 mb-1">Location</div>
                    <div className="font-semibold text-gray-800">{selectedTeacher.city}, {selectedTeacher.state}</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="text-sm text-gray-500 mb-1">Teaching Mode</div>
                    <div className="font-semibold text-gray-800 capitalize">{selectedTeacher.teaching_mode}</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="text-sm text-gray-500 mb-1">Fee Range</div>
                    <div className="font-semibold text-gray-800">₹{selectedTeacher.fee_range_min} - ₹{selectedTeacher.fee_range_max}/hr</div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">Subjects</h3>
                  <div className="flex flex-wrap gap-2">
                    {parseJSON(selectedTeacher.subjects).map((subject: string) => (
                      <span key={subject} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full">
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t">
                  <a
                    href={`tel:${selectedTeacher.phone}`}
                    className="flex-1 btn-primary flex items-center justify-center gap-2"
                  >
                    <Phone className="w-5 h-5" />
                    Call Now
                  </a>
                  <a
                    href={`mailto:${selectedTeacher.email}`}
                    className="flex-1 btn-secondary flex items-center justify-center gap-2"
                  >
                    <Mail className="w-5 h-5" />
                    Send Email
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Coaching Institute Detail Modal */}
      {selectedInstitute && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header Image */}
            <div className="relative h-48 bg-gradient-to-r from-primary-600 to-blue-600">
              <img
                src={selectedInstitute.image}
                alt={selectedInstitute.name}
                className="w-full h-full object-cover opacity-30"
              />
              <div className="absolute inset-0 flex items-end p-6">
                <div className="text-white">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                      selectedInstitute.type === 'coaching'
                        ? 'bg-blue-500'
                        : selectedInstitute.type === 'tuition'
                        ? 'bg-green-500'
                        : 'bg-purple-500'
                    }`}>
                      {selectedInstitute.type}
                    </span>
                    {selectedInstitute.verified && (
                      <span className="flex items-center gap-1 px-2 py-1 bg-green-500 text-white text-xs font-medium rounded-full">
                        <CheckCircle className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>
                  <h2 className="text-3xl font-bold">{selectedInstitute.name}</h2>
                  <p className="flex items-center gap-1 mt-1">
                    <MapPin className="w-4 h-4" />
                    {selectedInstitute.address || `${selectedInstitute.city}, ${selectedInstitute.state}`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedInstitute(null)}
                className="absolute top-4 right-4 w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
                title="Close modal"
              >
                <X className="w-6 h-6 text-white" />
              </button>
              <button
                onClick={() => toggleSaveInstitute(selectedInstitute.id)}
                className="absolute top-4 right-16 w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
                title={savedInstitutes.includes(selectedInstitute.id) ? 'Remove from saved' : 'Save institute'}
              >
                <Bookmark className={`w-5 h-5 ${savedInstitutes.includes(selectedInstitute.id) ? 'fill-white text-white' : 'text-white'}`} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Stats Row */}
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-center gap-1 text-yellow-500 mb-1">
                    <Star className="w-5 h-5 fill-yellow-500" />
                    <span className="text-xl font-bold text-gray-800">{selectedInstitute.rating}</span>
                  </div>
                  <p className="text-xs text-gray-500">{selectedInstitute.totalReviews.toLocaleString()} reviews</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-center gap-1 text-primary-600 mb-1">
                    <Calendar className="w-5 h-5" />
                    <span className="text-xl font-bold text-gray-800">{new Date().getFullYear() - selectedInstitute.established}</span>
                  </div>
                  <p className="text-xs text-gray-500">Years Old</p>
                </div>
                {selectedInstitute.successRate && (
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center justify-center gap-1 text-green-600 mb-1">
                      <TrendingUp className="w-5 h-5" />
                      <span className="text-xl font-bold text-gray-800">{selectedInstitute.successRate}%</span>
                    </div>
                    <p className="text-xs text-gray-500">Success Rate</p>
                  </div>
                )}
                {selectedInstitute.topRankers && (
                  <div className="text-center p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center justify-center gap-1 text-purple-600 mb-1">
                      <Award className="w-5 h-5" />
                      <span className="text-xl font-bold text-gray-800">{selectedInstitute.topRankers}+</span>
                    </div>
                    <p className="text-xs text-gray-500">Top Rankers</p>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">About</h3>
                <p className="text-gray-600">{selectedInstitute.description}</p>
              </div>

              {/* Specializations */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Specializations</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedInstitute.specialization.map(spec => (
                    <span key={spec} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              {/* Courses Offered */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Courses Offered</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedInstitute.courses.map(course => (
                    <span key={course} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm">
                      {course}
                    </span>
                  ))}
                </div>
              </div>

              {/* Facilities */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Facilities</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {selectedInstitute.facilities.map(facility => (
                    <div key={facility} className="flex items-center gap-2 text-gray-600">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">{facility}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fee & Batch Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="text-sm text-gray-500 mb-1">Fee Range</h4>
                  <p className="text-xl font-bold text-primary-600">
                    {formatFee(selectedInstitute.feeRange.min, selectedInstitute.feeRange.max)}
                  </p>
                  <p className="text-xs text-gray-400">Per course/year</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="text-sm text-gray-500 mb-1">Batch Size</h4>
                  <p className="text-lg font-semibold text-gray-800">{selectedInstitute.batchSize}</p>
                  <p className="text-xs text-gray-400">Students per batch</p>
                </div>
              </div>

              {/* Contact Actions */}
              <div className="flex gap-3 pt-4 border-t">
                <a
                  href={`tel:${selectedInstitute.phone}`}
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  <Phone className="w-5 h-5" />
                  Call Now
                </a>
                <a
                  href={`mailto:${selectedInstitute.email}`}
                  className="flex-1 btn-secondary flex items-center justify-center gap-2"
                >
                  <Mail className="w-5 h-5" />
                  Email
                </a>
                {selectedInstitute.website && (
                  <a
                    href={selectedInstitute.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 border border-gray-300 rounded-xl py-3 flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
                  >
                    <ExternalLink className="w-5 h-5" />
                    Website
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default TeacherSearchPage;
