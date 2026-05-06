/**
 * useAuth Hook
 * ────────────
 * Convenience re-export of the useAuth hook from AuthContext.
 * Provides typed access to: user, token, isAuthenticated, isLoading,
 * login, register, googleLogin, logout, updateUser.
 *
 * Usage:
 *   import { useAuth } from '../hooks/useAuth';
 *   const { user, isAuthenticated, login, logout } = useAuth();
 */

export { useAuth } from '../context/AuthContext';
