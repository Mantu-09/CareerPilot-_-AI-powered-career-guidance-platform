import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import StudentProfileOnboarding from '../components/profile/StudentProfileOnboarding';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { SITE_CONFIG } from '../config/siteConfig';

interface ProfileStatus {
  hasProfile: boolean;
  completionPercentage: number;
  onboardingCompleted: boolean;
  currentStep: number;
  profileCompleted: boolean;
  existingData?: any;
}

const ProfileCompletionPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<ProfileStatus | null>(null);
  const [completed, setCompleted] = useState(false);
  const [needsAgeConfirm, setNeedsAgeConfirm] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && sessionStorage.getItem('google_needs_age_confirm') === 'true';
    } catch {
      return false;
    }
  });
  const [ageConfirmChecked, setAgeConfirmChecked] = useState(false);

  // Only students need education/career profile completion — redirect others to their profile
  useEffect(() => {
    if (user && user.role !== 'student') {
      navigate('/profile', { replace: true });
    }
  }, [user, navigate]);

  const fetchProfileStatus = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // Fetch completion status
      const statusResponse = await fetch(`${API_BASE_URL}/api/v1/profile/completion-status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const statusText = await statusResponse.text();
      let statusData;
      try {
        statusData = JSON.parse(statusText);
      } catch {
        console.error('Profile completion-status returned non-JSON:', statusText.substring(0, 100));
        statusData = { success: false };
      }

      // Fetch existing profile data
      const profileResponse = await fetch(`${API_BASE_URL}/api/v1/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const profileText = await profileResponse.text();
      let profileData;
      try {
        profileData = JSON.parse(profileText);
      } catch {
        console.error('Profile endpoint returned non-JSON:', profileText.substring(0, 100));
        profileData = { success: false };
      }

      if (statusData.success) {
        setStatus({
          ...statusData.data,
          existingData: profileData.success ? profileData.data : null
        });
      }
    } catch (error) {
      console.error('Error fetching profile status:', error);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchProfileStatus();
  }, [fetchProfileStatus]);

  const handleComplete = () => {
    if (needsAgeConfirm && !ageConfirmChecked) {
      return;
    }
    setCompleted(true);
    // Redirect after animation
    setTimeout(() => {
      navigate('/dashboard');
    }, 2000);
  };

  const handleSkip = () => {
    if (needsAgeConfirm && !ageConfirmChecked) {
      return;
    }
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 pb-24 md:pb-0">
        <div className="animate-pulse flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-500/30"></div>
          <span className="text-gray-600 dark:text-gray-400">Loading profile...</span>
        </div>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 pb-24 md:pb-0">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center text-white"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle2 className="w-12 h-12" />
          </motion.div>
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-3xl font-bold mb-2"
          >
            Profile Complete!
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-white/80"
          >
            Redirecting to your personalized dashboard...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-24 md:pb-0">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white dark:hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          
          {status && (
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {status.completionPercentage}% complete
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="py-8 px-4">
        {needsAgeConfirm && (
          <div className="max-w-2xl mx-auto mb-6 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div className="space-y-3 flex-1">
                <div>
                  <h2 className="text-sm font-bold text-gray-900 dark:text-white">Confirm Eligibility Before Continuing</h2>
                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">Accounts on CareerPilot are for users aged {SITE_CONFIG.minAge} and above. Please confirm before setting up your profile.</p>
                </div>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input type="checkbox" checked={ageConfirmChecked} onChange={(e) => setAgeConfirmChecked(e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <span className="text-xs font-medium text-gray-800 dark:text-gray-200">I confirm that I am {SITE_CONFIG.minAge} years of age or older and agree to the Terms &amp; Privacy Policy.</span>
                </label>
                <button type="button" disabled={!ageConfirmChecked} onClick={() => { sessionStorage.removeItem('google_needs_age_confirm'); sessionStorage.setItem('google_age_confirmed', 'true'); setNeedsAgeConfirm(false); }} className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold disabled:opacity-50">Confirm &amp; Continue</button>
              </div>
            </div>
          </div>
        )}
        <StudentProfileOnboarding
          onComplete={handleComplete}
          onSkip={handleSkip}
          initialStep={status?.currentStep || 1}
          existingData={status?.existingData}
        />
      </div>
    </div>
  );
};

export default ProfileCompletionPage;
