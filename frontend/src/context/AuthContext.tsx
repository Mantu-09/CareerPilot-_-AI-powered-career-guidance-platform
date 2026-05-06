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

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);

  const normalizeToken = useCallback((value: string | null): string | null => {
    if (!value) return null;
    const trimmed = value.trim();
    if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return null;
    return trimmed;
  }, []);

  /**
   * Force logout & redirect to login page.
   * Called when token is invalid/expired and refresh also fails.
   */
  const forceLogout = useCallback((message?: string) => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    localStorage.removeItem('refreshToken');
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
   * Try to refresh the access token using the stored refresh token.
   * Returns the new token string on success, or null on failure.
   */
  const tryRefreshToken = useCallback(async (): Promise<string | null> => {
    const storedRefreshToken = localStorage.getItem('refreshToken');
    if (!storedRefreshToken) return null;

    try {
      const refreshRes = await fetch(`${API_BASE_URL}/api/v1/auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: storedRefreshToken }),
      });
      const refreshData = await refreshRes.json();
      if (refreshRes.ok && refreshData.success && refreshData.data?.token) {
        const newToken = refreshData.data.token;
        setToken(newToken);
        localStorage.setItem('authToken', newToken);
        if (refreshData.data.refreshToken) {
          localStorage.setItem('refreshToken', refreshData.data.refreshToken);
        }
        return newToken;
      }
    } catch (err) {
      console.error('Token refresh failed:', err);
    }
    return null;
  }, []);

  /**
   * Schedule periodic token refresh.
   * Access token is 7 days; we refresh every 6 days to keep it alive.
   */
  const scheduleTokenRefresh = useCallback(() => {
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    // Refresh every 6 days (in ms)
    const SIX_DAYS = 6 * 24 * 60 * 60 * 1000;
    refreshTimerRef.current = setInterval(async () => {
      const newToken = await tryRefreshToken();
      if (!newToken) {
        forceLogout('Your session has expired. Please log in again.');
      }
    }, SIX_DAYS);
  }, [tryRefreshToken, forceLogout]);

  // Check for existing session on mount + handle Google redirect result
  useEffect(() => {
    const initAuth = async () => {
      // 1. Check if we're returning from a Google redirect sign-in
      // Only load googleAuth if there's an actual pending redirect
      if (sessionStorage.getItem('google_auth_redirect')) {
        try {
          const { handleGoogleRedirectResult } = await import('../services/googleAuth');
          const redirectResult = await handleGoogleRedirectResult();
        if (redirectResult?.success && redirectResult.data) {
          const { token: authToken, user: userData, refreshToken: rToken } = redirectResult.data;
          setToken(authToken);
          setUser(userData);
          localStorage.setItem('authToken', authToken);
          localStorage.setItem('authUser', JSON.stringify(userData));
          if (rToken) localStorage.setItem('refreshToken', rToken);

          // Store isNewUser flag so pages can redirect accordingly
          if (redirectResult.data.isNewUser) {
            sessionStorage.setItem('google_new_user', 'true');
          }
          scheduleTokenRefresh();
          setIsLoading(false);
          return;
        }
        } catch (err) {
          console.error('Google redirect handling failed:', err);
        }
      }
      // 2. Fall back to checking stored auth
      const storedToken = normalizeToken(localStorage.getItem('authToken'));
      const storedUser = localStorage.getItem('authUser');
      
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        // Verify token with backend
        try {
          const response = await fetch(`${API_BASE_URL}/api/v1/auth/profile`, {
            headers: {
              'Authorization': `Bearer ${storedToken}`,
              'Content-Type': 'application/json'
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data?.user) {
              setUser(data.data.user);
              localStorage.setItem('authUser', JSON.stringify(data.data.user));
            }
            scheduleTokenRefresh();
          } else {
            // Token invalid/expired — try to refresh
            const newToken = await tryRefreshToken();
            if (newToken) {
              // Re-verify with new token
              try {
                const reVerify = await fetch(`${API_BASE_URL}/api/v1/auth/profile`, {
                  headers: { 'Authorization': `Bearer ${newToken}`, 'Content-Type': 'application/json' },
                });
                if (reVerify.ok) {
                  const reData = await reVerify.json();
                  if (reData.success && reData.data?.user) {
                    setUser(reData.data.user);
                    localStorage.setItem('authUser', JSON.stringify(reData.data.user));
                  }
                }
              } catch {}
              scheduleTokenRefresh();
            } else {
              // Both tokens expired — force logout
              forceLogout('Your session has expired. Please log in again.');
            }
          }
        } catch (error) {
          console.error('Token verification failed:', error);
        }
      }
      setIsLoading(false);
    };
    
    initAuth();

    return () => {
      if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizeToken]);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const { token: authToken, user: userData, refreshToken: rToken } = data.data;
        
        setToken(authToken);
        setUser(userData);
        
        localStorage.setItem('authToken', authToken);
        localStorage.setItem('authUser', JSON.stringify(userData));
        if (rToken) localStorage.setItem('refreshToken', rToken);
        scheduleTokenRefresh();
        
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
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(registerData)
        });

        const data = await response.json();

        if (response.ok && data.success) {
          // Auto-login after registration if token is provided
          if (data.data?.token) {
            const { token: authToken, user: userData, refreshToken: rToken } = data.data;
            
            setToken(authToken);
            setUser(userData);
            
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('authUser', JSON.stringify(userData));
            if (rToken) localStorage.setItem('refreshToken', rToken);
          }
          scheduleTokenRefresh();
          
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
          // Wait before retrying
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

      // If redirecting, the page will navigate away — no result yet
      if (result.redirecting) {
        return { success: false, error: 'Redirecting to Google...' };
      }

      if (result.success && result.data) {
        const { token: authToken, user: userData, isNewUser, refreshToken: rToken } = result.data;

        setToken(authToken);
        setUser(userData);

        localStorage.setItem('authToken', authToken);
        localStorage.setItem('authUser', JSON.stringify(userData));
        if (rToken) localStorage.setItem('refreshToken', rToken);

        scheduleTokenRefresh();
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
    const currentToken = token || localStorage.getItem('authToken');

    try {
      if (currentToken) {
        await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${currentToken}`,
            'Content-Type': 'application/json',
          },
        });
      }
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      localStorage.removeItem('refreshToken');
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
        updateUser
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
