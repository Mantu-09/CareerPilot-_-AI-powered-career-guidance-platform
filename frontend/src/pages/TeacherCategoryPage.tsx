import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Star,
  Award,
  CheckCircle,
  RefreshCw,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config/apiBaseUrl';
import SEOHead from '../seo/components/SEOHead';

const TEACHER_API_URL = process.env.REACT_APP_TEACHER_API_URL || `${API_BASE_URL}/api/v1/teachers`;

interface Teacher {
  id: string;
  name: string;
  city: string;
  state: string;
  subjects: string;
  qualifications: string;
  experience_years: number;
  rating: number;
  total_reviews: number;
  teaching_mode: string;
  profile_image?: string;
  verified: boolean;
}

const parseJSON = (str: string | any): any[] => {
  if (!str) return [];
  if (Array.isArray(str)) return str;
  try {
    return JSON.parse(str);
  } catch {
    return [];
  }
};

const resolveImageUrl = (url: string | undefined): string => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads/')) return `${API_BASE_URL}${url}`;
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

const TeacherCategoryPage: React.FC = () => {
  const { subject, city } = useParams<{ subject: string; city: string }>();
  const navigate = useNavigate();
  
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Format params for display
  const displaySubject = subject ? subject.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : '';
  const displayCity = city ? city.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : '';
  
  useEffect(() => {
    const fetchTeachers = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${TEACHER_API_URL}/search`, {
          params: {
            subject: displaySubject,
            city: displayCity,
            limit: 20
          }
        });
        
        if (response.data.success && response.data.data && response.data.data.teachers) {
          setTeachers(response.data.data.teachers);
        }
      } catch (error) {
        console.error('Error fetching category teachers:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTeachers();
  }, [displaySubject, displayCity]);

  const pageTitle = `Best ${displaySubject} Home Tutors in ${displayCity}`;
  const pageDescription = `Find the best verified ${displaySubject} home tutors and teachers in ${displayCity}. Read reviews, check fees, and book classes for online or home tuition.`;

  return (
    <>
      <SEOHead 
        title={pageTitle}
        description={pageDescription}
        keywords={[`${displaySubject} tutors in ${displayCity}`, `home tuition for ${subject} in ${city}`, `best ${subject} teacher ${city}`]}
        ogType="website"
        canonicalUrl={`https://careerpilot.software/tutors/${subject}/${city}`}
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
              <RefreshCw className="h-10 w-10 animate-spin text-primary-600 dark:text-primary-400" />
            </div>
          ) : teachers.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700">
              <BookOpen className="h-20 w-20 text-gray-300 dark:text-gray-600 dark:text-gray-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-700 dark:text-gray-200 mb-2">No Tutors Found</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">We couldn't find any {displaySubject} tutors in {displayCity} at the moment.</p>
              <button
                onClick={() => navigate('/teachers')}
                className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
              >
                Browse All Tutors
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {teachers.map((teacher, index) => (
                <motion.div
                  key={teacher.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl dark:border-gray-700 border dark:border-gray-700 transition-all cursor-pointer overflow-hidden flex flex-col h-full"
                  onClick={() => navigate(`/teachers/${teacher.id}`)}
                >
                  <div className="p-6 flex flex-col items-center border-b dark:border-gray-700 relative">
                    <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-4 border-gray-50 dark:border-gray-700">
                      {teacher.profile_image ? (
                        <img src={resolveImageUrl(teacher.profile_image)} alt={teacher.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold">
                          {teacher.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    {teacher.verified && (
                      <div className="absolute top-6 right-6 text-blue-500">
                        <CheckCircle size={24} className="fill-current text-white" />
                      </div>
                    )}
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center line-clamp-1">
                      {teacher.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">{teacher.qualifications}</p>
                    <div className="flex items-center gap-1 mt-2 text-amber-500 font-medium">
                      <Star size={16} className="fill-current" />
                      <span>{teacher.rating.toFixed(1)}</span>
                      <span className="text-gray-400 font-normal text-sm">({teacher.total_reviews})</span>
                    </div>
                  </div>
                  
                  <div className="p-6 flex-grow flex flex-col gap-3">
                    <div className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                      <BookOpen size={18} className="mt-0.5 flex-shrink-0 text-primary-500" />
                      <div className="text-sm">
                        <span className="font-medium text-gray-900 dark:text-white block mb-1">Subjects:</span>
                        {parseJSON(teacher.subjects).slice(0, 3).join(', ')}
                        {parseJSON(teacher.subjects).length > 3 && '...'}
                      </div>
                    </div>
                    <div className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                      <Award size={18} className="mt-0.5 flex-shrink-0 text-amber-500" />
                      <div className="text-sm">
                        <span className="font-medium text-gray-900 dark:text-white block mb-1">Experience:</span>
                        {teacher.experience_years} Years
                      </div>
                    </div>
                    <div className="flex items-start gap-2 text-gray-600 dark:text-gray-300 mt-auto">
                      <MapPin size={18} className="mt-0.5 flex-shrink-0 text-red-500" />
                      <div className="text-sm">
                        <span className="font-medium text-gray-900 dark:text-white block mb-1">Location:</span>
                        {teacher.city}, {teacher.state}
                      </div>
                    </div>
                  </div>
                  
                  <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center group mt-auto border-t dark:border-gray-700">
                    <span className="text-sm font-medium text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                      {teacher.teaching_mode}
                    </span>
                    <ArrowRight size={18} className="text-gray-400 group-hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400 transform group-hover:translate-x-1 transition-all" />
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

export default TeacherCategoryPage;
