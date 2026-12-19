import React from 'react';
import type { AuthUser } from '../types';

// The shape of values available to all components via useAuth()
export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  // Call this after login or set-password to re-fetch the current user from the API
  refreshAuth: () => void;
  // Calls POST /api/auth/logout, then clears the user from state
  logout: () => Promise<void>;
}

// The context object itself. It lives in its own file (not AuthContext.tsx) so that
// AuthContext.tsx only exports a component — required for Vite's fast refresh.
// AuthProvider fills it in; components read it with the useAuth() hook.
export const AuthContext = React.createContext<AuthContextValue | null>(null);
