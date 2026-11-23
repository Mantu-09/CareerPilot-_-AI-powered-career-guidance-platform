import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Star,
  Award,
  GraduationCap,
  CheckCircle,
  RefreshCw,
  Heart,
  ArrowRight
} from 'lucide-react';
import { API_BASE_URL } from '../config/apiBaseUrl';
import SEOHead from '../seo/components/SEOHead';
import { getBreadcrumbSchema } from '../seo/schemas/schemaGenerators';

interface College {
  id: string;
  name: string;
  slug: string;
  type: string;
  city: string;
  state: string;
  logo?: string;
  coverImage?: string;
  isVerified: boolean;
  nirfRanking?: number;
  overallRating: number;
}

const CollegeCategoryPage: React.FC = () => {
  const { category, state } = useParams<{ category: string; state: string }>();
  const navigate = useNavigate();
  
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Format params for display
  const displayCategory = category ? category.charAt(0).toUpperCase() + category.slice(1).replace('-', ' ') : '';
  const displayState = state ? state.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : '';
  
  useEffect(() => {
    const fetchColleges = async () => {
      setLoading(true);
      try {
        // We use category as type in backend
        const typeParam = category ? `&type=${category.toLowerCase()}` : '';
        const stateParam = state ? `&state=${displayState}` : '';
        
        const response = await fetch(`${API_BASE_URL}/api/v1/colleges?limit=20${typeParam}${stateParam}`);
        const data = await response.json();
        
        if (data.success && data.data && data.data.colleges) {
          setColleges(data.data.colleges);
        }
      } catch (error) {
        console.error('Error fetching category colleges:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchColleges();
  }, [category, state, displayState]);

  const handleViewCollege = (college: College) => {
    const stateStr = college.state ? college.state.toLowerCase().replace(/\s+/g, '-') : 'unknown';
    const cityStr = college.city ? college.city.toLowerCase().replace(/\s+/g, '-') : 'unknown';
    navigate(`/colleges/${stateStr}/${cityStr}/${college.slug}`);
  };

  const pageTitle = `Top ${displayCategory} Colleges in ${displayState} (2026 Rankings)`;
  const pageDescription = `Compare fees, placements, cutoffs and reviews for the best ${displayCategory} colleges in ${displayState}. Shortlist top universities for your admission.`;

  return (
    <>
      <SEOHead 
        title={pageTitle}
        description={pageDescription}
        keywords={[`${displayCategory} colleges in ${displayState}`, `top ${category} colleges`, `best ${category} university ${state}`]}
        ogType="website"
        canonicalUrl={`https://careerpilot.software/colleges/${category}/${state}`}
        jsonLd={getBreadcrumbSchema([
          { name: 'Home', url: 'https://careerpilot.software/' },
          { name: 'Colleges', url: 'https://careerpilot.software/colleges' },
          { name: `${displayCategory} in ${displayState}`, url: `https://careerpilot.software/colleges/${category}/${state}` }
        ])}
      />
      
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4">
              {pageTitle}
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              {pageDescription}
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="h-10 w-10 animate-spin text-blue-600 dark:text-blue-400" />
            </div>
          ) : colleges.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700">
              <GraduationCap className="h-20 w-20 text-gray-300 dark:text-gray-600 dark:text-gray-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-700 dark:text-gray-200 mb-2">No Colleges Found</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">We couldn't find any {displayCategory} colleges in {displayState}.</p>
              <button
                onClick={() => navigate('/colleges')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Browse All Colleges
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {colleges.map((college, index) => (
                <motion.div
                  key={college.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl dark:border-gray-700 border dark:border-gray-700 transition-all cursor-pointer overflow-hidden flex flex-col h-full"
                  onClick={() => handleViewCollege(college)}
                >
                  <div className="h-32 bg-gradient-to-r from-blue-500 to-indigo-600 relative">
                    {college.coverImage && (
                      <img src={college.coverImage} alt="" className="w-full h-full object-cover opacity-80" />
                    )}
                    <div className="absolute -bottom-8 left-6">
                      <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-xl shadow-lg flex items-center justify-center p-2 border-2 border-white dark:border-gray-800">
                        {college.logo ? (
                          <img src={college.logo} alt="" className="w-full h-full object-contain" />
                        ) : (
                          <GraduationCap className="h-8 w-8 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-12 p-6 flex-grow flex flex-col">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white line-clamp-2 flex items-start gap-1 mb-2">
                      {college.name}
                      {college.isVerified && <CheckCircle size={16} className="text-blue-500 flex-shrink-0 mt-1" />}
                    </h3>
                    
                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mb-4">
                      <MapPin size={16} /> {college.city}, {college.state}
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mb-4 mt-auto">
                      <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 dark:bg-blue-900/30 dark:text-blue-300 rounded-lg text-xs font-medium uppercase tracking-wider">
                        {college.type}
                      </span>
                      {college.nirfRanking && (
                        <span className="px-3 py-1 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 dark:bg-amber-900/30 dark:text-amber-300 rounded-lg text-xs font-medium flex items-center gap-1">
                          <Award size={14} /> NIRF #{college.nirfRanking}
                        </span>
                      )}
                      {college.overallRating > 0 && (
                        <span className="px-3 py-1 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 dark:bg-green-900/30 dark:text-green-300 rounded-lg text-xs font-medium flex items-center gap-1">
                          <Star size={14} className="fill-current text-green-500" /> {Number(college.overallRating).toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="px-6 py-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center group">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">View Details</span>
                    <ArrowRight size={18} className="text-blue-600 dark:text-blue-400 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CollegeCategoryPage;
