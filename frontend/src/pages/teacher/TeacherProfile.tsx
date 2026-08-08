import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Camera,
  Mail,
  Phone,
  MapPin,
  Calendar,
  GraduationCap,
  BookOpen,
  Award,
  Clock,
  Star,
  Video,
  Plus,
  X,
  Edit2,
  Check,
  Save,
  Loader2,
  Linkedin,
  Globe
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';

const AUTH_API = API_BASE_URL;
const TEACHER_API = process.env.REACT_APP_TEACHER_API_URL || API_BASE_URL;

// Types
interface Subject {
  name: string;
  level: string;
  experience: string;
}

interface Education {
  degree: string;
  institution: string;
  year: string;
}

interface Certification {
  name: string;
  issuer: string;
  year: string;
}

interface Experience {
  role: string;
  organization: string;
  duration: string;
}

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  city: string;
  state: string;
  country: string;
  avatar: string | null;
  coverPhoto: string | null;
  headline: string;
  bio: string;
  website: string;
  linkedin: string;
  subjects: Subject[];
  education: Education[];
  certifications: Certification[];
  experience: Experience[];
  teachingModes: string[];
  rating: number;
  totalReviews: number;
  totalStudents: number;
  totalSessions: number;
  qualifications: string;
  experienceYears: number;
  coachingName: string;
  languages: string[];
  verificationStatus: string;
  joinedAt: string;
  feeRangeMin: number;
  feeRangeMax: number;
}

const emptyProfile: ProfileData = {
  name: '',
  email: '',
  phone: '',
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  city: '',
  state: '',
  country: 'India',
  avatar: null,
  coverPhoto: null,
  headline: '',
  bio: '',
  website: '',
  linkedin: '',
  subjects: [],
  education: [],
  certifications: [],
  experience: [],
  teachingModes: [],
  rating: 0,
  totalReviews: 0,
  totalStudents: 0,
  totalSessions: 0,
  qualifications: '',
  experienceYears: 0,
  coachingName: '',
  languages: [],
  verificationStatus: 'pending',
  joinedAt: '',
  feeRangeMin: 0,
  feeRangeMax: 0,
};

