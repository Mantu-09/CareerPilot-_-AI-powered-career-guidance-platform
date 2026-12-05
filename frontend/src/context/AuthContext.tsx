import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { API_BASE_URL } from '../config/apiBaseUrl';
import { setUserData, clearUserData, hasAcceptedCookieConsent } from '../utils/analytics';

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  role: string;
  status: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  teacherVerified?: boolean;
  teacherApplicationStatus?: 'pending' | 'approved' | 'rejected' | null;
  counselorVerified?: boolean;
  counselorApplicationStatus?: 'pending' | 'approved' | 'rejected' | null;
  pgOwnerVerified?: boolean;
  pgOwnerApplicationStatus?: 'pending' | 'approved' | 'rejected' | null;
  createdAt?: string;
  updatedAt?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  googleLogin: () => Promise<{ success: boolean; error?: string; isNewUser?: boolean }>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  role?: string;
  ageConfirmed?: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Storage Keys ─────────────────────────────────────────────────────────────
// ARCHITECTURE NOTE:
//   Frontend: careerpilot.software  |  Backend: careerpilot-apii.onrender.com
//   These are DIFFERENT domains. Chrome 80+, Safari ITP, Firefox ETP all block
//   SameSite=None cookies in cross-origin contexts. We store tokens in localStorage
//   and send the refreshToken in the request body (not as a cookie).
const STORAGE_KEYS = {
  ACCESS_TOKEN:   'token',
  ACCESS_TOKEN_2: 'authToken',   // backward-compat key kept for older cached pages
  REFRESH_TOKEN:  'refreshToken',
  USER:           'authUser',
} as const;

// ─── JWT Helpers (no library needed) ──────────────────────────────────────────
const getTokenExpiry = (jwt: string): number => {
  try {
    const payloadB64 = jwt.split('.')[1];
    const payload = JSON.parse(atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/')));
    return (payload.exp || 0) * 1000; // convert to ms
  } catch {
    return 0;
  }
};

// Returns true if the token is still valid (with a 60s buffer)
const isTokenValid = (jwt: string): boolean => {
  if (!jwt) return false;
  return Date.now() < getTokenExpiry(jwt) - 60_000;
};

// ─── Session helpers ──────────────────────────────────────────────────────────
const saveSession = (accessToken: string, refreshToken: string | null | undefined, user: User) => {
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN,   accessToken);
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN_2, accessToken);
  // Only save refreshToken if it's a real non-empty JWT string.
  // NEVER store '' (empty string) — it breaks the falsy check in tryRefreshToken
  // and causes the backend to return 400 → clearSession() → logout.
  if (refreshToken && refreshToken.length > 10) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  }
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
};

const clearSession = () => {
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN_2);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
};

const getStoredToken     = (): string | null => localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
const getStoredRefreshToken = (): string | null => localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
const getStoredUser      = (): User | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};

