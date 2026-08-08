import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Star,
  Award,
  DollarSign,
  Briefcase,
  BookOpen,
  Heart,
  CheckCircle,
  Users,
  Building2,
  Calendar,
  Home,
  Wifi,
  ArrowLeft,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { getCollegePageMetadata } from '../seo/metadata/seoConfig';
import SEOHead from '../seo/components/SEOHead';
import { trackCollegeSaved } from '../utils/analytics';

interface CollegeCourse {
  id: string;
  name: string;
  department: string;
  level: string;
  duration: string;
  totalFees?: number;
  eligibility?: string;
  entranceExam?: string;
}

interface College {
  id: string;
  name: string;
  slug: string;
  type: string;
  category: string;
  address: string;
  city: string;
  state: string;
  country: string;
  description: string;
  logo?: string;
  coverImage?: string;
  establishedYear?: number;
  nirfRanking?: number;
  totalStudents?: number;
  totalFaculty?: number;
  campusSizeAcres?: number;
  numberOfCourses?: number;
  averageFees?: number;
  feesRange?: string;
  scholarshipsAvailable: boolean;
  placementPercentage?: number;
  averagePackage?: number;
  hostelAvailable: boolean;
  wifiAvailable: boolean;
  overallRating: number;
  totalReviews: number;
  isVerified: boolean;
  courses?: CollegeCourse[];
}

