import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import {
  Search,
  MapPin,
  Star,
  Filter,
  Brain,
  IndianRupee,
  Heart as HeartIcon,
  Video,
  Users,
  X,
  Phone,
  CheckCircle,
  Briefcase,
  Award,
  MessageCircle,
  Calendar,
  Sparkles
} from 'lucide-react';

interface Counselor {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  specializations: string;
  qualifications: string;
  experience_years: number;
  rating: number;
  total_reviews: number;
  bio: string;
  profile_image: string;
  availability: string;
  fee_range_min: number;
  fee_range_max: number;
  session_mode: string;
  verified: boolean;
  counseling_approach: string;
  certifications: string;
}

const CounselorSearchPage: React.FC = () => {
  const [counselors, setCounselors] = useState<Counselor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [selectedMode, setSelectedMode] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCounselor, setSelectedCounselor] = useState<Counselor | null>(null);

  const specializations = [
    'Career Counseling',
    'Academic Guidance',
    'Study Abroad',
    'Competitive Exams',
    'College Admissions',
    'Psychometric Assessment',
    'Skill Development',
    'Interview Preparation'
  ];

  const cities = ['Delhi', 'Mumbai', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata'];
  const modes = [
    { value: '', label: 'All Modes' },
    { value: 'online', label: 'Online Only' },
    { value: 'offline', label: 'In-Person Only' },
    { value: 'both', label: 'Both' }
  ];

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    fetchCounselors();
  }, [selectedCity, selectedSpecialization, selectedMode]);

  const fetchCounselors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCity) params.append('location', selectedCity);
      if (selectedSpecialization) params.append('specialization', selectedSpecialization);
      if (selectedMode) params.append('sessionType', selectedMode);

      const response = await axios.get(`http://localhost:3006/api/v1/counselors/search?${params.toString()}`);
      
      // Map counselor-service response to expected format
      const counselorData = response.data.data || [];
      const mappedCounselors = counselorData.map((c: any) => ({
        id: c.id,
        name: `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Counselor',
        email: c.email || '',
        phone: c.phone || '',
        city: c.location || '',
        state: '',
        specializations: JSON.stringify(c.specializations || []),
        qualifications: c.qualifications || '',
        experience_years: c.experience || 0,
        rating: c.rating || 0,
        total_reviews: c.totalReviews || 0,
        bio: c.bio || '',
        profile_image: c.avatar || '',
        availability: JSON.stringify(c.availability || {}),
        fee_range_min: c.hourlyRate || 0,
        fee_range_max: c.hourlyRate || 0,
        session_mode: Array.isArray(c.sessionTypes) ? (c.sessionTypes.includes('online') && c.sessionTypes.includes('offline') ? 'both' : c.sessionTypes[0]) : 'both',
        verified: true,
      }));
      
      setCounselors(mappedCounselors);
    } catch (error) {
      console.error('Error fetching counselors:', error);
      // Return empty array if API fails - no demo data
      setCounselors([]);
    } finally {
      setLoading(false);
    }
  };

  const parseJSON = (str: string) => {
    try {
      return JSON.parse(str);
    } catch {
      return [];
    }
  };

  const filteredCounselors = counselors.filter(counselor => 
    counselor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    parseJSON(counselor.specializations).some((s: string) => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const clearFilters = () => {
    setSelectedCity('');
    setSelectedSpecialization('');
    setSelectedMode('');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section - Teal Theme */}
      <section className="bg-gradient-to-br from-teal-600 via-teal-700 to-emerald-800 py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-float"></div>
        <div className="absolute bottom-10 right-20 w-32 h-32 bg-emerald-400/20 rounded-full blur-2xl animate-float" style={{ animationDelay: '1s' }}></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center text-white"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-sm mb-4">
              <Sparkles className="w-4 h-4" />
              Professional Career Guidance
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Find Your Career Counselor
            </h1>
            <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
              Connect with certified career counselors who can guide you towards your dream career
            </p>

            {/* Search Bar */}
            <div className="max-w-3xl mx-auto">
              <div className="bg-white rounded-2xl p-2 shadow-xl flex flex-col md:flex-row gap-2">
                <div className="flex-1 flex items-center gap-3 px-4">
                  <Search className="w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name or specialization..."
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
                  >
                    <option value="">All Cities</option>
                    {cities.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={fetchCounselors}
                  className="btn-teal m-1"
                >
                  Search
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: '500+', label: 'Certified Counselors' },
              { value: '50K+', label: 'Students Guided' },
              { value: '4.8', label: 'Average Rating' },
              { value: '98%', label: 'Satisfaction Rate' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="text-2xl font-bold text-teal-600">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Filters & Results */}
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
              <div className="bg-white rounded-2xl shadow-soft p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <Filter className="w-5 h-5 text-teal-600" />
                    Filters
                  </h3>
                  <button
                    onClick={clearFilters}
                    className="text-sm text-teal-600 hover:underline"
                  >
                    Clear All
                  </button>
                </div>

                {/* Specialization Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Specialization</label>
                  <select
                    value={selectedSpecialization}
                    onChange={(e) => setSelectedSpecialization(e.target.value)}
                    className="input-field focus:ring-teal-500 focus:border-teal-500"
                  >
                    <option value="">All Specializations</option>
                    {specializations.map(spec => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                  </select>
                </div>

                {/* Session Mode Filter */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Session Mode</label>
                  <div className="space-y-2">
                    {modes.map(mode => (
                      <label key={mode.value} className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="mode"
                          value={mode.value}
                          checked={selectedMode === mode.value}
                          onChange={(e) => setSelectedMode(e.target.value)}
                          className="w-4 h-4 text-teal-600 focus:ring-teal-500"
                        />
                        <span className="text-gray-700">{mode.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Why Choose Us */}
                <div className="pt-6 border-t border-gray-100">
                  <h4 className="font-medium text-gray-800 mb-3">Why Our Counselors?</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-teal-500" />
                      Certified Professionals
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-teal-500" />
                      Personalized Guidance
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-teal-500" />
                      Scientific Assessment
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-teal-500" />
                      Post-Session Support
                    </li>
                  </ul>
                </div>
              </div>
            </motion.aside>

            {/* Results Grid */}
            <div className="flex-1">
              {/* Mobile Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden w-full mb-4 btn-secondary flex items-center justify-center gap-2"
              >
                <Filter className="w-5 h-5" />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>

              {/* Results Count */}
              <div className="flex items-center justify-between mb-6">
                <p className="text-gray-600">
                  Showing <span className="font-semibold text-teal-600">{filteredCounselors.length}</span> counselors
                </p>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="loader"></div>
                </div>
              ) : filteredCounselors.length === 0 ? (
                <div className="text-center py-20">
                  <Brain className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">No counselors found</h3>
                  <p className="text-gray-500">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {filteredCounselors.map((counselor, index) => (
                    <motion.div
                      key={counselor.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="bg-white rounded-2xl shadow-soft p-6 hover:shadow-lg transition-all duration-300 cursor-pointer border-l-4 border-teal-500"
                      onClick={() => setSelectedCounselor(counselor)}
                    >
                      <div className="flex gap-4">
                        <img
                          src={counselor.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(counselor.name)}&background=14b8a6&color=fff`}
                          alt={counselor.name}
                          className="w-20 h-20 rounded-xl object-cover"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                                {counselor.name}
                                {counselor.verified && (
                                  <CheckCircle className="w-4 h-4 text-teal-500" />
                                )}
                              </h3>
                              <p className="text-sm text-gray-500">{counselor.qualifications}</p>
                            </div>
                            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                              <HeartIcon className="w-5 h-5 text-gray-400 hover:text-red-500" />
                            </button>
                          </div>
                          
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              {counselor.rating} ({counselor.total_reviews})
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {counselor.city}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="mt-4 text-sm text-gray-600 line-clamp-2">{counselor.bio}</p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {parseJSON(counselor.specializations).slice(0, 3).map((spec: string) => (
                          <span
                            key={spec}
                            className="px-3 py-1 bg-teal-50 text-teal-700 text-sm rounded-full"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-4 h-4" />
                            {counselor.experience_years} yrs exp
                          </span>
                          <span className="flex items-center gap-1">
                            {counselor.session_mode === 'online' ? (
                              <Video className="w-4 h-4" />
                            ) : counselor.session_mode === 'offline' ? (
                              <Users className="w-4 h-4" />
                            ) : (
                              <MessageCircle className="w-4 h-4" />
                            )}
                            {counselor.session_mode === 'both' ? 'Online & In-Person' : counselor.session_mode}
                          </span>
                        </div>
                        <div className="text-teal-600 font-semibold flex items-center">
                          <IndianRupee className="w-4 h-4" />
                          {counselor.fee_range_min}-{counselor.fee_range_max}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Counselor Detail Modal */}
      {selectedCounselor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header with Teal gradient */}
            <div className="bg-gradient-to-r from-teal-600 to-emerald-600 p-6 rounded-t-2xl">
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <img
                    src={selectedCounselor.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedCounselor.name)}&background=14b8a6&color=fff`}
                    alt={selectedCounselor.name}
                    className="w-24 h-24 rounded-xl object-cover border-4 border-white/30"
                  />
                  <div className="text-white">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                      {selectedCounselor.name}
                      {selectedCounselor.verified && (
                        <CheckCircle className="w-5 h-5 text-white" />
                      )}
                    </h2>
                    <p className="text-white/80">{selectedCounselor.qualifications}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                      <span className="font-semibold">{selectedCounselor.rating}</span>
                      <span className="text-white/80">({selectedCounselor.total_reviews} reviews)</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCounselor(null)}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">About</h3>
                <p className="text-gray-600">{selectedCounselor.bio}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-teal-50 rounded-xl p-4">
                  <div className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-teal-600" />
                    Experience
                  </div>
                  <div className="font-semibold text-gray-800">{selectedCounselor.experience_years} Years</div>
                </div>
                <div className="bg-teal-50 rounded-xl p-4">
                  <div className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-teal-600" />
                    Location
                  </div>
                  <div className="font-semibold text-gray-800">{selectedCounselor.city}, {selectedCounselor.state}</div>
                </div>
                <div className="bg-teal-50 rounded-xl p-4">
                  <div className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                    <Video className="w-4 h-4 text-teal-600" />
                    Session Mode
                  </div>
                  <div className="font-semibold text-gray-800 capitalize">{selectedCounselor.session_mode}</div>
                </div>
                <div className="bg-teal-50 rounded-xl p-4">
                  <div className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                    <IndianRupee className="w-4 h-4 text-teal-600" />
                    Session Fee
                  </div>
                  <div className="font-semibold text-gray-800">₹{selectedCounselor.fee_range_min} - ₹{selectedCounselor.fee_range_max}</div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Specializations</h3>
                <div className="flex flex-wrap gap-2">
                  {parseJSON(selectedCounselor.specializations).map((spec: string) => (
                    <span key={spec} className="px-3 py-1 bg-teal-100 text-teal-700 rounded-full">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              {selectedCounselor.certifications && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                    <Award className="w-5 h-5 text-teal-600" />
                    Certifications
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {parseJSON(selectedCounselor.certifications).map((cert: string) => (
                      <span key={cert} className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-sm">
                        {cert}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t">
                <button className="flex-1 btn-teal flex items-center justify-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Book Session
                </button>
                <a
                  href={`tel:${selectedCounselor.phone}`}
                  className="flex-1 btn-secondary flex items-center justify-center gap-2 border-teal-200 text-teal-700 hover:bg-teal-50"
                >
                  <Phone className="w-5 h-5" />
                  Call Now
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default CounselorSearchPage;
