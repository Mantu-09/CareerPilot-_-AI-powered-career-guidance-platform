import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Calendar,
  Shield,
  Edit2,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  GraduationCap,
  BookOpen,
  Award,
  Clock,
  ClipboardCheck,
  ArrowRight,
  Sparkles,
  MapPin,
  Target,
  Brain,
  Star,
  DollarSign,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Camera,
  Loader2,
  ShieldCheck,
  Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getVerificationProvider,
  sendFirebaseEmailVerification,
  checkAndSyncEmailVerification,
  sendFirebasePhoneOtp,
  verifyFirebasePhoneOtp,
} from '../services/firebaseVerification';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { notesPaymentApi, PurchasedNote } from '../services/notesApi';
import { useRoommateProfile } from '../hooks/useRoommateProfile';

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Safely parse a JSON-encoded array coming from the backend */
const parseJsonArray = (val: any): string[] => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return val.split(',').map((s: string) => s.trim()).filter(Boolean);
    }
  }
  return [];
};

/** Display label for education level */
const educationLabel = (level?: string) => {
  const map: Record<string, string> = {
    '10th': 'Class 10th',
    '11th': 'Class 11th',
    '12th': 'Class 12th',
    'graduation': 'Graduation',
    'postgraduation': 'Post Graduation',
  };
  return level ? map[level] || level : 'Not set';
};

// ── Sub-components ───────────────────────────────────────────────────────────

/** RentMate profile card — visible on mobile (no Navbar dropdown on mobile) */
const RentMateProfileBanner: React.FC<{ navigate: ReturnType<typeof useNavigate> }> = ({ navigate }) => {
  const { hasProfile, isLoading } = useRoommateProfile();

  if (isLoading) return null; // Don't flash while checking


  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      {hasProfile ? (
        /* User has a RentMate profile — show manage card */
        <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 rounded-2xl p-5 text-white shadow-xl dark:shadow-gray-900/40 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="relative flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <Home className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <CheckCircle className="w-4 h-4 text-green-300" />
                <span className="text-green-300 text-xs font-semibold">Profile Active</span>
              </div>
              <h3 className="text-base font-bold leading-tight">My RentMate Profile</h3>
              <p className="text-white/80 text-xs mt-0.5">Find compatible roommates near you</p>
            </div>
            <button
              onClick={() => navigate('/rentmate/my-profile')}
              className="flex-shrink-0 px-4 py-2 bg-white text-purple-600 rounded-xl font-semibold text-sm hover:bg-purple-50 transition-colors flex items-center gap-1.5 shadow-lg"
            >
              Manage <ArrowRight size={14} />
            </button>
          </div>
        </div>
      ) : (
        /* No RentMate profile — prompt to create one */
        <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 rounded-2xl p-5 text-white shadow-xl dark:shadow-gray-900/40 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="relative flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <Home className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span className="text-yellow-300 text-xs font-semibold">New Feature</span>
              </div>
              <h3 className="text-base font-bold leading-tight">Find Your Roommate</h3>
              <p className="text-white/80 text-xs mt-0.5">Create a RentMate profile to connect with compatible roommates</p>
            </div>
            <button
              onClick={() => navigate('/rentmate/onboarding')}
              className="flex-shrink-0 px-4 py-2 bg-white text-purple-600 rounded-xl font-semibold text-sm hover:bg-purple-50 transition-colors flex items-center gap-1.5 shadow-lg"
            >
              Create <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};


const TagList: React.FC<{ items: string[]; color?: string }> = ({ items, color = 'blue' }) => {
  if (!items.length) return <span className="text-gray-400 dark:text-gray-500 dark:text-gray-400 text-sm italic">Not specified</span>;
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    green: 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800',
    purple: 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    amber: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    red: 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800',
    indigo: 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    pink: 'bg-pink-50 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-800',
    teal: 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800',
  };
  const cls = colorMap[color] || colorMap.blue;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span key={i} className={`px-3 py-1 rounded-full text-xs font-medium border dark:border-gray-700 ${cls}`}>
          {item}
        </span>
      ))}
    </div>
  );
};

/** Editable tag input – user types comma-separated values */
const TagInput: React.FC<{
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
}> = ({ value, onChange, placeholder, disabled }) => (
  <div>
    <input
      type="text"
      value={value.join(', ')}
      onChange={e =>
        onChange(e.target.value.split(',').map(s => s.trim()).filter(Boolean))
      }
      placeholder={placeholder}
      disabled={disabled}
      className="w-full px-4 py-2.5 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-50 dark:bg-gray-900 disabled:text-gray-500 dark:text-gray-400 text-sm"
    />
    {!disabled && (
      <p className="text-xs text-gray-400 mt-1">Separate items with commas</p>
    )}
  </div>
);

/** A single info row in view mode */
const InfoRow: React.FC<{ label: string; value?: string | number | null; suffix?: string }> = ({
  label,
  value,
  suffix,
}) => (
  <div>
    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</p>
    <p className="text-sm text-gray-900 dark:text-white mt-0.5">
      {value !== undefined && value !== null && value !== '' ? `${value}${suffix || ''}` : (
        <span className="text-gray-400 italic">Not specified</span>
      )}
    </p>
  </div>
);

// ── Profile Data Interface ───────────────────────────────────────────────────

interface ProfileData {
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  gender?: string;
  city?: string;
  state?: string;
  pincode?: string;
  educationLevel?: string;
  currentClass?: string;
  board?: string;
  schoolCollege?: string;
  stream?: string;
  percentage10th?: number | string;
  percentage12th?: number | string;
  graduationCgpa?: number | string;
  graduationField?: string;
  strongSubjects: string[];
  weakSubjects: string[];
  favoriteSubjects: string[];
  learningStyle?: string;
  careerGoals?: string;
  preferredCareers: string[];
  targetExams: string[];
  examsPreparing: string[];
  interests: string[];
  technicalSkills: string[];
  softSkills: string[];
  hobbies: string[];
  extracurricularActivities: string[];
  achievements: string[];
  category?: string;
  familyIncomeRange?: string;
  budgetForEducation?: string;
  needScholarship?: boolean;
  needEducationLoan?: boolean;
  canRelocate?: boolean;
  guidanceAreas: string[];
  communicationPreference?: string;
  mentorshipNeeded?: boolean;
  avatarUrl?: string;
  profileCompletionPercentage?: number;
  onboardingCompleted?: boolean;
}

const emptyProfile: ProfileData = {
  firstName: '', lastName: '',
  strongSubjects: [], weakSubjects: [], favoriteSubjects: [],
  preferredCareers: [], targetExams: [], examsPreparing: [],
  interests: [], technicalSkills: [], softSkills: [], hobbies: [],
  extracurricularActivities: [], achievements: [], guidanceAreas: [],
};