const CollegeDetailPage: React.FC = () => {
  const { slug, state, city } = useParams<{ slug: string; state: string; city: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [college, setCollege] = useState<College | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedColleges, setSavedColleges] = useState<string[]>([]);

  useEffect(() => {
    const fetchCollegeDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/colleges/slug/${slug}`);
        const data = await response.json();
        if (data.success && data.data) {
          setCollege(data.data);
        } else {
          setError('College not found');
        }
      } catch (err) {
        console.error('Error fetching college details:', err);
        setError('Failed to load college details');
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchCollegeDetails();
    }
  }, [slug]);

  useEffect(() => {
    const fetchSavedColleges = async () => {
      if (!isAuthenticated) return;
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/api/v1/colleges/my-wishlist`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          const savedList = data.data?.savedColleges || [];
          setSavedColleges(savedList.map((s: { collegeId: string }) => s.collegeId));
        }
      } catch (error) {
        console.error('Error fetching saved colleges:', error);
      }
    };
    fetchSavedColleges();
  }, [isAuthenticated]);

  const handleSaveCollege = async () => {
    if (!isAuthenticated || !college) {
      alert('Please login to save colleges to your wishlist');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const isSaved = savedColleges.includes(college.id);

      const response = await fetch(`${API_BASE_URL}/api/v1/colleges/${college.id}/save`, {
        method: isSaved ? 'DELETE' : 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        if (!isSaved) {
          trackCollegeSaved(college.id, college.name);
        }
        setSavedColleges(prev =>
          isSaved
            ? prev.filter(id => id !== college.id)
            : [...prev, college.id]
        );
      }
    } catch (error) {
      console.error('Error saving college:', error);
    }
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return 'N/A';
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
    return `₹${amount.toLocaleString()}`;
  };

  const getTypeBadge = (type: string) => {
    const styles: Record<string, string> = {
      iit: 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300',
      iim: 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300',
      nit: 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300',
      iiit: 'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-800 dark:text-cyan-300',
      medical: 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300',
      university: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-300',
      deemed: 'bg-teal-100 dark:bg-teal-900/40 text-teal-800 dark:text-teal-300',
      private: 'bg-pink-100 dark:bg-pink-900/40 text-pink-800 dark:text-pink-300'
    };
    return styles[type] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
      </div>
    );
  }

  if (error || !college) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">College Not Found</h2>
        <button
          onClick={() => navigate('/colleges')}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Back to Colleges
        </button>
      </div>
    );
  }

  // SEO Metadata logic
  const seoData = getCollegePageMetadata(
    college.name,
    college.state || state || '',
    college.city || city || ''
  );

  return (
    <>
      <SEOHead {...seoData} />
      
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          <button 
            onClick={() => navigate('/colleges')}
            className="flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Search Results
          </button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
          >
            {/* Header */}
            <div className="relative h-64 bg-gradient-to-r from-blue-600 to-indigo-700">
              {college.coverImage && (
                <img
                  src={college.coverImage}
                  alt={college.name}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute -bottom-12 left-8">
                <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-gray-900/30 flex items-center justify-center p-2 border-4 border-white dark:border-gray-800">
                  {college.logo ? (
                    <img src={college.logo} alt={`${college.name} logo`} className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-4xl font-bold text-gray-300">C</span>
                  )}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="pt-16 p-8">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    {college.name}
                    {college.isVerified && <CheckCircle className="h-6 w-6 text-blue-500 flex-shrink-0" />}
                  </h1>
                  <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-2">
                    <MapPin size={18} />
                    {college.address}, {college.city}, {college.state}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <button
                    onClick={handleSaveCollege}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors border dark:border-gray-700 ${
                      savedColleges.includes(college.id)
                        ? 'text-red-500 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/40 dark:bg-red-900/40'
                        : 'text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700'
                    }`}
                  >
                    <Heart size={20} className={savedColleges.includes(college.id) ? 'fill-current' : ''} />
                    {savedColleges.includes(college.id) ? 'Saved' : 'Save College'}
                  </button>
                </div>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-3 mb-8">
                <span className={`px-4 py-1.5 rounded-full text-sm font-medium ${getTypeBadge(college.type)}`}>
                  {college.type.toUpperCase()}
                </span>
                <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                  {college.category.charAt(0).toUpperCase() + college.category.slice(1)}
                </span>
                {college.establishedYear && (
                  <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 flex items-center gap-1.5">
                    <Calendar size={14} /> Established {college.establishedYear}
                  </span>
                )}
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                {college.nirfRanking && (
                  <div className="bg-amber-50 dark:bg-amber-900/30 rounded-xl p-5 text-center">
                    <Award className="h-8 w-8 text-amber-500 mx-auto mb-2" />
                    <p className="text-3xl font-bold text-amber-700 dark:text-amber-300">#{college.nirfRanking}</p>
                    <p className="text-sm font-medium text-amber-600 dark:text-amber-400 mt-1">NIRF Ranking</p>
                  </div>
                )}
                {college.overallRating > 0 && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-xl p-5 text-center">
                    <Star className="h-8 w-8 text-yellow-500 mx-auto mb-2 fill-current" />
                    <p className="text-3xl font-bold text-yellow-700 dark:text-yellow-300">{Number(college.overallRating || 0).toFixed(1)}</p>
                    <p className="text-sm font-medium text-yellow-600 dark:text-yellow-400 mt-1">{college.totalReviews} Reviews</p>
                  </div>
                )}
                {college.placementPercentage && (
                  <div className="bg-green-50 dark:bg-green-900/30 rounded-xl p-5 text-center">
                    <Briefcase className="h-8 w-8 text-green-500 mx-auto mb-2" />
                    <p className="text-3xl font-bold text-green-700 dark:text-green-300">{college.placementPercentage}%</p>
                    <p className="text-sm font-medium text-green-600 dark:text-green-400 mt-1">Placements</p>
                  </div>
                )}
                {college.averagePackage && (
                  <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-5 text-center">
                    <DollarSign className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{formatCurrency(college.averagePackage)}</p>
                    <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mt-1">Avg Package</p>
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-8">
                  {/* About section */}
                  <section>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About {college.name}</h2>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                      {college.description}
                    </p>
                  </section>
                  
                  {/* Additional sections can be added here, similar to CollegesPage.tsx modal */}
                </div>

                <div className="space-y-6">
                  {/* Key Stats Sidebar */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700 border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Campus Overview</h3>
                    <div className="space-y-4">
                      {college.totalStudents && (
                        <div className="flex items-center gap-3">
                          <Users className="h-5 w-5 text-blue-500" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Total Students</p>
                            <p className="font-semibold text-gray-900 dark:text-white">{college.totalStudents.toLocaleString()}</p>
                          </div>
                        </div>
                      )}
                      {college.totalFaculty && (
                        <div className="flex items-center gap-3">
                          <Users className="h-5 w-5 text-green-500" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Total Faculty</p>
                            <p className="font-semibold text-gray-900 dark:text-white">{college.totalFaculty.toLocaleString()}</p>
                          </div>
                        </div>
                      )}
                      {college.campusSizeAcres && (
                        <div className="flex items-center gap-3">
                          <Building2 className="h-5 w-5 text-amber-500" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Campus Size</p>
                            <p className="font-semibold text-gray-900 dark:text-white">{college.campusSizeAcres} Acres</p>
                          </div>
                        </div>
                      )}
                      {college.numberOfCourses && (
                        <div className="flex items-center gap-3">
                          <BookOpen className="h-5 w-5 text-purple-500" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Total Courses</p>
                            <p className="font-semibold text-gray-900 dark:text-white">{college.numberOfCourses}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Facilities Sidebar */}
                  {(college.hostelAvailable || college.wifiAvailable) && (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700 border-gray-100 dark:border-gray-700">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Facilities</h3>
                      <div className="space-y-3">
                        {college.hostelAvailable && (
                          <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                            <Home className="w-5 h-5 text-gray-400" /> Hostel Available
                          </div>
                        )}
                        {college.wifiAvailable && (
                          <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                            <Wifi className="w-5 h-5 text-gray-400" /> WiFi Enabled Campus
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default CollegeDetailPage;
