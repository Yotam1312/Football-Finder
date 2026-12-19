import React, { useState, useEffect } from 'react';
import type { AuthUser } from '../types';
import { AuthContext } from './authContextValue';

// AuthProvider wraps the entire app and keeps track of who is logged in.
// On every app load it calls GET /api/auth/me — if a valid cookie exists,
// the server returns the user; otherwise it returns 401 and we stay as a guest.
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetches the currently authenticated user from the backend.
  // credentials: 'include' is required so the browser sends the httpOnly cookie.
  const fetchCurrentUser = async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        // 401 means no valid session — this is normal for guests
        setUser(null);
      }
    } catch {
      // Network error or server down — treat as logged out
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Check auth state once when the app first loads
  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, refreshAuth: fetchCurrentUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
