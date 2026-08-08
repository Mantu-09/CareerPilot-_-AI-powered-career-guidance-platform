import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  GraduationCap,
  MapPin,
  X,
  Save,
  ChevronDown,
  ChevronUp,
  Star,
  CheckCircle,
  BookOpen,
  TrendingUp,
  Award,
  Building2,
  Globe,
  Phone,
  Mail,
  DollarSign,
  Briefcase,
  Home,
  ThumbsUp,
  ThumbsDown,
  RefreshCw
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl';

// Types
interface College {
  id: string;
  name: string;
  slug: string;
  shortName?: string;
  type: 'university' | 'college' | 'iit' | 'iim' | 'nit' | 'iiit' | 'medical' | 'law' | 'arts' | 'deemed' | 'autonomous' | 'private';
  category: 'engineering' | 'medical' | 'management' | 'law' | 'arts' | 'science' | 'commerce' | 'pharmacy' | 'architecture' | 'design' | 'hospitality' | 'agriculture' | 'education' | 'other';
  affiliation?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode?: string;
  email?: string;
  phone?: string;
  website?: string;
  description: string;
  shortDescription?: string;
  vision?: string;
  mission?: string;
  logo?: string;
  coverImage?: string;
  establishedYear?: number;
  approvalBody?: string;
  accreditations?: string[];
  affiliatedTo?: string;
  nirfRanking?: number;
  nirfCategory?: string;
  nirfYear?: number;
  totalStudents?: number;
  totalFaculty?: number;
  campusSizeAcres?: number;
  numberOfDepartments?: number;
  numberOfCourses?: number;
  entranceExams?: string[];
  applicationFee?: number;
  averageFees?: number;
  feesRange?: string;
  scholarshipsAvailable: boolean;
  placementPercentage?: number;
  averagePackage?: number;
  highestPackage?: number;
  topRecruiters?: string[];
  hostelAvailable: boolean;
  wifiAvailable: boolean;
  libraryBooks?: number;
  sportsAvailable: boolean;
  overallRating: number;
  totalReviews: number;
  isActive: boolean;
  isFeatured: boolean;
  isVerified: boolean;
  createdAt: string;
}

interface CollegeCourse {
  id: string;
  collegeId: string;
  name: string;
  shortName?: string;
  department: string;
  level: 'undergraduate' | 'postgraduate' | 'diploma' | 'doctorate' | 'certificate';
  duration: string;
  durationMonths: number;
  eligibility?: string;
  entranceExam?: string;
  totalSeats?: number;
  totalFees?: number;
  placementPercentage?: number;
  averagePackage?: number;
  isActive: boolean;
  collegeName?: string;
}

interface CollegeReview {
  id: string;
  collegeId: string;
  userId: string;
  title: string;
  review: string;
  overallRating: number;
  academicsRating?: number;
  facultyRating?: number;
  infrastructureRating?: number;
  placementsRating?: number;
  campusLifeRating?: number;
  pros?: string[];
  cons?: string[];
  isApproved: boolean;
  isVerified: boolean;
  helpfulCount: number;
  createdAt: string;
  collegeName?: string;
  userName?: string;
}

interface CollegeStats {
  overview: {
    totalColleges: number;
    activeColleges: number;
    featuredColleges: number;
    verifiedColleges: number;
    totalCourses: number;
    totalReviews: number;
    pendingReviews: number;
    averageRating: number;
  };
  collegesByType: { type: string; count: number }[];
  collegesByCategory: { category: string; count: number }[];
  collegesByState: { state: string; count: number }[];
  topRatedColleges: { name: string; rating: number }[];
}

// Constants
const COLLEGE_TYPES = [
  { value: 'university', label: 'University' },
  { value: 'college', label: 'College' },
  { value: 'iit', label: 'IIT' },
  { value: 'iim', label: 'IIM' },
  { value: 'nit', label: 'NIT' },
  { value: 'iiit', label: 'IIIT' },
  { value: 'medical', label: 'Medical' },
  { value: 'law', label: 'Law' },
  { value: 'arts', label: 'Arts' },
  { value: 'deemed', label: 'Deemed University' },
  { value: 'autonomous', label: 'Autonomous' },
  { value: 'private', label: 'Private' }
];

const COLLEGE_CATEGORIES = [
  { value: 'engineering', label: 'Engineering' },
  { value: 'medical', label: 'Medical' },
  { value: 'management', label: 'Management' },
  { value: 'law', label: 'Law' },
  { value: 'arts', label: 'Arts' },
  { value: 'science', label: 'Science' },
  { value: 'commerce', label: 'Commerce' },
  { value: 'pharmacy', label: 'Pharmacy' },
  { value: 'architecture', label: 'Architecture' },
  { value: 'design', label: 'Design' },
  { value: 'hospitality', label: 'Hospitality' },
  { value: 'agriculture', label: 'Agriculture' },
  { value: 'education', label: 'Education' },
  { value: 'other', label: 'Other' }
];