const TeacherProfile: React.FC = () => {
  const { user, token } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('about');
  const [showAddModal, setShowAddModal] = useState(false);
  const [addModalType, setAddModalType] = useState<'education' | 'certification' | 'experience' | 'subject' | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [editingWebsite, setEditingWebsite] = useState(false);
  const [editingLinkedin, setEditingLinkedin] = useState(false);
  const [websiteInput, setWebsiteInput] = useState('');
  const [linkedinInput, setLinkedinInput] = useState('');

  const [profile, setProfile] = useState<ProfileData>(emptyProfile);
  const [editForm, setEditForm] = useState<ProfileData>(emptyProfile);
  const [modalForm, setModalForm] = useState<any>({});
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  /* ─── Image Upload ─── */
  const handleImageUpload = async (file: File, type: 'avatar' | 'cover') => {
    const isAvatar = type === 'avatar';
    // Use freshest token available
    const currentToken = token || localStorage.getItem('token');
    if (!currentToken) {
      setSaveMessage('Session expired. Please log in again.');
      setTimeout(() => setSaveMessage(''), 4000);
      return;
    }
    if (isAvatar) setUploadingAvatar(true); else setUploadingCover(true);

    try {
      const formData = new FormData();
      formData.append('image', file);

      let endpoint: string;
      if (isAvatar) {
        endpoint = `${AUTH_API}/api/v1/upload/profile-image`;
      } else {
        formData.append('folder', 'careerpilot/covers');
        endpoint = `${AUTH_API}/api/v1/upload/image`;
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { Authorization: `Bearer ${currentToken}` },
        body: formData,
      });

      const data = await res.json();
      if (res.status === 401) {
        setSaveMessage('Session expired. Please log in again and retry.');
        setTimeout(() => setSaveMessage(''), 4000);
        return;
      }
      if (data.success && data.data?.url) {
        const url = data.data.url;
        if (isAvatar) {
          setProfile(prev => ({ ...prev, avatar: url }));
          setEditForm(prev => ({ ...prev, avatar: url }));
          // Persist avatar URL to auth-service user_profiles table
          fetch(`${AUTH_API}/api/v1/profile`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${currentToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ avatarUrl: url }),
          }).catch(() => {});
          // Also update teachers table so photo shows in Find Teachers
          fetch(`${AUTH_API}/api/v1/profile/teacher-photos`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${currentToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ profileImage: url }),
          }).catch(() => {});
        } else {
          setProfile(prev => ({ ...prev, coverPhoto: url }));
          setEditForm(prev => ({ ...prev, coverPhoto: url }));
          // Persist cover photo URL to auth-service user_profiles table
          fetch(`${AUTH_API}/api/v1/profile`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${currentToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ coverPhotoUrl: url }),
          }).catch(() => {});
          // Also update teachers table so photo shows in Find Teachers
          fetch(`${AUTH_API}/api/v1/profile/teacher-photos`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${currentToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ coverImage: url }),
          }).catch(() => {});
        }
        setSaveMessage(`${isAvatar ? 'Profile' : 'Cover'} photo updated!`);
        setTimeout(() => setSaveMessage(''), 3000);
      } else {
        setSaveMessage(data.error || 'Upload failed. Please try again.');
        setTimeout(() => setSaveMessage(''), 3000);
      }
    } catch {
      setSaveMessage('Upload failed. Please try again.');
      setTimeout(() => setSaveMessage(''), 3000);
    } finally {
      if (isAvatar) setUploadingAvatar(false); else setUploadingCover(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setSaveMessage('Please select an image file.');
      setTimeout(() => setSaveMessage(''), 3000);
      return;
    }

    // Validate file size (5MB for avatar, 10MB for cover)
    const maxSize = type === 'avatar' ? 5 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setSaveMessage(`File too large. Maximum ${type === 'avatar' ? '5MB' : '10MB'}.`);
      setTimeout(() => setSaveMessage(''), 3000);
      return;
    }

    handleImageUpload(file, type);
    // Reset the input so the same file can be selected again
    e.target.value = '';
  };

  // Fetch profile data on mount
  useEffect(() => {
    fetchProfileData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      // Fetch both auth‐service profile and teacher‐service data in parallel
      const authPromise = fetch(`${AUTH_API}/api/v1/auth/profile`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      const teacherPromise = user?.id
        ? fetch(`${TEACHER_API}/${user.id}`)
        : Promise.resolve(null);

      const [authRes, teacherRes] = await Promise.all([authPromise, teacherPromise]);

      let authData: any = null;
      let teacherData: any = null;

      if (authRes.ok) {
        const json = await authRes.json();
        if (json.success) authData = json.data;
      }
      if (teacherRes && teacherRes.ok) {
        const json = await teacherRes.json();
        if (json.success) teacherData = json.data;
      }

      const userInfo = authData?.user || {};
      const up = userInfo.profile || {}; // user_profile row

      // Parse teacher subjects
      let parsedSubjects: Subject[] = [];
      if (teacherData?.subjects) {
        try {
          const raw = typeof teacherData.subjects === 'string' ? JSON.parse(teacherData.subjects) : teacherData.subjects;
          if (Array.isArray(raw)) {
            parsedSubjects = raw.map((s: any) =>
              typeof s === 'string' ? { name: s, level: 'Intermediate', experience: '' } : s,
            );
          }
        } catch {
          /* ignore */
        }
      }

      const safeJsonParse = (val: any): any[] => {
        if (!val) return [];
        if (Array.isArray(val)) return val;
        try { return JSON.parse(val); } catch { return []; }
      };

      const firstName = userInfo.firstName || up.firstName || '';
      const lastName = userInfo.lastName || up.lastName || '';

      const merged: ProfileData = {
        name: `${firstName} ${lastName}`.trim() || teacherData?.name || user?.email || '',
        email: userInfo.email || user?.email || '',
        phone: userInfo.phone || user?.phone || teacherData?.phone || '',
        firstName,
        lastName,
        dateOfBirth: up.dateOfBirth || '',
        gender: up.gender || '',
        city: up.city || teacherData?.city || '',
        state: up.state || teacherData?.state || '',
        country: up.country || 'India',
        avatar: teacherData?.profile_image || up.avatarUrl || null,
        coverPhoto: teacherData?.cover_image || up.coverPhotoUrl || null,
        headline: teacherData?.qualifications
          ? `${teacherData.qualifications} | ${teacherData.experience_years || 0}+ Years Experience`
          : '',
        bio: teacherData?.bio || '',
        website: up.website || '',
        linkedin: up.linkedin || '',
        subjects: parsedSubjects,
        education: safeJsonParse(up.education),
        certifications: safeJsonParse(up.certifications),
        experience: safeJsonParse(up.experience),
        teachingModes: teacherData?.teaching_mode ? [teacherData.teaching_mode] : [],
        rating: teacherData?.rating || 0,
        totalReviews: teacherData?.total_reviews || 0,
        totalStudents: 0,
        totalSessions: 0,
        qualifications: teacherData?.qualifications || '',
        experienceYears: teacherData?.experience_years || 0,
        coachingName: teacherData?.coaching_name || '',
        languages: safeJsonParse(up.languagesKnown),
        verificationStatus: teacherData?.verified ? 'verified' : userInfo.teacherApplicationStatus || 'pending',
        joinedAt: userInfo.createdAt || '',
        feeRangeMin: teacherData?.fee_range_min || 0,
        feeRangeMax: teacherData?.fee_range_max || 0,
      };

      setProfile(merged);
      setEditForm(merged);
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      // Fallback: use whatever we have from AuthContext
      if (user) {
        const fb: ProfileData = {
          ...emptyProfile,
          name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
          email: user.email,
          phone: user.phone || '',
          firstName: user.firstName || '',
          lastName: user.lastName || '',
        };
        setProfile(fb);
        setEditForm(fb);
      }
    } finally {
      setLoading(false);
    }
  };

  /* ─── Save ─── */
  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${AUTH_API}/api/v1/profile`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: editForm.firstName,
          lastName: editForm.lastName,
          dateOfBirth: editForm.dateOfBirth || undefined,
          gender: editForm.gender || undefined,
          city: editForm.city || undefined,
          state: editForm.state || undefined,
          country: editForm.country || 'India',
          website: editForm.website || undefined,
          linkedin: editForm.linkedin || undefined,
        }),
      });

      if (res.ok) {
        setProfile({ ...editForm, name: `${editForm.firstName} ${editForm.lastName}`.trim() });
        setIsEditing(false);
        setSaveMessage('Profile updated successfully!');
      } else {
        setSaveMessage('Failed to save profile. Please try again.');
      }
    } catch {
      setSaveMessage('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  /* ─── Add‑item modal helpers ─── */
  const handleAddClick = (type: 'education' | 'certification' | 'experience' | 'subject') => {
    setAddModalType(type);
    setModalForm({});
    setShowAddModal(true);
  };

  const handleAddItem = () => {
    if (!addModalType) return;
    const updated = { ...profile };
    switch (addModalType) {
      case 'education':
        if (modalForm.degree && modalForm.institution)
          updated.education = [...updated.education, { degree: modalForm.degree, institution: modalForm.institution, year: modalForm.year || '' }];
        break;
      case 'certification':
        if (modalForm.name && modalForm.issuer)
          updated.certifications = [...updated.certifications, { name: modalForm.name, issuer: modalForm.issuer, year: modalForm.year || '' }];
        break;
      case 'experience':
        if (modalForm.role && modalForm.organization)
          updated.experience = [...updated.experience, { role: modalForm.role, organization: modalForm.organization, duration: modalForm.duration || '' }];
        break;
      case 'subject':
        if (modalForm.name)
          updated.subjects = [...updated.subjects, { name: modalForm.name, level: modalForm.level || 'Intermediate', experience: modalForm.experience || '' }];
        break;
    }
    setProfile(updated);
    setEditForm(updated);
    setShowAddModal(false);
    setModalForm({});
  };

  const location = [profile.city, profile.state].filter(Boolean).join(', ');

  /* ─── Loading state ─── */
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Loading your profile...</p>
        </div>
      </div>
    );
  }

  /* ─── Render ─── */
  return (
    <div className="space-y-6">
      {/* Toast */}
      {saveMessage && (
        <div
          className={`p-4 rounded-xl text-sm font-medium ${
            saveMessage.includes('success')
              ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 border dark:border-gray-700 border-green-200 dark:border-green-800'
              : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border dark:border-gray-700 border-red-200 dark:border-red-800'
          }`}
        >
          {saveMessage}
        </div>
      )}

      {/* Cover & Profile Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
        {/* Cover Photo */}
        <div className="h-48 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 relative overflow-hidden">
          {profile.coverPhoto && <img src={profile.coverPhoto} alt="Cover" className="w-full h-full object-cover" />}
          {uploadingCover && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
          )}
          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            title="Upload cover photo"
            className="hidden"
            onChange={(e) => handleFileSelect(e, 'cover')}
          />
          <button
            title="Change cover photo"
            aria-label="Change cover photo"
            onClick={() => coverInputRef.current?.click()}
            disabled={uploadingCover}
            className="absolute top-4 right-4 p-2 bg-black/30 text-white rounded-lg hover:bg-black/50 disabled:opacity-50"
          >
            <Camera size={20} />
          </button>
        </div>

        {/* Profile Info */}
        <div className="px-6 pb-6">
          <div className="flex flex-col md:flex-row md:items-end gap-4 -mt-16 relative z-10">
            {/* Avatar */}
            <div className="relative">
              <div className="w-32 h-32 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 border-4 border-white shadow-lg dark:shadow-gray-900/30 flex items-center justify-center overflow-hidden">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-16 h-16 text-indigo-600 dark:text-indigo-400" />
                )}
              </div>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                title="Upload profile photo"
                className="hidden"
                onChange={(e) => handleFileSelect(e, 'avatar')}
              />
              {uploadingAvatar && (
                <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center z-10">
                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                </div>
              )}
              <button
                title="Change profile photo"
                aria-label="Change profile photo"
                onClick={() => avatarInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute bottom-2 right-2 p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 shadow-lg dark:shadow-gray-900/30 disabled:opacity-50"
              >
                <Camera size={16} />
              </button>
            </div>

            {/* Name & headline */}
            <div className="flex-1 md:pb-2">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{profile.name || 'Your Name'}</h1>
                    {profile.verificationStatus === 'verified' && (
                      <span className="p-1 bg-green-100 dark:bg-green-900/40 rounded-full">
                        <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                      </span>
                    )}
                  </div>
                  {profile.coachingName && <p className="text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">{profile.coachingName}</p>}
                  <p className="text-gray-500 dark:text-gray-400 mt-1">
                    {profile.headline ||
                      (profile.qualifications
                        ? `${profile.qualifications} | ${profile.experienceYears}+ Years Experience`
                        : 'Complete your profile to add a headline')}
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (isEditing) {
                      handleSaveProfile();
                    } else {
                      setEditForm({ ...profile });
                      setIsEditing(true);
                    }
                  }}
                  disabled={saving}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    isEditing ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                  }`}
                >
                  {saving ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> Saving...
                    </>
                  ) : isEditing ? (
                    <>
                      <Save size={18} /> Save Profile
                    </>
                  ) : (
                    <>
                      <Edit2 size={18} /> Edit Profile
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
              <span className="font-semibold text-gray-800 dark:text-gray-100">{profile.rating || 0}</span>
              <span className="text-gray-500 dark:text-gray-400">({profile.totalReviews} reviews)</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
              <User className="w-5 h-5 text-gray-400" />
              <span>{profile.totalStudents} students</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
              <Calendar className="w-5 h-5 text-gray-400" />
              <span>{profile.totalSessions} sessions</span>
            </div>
            {location && (
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                <MapPin className="w-5 h-5 text-gray-400" />
                <span>{location}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ──────────── Tabs ──────────── */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="flex overflow-x-auto border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
          {['about', 'subjects', 'education', 'experience'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 text-sm font-medium capitalize whitespace-nowrap transition-colors ${
                activeTab === tab ? 'text-indigo-600 dark:text-indigo-400 border-b dark:border-gray-700-2 border-indigo-600' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* ─── About ─── */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              {/* Bio */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">About Me</h3>
                {isEditing ? (
                  <textarea
                    value={editForm.bio}
                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    placeholder="Write something about yourself, your teaching style, and experience..."
                    rows={4}
                    className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                ) : (
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                    {profile.bio || <span className="italic text-gray-400">No bio added yet. Click "Edit Profile" to add one.</span>}
                  </p>
                )}
              </div>

              {/* Editable personal fields */}
              {isEditing && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">Personal Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">First Name</label>
                      <input
                        type="text"
                        title="First Name"
                        value={editForm.firstName}
                        onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                        className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Name</label>
                      <input
                        type="text"
                        title="Last Name"
                        value={editForm.lastName}
                        onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                        className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        title="Date of Birth"
                        value={editForm.dateOfBirth}
                        onChange={(e) => setEditForm({ ...editForm, dateOfBirth: e.target.value })}
                        className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender</label>
                      <select
                        title="Gender"
                        aria-label="Gender"
                        value={editForm.gender}
                        onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                        className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-800"
                      >
                        <option value="">Select</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                      <input
                        type="text"
                        title="City"
                        value={editForm.city}
                        onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                        className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State</label>
                      <input
                        type="text"
                        title="State"
                        value={editForm.state}
                        onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                        className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Contact Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
                      <p className="font-medium text-gray-800 dark:text-gray-100">{profile.email || 'Not set'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Phone</p>
                      <p className="font-medium text-gray-800 dark:text-gray-100">{profile.phone || 'Not set'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <Globe className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Website</p>
                      {editingWebsite ? (
                        <div className="flex items-center gap-2 mt-1">
                          <input
                            type="url"
                            title="Website URL"
                            value={websiteInput}
                            onChange={(e) => setWebsiteInput(e.target.value)}
                            placeholder="https://yourwebsite.com"
                            className="flex-1 px-3 py-1.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            autoFocus
                          />
                          <button
                            title="Save website"
                            aria-label="Save website"
                            onClick={() => {
                              const updated = { ...profile, website: websiteInput };
                              setProfile(updated);
                              setEditForm(updated);
                              setEditingWebsite(false);
                              // Persist to backend
                              fetch(`${AUTH_API}/api/v1/profile`, {
                                method: 'POST',
                                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                                body: JSON.stringify({ website: websiteInput || undefined }),
                              }).catch(() => {});
                            }}
                            className="p-1.5 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded-lg"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            title="Cancel"
                            aria-label="Cancel website edit"
                            onClick={() => setEditingWebsite(false)}
                            className="p-1.5 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          {profile.website ? (
                            <a href={profile.website} target="_blank" rel="noopener noreferrer" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline truncate">{profile.website}</a>
                          ) : (
                            <p className="font-medium text-gray-400 dark:text-gray-500 dark:text-gray-400 italic">Not set</p>
                          )}
                          <button
                            title="Edit website"
                            aria-label="Edit website"
                            onClick={() => { setWebsiteInput(profile.website || ''); setEditingWebsite(true); }}
                            className="p-1.5 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <Linkedin className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-500 dark:text-gray-400">LinkedIn</p>
                      {editingLinkedin ? (
                        <div className="flex items-center gap-2 mt-1">
                          <input
                            type="url"
                            title="LinkedIn URL"
                            value={linkedinInput}
                            onChange={(e) => setLinkedinInput(e.target.value)}
                            placeholder="https://linkedin.com/in/yourprofile"
                            className="flex-1 px-3 py-1.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            autoFocus
                          />
                          <button
                            title="Save LinkedIn"
                            aria-label="Save LinkedIn"
                            onClick={() => {
                              const updated = { ...profile, linkedin: linkedinInput };
                              setProfile(updated);
                              setEditForm(updated);
                              setEditingLinkedin(false);
                              // Persist to backend
                              fetch(`${AUTH_API}/api/v1/profile`, {
                                method: 'POST',
                                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                                body: JSON.stringify({ linkedin: linkedinInput || undefined }),
                              }).catch(() => {});
                            }}
                            className="p-1.5 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded-lg"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            title="Cancel"
                            aria-label="Cancel LinkedIn edit"
                            onClick={() => setEditingLinkedin(false)}
                            className="p-1.5 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          {profile.linkedin ? (
                            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline truncate">{profile.linkedin}</a>
                          ) : (
                            <p className="font-medium text-gray-400 dark:text-gray-500 dark:text-gray-400 italic">Not set</p>
                          )}
                          <button
                            title="Edit LinkedIn"
                            aria-label="Edit LinkedIn"
                            onClick={() => { setLinkedinInput(profile.linkedin || ''); setEditingLinkedin(true); }}
                            className="p-1.5 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Teaching Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">Teaching Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl">
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-2">
                      <Clock className="w-5 h-5" />
                      <span className="font-medium">Fee Range</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                      {profile.feeRangeMin || profile.feeRangeMax
                        ? `₹${profile.feeRangeMin} - ₹${profile.feeRangeMax}`
                        : 'Not set'}
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-xl">
                    <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-2">
                      <Video className="w-5 h-5" />
                      <span className="font-medium">Teaching Mode</span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {profile.teachingModes.length > 0 ? (
                        profile.teachingModes.map((mode) => (
                          <span key={mode} className="px-3 py-1 bg-white dark:bg-gray-800 rounded-full text-sm capitalize text-gray-700 dark:text-gray-300">
                            {mode}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">Not set</span>
                      )}
                    </div>
                  </div>
                  <div className="p-4 bg-purple-50 dark:bg-purple-900/30 rounded-xl">
                    <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 mb-2">
                      <GraduationCap className="w-5 h-5" />
                      <span className="font-medium">Experience</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                      {profile.experienceYears ? `${profile.experienceYears} Years` : 'Not set'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Location */}
              {(profile.city || profile.state) && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">Location</h3>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-800 dark:text-gray-100">{location}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{profile.country}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ─── Subjects ─── */}
          {activeTab === 'subjects' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Subjects I Teach</h3>
                <button onClick={() => handleAddClick('subject')} className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 dark:text-indigo-200">
                  <Plus size={18} />
                  Add Subject
                </button>
              </div>
              {profile.subjects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {profile.subjects.map((subject, index) => (
                    <div key={index} className="p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl hover:border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30/30 transition-colors">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
                          <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <h4 className="font-semibold text-gray-800 dark:text-gray-100">{subject.name}</h4>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span
                          className={`px-2 py-0.5 rounded-full ${
                            subject.level === 'Expert'
                              ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300'
                              : subject.level === 'Advanced'
                              ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                              : 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300'
                          }`}
                        >
                          {subject.level}
                        </span>
                        {subject.experience && <span className="text-gray-500 dark:text-gray-400">{subject.experience}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-400 dark:text-gray-500 dark:text-gray-400">
                  <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
                  <p>No subjects added yet. Click "Add Subject" to get started.</p>
                </div>
              )}
            </div>
          )}

          {/* ─── Education ─── */}
          {activeTab === 'education' && (
            <div className="space-y-6">
              {/* Education */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Education</h3>
                  <button onClick={() => handleAddClick('education')} className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 dark:text-indigo-200">
                    <Plus size={18} />
                    Add Education
                  </button>
                </div>
                {profile.education.length > 0 ? (
                  <div className="space-y-4">
                    {profile.education.map((edu, index) => (
                      <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                        <div className="p-3 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
                          <GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800 dark:text-gray-100">{edu.degree}</h4>
                          <p className="text-gray-600 dark:text-gray-400">{edu.institution}</p>
                          {edu.year && <p className="text-sm text-gray-500 dark:text-gray-400">{edu.year}</p>}
                        </div>
                        <button title="Edit education" aria-label="Edit education" className="p-2 text-gray-400 hover:text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                          <Edit2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-400 dark:text-gray-500 dark:text-gray-400">
                    <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-40" />
                    <p>No education added yet.</p>
                  </div>
                )}
              </div>

              {/* Qualifications */}
              {profile.qualifications && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">Qualifications</h3>
                  <div className="flex items-start gap-4 p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl">
                    <div className="p-3 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
                      <Award className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 dark:text-gray-100">{profile.qualifications}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Highest Qualification</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Certifications */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Certifications</h3>
                  <button onClick={() => handleAddClick('certification')} className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 dark:text-indigo-200">
                    <Plus size={18} />
                    Add Certification
                  </button>
                </div>
                {profile.certifications.length > 0 ? (
                  <div className="space-y-4">
                    {profile.certifications.map((cert, index) => (
                      <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                        <div className="p-3 bg-yellow-100 dark:bg-yellow-900/40 rounded-lg">
                          <Award className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800 dark:text-gray-100">{cert.name}</h4>
                          <p className="text-gray-600 dark:text-gray-400">{cert.issuer}</p>
                          {cert.year && <p className="text-sm text-gray-500 dark:text-gray-400">{cert.year}</p>}
                        </div>
                        <button title="Edit certification" aria-label="Edit certification" className="p-2 text-gray-400 hover:text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                          <Edit2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-400 dark:text-gray-500 dark:text-gray-400">
                    <Award className="w-12 h-12 mx-auto mb-3 opacity-40" />
                    <p>No certifications added yet.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ─── Experience ─── */}
          {activeTab === 'experience' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Work Experience</h3>
                <button onClick={() => handleAddClick('experience')} className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 dark:text-indigo-200">
                  <Plus size={18} />
                  Add Experience
                </button>
              </div>
              {profile.experience.length > 0 ? (
                <div className="space-y-4">
                  {profile.experience.map((exp, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                      <div className="p-3 bg-green-100 dark:bg-green-900/40 rounded-lg">
                        <BookOpen className="w-6 h-6 text-green-600 dark:text-green-400" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-100">{exp.role}</h4>
                        <p className="text-gray-600 dark:text-gray-400">{exp.organization}</p>
                        {exp.duration && <p className="text-sm text-gray-500 dark:text-gray-400">{exp.duration}</p>}
                      </div>
                      <button title="Edit experience" aria-label="Edit experience" className="p-2 text-gray-400 hover:text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                        <Edit2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-400 dark:text-gray-500 dark:text-gray-400">
                  <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
                  <p>No work experience added yet.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom edit bar */}
      {isEditing && (
        <div className="flex justify-end gap-3">
          <button
            onClick={() => {
              setIsEditing(false);
              setEditForm(profile);
            }}
            className="px-6 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
          >
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            Save Changes
          </button>
        </div>
      )}

      {/* ──────────── Add Modal ──────────── */}
      {showAddModal && addModalType && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 capitalize">Add {addModalType}</h2>
            <button title="Close" aria-label="Close" onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {addModalType === 'education' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Degree</label>
                    <input
                      type="text"
                      value={modalForm.degree || ''}
                      onChange={(e) => setModalForm({ ...modalForm, degree: e.target.value })}
                      placeholder="e.g., B.Sc. in Mathematics"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Institution</label>
                    <input
                      type="text"
                      value={modalForm.institution || ''}
                      onChange={(e) => setModalForm({ ...modalForm, institution: e.target.value })}
                      placeholder="e.g., Delhi University"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Year</label>
                    <input
                      type="text"
                      value={modalForm.year || ''}
                      onChange={(e) => setModalForm({ ...modalForm, year: e.target.value })}
                      placeholder="e.g., 2020"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </>
              )}
              {addModalType === 'certification' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Certification Name</label>
                    <input
                      type="text"
                      value={modalForm.name || ''}
                      onChange={(e) => setModalForm({ ...modalForm, name: e.target.value })}
                      placeholder="e.g., Teaching Excellence Award"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Issuing Organization</label>
                    <input
                      type="text"
                      value={modalForm.issuer || ''}
                      onChange={(e) => setModalForm({ ...modalForm, issuer: e.target.value })}
                      placeholder="e.g., NCERT"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Year</label>
                    <input
                      type="text"
                      value={modalForm.year || ''}
                      onChange={(e) => setModalForm({ ...modalForm, year: e.target.value })}
                      placeholder="e.g., 2021"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </>
              )}
              {addModalType === 'experience' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Role</label>
                    <input
                      type="text"
                      value={modalForm.role || ''}
                      onChange={(e) => setModalForm({ ...modalForm, role: e.target.value })}
                      placeholder="e.g., Senior Faculty"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Organization</label>
                    <input
                      type="text"
                      value={modalForm.organization || ''}
                      onChange={(e) => setModalForm({ ...modalForm, organization: e.target.value })}
                      placeholder="e.g., ABC Coaching Center"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Duration</label>
                    <input
                      type="text"
                      value={modalForm.duration || ''}
                      onChange={(e) => setModalForm({ ...modalForm, duration: e.target.value })}
                      placeholder="e.g., 2018-2022"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </>
              )}
              {addModalType === 'subject' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Subject</label>
                    <input
                      type="text"
                      value={modalForm.name || ''}
                      onChange={(e) => setModalForm({ ...modalForm, name: e.target.value })}
                      placeholder="e.g., Mathematics"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Expertise Level</label>
                    <select
                      title="Expertise Level"
                      aria-label="Expertise Level"
                      value={modalForm.level || 'Intermediate'}
                      onChange={(e) => setModalForm({ ...modalForm, level: e.target.value })}
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-800"
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                      <option>Expert</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Years of Experience</label>
                    <input
                      type="text"
                      value={modalForm.experience || ''}
                      onChange={(e) => setModalForm({ ...modalForm, experience: e.target.value })}
                      placeholder="e.g., 5 years"
                      className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </>
              )}
            </div>
            <div className="p-6 border-t dark:border-gray-700 border-gray-100 flex gap-3">
              <button onClick={() => setShowAddModal(false)} className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                Cancel
              </button>
              <button onClick={handleAddItem} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherProfile;
