import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
// googleAuth is loaded dynamically — only when user clicks 'Sign in with Google'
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

// ─── Session Persistence Keys ─────────────────────────────────────────────────
// 'authUser'  — stored in localStorage: non-sensitive user profile (name, email, role)
//               persists across browser restarts
// 'token'     — stored in localStorage: short-lived access token (15 min), used by
//               other services that read this key for backward compat
// 'sessionActive' — stored in sessionStorage: set on login/refresh, cleared on
//               tab close. Used as primary "was I just logged in this tab?" hint.
//               sessionStorage survives hard refresh (F5) but not tab close.

const SESSION_ACTIVE_KEY = 'sessionActive';
const AUTH_USER_KEY = 'authUser';

// Write access token to both keys for backward compat with older cached bundles
const setStoredToken = (t: string) => {
  localStorage.setItem('token', t);
  localStorage.setItem('authToken', t);
  // Mark active session in sessionStorage — survives hard refresh but not tab close
  sessionStorage.setItem(SESSION_ACTIVE_KEY, '1');
};

const clearStoredToken = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('authToken');
  sessionStorage.removeItem(SESSION_ACTIVE_KEY);
};

// Read from either key (whichever exists)
const getStoredToken = (): string | null =>
  localStorage.getItem('token') || localStorage.getItem('authToken');

/**
 * Determines whether we should attempt a silent refresh on page load.
 *
 * Strategy (ordered by reliability):
 * 1. sessionStorage.sessionActive — set on login, survives hard-refresh (F5),
 *    cleared on tab close. Most reliable indicator of "was just active".
 * 2. localStorage.authUser — persists across browser restarts for 7-day keep-alive.
 *    If user has profile data, they probably have an active refresh-token cookie.
 * 3. localStorage.token/authToken — legacy keys kept for backward compat.
 *
 * We attempt the refresh if ANY of these exist. The refresh endpoint itself
 * will return 400 if the cookie is gone (no session), so false positives are safe.
 */
