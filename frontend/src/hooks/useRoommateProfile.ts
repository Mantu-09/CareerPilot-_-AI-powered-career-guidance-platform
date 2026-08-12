import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { roommateApi } from '../services/rentmateApi';

// ============================================
// useRoommateProfile
// Checks if the authenticated user has created
// a RentMate profile. Cached per session.
//
// FIX: Previously used discoverApi.getPublicProfile(user.id) which:
//   1. Hits a public endpoint with privacy filters — new profiles may not appear
//   2. Returns false on mobile (sessionStorage clears on PWA close)
// Now uses JWT-authenticated roommateApi.getMyProfile() which is authoritative:
//   200 = profile exists, 404 = no profile
// ============================================

interface UseRoommateProfileResult {
  hasProfile: boolean | null; // null = still loading
  isLoading: boolean;
  refetch: () => void;
}

// Cache key 'v2' busts stale 'false' values from the old discover-based check
const CACHE_KEY = 'rentmate_has_profile_v2';

export const useRoommateProfile = (): UseRoommateProfileResult => {
  const { user, isAuthenticated, token } = useAuth();
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tick, setTick] = useState(0);

  const refetch = () => {
    sessionStorage.removeItem(CACHE_KEY);
    setHasProfile(null);
    setTick(t => t + 1);
  };

  useEffect(() => {
    if (!isAuthenticated || !user?.id || !token) {
      setHasProfile(false);
      setIsLoading(false);
      return;
    }

    // Check session cache first (persists across navigations, cleared on PWA restart)
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached !== null) {
      setHasProfile(cached === 'true');
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    // Use the JWT-authenticated endpoint — authoritative source of truth.
    // 200 response = profile exists; 404 = no profile yet.
    roommateApi.getMyProfile()
      .then((result) => {
        if (cancelled) return;
        const has = !!(result.success && result.data);
        setHasProfile(has);
        // Only cache 'true' — never cache 'false', so first-time profile creation
        // is reflected immediately without a manual cache bust.
        if (has) sessionStorage.setItem(CACHE_KEY, 'true');
      })
      .catch(() => {
        if (!cancelled) setHasProfile(false);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [isAuthenticated, user?.id, token, tick]);

  return { hasProfile, isLoading, refetch };
};
