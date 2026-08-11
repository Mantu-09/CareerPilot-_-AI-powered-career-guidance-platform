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

// ─── Token Storage Helpers ────────────────────────────────────────────────────
// Write to BOTH keys so any cached bundle version can always find the token.
const setStoredToken = (t: string) => {
  localStorage.setItem('token', t);
  localStorage.setItem('authToken', t); // backward-compat for cached bundles
};
const clearStoredToken = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('authToken');
};
// Read from either key (whichever exists)
const getStoredToken = (): string | null =>
  localStorage.getItem('token') || localStorage.getItem('authToken');

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);
  // Tracks whether a real session is active — gates the periodic refresh timer
  const sessionEstablishedRef = useRef<boolean>(false);

  /**
   * Returns true if localStorage contains any evidence of a prior session.
   * Used to decide whether to attempt a silent token refresh on page load.
   * We cannot read HttpOnly cookies from JS, so we use the presence of
   * stored user data / token as a reliable proxy.
   */
  const hasSessionHint = (): boolean => {
    return !!(localStorage.getItem('authUser') ||
              localStorage.getItem('token') ||
              localStorage.getItem('authToken'));
  };

  /**
   * Force logout & redirect to login page.
   * Called when token is invalid/expired and refresh also fails.
   */
  const forceLogout = useCallback((message?: string) => {
    setUser(null);
    setToken(null);
    sessionEstablishedRef.current = false;
    // Clear user data and token from localStorage (both keys)
    localStorage.removeItem('authUser');
    clearStoredToken();
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current);
      refreshTimerRef.current = null;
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
      // 400 = no cookie present (not logged in), 401 = expired/invalid — both are expected,
      // not real errors. Only log if it's an unexpected server-side failure.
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
   */
  const scheduleTokenRefresh = useCallback((currentToken: string) => {
    // Don't schedule if there's no real token — avoids firing with empty string
    if (!currentToken) return;
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    const TWELVE_MINUTES = 12 * 60 * 1000;
    refreshTimerRef.current = setInterval(async () => {
      // Only refresh if a session is actually established — prevents
      // the timer from firing after logout or on non-authenticated pages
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

  // Check for existing session on mount via silent token refresh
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
            localStorage.setItem('authUser', JSON.stringify(userData));

            // Store isNewUser flag so pages can redirect accordingly
            if (redirectResult.data.isNewUser) {
              sessionStorage.setItem('google_new_user', 'true');
            }
            sessionEstablishedRef.current = true;
            scheduleTokenRefresh(authToken);
            setIsLoading(false);
            return;
          }
        } catch (err) {
          console.error('Google redirect handling failed:', err);
        }
      }

      // 2. Only attempt a silent refresh if localStorage shows a prior session.
      //    Without this guard, every unauthenticated page load hits the endpoint
      //    and the browser always logs "Failed to load resource: 400" — there is
      //    no way to suppress that browser-level console entry except by not
      //    making the request at all when we know there's no session.
      if (!hasSessionHint()) {
        // No prior session — skip the refresh entirely, stay logged out silently
        setIsLoading(false);
        return;
      }

      // 3. Try silent refresh using HttpOnly cookie (restores session on page reload)
      const newToken = await tryRefreshToken();
      if (newToken) {
        setToken(newToken);
        setStoredToken(newToken);
        sessionEstablishedRef.current = true;
        // Restore user data from localStorage (non-sensitive UX data)
        const storedUser = localStorage.getItem('authUser');
        if (storedUser) {
          try {
            setUser(JSON.parse(storedUser));
          } catch {}
        }
        // Verify and refresh user data from backend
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
              localStorage.setItem('authUser', JSON.stringify(data.data.user));
            }
          }
        } catch {}
        scheduleTokenRefresh(newToken);
      } else {
        // Cookie is gone / expired — clear stale localStorage so the next
        // page load also skips the refresh call (no more 400s after logout)
        clearStoredToken();
        localStorage.removeItem('authUser');
      }

      setIsLoading(false);
    };

    initAuth();

    return () => {
      if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        credentials: 'include', // Receives HttpOnly refreshToken cookie from backend
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const { token: authToken, user: userData } = data.data;

        // Store access token in both localStorage keys for compatibility
        setToken(authToken);
        setStoredToken(authToken);
        setUser(userData);

        // Store user data in localStorage for UX (non-sensitive — no tokens)
        localStorage.setItem('authUser', JSON.stringify(userData));

        sessionEstablishedRef.current = true;
        scheduleTokenRefresh(authToken);

        return { success: true };
      } else {
        return { success: false, error: data.message || 'Login failed' };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      if (error?.message?.includes('Failed to fetch') || error?.message?.includes('NetworkError') || error?.name === 'TypeError') {
        return { success: false, error: 'Cannot reach the server. Please check your internet connection and try again.' };
      }
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const register = async (registerData: RegisterData, retries = 2): Promise<{ success: boolean; error?: string }> => {
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
          method: 'POST',
          credentials: 'include', // Receives HttpOnly refreshToken cookie from backend
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(registerData),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          // Auto-login after registration if token is provided
          if (data.data?.token) {
            const { token: authToken, user: userData } = data.data;

            setToken(authToken);
            setUser(userData);
            localStorage.setItem('authUser', JSON.stringify(userData));
            setStoredToken(authToken);
          }
          // Only schedule refresh if a real token was issued
          if (data.data?.token) {
            scheduleTokenRefresh(data.data.token);
            sessionEstablishedRef.current = true;
          }

          return { success: true };
        } else {
          // If server is temporarily unavailable and we have retries left, wait and retry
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
        if (error?.message?.includes('Failed to fetch') || error?.message?.includes('NetworkError') || error?.name === 'TypeError') {
          return { success: false, error: 'Cannot reach the server. Please check your internet connection and try again.' };
        }
        return { success: false, error: 'Network error. Please try again.' };
      }
    }
    return { success: false, error: 'Registration failed after multiple attempts.' };
  };

  const googleLogin = async (): Promise<{ success: boolean; error?: string; isNewUser?: boolean }> => {
    try {
      const { signInWithGoogle } = await import('../services/googleAuth');
      const result = await signInWithGoogle();

      if (result.success && result.data) {
        const { token: authToken, user: userData, isNewUser } = result.data;

        // Store access token in both localStorage keys for compatibility
        setToken(authToken);
        setStoredToken(authToken);
        setUser(userData);
        localStorage.setItem('authUser', JSON.stringify(userData));

        scheduleTokenRefresh(authToken);
        sessionEstablishedRef.current = true;
        return { success: true, isNewUser };
      }

      // Handle 503 / service unavailable from backend
      if (result.error && result.error.includes('temporarily unavailable')) {
        return { success: false, error: 'Server is waking up. Please wait a moment and try again.' };
      }

      return { success: false, error: result.error || 'Google sign-in failed' };
    } catch (error: any) {
      console.error('Google login error:', error);
      return { success: false, error: error.message || 'Google sign-in failed' };
    }
  };

  const logout = async () => {
    try {
      // Call backend logout — clears HttpOnly cookie server-side and bumps sessionVersion
      await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
        method: 'POST',
        credentials: 'include', // Required to send the cookie so backend can clear it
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
      localStorage.removeItem('authUser');
      clearStoredToken();
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('authUser', JSON.stringify(updatedUser));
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