const COURSE_LEVELS = [
  { value: 'undergraduate', label: 'Undergraduate' },
  { value: 'postgraduate', label: 'Postgraduate' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'doctorate', label: 'Doctorate' },
  { value: 'certificate', label: 'Certificate' }
];

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal'
];

const CollegeManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'colleges' | 'courses' | 'reviews' | 'stats'>('colleges');
  const [colleges, setColleges] = useState<College[]>([]);
  const [courses, setCourses] = useState<CollegeCourse[]>([]);
  const [reviews, setReviews] = useState<CollegeReview[]>([]);
  const [stats, setStats] = useState<CollegeStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedCollege, setSelectedCollege] = useState<College | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<CollegeCourse | null>(null);
  const [selectedReview, setSelectedReview] = useState<CollegeReview | null>(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterState, setFilterState] = useState<string>('');
  const [expandedSections, setExpandedSections] = useState<string[]>(['basic', 'location', 'details']);
  const [courseModalMode, setCourseModalMode] = useState<'create' | 'edit'>('create');

  // College form state
  const [formData, setFormData] = useState<Partial<College>>({
    name: '',
    type: 'college',
    category: 'engineering',
    address: '',
    city: '',
    state: '',
    country: 'India',
    description: '',
    isActive: true,
    isFeatured: false,
    isVerified: false,
    hostelAvailable: false,
    wifiAvailable: false,
    sportsAvailable: false,
    scholarshipsAvailable: false
  });

  // Course form state
  const [courseFormData, setCourseFormData] = useState<Partial<CollegeCourse>>({
    name: '',
    department: '',
    level: 'undergraduate',
    duration: '4 Years',
    durationMonths: 48,
    isActive: true
  });

  // Temp inputs for array fields
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [tempInputs, setTempInputs] = useState({
    accreditations: '',
    entranceExams: '',
    topRecruiters: ''
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      if (activeTab === 'colleges') {
        const response = await fetch(`${API_BASE_URL}/api/v1/colleges/admin/all`, { headers });
        const data = await response.json();
        if (data.success) {
          setColleges(data.data.colleges);
        }
      } else if (activeTab === 'courses') {
        // Fetch all courses from all colleges
        const collegesRes = await fetch(`${API_BASE_URL}/api/v1/colleges/admin/all`, { headers });
        const collegesData = await collegesRes.json();
        if (collegesData.success) {
          const allCourses: CollegeCourse[] = [];
          for (const college of collegesData.data.colleges) {
            const coursesRes = await fetch(`${API_BASE_URL}/api/v1/colleges/admin/${college.id}/courses`, { headers });
            const coursesData = await coursesRes.json();
            if (coursesData.success && coursesData.data.courses) {
              const coursesWithCollegeName = coursesData.data.courses.map((c: CollegeCourse) => ({
                ...c,
                collegeName: college.name
              }));
              allCourses.push(...coursesWithCollegeName);
            }
          }
          setCourses(allCourses);
        }
      } else if (activeTab === 'reviews') {
        const response = await fetch(`${API_BASE_URL}/api/v1/colleges/admin/reviews`, { headers });
        const data = await response.json();
        if (data.success) {
          setReviews(data.data.reviews);
        }
      } else if (activeTab === 'stats') {
        const response = await fetch(`${API_BASE_URL}/api/v1/colleges/admin/stats`, { headers });
        const data = await response.json();
        if (data.success) {
          setStats(data.data);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateCollege = () => {
    setFormData({
      name: '',
      type: 'college',
      category: 'engineering',
      address: '',
      city: '',
      state: '',
      country: 'India',
      description: '',
      isActive: true,
      isFeatured: false,
      isVerified: false,
      hostelAvailable: false,
      wifiAvailable: false,
      sportsAvailable: false,
      scholarshipsAvailable: false
    });
    setTempInputs({ accreditations: '', entranceExams: '', topRecruiters: '' });
    setModalMode('create');
    setShowModal(true);
  };

  const handleEditCollege = (college: College) => {
    setFormData(college);
    setSelectedCollege(college);
    setModalMode('edit');
    setShowModal(true);
  };

  const handleViewCollege = (college: College) => {
    setSelectedCollege(college);
    setModalMode('view');
    setShowModal(true);
  };

  const handleSaveCollege = async () => {
    try {
      const token = localStorage.getItem('token');
      const url = modalMode === 'create'
        ? `${API_BASE_URL}/api/v1/colleges/admin`
        : `${API_BASE_URL}/api/v1/colleges/admin/${selectedCollege?.id}`;

      const response = await fetch(url, {
        method: modalMode === 'create' ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (data.success) {
        setShowModal(false);
        fetchData();
        alert(modalMode === 'create' ? 'College created successfully!' : 'College updated successfully!');
      } else {
        alert(data.message || 'Failed to save college');
      }
    } catch (error) {
      console.error('Error saving college:', error);
      alert('Failed to save college');
    }
  };

  const handleDeleteCollege = async (collegeId: string) => {
    if (!window.confirm('Are you sure you want to delete this college? All courses and reviews will also be deleted.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/colleges/admin/${collegeId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
        alert('College deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting college:', error);
    }
  };

  const handleToggleFeatured = async (collegeId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/colleges/admin/${collegeId}/featured`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
      }
    } catch (error) {
      console.error('Error toggling featured:', error);
    }
  };

  const handleVerifyCollege = async (collegeId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/colleges/admin/${collegeId}/verify`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
      }
    } catch (error) {
      console.error('Error verifying college:', error);
    }
  };

  // Course handlers
  const handleCreateCourse = (college: College) => {
    setSelectedCollege(college);
    setCourseFormData({
      collegeId: college.id,
      name: '',
      department: '',
      level: 'undergraduate',
      duration: '4 Years',
      durationMonths: 48,
      isActive: true
    });
    setCourseModalMode('create');
    setShowCourseModal(true);
  };

  const handleEditCourse = (course: CollegeCourse) => {
    setSelectedCourse(course);
    setCourseFormData(course);
    setCourseModalMode('edit');
    setShowCourseModal(true);
  };

  const handleSaveCourse = async () => {
    try {
      const token = localStorage.getItem('token');
      const url = courseModalMode === 'create'
        ? `${API_BASE_URL}/api/v1/colleges/admin/${selectedCollege?.id}/courses`
        : `${API_BASE_URL}/api/v1/colleges/admin/courses/${selectedCourse?.id}`;

      const response = await fetch(url, {
        method: courseModalMode === 'create' ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(courseFormData)
      });

      const data = await response.json();
      if (data.success) {
        setShowCourseModal(false);
        fetchData();
        alert(courseModalMode === 'create' ? 'Course added successfully!' : 'Course updated successfully!');
      } else {
        alert(data.message || 'Failed to save course');
      }
    } catch (error) {
      console.error('Error saving course:', error);
      alert('Failed to save course');
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/colleges/admin/courses/${courseId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
        alert('Course deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting course:', error);
    }
  };

  // Review handlers
  const handleViewReview = (review: CollegeReview) => {
    setSelectedReview(review);
    setShowReviewModal(true);
  };

  const handleUpdateReviewStatus = async (reviewId: string, isApproved: boolean) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/colleges/admin/reviews/${reviewId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isApproved })
      });

      const data = await response.json();
      if (data.success) {
        fetchData();
        setShowReviewModal(false);
        alert('Review status updated');
      }
    } catch (error) {
      console.error('Error updating review:', error);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const getTypeBadge = (type: string) => {
    const styles: Record<string, string> = {
      iit: 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300',
      iim: 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300',
      nit: 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300',
      iiit: 'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-800 dark:text-cyan-200',
      medical: 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300',
      law: 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300',
      university: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-300',
      college: 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100',
      deemed: 'bg-teal-100 dark:bg-teal-900/40 text-teal-800 dark:text-teal-300',
      autonomous: 'bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-300',
      private: 'bg-pink-100 dark:bg-pink-900/40 text-pink-800 dark:text-pink-300',
      arts: 'bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-200'
    };
    return styles[type] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return 'N/A';
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
    return `₹${amount.toLocaleString()}`;
  };

  // Filter colleges
  const filteredColleges = colleges.filter(college => {
    const matchesSearch = search === '' ||
      college.name.toLowerCase().includes(search.toLowerCase()) ||
      college.city.toLowerCase().includes(search.toLowerCase()) ||
      college.state.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === '' || college.type === filterType;
    const matchesCategory = filterCategory === '' || college.category === filterCategory;
    const matchesState = filterState === '' || college.state === filterState;
    return matchesSearch && matchesType && matchesCategory && matchesState;
  });

  // Render section header for accordion
  const renderSectionHeader = (title: string, section: string, icon: React.ReactNode) => (
    <button
      onClick={() => toggleSection(section)}
      className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors"
    >
      <div className="flex items-center gap-2">
        {icon}
        <span className="font-medium text-gray-700 dark:text-gray-300">{title}</span>
      </div>
      {expandedSections.includes(section) ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
    </button>
  );

  // Stats Tab
  const renderStats = () => {
    if (!stats) return null;

    return (
      <div className="space-y-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Total Colleges</p>
                <p className="text-3xl font-bold">{stats.overview.totalColleges}</p>
              </div>
              <GraduationCap className="h-10 w-10 text-blue-200" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Active Colleges</p>
                <p className="text-3xl font-bold">{stats.overview.activeColleges}</p>
              </div>
              <CheckCircle className="h-10 w-10 text-green-200" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Featured</p>
                <p className="text-3xl font-bold">{stats.overview.featuredColleges}</p>
              </div>
              <Star className="h-10 w-10 text-purple-200" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-100 text-sm">Total Courses</p>
                <p className="text-3xl font-bold">{stats.overview.totalCourses}</p>
              </div>
              <BookOpen className="h-10 w-10 text-amber-200" />
            </div>
          </div>
        </div>

        {/* Second Row Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-100 dark:bg-indigo-900/40 p-3 rounded-lg">
                <Award className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Verified Colleges</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.overview.verifiedColleges}</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="bg-pink-100 dark:bg-pink-900/40 p-3 rounded-lg">
                <ThumbsUp className="h-6 w-6 text-pink-600 dark:text-pink-400" />
              </div>
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Total Reviews</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.overview.totalReviews}</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-100 dark:bg-yellow-900/40 p-3 rounded-lg">
                <Star className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Average Rating</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.overview.averageRating?.toFixed(1) || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* By Type */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Building2 size={20} className="text-blue-600 dark:text-blue-400" />
              Colleges by Type
            </h3>
            <div className="space-y-3">
              {stats.collegesByType?.map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-24 text-sm text-gray-600 dark:text-gray-300">{item.type}</div>
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                    <div
                      className="bg-blue-500 h-4 rounded-full"
                      style={{ width: `${(item.count / stats.overview.totalColleges) * 100}%` }}
                    />
                  </div>
                  <div className="w-10 text-sm font-medium text-gray-700 dark:text-gray-300">{item.count}</div>
                </div>
              ))}
            </div>
          </div>

          {/* By Category */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BookOpen size={20} className="text-green-600 dark:text-green-400" />
              Colleges by Category
            </h3>
            <div className="space-y-3">
              {stats.collegesByCategory?.slice(0, 6).map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-24 text-sm text-gray-600 dark:text-gray-300 truncate">{item.category}</div>
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                    <div
                      className="bg-green-500 h-4 rounded-full"
                      style={{ width: `${(item.count / stats.overview.totalColleges) * 100}%` }}
                    />
                  </div>
                  <div className="w-10 text-sm font-medium text-gray-700 dark:text-gray-300">{item.count}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Rated */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp size={20} className="text-amber-600 dark:text-amber-400" />
              Top Rated Colleges
            </h3>
            <div className="space-y-3">
              {stats.topRatedColleges?.slice(0, 5).map((item, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <span className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-[200px]">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-amber-400 fill-current" />
                    <span className="text-sm font-medium">{item.rating?.toFixed(1)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* By State */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <MapPin size={20} className="text-purple-600 dark:text-purple-400" />
              Colleges by State
            </h3>
            <div className="space-y-3 max-h-[250px] overflow-y-auto">
              {stats.collegesByState?.slice(0, 8).map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-24 text-sm text-gray-600 dark:text-gray-300 truncate">{item.state}</div>
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                    <div
                      className="bg-purple-500 h-4 rounded-full"
                      style={{ width: `${(item.count / stats.overview.totalColleges) * 100}%` }}
                    />
                  </div>
                  <div className="w-10 text-sm font-medium text-gray-700 dark:text-gray-300">{item.count}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Colleges Tab
  const renderColleges = () => (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border dark:border-gray-700">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search colleges..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Types</option>
              {COLLEGE_TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              {COLLEGE_CATEGORIES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
            <select
              value={filterState}
              onChange={(e) => setFilterState(e.target.value)}
              className="px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All States</option>
              {INDIAN_STATES.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button
              onClick={handleCreateCollege}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={18} />
              Add College
            </button>
          </div>
        </div>
      </div>

      {/* Colleges List */}
      <div className="grid gap-4">
        {loading ? (
          <div className="text-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400" />
            <p className="mt-2 text-gray-500 dark:text-gray-400">Loading colleges...</p>
          </div>
        ) : filteredColleges.length === 0 ? (
          <div className="text-center py-8 bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700">
            <GraduationCap className="h-12 w-12 mx-auto text-gray-300" />
            <p className="mt-2 text-gray-500 dark:text-gray-400">No colleges found</p>
          </div>
        ) : (
          filteredColleges.map(college => (
            <motion.div
              key={college.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="p-5">
                <div className="flex items-start gap-4">
                  {/* Logo */}
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
                    {college.logo ? (
                      <img src={college.logo} alt={college.name} className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <GraduationCap className="h-8 w-8 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                          {college.name}
                          {college.isVerified && (
                            <CheckCircle className="h-5 w-5 text-blue-500" />
                          )}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 text-sm text-gray-500 dark:text-gray-400">
                          <MapPin size={14} />
                          {college.city}, {college.state}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeBadge(college.type)}`}>
                          {college.type.toUpperCase()}
                        </span>
                        {college.isFeatured && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-200">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
                      {college.nirfRanking && (
                        <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                          <Award size={14} className="text-amber-500" />
                          NIRF #{college.nirfRanking}
                        </span>
                      )}
                      {college.overallRating > 0 && (
                        <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                          <Star size={14} className="text-yellow-500 fill-current" />
                          {Number(college.overallRating || 0).toFixed(1)} ({college.totalReviews} reviews)
                        </span>
                      )}
                      {college.averageFees && (
                        <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                          <DollarSign size={14} className="text-green-500" />
                          {formatCurrency(college.averageFees)}
                        </span>
                      )}
                      {college.placementPercentage && (
                        <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                          <Briefcase size={14} className="text-blue-500" />
                          {college.placementPercentage}% placements
                        </span>
                      )}
                      {college.numberOfCourses ? (
                        <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                          <BookOpen size={14} className="text-purple-500" />
                          {college.numberOfCourses} courses
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleViewCollege(college)}
                      className="p-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 rounded-lg transition-colors"
                      title="View"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={() => handleEditCollege(college)}
                      className="p-2 text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-300 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleCreateCourse(college)}
                      className="p-2 text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-300 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 dark:bg-purple-900/30 rounded-lg transition-colors"
                      title="Add Course"
                    >
                      <BookOpen size={18} />
                    </button>
                    <button
                      onClick={() => handleToggleFeatured(college.id)}
                      className={`p-2 rounded-lg transition-colors ${
                        college.isFeatured
                          ? 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/30 hover:bg-yellow-100 dark:hover:bg-yellow-900/40 dark:bg-yellow-900/40'
                          : 'text-gray-500 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-300 dark:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/30 dark:bg-yellow-900/30'
                      }`}
                      title={college.isFeatured ? 'Remove Featured' : 'Mark Featured'}
                    >
                      <Star size={18} />
                    </button>
                    <button
                      onClick={() => handleVerifyCollege(college.id)}
                      className={`p-2 rounded-lg transition-colors ${
                        college.isVerified
                          ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30'
                          : 'text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30'
                      }`}
                      title={college.isVerified ? 'Verified' : 'Verify'}
                    >
                      <CheckCircle size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteCollege(college.id)}
                      className="p-2 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );

  // Courses Tab
  const renderCourses = () => (
    <div className="space-y-4">
      {loading ? (
        <div className="text-center py-8">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400" />
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading courses...</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-8 bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700">
          <BookOpen className="h-12 w-12 mx-auto text-gray-300" />
          <p className="mt-2 text-gray-500 dark:text-gray-400">No courses found</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Course</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">College</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Level</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Duration</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Fees</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {courses.map(course => (
                  <tr key={course.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{course.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{course.department}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{course.collegeName}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200">
                        {course.level}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{course.duration}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{formatCurrency(course.totalFees)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        course.isActive ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100'
                      }`}>
                        {course.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEditCourse(course)}
                          className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 rounded-lg"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteCourse(course.id)}
                          className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-lg"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  // Reviews Tab
  const renderReviews = () => (
    <div className="space-y-4">
      {loading ? (
        <div className="text-center py-8">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400" />
          <p className="mt-2 text-gray-500 dark:text-gray-400">Loading reviews...</p>
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-8 bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700">
          <ThumbsUp className="h-12 w-12 mx-auto text-gray-300" />
          <p className="mt-2 text-gray-500 dark:text-gray-400">No reviews found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {reviews.map(review => (
            <div key={review.id} className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 shadow-sm p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="font-medium text-gray-900 dark:text-white">{review.title}</h4>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      review.isApproved ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300' : 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300'
                    }`}>
                      {review.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    For: {review.collegeName} • By: {review.userName}
                  </p>
                  <p className="text-gray-600 dark:text-gray-300 mt-2 line-clamp-2">{review.review}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="text-sm font-medium">{Number(review.overallRating || 0).toFixed(1)}</span>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => handleViewReview(review)}
                    className="p-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 rounded-lg"
                    title="View Details"
                  >
                    <Eye size={18} />
                  </button>
                  {!review.isApproved && (
                    <button
                      onClick={() => handleUpdateReviewStatus(review.id, true)}
                      className="p-2 text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-300 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded-lg"
                      title="Approve"
                    >
                      <ThumbsUp size={18} />
                    </button>
                  )}
                  {review.isApproved && (
                    <button
                      onClick={() => handleUpdateReviewStatus(review.id, false)}
                      className="p-2 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-lg"
                      title="Reject"
                    >
                      <ThumbsDown size={18} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <GraduationCap className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            College Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage colleges, courses, and reviews</p>
        </div>
        <button
          onClick={fetchData}
          className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg"
          title="Refresh"
        >
          <RefreshCw size={20} />
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b dark:border-gray-700">
        <nav className="flex gap-6">
          {[
            { id: 'colleges', label: 'Colleges', icon: GraduationCap },
            { id: 'courses', label: 'Courses', icon: BookOpen },
            { id: 'reviews', label: 'Reviews', icon: Star },
            { id: 'stats', label: 'Statistics', icon: TrendingUp }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 pb-3 border-b dark:border-gray-700-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'colleges' && renderColleges()}
      {activeTab === 'courses' && renderCourses()}
      {activeTab === 'reviews' && renderReviews()}
      {activeTab === 'stats' && renderStats()}

      {/* College Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 w-full max-w-4xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
                <h2 className="text-xl font-semibold">
                  {modalMode === 'create' ? 'Add New College' : modalMode === 'edit' ? 'Edit College' : 'College Details'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
     className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                {modalMode === 'view' && selectedCollege ? (
                  // View Mode
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center">
                        {selectedCollege.logo ? (
                          <img src={selectedCollege.logo} alt="" className="w-full h-full object-cover rounded-xl" />
                        ) : (
                          <GraduationCap className="h-10 w-10 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">{selectedCollege.name}</h3>
                        <p className="text-gray-500 dark:text-gray-400">{selectedCollege.city}, {selectedCollege.state}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeBadge(selectedCollege.type)}`}>
                            {selectedCollege.type.toUpperCase()}
                          </span>
                          {selectedCollege.isVerified && (
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 flex items-center gap-1">
                              <CheckCircle size={12} /> Verified
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {selectedCollege.nirfRanking && (
                        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                          <p className="text-xs text-gray-500 dark:text-gray-400">NIRF Ranking</p>
                          <p className="text-lg font-bold">#{selectedCollege.nirfRanking}</p>
                        </div>
                      )}
                      {selectedCollege.overallRating > 0 && (
                        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                          <p className="text-xs text-gray-500 dark:text-gray-400">Rating</p>
                          <p className="text-lg font-bold flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            {Number(selectedCollege.overallRating || 0).toFixed(1)}
                          </p>
                        </div>
                      )}
                      {selectedCollege.placementPercentage && (
                        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                          <p className="text-xs text-gray-500 dark:text-gray-400">Placements</p>
                          <p className="text-lg font-bold">{selectedCollege.placementPercentage}%</p>
                        </div>
                      )}
                      {selectedCollege.averagePackage && (
                        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                          <p className="text-xs text-gray-500 dark:text-gray-400">Avg Package</p>
                          <p className="text-lg font-bold">{formatCurrency(selectedCollege.averagePackage)}</p>
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Description</h4>
                      <p className="text-gray-600 dark:text-gray-400">{selectedCollege.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Contact</h4>
                        <div className="space-y-2 text-sm">
                          {selectedCollege.email && (
                            <p className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                              <Mail size={14} /> {selectedCollege.email}
                            </p>
                          )}
                          {selectedCollege.phone && (
                            <p className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                              <Phone size={14} /> {selectedCollege.phone}
                            </p>
                          )}
                          {selectedCollege.website && (
                            <p className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                              <Globe size={14} /> {selectedCollege.website}
                            </p>
                          )}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Facilities</h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedCollege.hostelAvailable && (
                            <span className="px-2 py-1 bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200 rounded-full text-xs">Hostel</span>
                          )}
                          {selectedCollege.wifiAvailable && (
                            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 rounded-full text-xs">WiFi</span>
                          )}
                          {selectedCollege.sportsAvailable && (
                            <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-200 rounded-full text-xs">Sports</span>
                          )}
                          {selectedCollege.scholarshipsAvailable && (
                            <span className="px-2 py-1 bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 rounded-full text-xs">Scholarships</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Create/Edit Mode
                  <div className="space-y-4">
                    {/* Basic Information */}
                    {renderSectionHeader('Basic Information', 'basic', <Building2 size={18} className="text-blue-600 dark:text-blue-400" />)}
                    {expandedSections.includes('basic') && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">College Name *</label>
                          <input
                            type="text"
                            value={formData.name || ''}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., Indian Institute of Technology Delhi"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Short Name</label>
                          <input
                            type="text"
                            value={formData.shortName || ''}
                            onChange={(e) => setFormData({ ...formData, shortName: e.target.value })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., IIT Delhi"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type *</label>
                          <select
                            value={formData.type || 'college'}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value as College['type'] })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                          >
                            {COLLEGE_TYPES.map(t => (
                              <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category *</label>
                          <select
                            value={formData.category || 'engineering'}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value as College['category'] })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                          >
                            {COLLEGE_CATEGORIES.map(c => (
                              <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Established Year</label>
                          <input
                            type="number"
                            value={formData.establishedYear || ''}
                            onChange={(e) => setFormData({ ...formData, establishedYear: parseInt(e.target.value) || undefined })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 1961"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description *</label>
                          <textarea
                            value={formData.description || ''}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={3}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="Brief description of the college..."
                          />
                        </div>
                      </div>
                    )}

                    {/* Location */}
                    {renderSectionHeader('Location & Contact', 'location', <MapPin size={18} className="text-green-600 dark:text-green-400" />)}
                    {expandedSections.includes('location') && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address *</label>
                          <input
                            type="text"
                            value={formData.address || ''}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="Full address"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City *</label>
                          <input
                            type="text"
                            value={formData.city || ''}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="City"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State *</label>
                          <select
                            value={formData.state || ''}
                            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select State</option>
                            {INDIAN_STATES.map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pincode</label>
                          <input
                            type="text"
                            value={formData.pincode || ''}
                            onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="110016"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                          <input
                            type="email"
                            value={formData.email || ''}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="contact@college.edu"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                          <input
                            type="tel"
                            value={formData.phone || ''}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="+91-XX-XXXXXXXX"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Website</label>
                          <input
                            type="url"
                            value={formData.website || ''}
                            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="https://www.college.edu"
                          />
                        </div>
                      </div>
                    )}

                    {/* Details */}
                    {renderSectionHeader('Academic Details', 'details', <Award size={18} className="text-amber-600 dark:text-amber-400" />)}
                    {expandedSections.includes('details') && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">NIRF Ranking</label>
                          <input
                            type="number"
                            value={formData.nirfRanking || ''}
                            onChange={(e) => setFormData({ ...formData, nirfRanking: parseInt(e.target.value) || undefined })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 5"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Students</label>
                          <input
                            type="number"
                            value={formData.totalStudents || ''}
                            onChange={(e) => setFormData({ ...formData, totalStudents: parseInt(e.target.value) || undefined })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 12000"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Faculty</label>
                          <input
                            type="number"
                            value={formData.totalFaculty || ''}
                            onChange={(e) => setFormData({ ...formData, totalFaculty: parseInt(e.target.value) || undefined })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 600"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Campus Size (Acres)</label>
                          <input
                            type="number"
                            value={formData.campusSizeAcres || ''}
                            onChange={(e) => setFormData({ ...formData, campusSizeAcres: parseFloat(e.target.value) || undefined })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 325"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Average Fees (₹)</label>
                          <input
                            type="number"
                            value={formData.averageFees || ''}
                            onChange={(e) => setFormData({ ...formData, averageFees: parseFloat(e.target.value) || undefined })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 200000"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Placement %</label>
                          <input
                            type="number"
                            step="0.1"
                            value={formData.placementPercentage || ''}
                            onChange={(e) => setFormData({ ...formData, placementPercentage: parseFloat(e.target.value) || undefined })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 95.5"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Avg Package (₹)</label>
                          <input
                            type="number"
                            value={formData.averagePackage || ''}
                            onChange={(e) => setFormData({ ...formData, averagePackage: parseFloat(e.target.value) || undefined })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 2000000"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Highest Package (₹)</label>
                          <input
                            type="number"
                            value={formData.highestPackage || ''}
                            onChange={(e) => setFormData({ ...formData, highestPackage: parseFloat(e.target.value) || undefined })}
                            className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., 25000000"
                          />
                        </div>
                      </div>
                    )}

                    {/* Facilities */}
                    {renderSectionHeader('Facilities & Status', 'facilities', <Home size={18} className="text-purple-600 dark:text-purple-400" />)}
                    {expandedSections.includes('facilities') && (
                      <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.hostelAvailable || false}
                              onChange={(e) => setFormData({ ...formData, hostelAvailable: e.target.checked })}
                              className="w-4 h-4 text-blue-600 dark:text-blue-400 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Hostel Available</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.wifiAvailable || false}
                              onChange={(e) => setFormData({ ...formData, wifiAvailable: e.target.checked })}
                              className="w-4 h-4 text-blue-600 dark:text-blue-400 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">WiFi Available</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.sportsAvailable || false}
                              onChange={(e) => setFormData({ ...formData, sportsAvailable: e.target.checked })}
                              className="w-4 h-4 text-blue-600 dark:text-blue-400 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Sports Facilities</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.scholarshipsAvailable || false}
                              onChange={(e) => setFormData({ ...formData, scholarshipsAvailable: e.target.checked })}
                              className="w-4 h-4 text-blue-600 dark:text-blue-400 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Scholarships</span>
                          </label>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.isActive || false}
                              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                              className="w-4 h-4 text-green-600 dark:text-green-400 rounded focus:ring-green-500"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.isFeatured || false}
                              onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                              className="w-4 h-4 text-yellow-600 dark:text-yellow-400 rounded focus:ring-yellow-500"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Featured</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.isVerified || false}
                              onChange={(e) => setFormData({ ...formData, isVerified: e.target.checked })}
                              className="w-4 h-4 text-blue-600 dark:text-blue-400 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Verified</span>
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              {modalMode !== 'view' && (
                <div className="flex items-center justify-end gap-3 p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveCollege}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Save size={18} />
                    {modalMode === 'create' ? 'Create College' : 'Save Changes'}
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Course Modal */}
      <AnimatePresence>
        {showCourseModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowCourseModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
                <h2 className="text-xl font-semibold">
                  {courseModalMode === 'create' ? `Add Course to ${selectedCollege?.name}` : 'Edit Course'}
                </h2>
                <button onClick={() => setShowCourseModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Course Name *</label>
                  <input
                    type="text"
                    value={courseFormData.name || ''}
                    onChange={(e) => setCourseFormData({ ...courseFormData, name: e.target.value })}
                    className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., B.Tech Computer Science"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department *</label>
                    <input
                      type="text"
                      value={courseFormData.department || ''}
                      onChange={(e) => setCourseFormData({ ...courseFormData, department: e.target.value })}
                      className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Computer Science"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Level *</label>
                    <select
                      value={courseFormData.level || 'undergraduate'}
                      onChange={(e) => setCourseFormData({ ...courseFormData, level: e.target.value as CollegeCourse['level'] })}
                      className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      {COURSE_LEVELS.map(l => (
                        <option key={l.value} value={l.value}>{l.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Duration *</label>
                    <input
                      type="text"
                      value={courseFormData.duration || ''}
                      onChange={(e) => setCourseFormData({ ...courseFormData, duration: e.target.value })}
                      className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 4 Years"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Duration (Months) *</label>
                    <input
                      type="number"
                      value={courseFormData.durationMonths || ''}
                      onChange={(e) => setCourseFormData({ ...courseFormData, durationMonths: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 48"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Fees (₹)</label>
                    <input
                      type="number"
                      value={courseFormData.totalFees || ''}
                      onChange={(e) => setCourseFormData({ ...courseFormData, totalFees: parseFloat(e.target.value) || undefined })}
                      className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 800000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Seats</label>
                    <input
                      type="number"
                      value={courseFormData.totalSeats || ''}
                      onChange={(e) => setCourseFormData({ ...courseFormData, totalSeats: parseInt(e.target.value) || undefined })}
                      className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 120"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Eligibility</label>
                  <textarea
                    value={courseFormData.eligibility || ''}
                    onChange={(e) => setCourseFormData({ ...courseFormData, eligibility: e.target.value })}
                    className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                    placeholder="e.g., 10+2 with PCM, min 75%"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Entrance Exam</label>
                  <input
                    type="text"
                    value={courseFormData.entranceExam || ''}
                    onChange={(e) => setCourseFormData({ ...courseFormData, entranceExam: e.target.value })}
                    className="w-full px-3 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., JEE Advanced"
                  />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={courseFormData.isActive || false}
                    onChange={(e) => setCourseFormData({ ...courseFormData, isActive: e.target.checked })}
                    className="w-4 h-4 text-blue-600 dark:text-blue-400 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                <button
                  onClick={() => setShowCourseModal(false)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCourse}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Save size={18} />
                  {courseModalMode === 'create' ? 'Add Course' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Review Modal */}
      <AnimatePresence>
        {showReviewModal && selectedReview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowReviewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
                <h2 className="text-xl font-semibold">Review Details</h2>
       <button onClick={() => setShowReviewModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">{selectedReview.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    selectedReview.isApproved ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300' : 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300'
                  }`}>
                    {selectedReview.isApproved ? 'Approved' : 'Pending Approval'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">College:</span>
                    <span className="ml-2 font-medium">{selectedReview.collegeName}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Reviewer:</span>
                    <span className="ml-2 font-medium">{selectedReview.userName}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Star className="h-5 w-5 text-yellow-500 fill-current" />
                    <span className="font-bold text-lg">{Number(selectedReview.overallRating || 0).toFixed(1)}</span>
                  </div>
                  <span className="text-gray-500 dark:text-gray-400 text-sm">
                    {new Date(selectedReview.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Review</h4>
                  <p className="text-gray-600 dark:text-gray-400">{selectedReview.review}</p>
                </div>

                {(selectedReview.pros?.length || selectedReview.cons?.length) && (
                  <div className="grid grid-cols-2 gap-4">
                    {selectedReview.pros?.length && (
                      <div>
                        <h4 className="font-medium text-green-700 dark:text-green-300 mb-2">Pros</h4>
                        <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-300 space-y-1">
                          {selectedReview.pros.map((pro, i) => <li key={i}>{pro}</li>)}
                        </ul>
                      </div>
                    )}
                    {selectedReview.cons?.length && (
                      <div>
                        <h4 className="font-medium text-red-700 dark:text-red-300 mb-2">Cons</h4>
                        <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-300 space-y-1">
                          {selectedReview.cons.map((con, i) => <li key={i}>{con}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg"
                >
                  Close
                </button>
                {!selectedReview.isApproved && (
                  <button
                    onClick={() => handleUpdateReviewStatus(selectedReview.id, true)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <ThumbsUp size={18} />
                    Approve Review
                  </button>
                )}
                {selectedReview.isApproved && (
                  <button
                    onClick={() => handleUpdateReviewStatus(selectedReview.id, false)}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    <ThumbsDown size={18} />
                    Reject Review
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CollegeManagement;
