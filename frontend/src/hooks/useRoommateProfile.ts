import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { discoverApi } from '../services/rentmateApi';

// ============================================
// useRoommateProfile
// Checks if the authenticated user has created
// a RentMate profile. Cached per session.
// ============================================

interface UseRoommateProfileResult {
  hasProfile: boolean | null; // null = still loading
  isLoading: boolean;
  refetch: () => void;
}

const CACHE_KEY = 'rentmate_has_profile';

export const useRoommateProfile = (): UseRoommateProfileResult => {
  const { user, isAuthenticated } = useAuth();
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tick, setTick] = useState(0);

  const refetch = () => {
    sessionStorage.removeItem(CACHE_KEY);
    setHasProfile(null);
    setTick(t => t + 1);
  };

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setHasProfile(false);
      setIsLoading(false);
      return;
    }

    // Check session cache first
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached !== null) {
      setHasProfile(cached === 'true');
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    discoverApi.getPublicProfile(user.id)
      .then((result) => {
        if (cancelled) return;
        const has = !!(result.success && result.data && (result.data as any).display_name);
        setHasProfile(has);
        sessionStorage.setItem(CACHE_KEY, String(has));
      })
      .catch(() => {
        if (!cancelled) setHasProfile(false);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [isAuthenticated, user?.id, tick]);

  return { hasProfile, isLoading, refetch };
};