// ─── Provider ─────────────────────────────────────────────────────────────────
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser]       = useState<User | null>(null);
  const [token, setToken]     = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshTimerRef    = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastActivityRef    = useRef<number>(Date.now());
  const sessionActiveRef   = useRef<boolean>(false);

  const INACTIVITY_LIMIT_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

  // ─── Force Logout ────────────────────────────────────────────────────────
  const forceLogout = useCallback((message?: string) => {
    sessionActiveRef.current = false;
    setUser(null);
    setToken(null);
    clearSession();
    if (refreshTimerRef.current)    { clearInterval(refreshTimerRef.current);    refreshTimerRef.current = null; }
    if (inactivityTimerRef.current) { clearInterval(inactivityTimerRef.current); inactivityTimerRef.current = null; }

    const path = window.location.pathname;
    if (!path.includes('/login') && !path.includes('/register')) {
      if (message) sessionStorage.setItem('authMessage', message);
      window.location.href = '/login';
    }
  }, []);

  // ─── Silent Token Refresh ─────────────────────────────────────────────────
  // Primary: reads refreshToken from localStorage, sends in request BODY.
  // This works cross-origin because cookies are blocked cross-domain.
  // Fallback: sends empty body so backend can try the cookie (same-origin compat).
  const tryRefreshToken = useCallback(async (retries = 2): Promise<{ accessToken: string; refreshToken: string } | null> => {
    const storedRefreshToken = getStoredRefreshToken();

    // Short-circuit immediately — never send an empty body to /refresh-token.
    // An empty body causes 400 which is treated as genuine expiry → clearSession → logout.
    if (!storedRefreshToken || storedRefreshToken.length < 10) {
      console.warn('[Auth] tryRefreshToken: no valid refresh token in storage');
      return null;
    }

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh-token`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: storedRefreshToken }),
        });

        // 429 = rate limited → wait and retry
        if (res.status === 429) {
          if (attempt < retries) {
            await new Promise(r => setTimeout(r, (attempt + 1) * 2000));
            continue;
          }
          console.warn('[Auth] Rate limited on refresh — will retry on next interval');
          return 'rate_limited' as any;
        }

        // 401/400 = token is genuinely invalid or expired
        if (res.status === 401 || res.status === 400) return null;

        // 5xx = server error → keep session alive, don't log out
        if (res.status >= 500) {
          console.error('[Auth] Server error on refresh:', res.status);
          return 'server_error' as any;
        }

        if (!res.ok) return null;

        const data = await res.json();

        if (data.success && data.data?.token) {
          return {
            accessToken:  data.data.token,
            refreshToken: data.data.refreshToken || storedRefreshToken,
          };
        }
      } catch (err) {
        if (attempt < retries) {
          await new Promise(r => setTimeout(r, 1000));
          continue;
        }
        console.error('[Auth] Refresh network error:', err);
        return 'network_error' as any;
      }
    }
    return null;
  }, []);


  // ─── Periodic Refresh (every 12 min — access token expires in 15 min) ────
  const scheduleTokenRefresh = useCallback((currentToken: string) => {
    if (!currentToken) return;
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);

    refreshTimerRef.current = setInterval(async () => {
      if (!sessionActiveRef.current) {
        clearInterval(refreshTimerRef.current!);
        refreshTimerRef.current = null;
        return;
      }

      // If stored token is still valid, skip the network call
      const stored = getStoredToken();
      if (stored && isTokenValid(stored)) return;

      const result = await tryRefreshToken();
      if (!result || result === 'rate_limited' as any || result === 'server_error' as any || result === 'network_error' as any) {
        // Don't log out for transient errors — only for true 401
        if (!result) forceLogout('Your session has expired. Please log in again.');
        return;
      }
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN,   result.accessToken);
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN_2, result.accessToken);
      if (result.refreshToken) localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, result.refreshToken);
      setToken(result.accessToken);
    }, 12 * 60 * 1000);
  }, [tryRefreshToken, forceLogout]);

  // ─── Inactivity Watchdog (7 days) ─────────────────────────────────────────
  const startInactivityWatchdog = useCallback(() => {
    if (inactivityTimerRef.current) clearInterval(inactivityTimerRef.current);
    inactivityTimerRef.current = setInterval(() => {
      if (!sessionActiveRef.current) return;
      if (Date.now() - lastActivityRef.current >= INACTIVITY_LIMIT_MS) {
        forceLogout('You have been logged out due to 7 days of inactivity.');
      }
    }, 60 * 60 * 1000);
  }, [forceLogout, INACTIVITY_LIMIT_MS]);

  // ─── DOM Activity Listeners ───────────────────────────────────────────────
  useEffect(() => {
    let throttle: ReturnType<typeof setTimeout> | null = null;
    const tick = () => {
      if (!throttle) {
        lastActivityRef.current = Date.now();
        throttle = setTimeout(() => { throttle = null; }, 30_000);
      }
    };
    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll', 'click'];
    events.forEach(e => window.addEventListener(e, tick, { passive: true }));
    return () => {
      events.forEach(e => window.removeEventListener(e, tick));
      if (throttle) clearTimeout(throttle);
    };
  }, []);

  // ─── Init: Restore Session on Every Page Load ─────────────────────────────
  useEffect(() => {
    const init = async () => {
      // ── Google redirect result ──────────────────────────────────────────────
      if (sessionStorage.getItem('google_auth_redirect')) {
        try {
          const { handleGoogleRedirectResult } = await import('../services/googleAuth');
          const result = await handleGoogleRedirectResult();
          if (result?.success && result.data) {
            const { token: at, refreshToken: rt, user: u } = result.data;
            if (rt) saveSession(at, rt, u);
            setToken(at);
            setUser(u);
            if (result.data.isNewUser) sessionStorage.setItem('google_new_user', 'true');
            sessionActiveRef.current = true;
            scheduleTokenRefresh(at);
            startInactivityWatchdog();
            setIsLoading(false);
            return;
          }
        } catch (err) { console.error('[Auth] Google redirect error:', err); }
      }

      const storedUser         = getStoredUser();
      const storedAccessToken  = getStoredToken();
      const storedRefreshToken = getStoredRefreshToken();

      // ── FAST PATH: stored access token is still valid ─────────────────────
      // No network call needed. This handles the F5 case when access token < 15 min old.
      if (storedAccessToken && isTokenValid(storedAccessToken) && storedUser) {
        React.startTransition(() => {
          setToken(storedAccessToken);
          setUser(storedUser);
          setIsLoading(false);
        });
        sessionActiveRef.current = true;
        scheduleTokenRefresh(storedAccessToken);
        startInactivityWatchdog();
        return;
      }

      // ── SLOW PATH: access token expired → must use refresh token ──────────
      // If there is no stored refresh token we CANNOT restore the session.
      // Don't send an empty-body request — backend returns 400, which would
      // trigger clearSession() and wipe even the user data (very jarring UX).
      // Instead, quietly clear stale data and let the user log in again.
      if (!storedRefreshToken) {
        if (storedUser || storedAccessToken) {
          clearSession(); // remove stale data so next login starts clean
        }
        React.startTransition(() => {
          setIsLoading(false);
        });
        return;
      }

      const result = await tryRefreshToken();

      const isTransient = result === 'rate_limited' as any
                       || result === 'server_error' as any
                       || result === 'network_error' as any;

      if (isTransient && storedUser) {
        // Transient error (rate limit, server down, offline) — use cached data temporarily
        // DO NOT log out. Try again in 30 seconds.
        React.startTransition(() => {
          setToken(storedAccessToken);
          setUser(storedUser);
          setIsLoading(false);
        });
        sessionActiveRef.current = true;
        setTimeout(async () => {
          const retry = await tryRefreshToken();
          if (retry && retry !== 'rate_limited' as any && retry !== 'server_error' as any && retry !== 'network_error' as any) {
            localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, retry.accessToken);
            localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN_2, retry.accessToken);
            if (retry.refreshToken) localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, retry.refreshToken);
            setToken(retry.accessToken);
          }
        }, 30_000);
        scheduleTokenRefresh(storedAccessToken || '');
        startInactivityWatchdog();
        setIsLoading(false);
        return;
      }

      if (result && result !== 'rate_limited' as any && result !== 'server_error' as any && result !== 'network_error' as any) {
        // ✅ Session restored
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN,   result.accessToken);
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN_2, result.accessToken);
        if (result.refreshToken) localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, result.refreshToken);

        React.startTransition(() => {
          setToken(result.accessToken);
          if (storedUser) setUser(storedUser);
          setIsLoading(false);
        });
        sessionActiveRef.current = true;

        // Fetch fresh profile in background
        try {
          const profileRes = await fetch(`${API_BASE_URL}/api/v1/auth/profile`, {
            headers: { Authorization: `Bearer ${result.accessToken}` },
            credentials: 'include',
          });
          if (profileRes.ok) {
            const profileData = await profileRes.json();
            if (profileData.success && profileData.data?.user) {
              setUser(profileData.data.user);
              localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(profileData.data.user));
            }
          }
        } catch { /* non-fatal */ }

        scheduleTokenRefresh(result.accessToken);
        startInactivityWatchdog();
      } else {
        // ❌ Refresh token genuinely expired — clear silently
        // Don't redirect (user might be on a public page)
        clearSession();
      }

      React.startTransition(() => {
        setIsLoading(false);
      });
    };

    init();
    return () => {
      if (refreshTimerRef.current)    clearInterval(refreshTimerRef.current);
      if (inactivityTimerRef.current) clearInterval(inactivityTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Login ────────────────────────────────────────────────────────────────
  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        const at = data.data.token;
        const rt = data.data.refreshToken;
        const u  = data.data.user;
        saveSession(at, rt || '', u);
        setToken(at);
        setUser(u);
        lastActivityRef.current = Date.now();
        sessionActiveRef.current = true;
        scheduleTokenRefresh(at);
        startInactivityWatchdog();
        // ── GA4 UPD: send user-provided data strictly with accepted consent ──
        if (hasAcceptedCookieConsent()) {
          setUserData({
            email:     u.email,
            phone:     u.phone,
            firstName: u.firstName,
            lastName:  u.lastName,
          });
        }
        // Register FCM token for push notifications (fire-and-forget, non-fatal)
        import('../services/pushNotifications').then(({ registerFCMToken }) => {
          registerFCMToken(at).catch(() => {});
        }).catch(() => {});
        return { success: true };
      }
      return { success: false, error: data.message || 'Login failed' };
    } catch (err: any) {
      if (err?.name === 'TypeError') return { success: false, error: 'Cannot reach the server. Please check your connection.' };
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  // ─── Register ─────────────────────────────────────────────────────────────
  const register = async (registerData: RegisterData, retries = 2): Promise<{ success: boolean; error?: string }> => {
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(registerData),
        });
        const data = await res.json();

        if (res.ok && data.success) {
          const at = data.data?.token;
          const rt = data.data?.refreshToken;
          const u  = data.data?.user;
          if (at && u) {
            saveSession(at, rt || '', u);
            setToken(at);
            setUser(u);
            lastActivityRef.current = Date.now();
            sessionActiveRef.current = true;
            scheduleTokenRefresh(at);
            startInactivityWatchdog();
            // ── GA4 UPD: send user-provided data strictly with accepted consent ──
            if (hasAcceptedCookieConsent()) {
              setUserData({
                email:     u.email,
                phone:     u.phone,
                firstName: u.firstName,
                lastName:  u.lastName,
              });
            }
          }
          return { success: true };
        }
        if (res.status === 503 && attempt < retries) { await new Promise(r => setTimeout(r, 2000)); continue; }
        return { success: false, error: data.message || 'Registration failed' };
      } catch (err: any) {
        if (attempt < retries) { await new Promise(r => setTimeout(r, 1000)); continue; }
        if (err?.name === 'TypeError') return { success: false, error: 'Cannot reach the server.' };
        return { success: false, error: 'Network error. Please try again.' };
      }
    }
    return { success: false, error: 'Registration failed after multiple attempts.' };
  };

  // ─── Google Login ─────────────────────────────────────────────────────────
  const googleLogin = async (): Promise<{ success: boolean; error?: string; isNewUser?: boolean }> => {
    try {
      const { signInWithGoogle } = await import('../services/googleAuth');
      const result = await signInWithGoogle();

      if (result.success && result.data) {
        const { token: at, refreshToken: rt, user: u, isNewUser } = result.data;
        saveSession(at, rt || '', u);
        setToken(at);
        setUser(u);
        lastActivityRef.current = Date.now();
        sessionActiveRef.current = true;
        scheduleTokenRefresh(at);
        startInactivityWatchdog();
        // ── GA4 UPD: send user-provided data strictly with accepted consent ──
        if (hasAcceptedCookieConsent()) {
          setUserData({
            email:     u.email,
            phone:     u.phone,
            firstName: u.firstName,
            lastName:  u.lastName,
          });
        }
        // Register FCM token for push notifications (fire-and-forget, non-fatal)
        import('../services/pushNotifications').then(({ registerFCMToken }) => {
          registerFCMToken(at).catch(() => {});
        }).catch(() => {});
        return { success: true, isNewUser };
      }
      if (result.error?.includes('temporarily unavailable')) {
        return { success: false, error: 'Server is waking up. Please wait a moment and try again.' };
      }
      return { success: false, error: result.error || 'Google sign-in failed' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Google sign-in failed' };
    }
  };

  // ─── Logout ───────────────────────────────────────────────────────────────
  const logout = async () => {
    // Unregister FCM token before clearing auth state (need token for auth header)
    if (token) {
      import('../services/pushNotifications').then(({ unregisterFCMToken }) => {
        unregisterFCMToken(token).catch(() => {});
      }).catch(() => {});
    }
    try {
      await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'Content-Type': 'application/json',
        },
      });
    } catch { /* non-fatal */ } finally {
      sessionActiveRef.current = false;
      setUser(null);
      setToken(null);
      clearSession();
      clearUserData(); // ── GA4 UPD: clear user data on logout
      if (refreshTimerRef.current)    { clearInterval(refreshTimerRef.current);    refreshTimerRef.current = null; }
      if (inactivityTimerRef.current) { clearInterval(inactivityTimerRef.current); inactivityTimerRef.current = null; }
    }
  };

  // ─── Update User ──────────────────────────────────────────────────────────
  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token && !!user, isLoading, login, register, googleLogin, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export default AuthContext;
