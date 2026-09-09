import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { roommateApi } from '../services/rentmateApi';

// ============================================
// useRoommateProfile
// Checks if the authenticated user has created
// a RentMate profile. Cached per session per user.
//
// Bugs fixed (2026-09-09):
//  1. Race condition: auth context starts with isLoading=true and token=null.
//     Old code immediately set hasProfile=false during this window, showing
//     the "Create Profile" banner to users WHO ALREADY HAVE a profile.
//     Fix: wait for auth to finish loading (isLoading=false) before checking.
//
//  2. Cache key was user-agnostic: if user A (has profile) logs out and user B
//     (no profile) logs in on the same browser tab, sessionStorage still had
//     'true' from user A → user B was incorrectly shown as having a profile.
//     Fix: cache key includes the user ID.
//
//  3. On logout (token becomes null), cache must be cleared so the next login
//     re-fetches instead of using stale data from the previous session.
// ============================================

interface UseRoommateProfileResult {
  hasProfile: boolean | null; // null = still loading / auth not ready
  isLoading: boolean;
  refetch: () => void;
}

const cacheKey = (userId: string) => `rentmate_has_profile_v3_${userId}`;

export const useRoommateProfile = (): UseRoommateProfileResult => {
  const { user, isAuthenticated, token, isLoading: authIsLoading } = useAuth();
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tick, setTick] = useState(0);

  const refetch = () => {
    if (user?.id) sessionStorage.removeItem(cacheKey(user.id));
    setHasProfile(null);
    setTick(t => t + 1);
  };

  useEffect(() => {
    // ── Wait for AuthContext to finish its own initialization ──────────────────
    // During the first render and while auth is restoring from localStorage /
    // calling the refresh-token endpoint, isLoading=true and token=null.
    // We MUST NOT conclude hasProfile=false at this point — the user may be
    // fully authenticated once loading completes.
    if (authIsLoading) {
      // Keep hasProfile=null (spinner / skeleton) while auth bootstraps.
      setIsLoading(true);
      return;
    }

    // ── Auth finished loading — check if user is signed in ────────────────────
    if (!isAuthenticated || !user?.id || !token) {
      // Genuinely not authenticated (not just "still loading").
      // Clear any stale per-user cache if user just logged out.
      if (!user?.id) {
        // Can't target per-user key, but clearing old v2 key is safe:
        sessionStorage.removeItem('rentmate_has_profile_v2');
      }
      setHasProfile(false);
      setIsLoading(false);
      return;
    }

    // ── Check per-user session cache ──────────────────────────────────────────
    // Cache is keyed by user ID so different users on the same tab/device
    // never share stale profile-existence results.
    const key = cacheKey(user.id);
    const cached = sessionStorage.getItem(key);
    if (cached !== null) {
      setHasProfile(cached === 'true');
      setIsLoading(false);
      return;
    }

    // ── Fetch from backend (authoritative) ────────────────────────────────────
    // JWT-authenticated: 200 = profile exists, 404 = no profile yet.
    let cancelled = false;
    setIsLoading(true);

    roommateApi.getMyProfile()
      .then((result) => {
        if (cancelled) return;
        const has = !!(result.success && result.data);
        setHasProfile(has);
        // Only cache 'true' — never cache 'false' so first-time profile creation
        // is reflected immediately without a manual cache bust.
        if (has) sessionStorage.setItem(key, 'true');
      })
      .catch(() => {
        if (!cancelled) setHasProfile(false);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [authIsLoading, isAuthenticated, user?.id, token, tick]);

  return { hasProfile, isLoading, refetch };
};
