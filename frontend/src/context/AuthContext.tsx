import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { API_BASE_URL } from '../config/apiBaseUrl';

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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Storage Keys ─────────────────────────────────────────────────────────────
// WHY localStorage for refresh token:
//   Frontend: careerpilot.software  |  Backend: careerpilot-apii.onrender.com
//   These are DIFFERENT domains. Modern browsers (Chrome 80+, Safari ITP, Firefox)
//   block SameSite=None cookies in third-party (cross-origin) contexts regardless
//   of the Secure flag. The HttpOnly cookie approach CANNOT work in this architecture.
//   localStorage is already used for the access token — storing the refresh token
//   there doesn't change the security model meaningfully.
const STORAGE_KEYS = {
  ACCESS_TOKEN:   'token',
  ACCESS_TOKEN_2: 'authToken',   // backward-compat alias for cached bundles
  REFRESH_TOKEN:  'refreshToken',
  USER:           'authUser',
} as const;

const saveSession = (accessToken: string, refreshToken: string, user: User) => {
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN,   accessToken);
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN_2, accessToken);
  localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN,  refreshToken);
  localStorage.setItem(STORAGE_KEYS.USER,           JSON.stringify(user));
};

const clearSession = () => {
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN_2);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
};

const getStoredRefreshToken = (): string | null =>
  localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

const getStoredUser = (): User | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

// ─── Provider ─────────────────────────────────────────────────────────────────
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser]       = useState<User | null>(null);
  const [token, setToken]     = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshTimerRef    = useRef<NodeJS.Timeout | null>(null);
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);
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
  // Sends the stored refresh token in the request BODY (not as a cookie).
  // This is required because the frontend (careerpilot.software) and backend
  // (careerpilot-apii.onrender.com) are on different domains — browsers block
  // cross-origin cookies, so the HttpOnly cookie approach doesn't work here.
  const tryRefreshToken = useCallback(async (): Promise<{ accessToken: string; refreshToken: string } | null> => {
    const storedRefreshToken = getStoredRefreshToken();
    if (!storedRefreshToken) return null;

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh-token`, {
        method: 'POST',
        credentials: 'include',  // Still include for forward-compat (same-origin)
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: storedRefreshToken }),
      });

      if (!res.ok) {
        if (res.status >= 500) console.error('[Auth] Refresh server error:', res.status);
        return null;
      }

      const data = await res.json();
      if (data.success && data.data?.token && data.data?.refreshToken) {
        return { accessToken: data.data.token, refreshToken: data.data.refreshToken };
      }
    } catch (err) {
      console.error('[Auth] Refresh network error:', err);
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
      const result = await tryRefreshToken();
      if (result) {
        // Update localStorage with new tokens (rotate refresh token)
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN,   result.accessToken);
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN_2, result.accessToken);
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN,  result.refreshToken);
        setToken(result.accessToken);
      } else {
        forceLogout('Your session has expired. Please log in again.');
      }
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
    }, 60 * 60 * 1000); // Check every hour
  }, [forceLogout, INACTIVITY_LIMIT_MS]);

  // ─── DOM Activity Listeners ───────────────────────────────────────────────
  useEffect(() => {
    let throttle: NodeJS.Timeout | null = null;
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
  // This runs once on mount (including F5/hard-refresh).
  // The refresh token is read from localStorage (NOT a cookie) and sent to the
  // backend in the request body. This is what makes the session persist on reload.
  useEffect(() => {
    const init = async () => {
      // Handle Google redirect result first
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
        } catch (err) {
          console.error('[Auth] Google redirect error:', err);
        }
      }

      // Check if we have a stored refresh token — the primary session indicator
      const storedRefreshToken = getStoredRefreshToken();
      if (!storedRefreshToken) {
        // No stored refresh token means no previous session — stay logged out
        setIsLoading(false);
        return;
      }

      // We have a refresh token — try to get a fresh access token
      const result = await tryRefreshToken();

      if (result) {
        // ✅ Session restored — store new tokens and set state
        const storedUser = getStoredUser();
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN,   result.accessToken);
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN_2, result.accessToken);
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN,  result.refreshToken);

        setToken(result.accessToken);
        // Use cached user data immediately for fast UX, then fetch fresh data
        if (storedUser) setUser(storedUser);

        sessionActiveRef.current = true;

        // Fetch fresh user profile in the background
        try {
          const profileRes = await fetch(`${API_BASE_URL}/api/v1/auth/profile`, {
            headers: { 'Authorization': `Bearer ${result.accessToken}` },
            credentials: 'include',
          });
          if (profileRes.ok) {
            const profileData = await profileRes.json();
            if (profileData.success && profileData.data?.user) {
              setUser(profileData.data.user);
              localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(profileData.data.user));
            }
          }
        } catch { /* profile fetch failure is non-fatal */ }

        scheduleTokenRefresh(result.accessToken);
        startInactivityWatchdog();
      } else {
        // ❌ Refresh token expired or invalid — clear everything silently
        // Do NOT call forceLogout() here (would redirect users on public pages)
        clearSession();
      }

      setIsLoading(false);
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
        const { token: at, refreshToken: rt, user: u } = data.data;
        saveSession(at, rt, u);
        setToken(at);
        setUser(u);
        lastActivityRef.current = Date.now();
        sessionActiveRef.current = true;
        scheduleTokenRefresh(at);
        startInactivityWatchdog();
        return { success: true };
      }
      return { success: false, error: data.message || 'Login failed' };
    } catch (err: any) {
      console.error('[Auth] Login error:', err);
      if (err?.name === 'TypeError' || err?.message?.includes('fetch')) {
        return { success: false, error: 'Cannot reach the server. Please check your connection.' };
      }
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
          if (data.data?.token && data.data?.refreshToken) {
            const { token: at, refreshToken: rt, user: u } = data.data;
            saveSession(at, rt, u);
            setToken(at);
            setUser(u);
            lastActivityRef.current = Date.now();
            sessionActiveRef.current = true;
            scheduleTokenRefresh(at);
            startInactivityWatchdog();
          }
          return { success: true };
        }
        if (res.status === 503 && attempt < retries) {
          await new Promise(r => setTimeout(r, 2000));
          continue;
        }
        return { success: false, error: data.message || 'Registration failed' };
      } catch (err: any) {
        if (attempt < retries) { await new Promise(r => setTimeout(r, 1000)); continue; }
        if (err?.name === 'TypeError') return { success: false, error: 'Cannot reach the server. Please check your connection.' };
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
        if (rt) saveSession(at, rt, u);
        else {
          // Fallback if server didn't return refreshToken (old deploy)
          localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN,   at);
          localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN_2, at);
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(u));
        }
        setToken(at);
        setUser(u);
        lastActivityRef.current = Date.now();
        sessionActiveRef.current = true;
        scheduleTokenRefresh(at);
        startInactivityWatchdog();
        return { success: true, isNewUser };
      }
      if (result.error?.includes('temporarily unavailable')) {
        return { success: false, error: 'Server is waking up. Please wait a moment and try again.' };
      }
      return { success: false, error: result.error || 'Google sign-in failed' };
    } catch (err: any) {
      console.error('[Auth] Google login error:', err);
      return { success: false, error: err.message || 'Google sign-in failed' };
    }
  };

  // ─── Logout ───────────────────────────────────────────────────────────────
  const logout = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'Content-Type': 'application/json',
        },
      });
    } catch (err) {
      console.error('[Auth] Logout error:', err);
    } finally {
      sessionActiveRef.current = false;
      setUser(null);
      setToken(null);
      clearSession();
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
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        googleLogin,
        logout,
        updateUser,
      }}
    >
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
