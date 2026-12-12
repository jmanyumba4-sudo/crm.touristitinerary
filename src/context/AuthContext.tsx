import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, clearCsrfToken, getGasApiUrl, setCsrfToken } from '../lib/api';
import type { AuthUser } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  needsSetup: boolean;
  refreshSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  setupAdmin: (payload: { fullName: string; email: string; phone: string; password: string }) => Promise<void>;
  setAuthenticatedSession: (user: AuthUser, csrfToken: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    setLoading(true);
    try {
      const isGas = Boolean(getGasApiUrl());
      const hasGasToken =
        typeof sessionStorage !== 'undefined' && Boolean(sessionStorage.getItem('sta_gas_auth_token'));

      if (isGas && hasGasToken) {
        try {
          const me = await apiRequest<{ user: AuthUser; csrfToken: string }>('/api/auth/me');
          setNeedsSetup(false);
          setUser(me.user);
          setCsrfToken(me.csrfToken);
          return;
        } catch {
          setUser(null);
          clearCsrfToken();
        }
      }

      const setupRes = await apiRequest<{ needsSetup: boolean }>('/api/auth/setup-status');
      setNeedsSetup(setupRes.needsSetup);
      if (setupRes.needsSetup || (isGas && !hasGasToken)) {
        setUser(null);
        clearCsrfToken();
        return;
      }

      try {
        const me = await apiRequest<{ user: AuthUser; csrfToken: string }>('/api/auth/me');
        setUser(me.user);
        setCsrfToken(me.csrfToken);
      } catch {
        setUser(null);
        clearCsrfToken();
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<{ user: AuthUser; csrfToken: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setUser(res.user);
    setCsrfToken(res.csrfToken);
    setNeedsSetup(false);
  }, []);

  const setupAdmin = useCallback(
    async (payload: { fullName: string; email: string; phone: string; password: string }) => {
      const res = await apiRequest<{ user: AuthUser; csrfToken: string }>('/api/auth/setup', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setUser(res.user);
      setCsrfToken(res.csrfToken);
      setNeedsSetup(false);
    },
    []
  );

  const setAuthenticatedSession = useCallback((nextUser: AuthUser, csrfToken: string) => {
    setUser(nextUser);
    setCsrfToken(csrfToken);
    setNeedsSetup(false);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      clearCsrfToken();
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        needsSetup,
        refreshSession,
        login,
        setupAdmin,
        setAuthenticatedSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
