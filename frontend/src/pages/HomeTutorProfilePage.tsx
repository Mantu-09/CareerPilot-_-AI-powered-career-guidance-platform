import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  User,
  MapPin,
  GraduationCap,
  IndianRupee,
  BookOpen,
  CheckCircle,
  AlertCircle,
  Clock,
  ArrowLeft,
  Edit2,
  Save,
  X,
  Star,
  Phone,
  Mail,
  Calendar,
  Briefcase,
  Shield,
  Eye,
  Loader2,
  Camera,
} from 'lucide-react';
import { API_BASE_URL } from '../config/apiBaseUrl';

const subjectsList = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi',
  'Computer Science', 'Economics', 'Accountancy', 'Business Studies',
  'History', 'Geography', 'Political Science', 'Sanskrit', 'French',
  'German', 'Social Science', 'Environmental Science', 'Art & Craft',
  'Music', 'Spoken English', 'Competitive Exams'
];

const classesList = [
  'Nursery', 'LKG', 'UKG', 'Class 1', 'Class 2', 'Class 3', 'Class 4',
  'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10',
  'Class 11', 'Class 12', 'College Level', 'Competitive Exams'
];

const boardsList = ['CBSE', 'ICSE', 'State Board', 'IB', 'IGCSE', 'Other'];

const languagesList = ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi', 'Gujarati', 'Punjabi'];

const qualificationsList = [
  'High School', '12th Pass', 'Diploma', 'Undergraduate', 'Graduate',
  'Post Graduate', 'B.Ed', 'M.Ed', 'PhD', 'Professional Degree'
];

const statesList = [
  'Delhi', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Telangana',
  'Gujarat', 'Rajasthan', 'Uttar Pradesh', 'West Bengal', 'Punjab',
  'Haryana', 'Bihar', 'Madhya Pradesh', 'Andhra Pradesh', 'Kerala',
  'Odisha', 'Jharkhand', 'Assam', 'Chhattisgarh', 'Uttarakhand'
];

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const timeSlotOptions = [
  { key: 'morning', label: 'Morning (6AM-12PM)' },
  { key: 'afternoon', label: 'Afternoon (12PM-4PM)' },
  { key: 'evening', label: 'Evening (4PM-8PM)' },
  { key: 'night', label: 'Night (8PM-10PM)' },
];

const toggleArrayItem = (arr: string[], item: string): string[] =>
  arr.includes(item) ? arr.filter(x => x !== item) : [...arr, item];

const HomeTutorProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, token, isLoading: authLoading, logout } = useAuth();
  const [tutorProfile, setTutorProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    location.state?.message ? { type: 'success', text: location.state.message } : null
  );

  // Editable fields
  const [editData, setEditData] = useState<any>({});
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoInputRef = React.useRef<HTMLInputElement>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Photo must be less than 5MB' });
      return;
    }
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please select an image file' });
      return;
    }
    setUploadingPhoto(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await fetch(`${API_BASE_URL}/api/v1/home-tutors/my-profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ profile_image: base64 }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Profile photo updated!' });
        fetchProfile();
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to update photo' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to upload photo' });
    } finally {
      setUploadingPhoto(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  const fetchProfile = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/v1/home-tutors/my-profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        logout();
        navigate('/login', { state: { message: 'Session expired. Please log in again.' } });
        return;
      }

      if (res.status === 404) {
        // Not registered as tutor
        navigate('/home-tutors/register');
        return;
      }

      const data = await res.json();
      if (data.success && data.data) {
        setTutorProfile(data.data);
        setEditData(data.data);
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to load tutor profile.' });
    } finally {
      setLoading(false);
    }
  }, [navigate, token, logout]);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !token) {
      navigate('/login');
      return;
    }
    fetchProfile();
  }, [user, token, authLoading, fetchProfile, navigate]);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      if (!token) {
        logout();
        navigate('/login', { state: { message: 'Session expired. Please log in again.' } });
        return;
      }
      const res = await fetch(`${API_BASE_URL}/api/v1/home-tutors/my-profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editData),
      });

      const data = await res.json();
      if (data.success) {
        setTutorProfile({ ...tutorProfile, ...editData });
        setEditing(false);
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to update profile.' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  const statusConfig: Record<string, { color: string; bg: string; icon: React.ReactNode; label: string }> = {
    pending: { color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200', icon: <Clock className="w-5 h-5" />, label: 'Pending Verification' },
    under_review: { color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200', icon: <Eye className="w-5 h-5" />, label: 'Under Review' },
    approved: { color: 'text-green-600', bg: 'bg-green-50 border-green-200', icon: <CheckCircle className="w-5 h-5" />, label: 'Approved & Live' },
    rejected: { color: 'text-red-600', bg: 'bg-red-50 border-red-200', icon: <AlertCircle className="w-5 h-5" />, label: 'Rejected' },
    suspended: { color: 'text-gray-600 dark:text-gray-300', bg: 'bg-gray-50 border-gray-200 dark:border-gray-700', icon: <Shield className="w-5 h-5" />, label: 'Suspended' },
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (!tutorProfile) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-2">No Tutor Profile Found</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">You haven't registered as a home tutor yet.</p>
          <button
            onClick={() => navigate('/home-tutors/register')}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition"
          >
            Become a Home Tutor
          </button>
        </div>
      </div>
    );
  }

  const status = statusConfig[tutorProfile.verification_status] || statusConfig.pending;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <button onClick={() => navigate('/profile')} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-4 text-sm">
            <ArrowLeft size={16} /> Back to Profile
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Tutor Profile</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your home tutor profile and settings</p>
            </div>
            {tutorProfile.verification_status === 'approved' && (
              <button
                onClick={() => navigate(`/home-tutors`)}
                className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg font-medium hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition text-sm flex items-center gap-2"
              >
                <Eye size={16} /> View Public Profile
              </button>
            )}
          </div>
        </motion.div>

        {/* Message */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${
              message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}
          >
            {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>{message.text}</span>
            <button onClick={() => setMessage(null)} className="ml-auto" title="Dismiss"><X className="w-4 h-4" /></button>
          </motion.div>
        )}

        {/* Status Banner */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className={`mb-6 p-5 rounded-2xl border-2 ${status.bg}`}
        >
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${status.color} bg-white dark:bg-gray-700 shadow-sm`}>
              {status.icon}
            </div>
            <div className="flex-1">
              <h3 className={`text-lg font-bold ${status.color}`}>{status.label}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mt-0.5">
                {tutorProfile.verification_status === 'approved'
                  ? 'Your profile is live and visible to parents looking for tutors.'
                  : tutorProfile.verification_status === 'rejected'
                  ? tutorProfile.rejection_reason || 'Your application was not approved. Please update and reapply.'
                  : 'Your application is being reviewed by our team.'}
              </p>
            </div>
            {tutorProfile.verification_status !== 'approved' && (
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Applied: {new Date(tutorProfile.createdAt || tutorProfile.created_at).toLocaleDateString()}
              </div>
            )}
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Card */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
              <div className="bg-gradient-to-br from-teal-500 to-cyan-600 p-6 text-center">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  aria-label="Upload profile photo"
                  onChange={handlePhotoUpload}
                />
                <div
                  className="relative w-20 h-20 mx-auto cursor-pointer"
                  onClick={() => !uploadingPhoto && photoInputRef.current?.click()}
                  title="Click to change profile photo"
                >
                  <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
                    {tutorProfile.profile_image ? (
                      <img src={tutorProfile.profile_image.startsWith('http') ? tutorProfile.profile_image : `${API_BASE_URL}${tutorProfile.profile_image}`} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-white" />
                    )}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-md border-2 border-teal-500">
                    {uploadingPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 text-teal-600 animate-spin" />
                    ) : (
                      <Camera className="w-3.5 h-3.5 text-teal-600" />
                    )}
                  </div>
                </div>
                <h2 className="text-white text-xl font-bold mt-3">{tutorProfile.full_name}</h2>
                <p className="text-white/80 text-sm capitalize">{tutorProfile.tutor_type} Tutor</p>
                {tutorProfile.verification_status === 'approved' && (
                  <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-white/20 rounded-full text-xs text-white">
                    <CheckCircle size={12} /> Verified
                  </span>
                )}
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                  <Mail className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  <span className="text-sm truncate">{tutorProfile.email}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                  <Phone className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  <span className="text-sm">{tutorProfile.phone}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                  <MapPin className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  <span className="text-sm">{[tutorProfile.area, tutorProfile.city, tutorProfile.state].filter(Boolean).join(', ')}</span>
                </div>
                {tutorProfile.experience_years > 0 && (
                  <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                    <Briefcase className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <span className="text-sm">{tutorProfile.experience_years} years experience</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                  <IndianRupee className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  <span className="text-sm">₹{tutorProfile.hourly_rate}/hr</span>
                  {tutorProfile.monthly_rate > 0 && <span className="text-sm text-gray-400 dark:text-gray-500">| ₹{tutorProfile.monthly_rate}/mo</span>}
                </div>
                {(tutorProfile.rating || 0) > 0 && (
                  <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm">{Number(tutorProfile.rating).toFixed(1)} ({tutorProfile.total_reviews || 0} reviews)</span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Stats */}
            {tutorProfile.verification_status === 'approved' && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Stats</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-teal-50 dark:bg-teal-900/30 rounded-xl p-3 text-center">
                    <p className="text-2xl font-bold text-teal-600">{tutorProfile.total_students || 0}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Students</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-3 text-center">
                    <p className="text-2xl font-bold text-blue-600">{tutorProfile.contact_requests || 0}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Requests</p>
                  </div>
                  <div className="bg-amber-50 dark:bg-amber-900/30 rounded-xl p-3 text-center">
                    <p className="text-2xl font-bold text-amber-600">{tutorProfile.profile_views || 0}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Views</p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/30 rounded-xl p-3 text-center">
                    <p className="text-2xl font-bold text-purple-600">{tutorProfile.total_reviews || 0}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Reviews</p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Right Column - Details */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 space-y-6">
            {/* Edit Button */}
            <div className="flex justify-end">
              {!editing ? (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg font-medium hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition text-sm"
                >
                  <Edit2 size={16} /> Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => { setEditing(false); setEditData(tutorProfile); }}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition text-sm"
                  >
                    <X size={16} /> Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition text-sm disabled:opacity-50"
                  >
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save Changes
                  </button>
                </div>
              )}
            </div>

            {/* Teaching Info */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-500" /> Teaching Information
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Subjects</p>
                  {editing ? (
                    <div className="flex flex-wrap gap-1.5">
                      {subjectsList.map(s => (
                        <button key={s} type="button"
                          onClick={() => setEditData({ ...editData, subjects: toggleArrayItem(editData.subjects || [], s) })}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${(editData.subjects || []).includes(s) ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                        >{s}</button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {(Array.isArray(tutorProfile.subjects) ? tutorProfile.subjects : []).map((s: string, i: number) => (
                        <span key={i} className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-medium">{s}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Classes</p>
                  {editing ? (
                    <div className="flex flex-wrap gap-1.5">
                      {classesList.map(c => (
                        <button key={c} type="button"
                          onClick={() => setEditData({ ...editData, classes: toggleArrayItem(editData.classes || [], c) })}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${(editData.classes || []).includes(c) ? 'bg-teal-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                        >{c}</button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {(Array.isArray(tutorProfile.classes) ? tutorProfile.classes : []).map((c: string, i: number) => (
                        <span key={i} className="px-2.5 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-full text-xs font-medium">{c}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Boards</p>
                  {editing ? (
                    <div className="flex flex-wrap gap-1.5">
                      {boardsList.map(b => (
                        <button key={b} type="button"
                          onClick={() => setEditData({ ...editData, boards: toggleArrayItem(editData.boards || [], b) })}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${(editData.boards || []).includes(b) ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                        >{b}</button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {(Array.isArray(tutorProfile.boards) ? tutorProfile.boards : []).map((b: string, i: number) => (
                        <span key={i} className="px-2.5 py-1 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-xs font-medium">{b}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Languages</p>
                  {editing ? (
                    <div className="flex flex-wrap gap-1.5">
                      {languagesList.map(l => (
                        <button key={l} type="button"
                          onClick={() => setEditData({ ...editData, languages: toggleArrayItem(editData.languages || [], l) })}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${(editData.languages || []).includes(l) ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                        >{l}</button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {(Array.isArray(tutorProfile.languages) ? tutorProfile.languages : []).map((l: string, i: number) => (
                        <span key={i} className="px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium">{l}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Qualification</p>
                  {editing ? (
                    <select
                      value={editData.highest_qualification || ''}
                      onChange={e => setEditData({ ...editData, highest_qualification: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      title="Qualification"
                    >
                      <option value="">Select Qualification</option>
                      {qualificationsList.map(q => <option key={q} value={q}>{q}</option>)}
                    </select>
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5">{tutorProfile.highest_qualification || '—'}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Experience</p>
                  {editing ? (
                    <input
                      type="number" min={0} max={50}
                      value={editData.experience_years || 0}
                      onChange={e => setEditData({ ...editData, experience_years: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      placeholder="Years of experience"
                    />
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5">{tutorProfile.experience_years || 0} years</p>
                  )}
                </div>
              </div>
            </div>

            {/* About & Bio */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-500" /> About
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Bio</p>
                  {editing ? (
                    <textarea
                      value={editData.bio || ''}
                      onChange={e => setEditData({ ...editData, bio: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      rows={4}
                      placeholder="Write about yourself, your teaching experience, and approach..."
                    />
                  ) : (
                    <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">{tutorProfile.bio || 'No bio provided.'}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Teaching Methodology</p>
                  {editing ? (
                    <textarea
                      value={editData.teaching_methodology || ''}
                      onChange={e => setEditData({ ...editData, teaching_methodology: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      rows={3}
                      placeholder="Describe your teaching methodology..."
                    />
                  ) : (
                    <p className="text-sm text-gray-700 dark:text-gray-300">{tutorProfile.teaching_methodology || 'Not specified.'}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Why Choose Me</p>
                  {editing ? (
                    <textarea
                      value={editData.why_choose_me || ''}
                      onChange={e => setEditData({ ...editData, why_choose_me: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      rows={3}
                      placeholder="Why should students choose you as their tutor?"
                    />
                  ) : (
                    <p className="text-sm text-gray-700 dark:text-gray-300">{tutorProfile.why_choose_me || 'Not specified.'}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Availability & Fees */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-500" /> Availability & Fees
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Available Days</p>
                  {editing ? (
                    <div className="flex flex-wrap gap-1.5">
                      {daysOfWeek.map(d => (
                        <button key={d} type="button"
                          onClick={() => setEditData({ ...editData, available_days: toggleArrayItem(editData.available_days || [], d) })}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${(editData.available_days || []).includes(d) ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                        >{d}</button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {(Array.isArray(tutorProfile.available_days) ? tutorProfile.available_days : []).map((d: string, i: number) => (
                        <span key={i} className="px-2.5 py-1 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-medium">{d}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Time Slots</p>
                  {editing ? (
                    <div className="flex flex-wrap gap-1.5">
                      {timeSlotOptions.map(({ key, label }) => {
                        const slots = editData.available_time_slots || {};
                        return (
                          <button key={key} type="button"
                            onClick={() => setEditData({ ...editData, available_time_slots: { ...slots, [key]: !slots[key] } })}
                            className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${slots[key] ? 'bg-amber-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                          >{label}</button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {tutorProfile.available_time_slots &&
                        Object.entries(tutorProfile.available_time_slots)
                          .filter(([, v]) => v)
                          .map(([slot], i) => (
                            <span key={i} className="px-2.5 py-1 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded-full text-xs font-medium capitalize">{slot}</span>
                          ))
                      }
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Hourly Rate (₹)</p>
                  {editing ? (
                    <input
                      type="number" min={0}
                      value={editData.hourly_rate || ''}
                      onChange={e => setEditData({ ...editData, hourly_rate: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      placeholder="e.g. 500"
                    />
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5 font-semibold">₹{tutorProfile.hourly_rate}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Monthly Rate (₹)</p>
                  {editing ? (
                    <input
                      type="number" min={0}
                      value={editData.monthly_rate || ''}
                      onChange={e => setEditData({ ...editData, monthly_rate: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      placeholder="e.g. 5000"
                    />
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5 font-semibold">{tutorProfile.monthly_rate > 0 ? `₹${tutorProfile.monthly_rate}` : '—'}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Negotiable</p>
                  {editing ? (
                    <label className="flex items-center gap-2 cursor-pointer mt-1">
                      <input
                        type="checkbox"
                        checked={editData.is_negotiable || false}
                        onChange={e => setEditData({ ...editData, is_negotiable: e.target.checked })}
                        className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Fee is negotiable</span>
                    </label>
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5">{tutorProfile.is_negotiable ? 'Yes' : 'No'}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Free Demo Class</p>
                  {editing ? (
                    <label className="flex items-center gap-2 cursor-pointer mt-1">
                      <input
                        type="checkbox"
                        checked={editData.demo_class_free || false}
                        onChange={e => setEditData({ ...editData, demo_class_free: e.target.checked })}
                        className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Offer free demo class</span>
                    </label>
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5">{tutorProfile.demo_class_free ? 'Yes' : 'No'}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-500" /> Location
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Full Name</p>
                  {editing ? (
                    <input
                      type="text"
                      value={editData.full_name || ''}
                      onChange={e => setEditData({ ...editData, full_name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      placeholder="Full Name"
                    />
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5">{tutorProfile.full_name || '—'}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Phone</p>
                  {editing ? (
                    <input
                      type="tel"
                      value={editData.phone || ''}
                      onChange={e => setEditData({ ...editData, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      placeholder="Phone Number"
                    />
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5">{tutorProfile.phone || '—'}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Area</p>
                  {editing ? (
                    <input
                      type="text"
                      value={editData.area || ''}
                      onChange={e => setEditData({ ...editData, area: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      placeholder="Area / Locality"
                    />
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5">{tutorProfile.area || '—'}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">City</p>
                  {editing ? (
                    <input
                      type="text"
                      value={editData.city || ''}
                      onChange={e => setEditData({ ...editData, city: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      placeholder="City"
                    />
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5">{tutorProfile.city || '—'}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">State</p>
                  {editing ? (
                    <select
                      value={editData.state || ''}
                      onChange={e => setEditData({ ...editData, state: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      title="State"
                    >
                      <option value="">Select State</option>
                      {statesList.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5">{tutorProfile.state || '—'}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Pincode</p>
                  {editing ? (
                    <input
                      type="text" maxLength={6}
                      value={editData.pincode || ''}
                      onChange={e => setEditData({ ...editData, pincode: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      placeholder="Pincode"
                    />
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5">{tutorProfile.pincode || '—'}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Service Radius (km)</p>
                  {editing ? (
                    <input
                      type="number" min={1} max={50}
                      value={editData.service_radius_km || 5}
                      onChange={e => setEditData({ ...editData, service_radius_km: parseInt(e.target.value) || 5 })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      placeholder="Service radius in km"
                    />
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5">{tutorProfile.service_radius_km || 5} km</p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Full Address</p>
                  {editing ? (
                    <textarea
                      value={editData.full_address || ''}
                      onChange={e => setEditData({ ...editData, full_address: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                      rows={2}
                      placeholder="Enter your complete address..."
                    />
                  ) : (
                    <p className="text-sm text-gray-900 dark:text-white mt-0.5">{tutorProfile.full_address || '—'}</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default HomeTutorProfilePage;