const hasSessionHint = (): boolean => {
  return !!(
    sessionStorage.getItem(SESSION_ACTIVE_KEY) ||
    localStorage.getItem(AUTH_USER_KEY) ||
    localStorage.getItem('token') ||
    localStorage.getItem('authToken')
  );
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);
  // Tracks whether a real session is active — gates the periodic refresh timer
  const sessionEstablishedRef = useRef<boolean>(false);
  // Tracks the last user activity time for inactivity-based logout
  const lastActivityRef = useRef<number>(Date.now());
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

  // ─── Inactivity Detection ─────────────────────────────────────────────────
  // Reset the inactivity clock on any user interaction.
  // 7-day inactivity window = 7 * 24 * 60 * 60 * 1000 ms
  const INACTIVITY_LIMIT_MS = 7 * 24 * 60 * 60 * 1000;

  /**
   * Force logout & redirect to login page.
   * Called when token is invalid/expired and refresh also fails,
   * or when the inactivity window has been exceeded.
   */
  const forceLogout = useCallback((message?: string) => {
    setUser(null);
    setToken(null);
    sessionEstablishedRef.current = false;
    localStorage.removeItem(AUTH_USER_KEY);
    clearStoredToken();
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
    if (inactivityTimerRef.current) {
      clearInterval(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
    // Only redirect if not already on login/register page
    const path = window.location.pathname;
    if (!path.includes('/login') && !path.includes('/register')) {
      if (message) {
        sessionStorage.setItem('authMessage', message);
      }
      window.location.href = '/login';
    }
  }, []);

  /**
   * Silently refresh the access token using the HttpOnly refresh token cookie.
   * The browser automatically sends the cookie — no token management needed.
   * Returns the new access token on success, or null on failure.
   */
  const tryRefreshToken = useCallback(async (): Promise<string | null> => {
    try {
      const refreshRes = await fetch(`${API_BASE_URL}/api/v1/auth/refresh-token`, {
        method: 'POST',
        credentials: 'include', // Sends the HttpOnly refreshToken cookie automatically
        headers: { 'Content-Type': 'application/json' },
        // No body needed — refresh token comes from HttpOnly cookie
      });
      const refreshData = await refreshRes.json();
      if (refreshRes.ok && refreshData.success && refreshData.data?.token) {
        return refreshData.data.token;
      }
      // 400 = no cookie present (not logged in) — expected, not an error
      // 401 = expired/invalid — expected after 7 days inactivity
      if (refreshRes.status >= 500) {
        console.error('Token refresh server error:', refreshRes.status, refreshData?.message);
      }
    } catch (err) {
      console.error('Token refresh network error:', err);
    }
    return null;
  }, []);

  /**
   * Schedule periodic token refresh.
   * Access token expires in 15 minutes; refresh every 12 minutes to keep it alive.
   * This also resets the inactivity clock — as long as the browser tab stays open
   * with the user active, the session stays alive.
   */
  const scheduleTokenRefresh = useCallback((currentToken: string) => {
    if (!currentToken) return;
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    const TWELVE_MINUTES = 12 * 60 * 1000;
    refreshTimerRef.current = setInterval(async () => {
      if (!sessionEstablishedRef.current) {
        clearInterval(refreshTimerRef.current!);
        refreshTimerRef.current = null;
        return;
      }
      const newToken = await tryRefreshToken();
      if (newToken) {
        setToken(newToken);
        setStoredToken(newToken);
      } else {
        forceLogout('Your session has expired. Please log in again.');
      }
    }, TWELVE_MINUTES);
  }, [tryRefreshToken, forceLogout]);

  /**
   * Start the inactivity watchdog.
   * Checks every hour if the user has been inactive for >7 days.
   * The lastActivityRef is updated on any user interaction (mousemove, keydown, etc.)
   * If user closes the browser and reopens after 7 days, the refresh-token cookie
   * will have expired on the backend (7-day maxAge) and tryRefreshToken will return null.
   */
  const startInactivityWatchdog = useCallback(() => {
    if (inactivityTimerRef.current) clearInterval(inactivityTimerRef.current);
    const CHECK_INTERVAL = 60 * 60 * 1000; // Check every hour
    inactivityTimerRef.current = setInterval(() => {
      if (!sessionEstablishedRef.current) return;
      const inactiveDuration = Date.now() - lastActivityRef.current;
      if (inactiveDuration >= INACTIVITY_LIMIT_MS) {
        forceLogout('You have been logged out due to 7 days of inactivity.');
      }
    }, CHECK_INTERVAL);
  }, [forceLogout, INACTIVITY_LIMIT_MS]);

  /**
   * Register DOM activity listeners to track last activity time.
   * This runs once on mount and is cleaned up on unmount.
   */
  useEffect(() => {
    const updateActivity = () => {
      lastActivityRef.current = Date.now();
    };
    // Throttle: only update every 30 seconds to avoid excessive writes
    let throttleTimer: NodeJS.Timeout | null = null;
    const throttledUpdate = () => {
      if (!throttleTimer) {
        updateActivity();
        throttleTimer = setTimeout(() => { throttleTimer = null; }, 30_000);
      }
    };

    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll', 'click'];
    events.forEach(evt => window.addEventListener(evt, throttledUpdate, { passive: true }));

    return () => {
      events.forEach(evt => window.removeEventListener(evt, throttledUpdate));
      if (throttleTimer) clearTimeout(throttleTimer);
    };
  }, []);

  // ─── Initialize Auth on Mount ─────────────────────────────────────────────
  // Check for existing session via silent token refresh on every page load.
  // This is what makes hard-refresh (F5) work — the HttpOnly cookie is sent
  // automatically, and we get a fresh access token without asking the user to login.
  useEffect(() => {
    const initAuth = async () => {
      // 1. Check if we're returning from a Google redirect sign-in
      if (sessionStorage.getItem('google_auth_redirect')) {
        try {
          const { handleGoogleRedirectResult } = await import('../services/googleAuth');
          const redirectResult = await handleGoogleRedirectResult();
          if (redirectResult?.success && redirectResult.data) {
            const { token: authToken, user: userData } = redirectResult.data;
            setToken(authToken);
            setStoredToken(authToken);
            setUser(userData);
            localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userData));

            if (redirectResult.data.isNewUser) {
              sessionStorage.setItem('google_new_user', 'true');
            }
            sessionEstablishedRef.current = true;
            scheduleTokenRefresh(authToken);
            startInactivityWatchdog();
            setIsLoading(false);
            return;
          }
        } catch (err) {
          console.error('Google redirect handling failed:', err);
        }
      }

      // 2. Skip silent refresh if there is absolutely no evidence of a prior session.
      //    This prevents a 400 error appearing in the console for brand-new visitors
      //    who have never logged in. All three storage hints must be absent.
      if (!hasSessionHint()) {
        setIsLoading(false);
        return;
      }

      // 3. Attempt a silent refresh using the HttpOnly refresh-token cookie.
      //    This is the KEY step that keeps users logged in across hard refreshes.
      //    The cookie is set with credentials: 'include' and SameSite=none so it
      //    is sent cross-origin from the frontend domain to the API domain.
      const newToken = await tryRefreshToken();

      if (newToken) {
        // ✅ Success — session is alive
        setToken(newToken);
        setStoredToken(newToken);
        sessionEstablishedRef.current = true;

        // Restore user profile from localStorage immediately for fast UX
        const storedUser = localStorage.getItem(AUTH_USER_KEY);
        if (storedUser) {
          try {
            setUser(JSON.parse(storedUser));
          } catch { /* ignore parse errors */ }
        }

        // Fetch fresh profile from backend to catch any changes
        try {
          const response = await fetch(`${API_BASE_URL}/api/v1/auth/profile`, {
            headers: {
              'Authorization': `Bearer ${newToken}`,
              'Content-Type': 'application/json',
            },
            credentials: 'include',
          });
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data?.user) {
              setUser(data.data.user);
              localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.data.user));
            }
          }
        } catch { /* profile fetch failure is non-fatal */ }

        scheduleTokenRefresh(newToken);
        startInactivityWatchdog();
      } else {
        // ❌ Cookie is gone / expired — clear stale localStorage
        // so next page load also skips the refresh call (no more 400s after logout)
        clearStoredToken();
        localStorage.removeItem(AUTH_USER_KEY);
        // NOTE: We do NOT call forceLogout() here because this is the initial
        // page load — the user may be on a public page (landing, pricing, etc.)
        // and redirecting them to /login would be disruptive and incorrect.
      }

      setIsLoading(false);
    };

    initAuth();

    return () => {
      if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
      if (inactivityTimerRef.current) clearInterval(inactivityTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Login ────────────────────────────────────────────────────────────────
  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        credentials: 'include', // Receives HttpOnly refreshToken cookie from backend
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const { token: authToken, user: userData } = data.data;

        setToken(authToken);
        setStoredToken(authToken);
        setUser(userData);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userData));
        // Update last activity on login
        lastActivityRef.current = Date.now();

        sessionEstablishedRef.current = true;
        scheduleTokenRefresh(authToken);
        startInactivityWatchdog();

        return { success: true };
      } else {
        return { success: false, error: data.message || 'Login failed' };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      if (
        error?.message?.includes('Failed to fetch') ||
        error?.message?.includes('NetworkError') ||
        error?.name === 'TypeError'
      ) {
        return { success: false, error: 'Cannot reach the server. Please check your internet connection and try again.' };
      }
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  // ─── Register ─────────────────────────────────────────────────────────────
  const register = async (registerData: RegisterData, retries = 2): Promise<{ success: boolean; error?: string }> => {
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(registerData),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          if (data.data?.token) {
            const { token: authToken, user: userData } = data.data;
            setToken(authToken);
            setUser(userData);
            localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userData));
            setStoredToken(authToken);
            lastActivityRef.current = Date.now();
            scheduleTokenRefresh(authToken);
            startInactivityWatchdog();
            sessionEstablishedRef.current = true;
          }
          return { success: true };
        } else {
          if (response.status === 503 && attempt < retries) {
            console.warn(`Registration got 503, retrying in 2s (attempt ${attempt + 1}/${retries})...`);
            await new Promise(resolve => setTimeout(resolve, 2000));
            continue;
          }
          return { success: false, error: data.message || 'Registration failed' };
        }
      } catch (error: any) {
        console.error(`Registration error (attempt ${attempt + 1}/${retries + 1}):`, error);
        if (attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          continue;
        }
        if (
          error?.message?.includes('Failed to fetch') ||
          error?.message?.includes('NetworkError') ||
          error?.name === 'TypeError'
        ) {
          return { success: false, error: 'Cannot reach the server. Please check your internet connection and try again.' };
        }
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
        const { token: authToken, user: userData, isNewUser } = result.data;

        setToken(authToken);
        setStoredToken(authToken);
        setUser(userData);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userData));
        lastActivityRef.current = Date.now();

        scheduleTokenRefresh(authToken);
        startInactivityWatchdog();
        sessionEstablishedRef.current = true;
        return { success: true, isNewUser };
      }

      if (result.error && result.error.includes('temporarily unavailable')) {
        return { success: false, error: 'Server is waking up. Please wait a moment and try again.' };
      }

      return { success: false, error: result.error || 'Google sign-in failed' };
    } catch (error: any) {
      console.error('Google login error:', error);
      return { success: false, error: error.message || 'Google sign-in failed' };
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
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem(AUTH_USER_KEY);
      clearStoredToken();
      sessionEstablishedRef.current = false;
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
      if (inactivityTimerRef.current) {
        clearInterval(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
    }
  };

  // ─── Update User ──────────────────────────────────────────────────────────
  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(updatedUser));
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
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
