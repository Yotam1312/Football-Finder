import React from 'react';
import { AuthContext, type AuthContextValue } from '../context/authContextValue';

// useAuth — call this inside any component to access auth state.
// Throws if used outside AuthProvider (should never happen in normal usage).
export const useAuth = (): AuthContextValue => {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