// ── Main Component ──────────────────────────────────────────────────────────

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading, updateUser } = useAuth();

  const [profile, setProfile] = useState<ProfileData>(emptyProfile);
  const [profileLoading, setProfileLoading] = useState(true);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [sectionDraft, setSectionDraft] = useState<Partial<ProfileData>>({});
  const [savingSection, setSavingSection] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set([
    'personal', 'education', 'academics', 'subjects', 'career', 'skills', 'background', 'ai',
  ]));

  // Avatar upload state
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInputRef = React.useRef<HTMLInputElement>(null);

  // Home Tutor profile state
  const [tutorProfile, setTutorProfile] = useState<any>(null);
  const [tutorProfileChecked, setTutorProfileChecked] = useState(false);

  // Verification provider: 'firebase' | 'local'
  const [verifyProvider, setVerifyProvider] = useState<'firebase' | 'local'>('local');

  // OTP verification state
  const [emailOtpState, setEmailOtpState] = useState<{
    step: 'idle' | 'sending' | 'sent' | 'verifying' | 'link-sent';
    otp: string;
    devOtp?: string;
    error?: string;
    countdown: number;
  }>({ step: 'idle', otp: '', countdown: 0 });
  const [phoneOtpState, setPhoneOtpState] = useState<{
    step: 'idle' | 'sending' | 'sent' | 'verifying';
    otp: string;
    devOtp?: string;
    error?: string;
    countdown: number;
  }>({ step: 'idle', otp: '', countdown: 0 });

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) navigate('/login');
  }, [isAuthenticated, isLoading, navigate]);

  // Detect verification provider on mount
  useEffect(() => {
    if (isAuthenticated) {
      getVerificationProvider().then(p => setVerifyProvider(p));
    }
  }, [isAuthenticated]);

  // Auto-check Firebase email verification when returning from link
  useEffect(() => {
    if (verifyProvider === 'firebase' && user && !user.emailVerified) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('emailVerified') === 'true') {
        checkAndSyncEmailVerification().then(verified => {
          if (verified) {
            updateUser({ ...user, emailVerified: true });
            setMessage({ type: 'success', text: 'Email verified successfully!' });
          }
        });
        // Clean URL
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verifyProvider, user?.emailVerified]);

  // ── Fetch full profile ────────────────────────────────────────────────────
  const fetchProfile = useCallback(async () => {
    try {
      setProfileLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/api/v1/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Handle expired/invalid token — redirect to login
      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('authUser');
        localStorage.removeItem('refreshToken');
        navigate('/login');
        return;
      }

      const text = await res.text();
      let data: any;
      try { data = JSON.parse(text); } catch { data = null; }

      if (data?.success && data.data?.profile) {
        const p = data.data.profile;
        setProfile({
          firstName: p.firstName || user?.firstName || '',
          lastName: p.lastName || user?.lastName || '',
          dateOfBirth: p.dateOfBirth ? new Date(p.dateOfBirth).toISOString().split('T')[0] : '',
          gender: p.gender || '',
          city: p.city || '',
          state: p.state || '',
          pincode: p.pincode || '',
          educationLevel: p.educationLevel || '',
          currentClass: p.currentClass || '',
          board: p.board || '',
          schoolCollege: p.schoolCollege || '',
          stream: p.stream || '',
          percentage10th: p.percentage10th ?? '',
          percentage12th: p.percentage12th ?? '',
          graduationCgpa: p.graduationCgpa ?? '',
          graduationField: p.graduationField || '',
          strongSubjects: parseJsonArray(p.strongSubjects),
          weakSubjects: parseJsonArray(p.weakSubjects),
          favoriteSubjects: parseJsonArray(p.favoriteSubjects),
          learningStyle: p.learningStyle || '',
          careerGoals: p.careerGoals || '',
          preferredCareers: parseJsonArray(p.preferredCareers),
          targetExams: parseJsonArray(p.targetExams),
          examsPreparing: parseJsonArray(p.examsPreparing),
          interests: parseJsonArray(p.interests),
          technicalSkills: parseJsonArray(p.technicalSkills),
          softSkills: parseJsonArray(p.softSkills),
          hobbies: parseJsonArray(p.hobbies),
          extracurricularActivities: parseJsonArray(p.extracurricularActivities),
          achievements: parseJsonArray(p.achievements),
          category: p.category || '',
          familyIncomeRange: p.familyIncomeRange || '',
          budgetForEducation: p.budgetForEducation || '',
          needScholarship: !!p.needScholarship,
          needEducationLoan: !!p.needEducationLoan,
          canRelocate: !!p.canRelocate,
          guidanceAreas: parseJsonArray(p.guidanceAreas),
          communicationPreference: p.communicationPreference || '',
          mentorshipNeeded: !!p.mentorshipNeeded,
          avatarUrl: p.avatarUrl || '',
          profileCompletionPercentage: data.data.completionPercentage ?? p.profileCompletionPercentage ?? 0,
          onboardingCompleted: data.data.needsOnboarding === false,
        });
      } else {
        // No profile yet – fill from user auth data
        setProfile({
          ...emptyProfile,
          firstName: user?.firstName || '',
          lastName: user?.lastName || '',
        });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to load profile data.' });
    } finally {
      setProfileLoading(false);
    }
  }, [user, navigate]);

  useEffect(() => {
    if (user) fetchProfile();
  }, [user, fetchProfile]);

  // Fetch home tutor profile (students only — only students can register as home tutors)
  useEffect(() => {
    const fetchTutorProfile = async () => {
      if (!user || user.role !== 'student') {
        setTutorProfileChecked(true);
        return;
      }
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE_URL}/api/v1/home-tutors/my-profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.data) {
            setTutorProfile(data.data);
          }
        }
      } catch {
        // No tutor profile — that's fine
      } finally {
        setTutorProfileChecked(true);
      }
    };
    fetchTutorProfile();
  }, [user]);

  // ── Section editing ───────────────────────────────────────────────────────
  const startEditing = (section: string) => {
    setEditingSection(section);
    setSectionDraft({ ...profile });
    setMessage(null);
  };

  const cancelEditing = () => {
    setEditingSection(null);
    setSectionDraft({});
  };

  const handleDraftChange = (field: keyof ProfileData, value: any) => {
    setSectionDraft(prev => ({ ...prev, [field]: value }));
  };

  const saveSection = async () => {
    setSavingSection(true);
    setMessage(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/api/v1/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(sectionDraft),
      });

      // Handle expired/invalid token — redirect to login
      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('authUser');
        localStorage.removeItem('refreshToken');
        navigate('/login');
        return;
      }

      const text = await res.text();
      let data: any;
      try { data = JSON.parse(text); } catch { data = null; }

      if (data?.success) {
        setMessage({ type: 'success', text: 'Section updated successfully!' });
        setEditingSection(null);
        // Also update user context with name changes
        if (sectionDraft.firstName || sectionDraft.lastName) {
          updateUser({
            ...user!,
            firstName: sectionDraft.firstName || profile.firstName,
            lastName: sectionDraft.lastName || profile.lastName,
          });
        }
        await fetchProfile(); // refresh everything
      } else {
        setMessage({ type: 'error', text: data?.message || 'Failed to save changes.' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSavingSection(false);
    }
  };

  // ── Avatar upload ─────────────────────────────────────────────────────────
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage({ type: 'error', text: 'Please select a JPG, PNG or WebP image.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image must be smaller than 5 MB.' });
      return;
    }

    setUploadingAvatar(true);
    setMessage(null);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch(`${API_BASE_URL}/api/v1/upload/profile-image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      // Handle expired/invalid token — redirect to login
      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('authUser');
        localStorage.removeItem('refreshToken');
        navigate('/login');
        return;
      }

      const data = await res.json();

      if (data?.success && data.data?.url) {
        const url = data.data.url;
        setProfile(prev => ({ ...prev, avatarUrl: url }));
        // Persist avatar URL to backend profile
        fetch(`${API_BASE_URL}/api/v1/profile`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ avatarUrl: url }),
        }).catch(() => {});
        setMessage({ type: 'success', text: 'Profile photo updated!' });
      } else {
        setMessage({ type: 'error', text: data?.error || data?.message || 'Failed to upload photo.' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Network error uploading photo.' });
    } finally {
      setUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  // ── Email verification ────────────────────────────────────────────────────
  const sendEmailOtp = async () => {
    setEmailOtpState(prev => ({ ...prev, step: 'sending', error: undefined }));

    if (verifyProvider === 'firebase') {
      // Firebase: send verification link
      const result = await sendFirebaseEmailVerification(user!.email);
      if (result.success) {
        setEmailOtpState({ step: 'link-sent', otp: '', countdown: 60, error: undefined });
        setMessage({ type: 'success', text: result.message });
        const interval = setInterval(() => {
          setEmailOtpState(prev => {
            if (prev.countdown <= 1) { clearInterval(interval); return { ...prev, countdown: 0 }; }
            return { ...prev, countdown: prev.countdown - 1 };
          });
        }, 1000);
      } else {
        setEmailOtpState(prev => ({ ...prev, step: 'idle', error: result.message }));
      }
      return;
    }

    // Local OTP fallback
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/api/v1/verify/send-email-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data?.success) {
        setEmailOtpState(prev => ({ ...prev, step: 'sent', otp: '', devOtp: data.data?.devOtp, countdown: 60 }));
        const interval = setInterval(() => {
          setEmailOtpState(prev => {
            if (prev.countdown <= 1) { clearInterval(interval); return { ...prev, countdown: 0 }; }
            return { ...prev, countdown: prev.countdown - 1 };
          });
        }, 1000);
      } else {
        setEmailOtpState(prev => ({ ...prev, step: 'idle', error: data?.message || 'Failed to send OTP' }));
      }
    } catch {
      setEmailOtpState(prev => ({ ...prev, step: 'idle', error: 'Network error' }));
    }
  };

  /** Re-check if user clicked the Firebase verification link */
  const recheckEmailVerification = async () => {
    setEmailOtpState(prev => ({ ...prev, step: 'verifying' }));
    const verified = await checkAndSyncEmailVerification();
    if (verified) {
      updateUser({ ...user!, emailVerified: true });
      setEmailOtpState({ step: 'idle', otp: '', countdown: 0 });
      setMessage({ type: 'success', text: 'Email verified!' });
    } else {
      setEmailOtpState(prev => ({ ...prev, step: 'link-sent', error: 'Email not yet verified. Click the link in your inbox first.' }));
    }
  };

  const verifyEmailOtp = async () => {
    if (!emailOtpState.otp || emailOtpState.otp.length !== 6) {
      setEmailOtpState(prev => ({ ...prev, error: 'Enter 6-digit OTP' }));
      return;
    }
    setEmailOtpState(prev => ({ ...prev, step: 'verifying', error: undefined }));
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/api/v1/verify/verify-email-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ otp: emailOtpState.otp }),
      });
      const data = await res.json();
      if (data?.success) {
        updateUser({ ...user!, emailVerified: true });
        setEmailOtpState({ step: 'idle', otp: '', countdown: 0 });
        setMessage({ type: 'success', text: 'Email verified successfully!' });
      } else {
        setEmailOtpState(prev => ({ ...prev, step: 'sent', error: data?.message || 'Invalid OTP' }));
      }
    } catch {
      setEmailOtpState(prev => ({ ...prev, step: 'sent', error: 'Network error' }));
    }
  };

  // ── Phone OTP verification ────────────────────────────────────────────────
  const sendPhoneOtp = async () => {
    setPhoneOtpState(prev => ({ ...prev, step: 'sending', error: undefined }));

    if (verifyProvider === 'firebase') {
      // Firebase phone auth with invisible reCAPTCHA
      const phone = user!.phone || '';
      const result = await sendFirebasePhoneOtp(phone, 'recaptcha-container');
      if (result.success) {
        setPhoneOtpState(prev => ({ ...prev, step: 'sent', otp: '', countdown: 60 }));
        const interval = setInterval(() => {
          setPhoneOtpState(prev => {
            if (prev.countdown <= 1) { clearInterval(interval); return { ...prev, countdown: 0 }; }
            return { ...prev, countdown: prev.countdown - 1 };
          });
        }, 1000);
      } else {
        setPhoneOtpState(prev => ({ ...prev, step: 'idle', error: result.message }));
      }
      return;
    }

    // Local OTP fallback
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/api/v1/verify/send-phone-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data?.success) {
        setPhoneOtpState(prev => ({ ...prev, step: 'sent', otp: '', devOtp: data.data?.devOtp, countdown: 60 }));
        const interval = setInterval(() => {
          setPhoneOtpState(prev => {
            if (prev.countdown <= 1) { clearInterval(interval); return { ...prev, countdown: 0 }; }
            return { ...prev, countdown: prev.countdown - 1 };
          });
        }, 1000);
      } else {
        setPhoneOtpState(prev => ({ ...prev, step: 'idle', error: data?.message || 'Failed to send OTP' }));
      }
    } catch {
      setPhoneOtpState(prev => ({ ...prev, step: 'idle', error: 'Network error' }));
    }
  };

  const verifyPhoneOtp = async () => {
    if (!phoneOtpState.otp || phoneOtpState.otp.length !== 6) {
      setPhoneOtpState(prev => ({ ...prev, error: 'Enter 6-digit OTP' }));
      return;
    }
    setPhoneOtpState(prev => ({ ...prev, step: 'verifying', error: undefined }));

    if (verifyProvider === 'firebase') {
      const result = await verifyFirebasePhoneOtp(phoneOtpState.otp);
      if (result.success) {
        updateUser({ ...user!, phoneVerified: true });
        setPhoneOtpState({ step: 'idle', otp: '', countdown: 0 });
        setMessage({ type: 'success', text: 'Phone verified successfully!' });
      } else {
        setPhoneOtpState(prev => ({ ...prev, step: 'sent', error: result.message }));
      }
      return;
    }

    // Local OTP fallback
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/api/v1/verify/verify-phone-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ otp: phoneOtpState.otp }),
      });
      const data = await res.json();
      if (data?.success) {
        updateUser({ ...user!, phoneVerified: true });
        setPhoneOtpState({ step: 'idle', otp: '', countdown: 0 });
        setMessage({ type: 'success', text: 'Phone verified successfully!' });
      } else {
        setPhoneOtpState(prev => ({ ...prev, step: 'sent', error: data?.message || 'Invalid OTP' }));
      }
    } catch {
      setPhoneOtpState(prev => ({ ...prev, step: 'sent', error: 'Network error' }));
    }
  };

  const toggleSection = (key: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  // ── Draft helpers (shortcut for getting draft or profile values) ──────────
  const dv = (field: keyof ProfileData) =>
    editingSection ? (sectionDraft as any)[field] ?? (profile as any)[field] : (profile as any)[field];

  // ── Loading & guard ───────────────────────────────────────────────────────
  if (isLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b dark:border-gray-700-2 border-primary-600 mx-auto" />
          <p className="mt-4 text-gray-500 dark:text-gray-400 text-sm">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const isStudent = user.role === 'student';
  const isEditing = (section: string) => editingSection === section;
  const completion = profile.profileCompletionPercentage ?? 0;

  // ── Section header component ──────────────────────────────────────────────
  const SectionHeader: React.FC<{
    sectionKey: string;
    title: string;
    icon: React.ReactNode;
    iconBg?: string;
  }> = ({ sectionKey, title, icon, iconBg = 'bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400' }) => (
    <div className="flex items-center justify-between">
      <button
        onClick={() => toggleSection(sectionKey)}
        className="flex items-center gap-3 flex-1 text-left"
      >
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>{icon}</div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
        {expandedSections.has(sectionKey) ? (
          <ChevronUp className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </button>
      {expandedSections.has(sectionKey) && (
        !isEditing(sectionKey) ? (
          <button
            onClick={() => startEditing(sectionKey)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 dark:bg-primary-900/30 rounded-lg transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" /> Edit
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button onClick={cancelEditing} className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors">
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
            <button
              onClick={saveSection}
              disabled={savingSection}
              className="flex items-center gap-1 px-3 py-1.5 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              {savingSection ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save
            </button>
          </div>
        )
      )}
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Profile</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Manage your personal information and career preferences</p>
        </motion.div>

        {/* Message */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${
              message.type === 'success' ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300'
            }`}
          >
            {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>{message.text}</span>
            <button onClick={() => setMessage(null)} className="ml-auto" title="Dismiss"><X className="w-4 h-4" /></button>
          </motion.div>
        )}

        {/* Onboarding Banner (Students only - they need career guidance) */}
        {isStudent && !profile.onboardingCompleted && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-gradient-to-r from-primary-600 to-accent-500 rounded-2xl p-5 text-white shadow-lg dark:shadow-gray-900/30"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-12 h-12 bg-white dark:bg-gray-800/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold">Complete Your Profile</h3>
                <p className="text-white/90 text-sm mt-1">
                  Finish setting up your profile so our AI can give you personalized career guidance.
                </p>
              </div>
              <button
                onClick={() => navigate('/profile/complete')}
                className="px-5 py-2.5 bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 rounded-xl font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-all flex items-center gap-2"
              >
                Continue Setup <ArrowRight size={18} />
              </button>
            </div>
          </motion.div>
        )}

        {/* Teacher Verification Banner */}
        {user.role === 'teacher' && !user.teacherVerified && user.teacherApplicationStatus !== 'pending' && user.teacherApplicationStatus !== 'approved' && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl p-6 text-white shadow-xl dark:shadow-gray-900/40 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white dark:bg-gray-800/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white dark:bg-gray-800/10 rounded-full translate-y-1/2 -translate-x-1/2" />
            <div className="relative flex flex-col md:flex-row items-start md:items-center gap-4">
              <div className="w-16 h-16 bg-white dark:bg-gray-800/20 rounded-2xl flex items-center justify-center flex-shrink-0"><ClipboardCheck className="w-8 h-8" /></div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1"><Sparkles className="w-5 h-5 text-yellow-300" /><span className="text-yellow-300 text-sm font-semibold">Action Required</span></div>
                <h3 className="text-xl md:text-2xl font-bold">Complete Your Teacher Verification</h3>
                <p className="text-white/90 mt-2 max-w-xl">Get verified to appear in our "Find Teachers" section.</p>
              </div>
              <button onClick={() => navigate('/teacher/onboarding')} className="w-full md:w-auto px-6 py-4 bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 rounded-xl font-bold hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-all flex items-center justify-center gap-2 shadow-lg dark:shadow-gray-900/30">
                <ClipboardCheck size={20} /> Apply Now <ArrowRight size={20} />
              </button>
            </div>
          </motion.div>
        )}

        {/* Teacher Verification Pending */}
        {user.role === 'teacher' && (user.teacherApplicationStatus === 'pending' || user.status === 'pending_verification') && !user.teacherVerified && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl p-5 text-white shadow-lg dark:shadow-gray-900/30">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white dark:bg-gray-800/20 rounded-xl flex items-center justify-center flex-shrink-0"><Clock className="w-6 h-6" /></div>
              <div className="flex-1">
                <h3 className="text-lg font-bold">Verification In Progress</h3>
                <p className="text-white/90 text-sm mt-1">Your application is being reviewed. This usually takes 2-3 business days.</p>
              </div>
              <button onClick={() => navigate('/teacher/onboarding')} className="px-4 py-2 bg-white dark:bg-gray-800/20 hover:bg-white dark:bg-gray-800/30 rounded-lg font-medium transition-colors text-sm">View Status</button>
            </div>
          </motion.div>
        )}

        {/* ── Home Tutor Section (Students Only) ────────────────── */}
        {user.role === 'student' && tutorProfileChecked && !tutorProfile && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 rounded-2xl p-6 text-white shadow-xl dark:shadow-gray-900/40 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white dark:bg-gray-800/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white dark:bg-gray-800/10 rounded-full translate-y-1/2 -translate-x-1/2" />
            <div className="relative flex flex-col md:flex-row items-start md:items-center gap-4">
              <div className="w-16 h-16 bg-white dark:bg-gray-800/20 rounded-2xl flex items-center justify-center flex-shrink-0"><BookOpen className="w-8 h-8" /></div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1"><Sparkles className="w-5 h-5 text-yellow-300" /><span className="text-yellow-300 text-sm font-semibold">Earn by Teaching</span></div>
                <h3 className="text-xl md:text-2xl font-bold">Become a Home Tutor</h3>
                <p className="text-white/90 mt-2 max-w-xl">Register as a home tutor, get verified, and start teaching students in your area. Your profile data will be pre-filled automatically!</p>
              </div>
              <button onClick={() => navigate('/home-tutors/register')} className="w-full md:w-auto px-6 py-4 bg-white dark:bg-gray-800 text-teal-600 dark:text-teal-400 rounded-xl font-bold hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-all flex items-center justify-center gap-2 shadow-lg dark:shadow-gray-900/30">
                <BookOpen size={20} /> Apply Now <ArrowRight size={20} />
              </button>
            </div>
          </motion.div>
        )}

        {/* Home Tutor Verification Pending (Students Only) */}
        {user.role === 'student' && tutorProfile && (tutorProfile.verification_status === 'pending' || tutorProfile.verification_status === 'under_review') && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl p-5 text-white shadow-lg dark:shadow-gray-900/30">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white dark:bg-gray-800/20 rounded-xl flex items-center justify-center flex-shrink-0"><Clock className="w-6 h-6" /></div>
              <div className="flex-1">
                <h3 className="text-lg font-bold">Home Tutor Verification In Progress</h3>
                <p className="text-white/90 text-sm mt-1">Your home tutor application is being reviewed. This usually takes 2-3 business days.</p>
              </div>
              <button onClick={() => navigate('/home-tutors/my-profile')} className="px-4 py-2 bg-white dark:bg-gray-800/20 hover:bg-white dark:bg-gray-800/30 rounded-lg font-medium transition-colors text-sm">View Profile</button>
            </div>
          </motion.div>
        )}

        {/* Home Tutor Approved (Students Only) */}
        {user.role === 'student' && tutorProfile && tutorProfile.verification_status === 'approved' && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-5 text-white shadow-lg dark:shadow-gray-900/30">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white dark:bg-gray-800/20 rounded-xl flex items-center justify-center flex-shrink-0"><CheckCircle className="w-6 h-6" /></div>
              <div className="flex-1">
                <h3 className="text-lg font-bold">Verified Home Tutor</h3>
                <p className="text-white/90 text-sm mt-1">Your profile is live and visible to students looking for tutors in your area.</p>
                <div className="flex items-center gap-4 mt-2 text-white/80 text-xs">
                  <span>Subjects: {Array.isArray(tutorProfile.subjects) ? tutorProfile.subjects.join(', ') : '—'}</span>
                  <span>Rate: ₹{tutorProfile.hourly_rate}/hr</span>
                </div>
              </div>
              <button onClick={() => navigate('/home-tutors/my-profile')} className="px-4 py-2 bg-white dark:bg-gray-800 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded-lg font-semibold transition-colors text-sm">
                Manage Profile
              </button>
            </div>
          </motion.div>
        )}

        {/* Home Tutor Rejected (Students Only) */}
        {user.role === 'student' && tutorProfile && tutorProfile.verification_status === 'rejected' && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-gradient-to-r from-red-500 to-rose-600 rounded-2xl p-5 text-white shadow-lg dark:shadow-gray-900/30">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white dark:bg-gray-800/20 rounded-xl flex items-center justify-center flex-shrink-0"><AlertCircle className="w-6 h-6" /></div>
              <div className="flex-1">
                <h3 className="text-lg font-bold">Tutor Application Rejected</h3>
                <p className="text-white/90 text-sm mt-1">
                  {tutorProfile.rejection_reason || 'Your application was not approved. Please update your profile and try again.'}
                </p>
              </div>
              <button onClick={() => navigate('/home-tutors/my-profile')} className="px-4 py-2 bg-white dark:bg-gray-800/20 hover:bg-white dark:bg-gray-800/30 rounded-lg font-medium transition-colors text-sm">
                Update & Reapply
              </button>
            </div>
          </motion.div>
        )}

        {/* ── RentMate Profile Section (all users, mobile-first) ───────── */}
        <RentMateProfileBanner navigate={navigate} />

        {/* ── Layout ────────────────────────────────────────────────── */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* ── Left Column ─────────────────────────────────────────── */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-1 space-y-6">
            {/* Avatar Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 overflow-hidden">
              <div className="bg-gradient-to-br from-primary-500 to-accent-500 p-6 text-center">
                {/* Avatar with upload overlay */}
                <div className="relative w-24 h-24 mx-auto group">
                  {profile.avatarUrl ? (
                    <img src={profile.avatarUrl} alt="Profile" className="w-24 h-24 rounded-full object-cover shadow-lg dark:shadow-gray-900/30 border-2 border-white" />
                  ) : (
                    <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center text-3xl font-bold text-primary-600 dark:text-primary-400 shadow-lg dark:shadow-gray-900/30">
                      {profile.firstName ? profile.firstName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {/* Camera overlay button */}
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={uploadingAvatar}
                    className="absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-all duration-200 cursor-pointer"
                    title="Upload photo"
                  >
                    {uploadingAvatar ? (
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    ) : (
                      <Camera className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </button>
                  <input ref={avatarInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleAvatarUpload} aria-label="Upload profile photo" />
                </div>
                <h2 className="text-white text-xl font-bold mt-4">
                  {profile.firstName && profile.lastName ? `${profile.firstName} ${profile.lastName}` : user.email.split('@')[0]}
                </h2>
                <p className="text-white/80 text-sm capitalize">{user.role}</p>
                {isStudent && profile.educationLevel && (
                  <span className="inline-block mt-2 px-3 py-1 bg-white dark:bg-gray-800/20 rounded-full text-xs text-white">
                    {educationLabel(profile.educationLevel)}
                  </span>
                )}
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <span className="text-sm truncate">{user.email}</span>
                  {user.emailVerified && <CheckCircle className="w-4 h-4 text-green-500 ml-auto" />}
                </div>
                {(user.phone || profile.city) && (
                  <>
                    {user.phone && (
                      <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                        <Phone className="w-5 h-5 text-gray-400" />
                        <span className="text-sm">{user.phone}</span>
                      </div>
                    )}
                    {profile.city && (
                      <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                        <MapPin className="w-5 h-5 text-gray-400" />
                        <span className="text-sm">{[profile.city, profile.state].filter(Boolean).join(', ')}</span>
                      </div>
                    )}
                  </>
                )}
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <span className="text-sm">Joined {new Date(user.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <Shield className="w-5 h-5 text-gray-400" />
                  {user.role === 'teacher' ? (
                    user.teacherVerified || user.teacherApplicationStatus === 'approved' ? (
                      <span className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1"><CheckCircle className="w-4 h-4" /> Verified Teacher</span>
                    ) : user.teacherApplicationStatus === 'pending' || user.status === 'pending_verification' ? (
                      <span className="text-sm text-yellow-600 dark:text-yellow-400">Pending Verification</span>
                    ) : (
                      <span className="text-sm text-red-500">Not Verified</span>
                    )
                  ) : (
                    <span className="text-sm capitalize">{user.status?.replace('_', ' ')}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Completion (Students only - career guidance requires detailed profile) */}
            {isStudent && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Profile Completion</h3>
                <div className="relative w-full h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${completion}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`absolute left-0 top-0 h-full rounded-full ${
                      completion >= 80 ? 'bg-green-500' : completion >= 50 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                  />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">{completion}% complete</p>
                {completion < 100 && (
                  <button
                    onClick={() => navigate('/profile/complete')}
                    className="mt-3 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 dark:text-primary-300 font-medium flex items-center gap-1"
                  >
                    Complete your profile <ArrowRight size={14} />
                  </button>
                )}
              </div>
            )}

            {/* Account Status */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Account Status</h3>
              {verifyProvider === 'firebase' && (
                <p className="text-xs text-gray-400 mb-3 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Secured by Firebase Auth
                </p>
              )}
              <div className="space-y-4">

                {/* ─ Email Verification ─ */}
                <div className={`p-3 rounded-xl ${user.emailVerified ? 'bg-green-50 dark:bg-green-900/30' : 'bg-yellow-50 dark:bg-yellow-900/30'}`}>
                  <div className="flex items-center gap-3">
                    <Mail className={`w-5 h-5 ${user.emailVerified ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`} />
                    <div className="flex-1">
                      <p className={`font-medium text-sm ${user.emailVerified ? 'text-green-700 dark:text-green-300' : 'text-yellow-700 dark:text-yellow-300'}`}>
                        Email {user.emailVerified ? 'Verified' : 'Not Verified'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                    </div>
                    {user.emailVerified ? (
                      <ShieldCheck className="w-5 h-5 text-green-500" />
                    ) : emailOtpState.step === 'idle' ? (
                      <button onClick={sendEmailOtp} className="text-xs font-semibold text-white bg-primary-500 hover:bg-primary-600 px-3 py-1.5 rounded-lg transition">
                        {verifyProvider === 'firebase' ? 'Send Link' : 'Verify'}
                      </button>
                    ) : null}
                  </div>

                  {/* Firebase: "Link sent" mode */}
                  {!user.emailVerified && emailOtpState.step === 'link-sent' && (
                    <div className="mt-3 space-y-2">
                      <p className="text-xs text-yellow-700 dark:text-yellow-300">
                        A verification link has been sent to <strong>{user.email}</strong>. Click the link in your inbox, then come back and press the button below.
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={recheckEmailVerification}
                          className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" /> I've clicked the link
                        </button>
                        <button
                          onClick={sendEmailOtp}
                          disabled={emailOtpState.countdown > 0}
                          className="text-xs text-primary-600 dark:text-primary-400 hover:underline disabled:text-gray-400 dark:text-gray-500 dark:text-gray-400 disabled:no-underline"
                        >
                          {emailOtpState.countdown > 0 ? `Resend in ${emailOtpState.countdown}s` : 'Resend link'}
                        </button>
                      </div>
                      {emailOtpState.error && <p className="text-xs text-red-500">{emailOtpState.error}</p>}
                    </div>
                  )}

                  {/* Local OTP: input mode */}
                  {!user.emailVerified && (emailOtpState.step === 'sent' || emailOtpState.step === 'sending' || emailOtpState.step === 'verifying') && verifyProvider === 'local' && (
                    <div className="mt-3 space-y-2">
                      {emailOtpState.devOtp && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">Dev OTP: <span className="font-mono font-bold">{emailOtpState.devOtp}</span></p>
                      )}
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={emailOtpState.otp}
                          onChange={e => setEmailOtpState(p => ({ ...p, otp: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
                          placeholder="Enter 6-digit OTP"
                          className="flex-1 px-3 py-1.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm font-mono tracking-widest text-center focus:ring-2 focus:ring-primary-400 focus:border-primary-400"
                        />
                        <button
                          onClick={verifyEmailOtp}
                          disabled={emailOtpState.step === 'verifying' || emailOtpState.step === 'sending'}
                          className="px-3 py-1.5 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1"
                        >
                          {emailOtpState.step === 'verifying' ? <Loader2 className="w-3 h-3 animate-spin" /> : <ShieldCheck className="w-3 h-3" />}
                          Verify
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        {emailOtpState.error && <p className="text-xs text-red-500">{emailOtpState.error}</p>}
                        <button
                          onClick={sendEmailOtp}
                          disabled={emailOtpState.countdown > 0 || emailOtpState.step === 'sending'}
                          className="text-xs text-primary-600 dark:text-primary-400 hover:underline disabled:text-gray-400 dark:text-gray-500 dark:text-gray-400 disabled:no-underline ml-auto"
                        >
                          {emailOtpState.countdown > 0 ? `Resend in ${emailOtpState.countdown}s` : 'Resend OTP'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* ─ Phone Verification ─ */}
                <div className={`p-3 rounded-xl ${user.phoneVerified ? 'bg-green-50 dark:bg-green-900/30' : 'bg-yellow-50 dark:bg-yellow-900/30'}`}>
                  <div className="flex items-center gap-3">
                    <Phone className={`w-5 h-5 ${user.phoneVerified ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`} />
                    <div className="flex-1">
                      <p className={`font-medium text-sm ${user.phoneVerified ? 'text-green-700 dark:text-green-300' : 'text-yellow-700 dark:text-yellow-300'}`}>
                        Phone {user.phoneVerified ? 'Verified' : 'Not Verified'}
                      </p>
                      {user.phone && <p className="text-xs text-gray-500 dark:text-gray-400">{user.phone}</p>}
                    </div>
                    {user.phoneVerified ? (
                      <ShieldCheck className="w-5 h-5 text-green-500" />
                    ) : user.phone ? (
                      phoneOtpState.step === 'idle' ? (
                        <button onClick={sendPhoneOtp} className="text-xs font-semibold text-white bg-primary-500 hover:bg-primary-600 px-3 py-1.5 rounded-lg transition">
                          {verifyProvider === 'firebase' ? 'Send OTP' : 'Verify'}
                        </button>
                      ) : null
                    ) : (
                      <span className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">No phone added</span>
                    )}
                  </div>

                  {/* OTP input row (both Firebase phone OTP + Local OTP use the same UI) */}
                  {!user.phoneVerified && user.phone && phoneOtpState.step !== 'idle' && (
                    <div className="mt-3 space-y-2">
                      {phoneOtpState.devOtp && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">Dev OTP: <span className="font-mono font-bold">{phoneOtpState.devOtp}</span></p>
                      )}
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={phoneOtpState.otp}
                          onChange={e => setPhoneOtpState(p => ({ ...p, otp: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
                          placeholder="Enter 6-digit OTP"
                          className="flex-1 px-3 py-1.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-sm font-mono tracking-widest text-center focus:ring-2 focus:ring-primary-400 focus:border-primary-400"
                        />
                        <button
                          onClick={verifyPhoneOtp}
                          disabled={phoneOtpState.step === 'verifying' || phoneOtpState.step === 'sending'}
                          className="px-3 py-1.5 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1"
                        >
                          {phoneOtpState.step === 'verifying' ? <Loader2 className="w-3 h-3 animate-spin" /> : <ShieldCheck className="w-3 h-3" />}
                          Verify
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        {phoneOtpState.error && <p className="text-xs text-red-500">{phoneOtpState.error}</p>}
                        <button
                          onClick={sendPhoneOtp}
                          disabled={phoneOtpState.countdown > 0 || phoneOtpState.step === 'sending'}
                          className="text-xs text-primary-600 dark:text-primary-400 hover:underline disabled:text-gray-400 dark:text-gray-500 dark:text-gray-400 disabled:no-underline ml-auto"
                        >
                          {phoneOtpState.countdown > 0 ? `Resend in ${phoneOtpState.countdown}s` : 'Resend OTP'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

              </div>
              {/* Invisible reCAPTCHA container for Firebase phone auth */}
              <div id="recaptcha-container"></div>
            </div>

            {/* Become a Tutor Card (Students Only) */}
            {user.role === 'student' && tutorProfileChecked && !tutorProfile && (
              <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-2xl shadow-sm border dark:border-gray-700 border-teal-100 p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/40 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Become a Tutor</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Optional</p>
                  </div>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">Earn by teaching students in your area. Your profile data will be pre-filled.</p>
                <button
                  onClick={() => navigate('/home-tutors/register')}
                  className="w-full py-2.5 bg-teal-600 text-white rounded-xl font-semibold text-sm hover:bg-teal-700 transition-all flex items-center justify-center gap-2"
                >
                  <BookOpen size={16} /> Apply as Tutor <ArrowRight size={14} />
                </button>
              </div>
            )}

            {/* Tutor Status Card (Students who applied) */}
            {user.role === 'student' && tutorProfile && (
              <div className={`rounded-2xl shadow-sm border dark:border-gray-700 p-5 ${
                tutorProfile.verification_status === 'approved' ? 'bg-green-50 dark:bg-green-900/30 border-green-100' :
                tutorProfile.verification_status === 'rejected' ? 'bg-red-50 dark:bg-red-900/30 border-red-100' :
                'bg-yellow-50 dark:bg-yellow-900/30 border-yellow-100'
              }`}>
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    tutorProfile.verification_status === 'approved' ? 'bg-green-100 dark:bg-green-900/40' :
                    tutorProfile.verification_status === 'rejected' ? 'bg-red-100 dark:bg-red-900/40' :
                    'bg-yellow-100 dark:bg-yellow-900/40'
                  }`}>
                    {tutorProfile.verification_status === 'approved' ? <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" /> :
                     tutorProfile.verification_status === 'rejected' ? <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" /> :
                     <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Tutor Profile</h3>
                    <p className={`text-xs font-medium capitalize ${
                      tutorProfile.verification_status === 'approved' ? 'text-green-600 dark:text-green-400' :
                      tutorProfile.verification_status === 'rejected' ? 'text-red-600 dark:text-red-400' :
                      'text-yellow-600 dark:text-yellow-400'
                    }`}>{tutorProfile.verification_status === 'under_review' ? 'Under Review' : tutorProfile.verification_status}</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/home-tutors/my-profile')}
                  className="w-full mt-2 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition border dark:border-gray-700 border-gray-200 dark:border-gray-700 flex items-center justify-center gap-1"
                >
                  View Tutor Profile <ArrowRight size={14} />
                </button>
              </div>
            )}
          </motion.div>

          {/* ── Right Column – Profile Sections ─────────────────────── */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2 space-y-6">

            {/* ─── 1. Personal Information ─────────────────────────── */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
              <SectionHeader sectionKey="personal" title="Personal Information" icon={<User className="w-5 h-5" />} iconBg="bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400" />
              {expandedSections.has('personal') && (
                <div className="mt-5">
                  {!isEditing('personal') ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <InfoRow label="First Name" value={profile.firstName} />
                      <InfoRow label="Last Name" value={profile.lastName} />
                      <InfoRow label="Gender" value={profile.gender} />
                      <InfoRow label="Date of Birth" value={profile.dateOfBirth} />
                      <InfoRow label="City" value={profile.city} />
                      <InfoRow label="State" value={profile.state} />
                      <InfoRow label="Pincode" value={profile.pincode} />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { label: 'First Name', field: 'firstName' as const, type: 'text' },
                        { label: 'Last Name', field: 'lastName' as const, type: 'text' },
                      ].map(f => (
                        <div key={f.field}>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">{f.label}</label>
                          <input type={f.type} value={dv(f.field) || ''} onChange={e => handleDraftChange(f.field, e.target.value)} placeholder={`Enter ${f.label.toLowerCase()}`}
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm" />
                        </div>
                      ))}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Gender</label>
                        <select value={dv('gender') || ''} onChange={e => handleDraftChange('gender', e.target.value)} title="Gender"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm">
                          <option value="">Select</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Date of Birth</label>
                        <input type="date" value={dv('dateOfBirth') || ''} onChange={e => handleDraftChange('dateOfBirth', e.target.value)} title="Date of Birth"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">City</label>
                        <input type="text" value={dv('city') || ''} onChange={e => handleDraftChange('city', e.target.value)} placeholder="Enter your city"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">State</label>
                        <input type="text" value={dv('state') || ''} onChange={e => handleDraftChange('state', e.target.value)} placeholder="Enter your state"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Pincode</label>
                        <input type="text" value={dv('pincode') || ''} onChange={e => handleDraftChange('pincode', e.target.value)} placeholder="Enter pincode"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm" />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ─── 2. Education Details (Students only) ────────────────── */}
            {isStudent && <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
              <SectionHeader sectionKey="education" title="Education Details" icon={<GraduationCap className="w-5 h-5" />} iconBg="bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400" />
              {expandedSections.has('education') && (
                <div className="mt-5">
                  {!isEditing('education') ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <InfoRow label="Education Level" value={educationLabel(profile.educationLevel)} />
                      <InfoRow label="Board" value={profile.board} />
                      <InfoRow label="School / College" value={profile.schoolCollege} />
                      <InfoRow label="Stream" value={profile.stream} />
                      <InfoRow label="Current Class" value={profile.currentClass} />
                      <InfoRow label="Graduation Field" value={profile.graduationField} />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Education Level</label>
                        <select value={dv('educationLevel') || ''} onChange={e => handleDraftChange('educationLevel', e.target.value)} title="Education Level"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm">
                          <option value="">Select</option>
                          <option value="10th">Class 10th</option>
                          <option value="11th">Class 11th</option>
                          <option value="12th">Class 12th</option>
                          <option value="graduation">Graduation</option>
                          <option value="postgraduation">Post Graduation</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Board</label>
                        <select value={dv('board') || ''} onChange={e => handleDraftChange('board', e.target.value)} title="Board"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm">
                          <option value="">Select</option>
                          <option value="CBSE">CBSE</option>
                          <option value="ICSE">ICSE</option>
                          <option value="State Board">State Board</option>
                          <option value="IB">IB</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">School / College</label>
                        <input type="text" value={dv('schoolCollege') || ''} onChange={e => handleDraftChange('schoolCollege', e.target.value)} placeholder="Enter school or college name"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Stream</label>
                        <select value={dv('stream') || ''} onChange={e => handleDraftChange('stream', e.target.value)} title="Stream"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm">
                          <option value="">Select</option>
                          <option value="Science">Science</option>
                          <option value="Commerce">Commerce</option>
                          <option value="Arts/Humanities">Arts / Humanities</option>
                          <option value="Vocational">Vocational</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Graduation Field</label>
                        <input type="text" value={dv('graduationField') || ''} onChange={e => handleDraftChange('graduationField', e.target.value)} placeholder="e.g., Computer Science, Engineering"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm" />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            }

            {/* ─── 3. Academic Performance (Students only) ─────────── */}
            {isStudent && <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
              <SectionHeader sectionKey="academics" title="Academic Performance" icon={<Award className="w-5 h-5" />} iconBg="bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400" />
              {expandedSections.has('academics') && (
                <div className="mt-5">
                  {!isEditing('academics') ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <InfoRow label="10th Percentage" value={profile.percentage10th} suffix="%" />
                      <InfoRow label="12th Percentage" value={profile.percentage12th} suffix="%" />
                      <InfoRow label="Graduation CGPA" value={profile.graduationCgpa} />
                      <InfoRow label="Learning Style" value={profile.learningStyle} />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">10th Percentage</label>
                        <input type="number" step="0.01" min="0" max="100" value={dv('percentage10th') ?? ''} onChange={e => handleDraftChange('percentage10th', e.target.value ? parseFloat(e.target.value) : '')} placeholder="e.g., 85.5"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">12th Percentage</label>
                        <input type="number" step="0.01" min="0" max="100" value={dv('percentage12th') ?? ''} onChange={e => handleDraftChange('percentage12th', e.target.value ? parseFloat(e.target.value) : '')} placeholder="e.g., 90.0"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Graduation CGPA</label>
                        <input type="number" step="0.01" min="0" max="10" value={dv('graduationCgpa') ?? ''} onChange={e => handleDraftChange('graduationCgpa', e.target.value ? parseFloat(e.target.value) : '')} placeholder="e.g., 8.5"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Learning Style</label>
                        <select value={dv('learningStyle') || ''} onChange={e => handleDraftChange('learningStyle', e.target.value)} title="Learning Style"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm">
                          <option value="">Select</option>
                          <option value="visual">Visual</option>
                          <option value="auditory">Auditory</option>
                          <option value="kinesthetic">Kinesthetic</option>
                          <option value="reading_writing">Reading / Writing</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            }

            {/* ─── 4. Subject Strengths (Students only) ──────────── */}
            {isStudent && <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
              <SectionHeader sectionKey="subjects" title="Subject Strengths" icon={<BookOpen className="w-5 h-5" />} iconBg="bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400" />
              {expandedSections.has('subjects') && (
                <div className="mt-5 space-y-4">
                  {!isEditing('subjects') ? (
                    <>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Strong Subjects</p>
                        <TagList items={profile.strongSubjects} color="green" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Weak Subjects</p>
                        <TagList items={profile.weakSubjects} color="red" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Favorite Subjects</p>
                        <TagList items={profile.favoriteSubjects} color="purple" />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Strong Subjects</label>
                        <TagInput value={dv('strongSubjects') || []} onChange={v => handleDraftChange('strongSubjects', v)} placeholder="e.g., Mathematics, Physics, English" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Weak Subjects</label>
                        <TagInput value={dv('weakSubjects') || []} onChange={v => handleDraftChange('weakSubjects', v)} placeholder="e.g., Chemistry, History" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Favorite Subjects</label>
                        <TagInput value={dv('favoriteSubjects') || []} onChange={v => handleDraftChange('favoriteSubjects', v)} placeholder="e.g., Computer Science, Biology" />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            }

            {/* ─── 5. Career Goals (Students only) ────────────────── */}
            {isStudent && <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
              <SectionHeader sectionKey="career" title="Career Goals" icon={<Target className="w-5 h-5" />} iconBg="bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400" />
              {expandedSections.has('career') && (
                <div className="mt-5 space-y-4">
                  {!isEditing('career') ? (
                    <>
                      <InfoRow label="Career Goals" value={profile.careerGoals} />
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Preferred Careers</p>
                        <TagList items={profile.preferredCareers} color="indigo" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Target Exams</p>
                        <TagList items={profile.targetExams} color="amber" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Exams Preparing For</p>
                        <TagList items={profile.examsPreparing} color="teal" />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Career Goals</label>
                        <textarea value={dv('careerGoals') || ''} onChange={e => handleDraftChange('careerGoals', e.target.value)} rows={3}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm resize-none" placeholder="Describe your career aspirations..." />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Preferred Careers</label>
                        <TagInput value={dv('preferredCareers') || []} onChange={v => handleDraftChange('preferredCareers', v)} placeholder="e.g., Software Engineer, Doctor, CA" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Target Exams</label>
                        <TagInput value={dv('targetExams') || []} onChange={v => handleDraftChange('targetExams', v)} placeholder="e.g., JEE, NEET, CAT" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Exams Preparing For</label>
                        <TagInput value={dv('examsPreparing') || []} onChange={v => handleDraftChange('examsPreparing', v)} placeholder="e.g., JEE Main, NEET UG" />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            }

            {/* ─── 6. Skills & Activities (Students only) ──────── */}
            {isStudent && <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
              <SectionHeader sectionKey="skills" title="Skills & Activities" icon={<Star className="w-5 h-5" />} iconBg="bg-yellow-100 dark:bg-yellow-900/40 text-yellow-600 dark:text-yellow-400" />
              {expandedSections.has('skills') && (
                <div className="mt-5 space-y-4">
                  {!isEditing('skills') ? (
                    <>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Interests</p>
                        <TagList items={profile.interests} color="pink" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Technical Skills</p>
                        <TagList items={profile.technicalSkills} color="blue" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Soft Skills</p>
                        <TagList items={profile.softSkills} color="green" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Hobbies</p>
                        <TagList items={profile.hobbies} color="purple" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Extracurricular Activities</p>
                        <TagList items={profile.extracurricularActivities} color="teal" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Achievements</p>
                        <TagList items={profile.achievements} color="amber" />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Interests</label>
                        <TagInput value={dv('interests') || []} onChange={v => handleDraftChange('interests', v)} placeholder="e.g., Technology, Music, Sports" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Technical Skills</label>
                        <TagInput value={dv('technicalSkills') || []} onChange={v => handleDraftChange('technicalSkills', v)} placeholder="e.g., Python, Web Development, Data Analysis" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Soft Skills</label>
                        <TagInput value={dv('softSkills') || []} onChange={v => handleDraftChange('softSkills', v)} placeholder="e.g., Leadership, Communication, Teamwork" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Hobbies</label>
                        <TagInput value={dv('hobbies') || []} onChange={v => handleDraftChange('hobbies', v)} placeholder="e.g., Reading, Painting, Coding" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Extracurricular Activities</label>
                        <TagInput value={dv('extracurricularActivities') || []} onChange={v => handleDraftChange('extracurricularActivities', v)} placeholder="e.g., Debate Club, Sports Team, Volunteering" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Achievements</label>
                        <TagInput value={dv('achievements') || []} onChange={v => handleDraftChange('achievements', v)} placeholder="e.g., Science Olympiad Winner, School Topper" />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            }

            {/* ─── 7. Background & Financial (Students only) ────── */}
            {isStudent && <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
              <SectionHeader sectionKey="background" title="Background & Financial" icon={<DollarSign className="w-5 h-5" />} iconBg="bg-teal-100 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400" />
              {expandedSections.has('background') && (
                <div className="mt-5">
                  {!isEditing('background') ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <InfoRow label="Category" value={profile.category} />
                      <InfoRow label="Family Income" value={profile.familyIncomeRange} />
                      <InfoRow label="Education Budget" value={profile.budgetForEducation} />
                      <InfoRow label="Need Scholarship" value={profile.needScholarship ? 'Yes' : profile.needScholarship === false ? 'No' : undefined} />
                      <InfoRow label="Need Education Loan" value={profile.needEducationLoan ? 'Yes' : profile.needEducationLoan === false ? 'No' : undefined} />
                      <InfoRow label="Can Relocate" value={profile.canRelocate ? 'Yes' : profile.canRelocate === false ? 'No' : undefined} />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Category</label>
                        <select value={dv('category') || ''} onChange={e => handleDraftChange('category', e.target.value)} title="Category"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm">
                          <option value="">Select</option>
                          <option value="General">General</option>
                          <option value="OBC">OBC</option>
                          <option value="SC">SC</option>
                          <option value="ST">ST</option>
                          <option value="EWS">EWS</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Family Income Range</label>
                        <select value={dv('familyIncomeRange') || ''} onChange={e => handleDraftChange('familyIncomeRange', e.target.value)} title="Family Income Range"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm">
                          <option value="">Select</option>
                          <option value="Below 2.5 LPA">Below 2.5 LPA</option>
                          <option value="2.5 - 5 LPA">2.5 - 5 LPA</option>
                          <option value="5 - 10 LPA">5 - 10 LPA</option>
                          <option value="10 - 20 LPA">10 - 20 LPA</option>
                          <option value="Above 20 LPA">Above 20 LPA</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Budget for Education</label>
                        <input type="text" value={dv('budgetForEducation') || ''} onChange={e => handleDraftChange('budgetForEducation', e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm" placeholder="e.g., 5 Lakhs" />
                      </div>
                      <div className="space-y-3 sm:col-span-2">
                        {[
                          { field: 'needScholarship' as const, label: 'Need Scholarship?' },
                          { field: 'needEducationLoan' as const, label: 'Need Education Loan?' },
                          { field: 'canRelocate' as const, label: 'Can Relocate?' },
                        ].map(({ field, label }) => (
                          <label key={field} className="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" checked={!!dv(field)} onChange={e => handleDraftChange(field, e.target.checked)}
                              className="w-4 h-4 text-primary-600 dark:text-primary-400 rounded border-gray-300 dark:border-gray-600 focus:ring-primary-500" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            }

            {/* ─── 8. AI Guidance Preferences (Students only) ──── */}
            {isStudent && <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
              <SectionHeader sectionKey="ai" title="AI Guidance Preferences" icon={<Brain className="w-5 h-5" />} iconBg="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400" />
              {expandedSections.has('ai') && (
                <div className="mt-5 space-y-4">
                  {!isEditing('ai') ? (
                    <>
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Guidance Areas</p>
                        <TagList items={profile.guidanceAreas} color="indigo" />
                      </div>
                      <InfoRow label="Communication Preference" value={profile.communicationPreference} />
                      <InfoRow label="Mentorship Needed" value={profile.mentorshipNeeded ? 'Yes' : profile.mentorshipNeeded === false ? 'No' : undefined} />
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Guidance Areas</label>
                        <TagInput value={dv('guidanceAreas') || []} onChange={v => handleDraftChange('guidanceAreas', v)} placeholder="e.g., Career Selection, Exam Preparation, College Choice" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Communication Preference</label>
                        <select value={dv('communicationPreference') || ''} onChange={e => handleDraftChange('communicationPreference', e.target.value)} title="Communication Preference"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm">
                          <option value="">Select</option>
                          <option value="detailed">Detailed</option>
                          <option value="concise">Concise</option>
                          <option value="visual">Visual</option>
                        </select>
                      </div>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" checked={!!dv('mentorshipNeeded')} onChange={e => handleDraftChange('mentorshipNeeded', e.target.checked)}
                          className="w-4 h-4 text-primary-600 dark:text-primary-400 rounded border-gray-300 dark:border-gray-600 focus:ring-primary-500" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">I need mentorship guidance</span>
                      </label>
                    </>
                  )}
                </div>
              )}
            </div>}
          </motion.div>
        </div>

        {/* ── My Purchased Notes ─────────────────────────────────────────── */}
        <PurchasedNotesSection />

      </div>
    </div>
  );
};

export default ProfilePage;

// ─── My Purchased Notes section ───────────────────────────────────────────────────
// This is a standalone exported component used by ProfilePage at the bottom.
export const PurchasedNotesSection: React.FC = () => {
  const [purchases, setPurchases] = React.useState<PurchasedNote[]>([]);
  const [loading, setLoading]     = React.useState(true);
  const [downloading, setDownloading] = React.useState<string | null>(null);
  const [error, setError]         = React.useState('');

  React.useEffect(() => {
    notesPaymentApi.getMyPurchases()
      .then(setPurchases)
      .catch(() => setError('Could not load purchased notes'))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (noteId: string, title: string) => {
    setDownloading(noteId);
    try {
      const result = await notesPaymentApi.downloadNote(noteId);
      const a = document.createElement('a');
      a.href = result.downloadUrl;
      a.download = `${result.noteTitle || title}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      alert('Download failed. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  if (loading) {
    return (
      <div className="mt-8 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          <div className="h-5 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {[1,2,3].map(i => (
            <div key={i} className="rounded-xl border border-gray-100 dark:border-gray-700 p-4 animate-pulse">
              <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg mb-3" />
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-100 dark:bg-gray-600 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
      <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2 mb-6">
        <span className="text-2xl">📄</span> My Purchased Notes
      </h2>

      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}

      {!error && purchases.length === 0 && (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500">
          <p className="text-4xl mb-3">📝</p>
          <p className="font-medium">No purchased notes yet</p>
          <p className="text-sm mt-1">Download a note PDF from the viewer to unlock it here.</p>
        </div>
      )}

      {purchases.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {purchases.map(p => (
            <div
              key={p.purchaseId}
              className="rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Thumbnail / fallback */}
              <div className="h-32 bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-teal-900/20 dark:to-emerald-900/20 flex items-center justify-center">
                {p.note.thumbnailUrl ? (
                  <img src={p.note.thumbnailUrl} alt={p.note.title} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">📄</span>
                )}
              </div>

              <div className="p-4">
                <p className="font-semibold text-gray-800 dark:text-white text-sm line-clamp-2 mb-1">
                  {p.note.title}
                </p>
                <p className="text-xs text-gray-400 mb-1">
                  {p.note.streamName} › {p.note.subjectName}
                </p>
                <p className="text-xs text-gray-400 mb-3">
                  Purchased {new Date(p.purchasedAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                  {' · '}₹{Math.round(p.amountInPaise / 100)}
                </p>
                <button
                  onClick={() => handleDownload(p.noteId, p.note.title)}
                  disabled={downloading === p.noteId}
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  {downloading === p.noteId ? (
                    <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Downloading…</>
                  ) : (
                    <>⬇ Download Again</>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
