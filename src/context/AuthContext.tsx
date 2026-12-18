import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toAgencySlug } from '../lib/agencySlug';
import {
  ApiError,
  apiRequest,
  clearCsrfToken,
  getGasApiUrl,
  getStoredGasToken,
  readCachedAuthUser,
  readCachedNeedsSetup,
  setCsrfToken,
  writeCachedAuthUser,
  writeCachedNeedsSetup,
} from '../lib/api';
import { clearWorkspaceMemoryCache, prewarmWorkspace } from '../lib/workspaceStore';
import type { AgencyBranding, AuthUser } from '../types';

const BRANDING_EVENT = 'sta:branding-sync';
const CACHED_BRANDING_KEY = 'sta_cached_branding_v1';

function syncBundledBranding(branding?: Partial<AgencyBranding> | null): void {
  if (!branding || typeof localStorage === 'undefined') return;
  try {
    const prevRaw = localStorage.getItem(CACHED_BRANDING_KEY);
    const prev = prevRaw ? (JSON.parse(prevRaw) as Partial<AgencyBranding>) : {};
    const merged = { ...prev, ...branding };
    localStorage.setItem(CACHED_BRANDING_KEY, JSON.stringify(merged));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(BRANDING_EVENT, { detail: merged }));
    }
  } catch {
    // Ignore storage errors
  }
}

export type LoginAttemptResult =
  | { status: 'authenticated'; user: AuthUser }
  | {
      status: 'requires_email_auth';
      email: string;
      companyName: string;
      emailSent: boolean;
      message?: string;
    };

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  needsSetup: boolean;
  refreshSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<LoginAttemptResult>;
  verifyLoginOtp: (email: string, code: string) => Promise<AuthUser>;
  setupAdmin: (payload: { fullName: string; email: string; phone: string; password: string }) => Promise<AuthUser>;
  setAuthenticatedSession: (user: AuthUser, csrfToken: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function enrichUserSlug(u: AuthUser): AuthUser {
  return u.company_slug ? u : { ...u, company_slug: toAgencySlug(u.company_name) };
}

function getInitialAuthSnapshot(): {
  user: AuthUser | null;
  needsSetup: boolean;
  needsBlockingRestore: boolean;
} {
  const isGas = Boolean(getGasApiUrl());
  const hasGasToken = Boolean(getStoredGasToken());
  const cachedUser = readCachedAuthUser();
  const cachedNeedsSetup = readCachedNeedsSetup();

  if (cachedUser && (!isGas || hasGasToken)) {
    return { user: enrichUserSlug(cachedUser), needsSetup: false, needsBlockingRestore: false };
  }

  return {
    user: null,
    needsSetup: cachedNeedsSetup,
    needsBlockingRestore: isGas && hasGasToken && !cachedUser,
  };
}

const PUBLIC_MARKETING_PREFIXES = [
  '/destinations',
  '/how-it-works',
  '/features',
  '/crm-benefits',
  '/agency-onboarding',
  '/founder',
  '/privacy-policy',
  '/terms-and-conditions',
  '/contact',
];

function isCrmOrAuthRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const { pathname, hostname } = window.location;
  if (hostname === 'crm-touristitinerary.vercel.app') return true;
  if (pathname === '/' || PUBLIC_MARKETING_PREFIXES.some((p) => pathname.startsWith(p))) {
    return false;
  }
  return true;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = getInitialAuthSnapshot();
  const [user, setUser] = useState<AuthUser | null>(initial.user);
  const [needsSetup, setNeedsSetup] = useState(initial.needsSetup);
  const [loading, setLoading] = useState(initial.needsBlockingRestore);

  const refreshSession = useCallback(async (force = false) => {
    const isGas = Boolean(getGasApiUrl());
    const hasGasToken = Boolean(getStoredGasToken());
    const cachedUser = readCachedAuthUser();

    if (!force && !cachedUser && !hasGasToken && !isCrmOrAuthRoute()) {
      setLoading(false);
      return;
    }

    if (force && !cachedUser) {
      setLoading(true);
    }

    try {
      if (isGas) {
        if (hasGasToken) {
          try {
            const me = await apiRequest<{
              user: AuthUser;
              csrfToken: string;
              branding?: Partial<AgencyBranding>;
            }>('/api/auth/me', {
              timeoutMs: 8000,
            });
            const normalizedUser = enrichUserSlug(me.user);
            setNeedsSetup(false);
            writeCachedNeedsSetup(false);
            setUser(normalizedUser);
            writeCachedAuthUser(normalizedUser);
            setCsrfToken(me.csrfToken);
            if (me.branding) syncBundledBranding(me.branding);
            prewarmWorkspace(normalizedUser);
            return;
          } catch (err) {
            if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
              setUser(null);
              clearCsrfToken();
              clearWorkspaceMemoryCache();
            }
            return;
          }
        }

        try {
          const setupRes = await apiRequest<{ needsSetup: boolean }>('/api/auth/setup-status', {
            timeoutMs: 4500,
          });
          setNeedsSetup(setupRes.needsSetup);
          writeCachedNeedsSetup(setupRes.needsSetup);
        } catch {
          // Keep current state
        }
        if (!cachedUser) {
          setUser(null);
        }
        return;
      }

      const [setupOutcome, meOutcome] = await Promise.allSettled([
        apiRequest<{ needsSetup: boolean }>('/api/auth/setup-status', { timeoutMs: 4000 }),
        apiRequest<{ user: AuthUser; csrfToken: string }>('/api/auth/me', { timeoutMs: 4000 }),
      ]);

      if (setupOutcome.status === 'fulfilled') {
        setNeedsSetup(setupOutcome.value.needsSetup);
        writeCachedNeedsSetup(setupOutcome.value.needsSetup);
        if (setupOutcome.value.needsSetup) {
          setUser(null);
          clearCsrfToken();
          clearWorkspaceMemoryCache();
          return;
        }
      }

      if (meOutcome.status === 'fulfilled') {
        const normalizedUser = enrichUserSlug(meOutcome.value.user);
        setUser(normalizedUser);
        writeCachedAuthUser(normalizedUser);
        setCsrfToken(meOutcome.value.csrfToken);
        prewarmWorkspace(normalizedUser);
      } else {
        const err = meOutcome.reason;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          setUser(null);
          clearCsrfToken();
          clearWorkspaceMemoryCache();
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession(false);
  }, [refreshSession]);

  const completeUserLogin = useCallback(
    (res: { user: AuthUser; csrfToken: string; branding?: Partial<AgencyBranding> }): AuthUser => {
      const normalizedUser = enrichUserSlug(res.user);
      if (res.branding) syncBundledBranding(res.branding);
      setUser(normalizedUser);
      writeCachedAuthUser(normalizedUser);
      setCsrfToken(res.csrfToken);
      setNeedsSetup(false);
      writeCachedNeedsSetup(false);
      prewarmWorkspace(normalizedUser);
      return normalizedUser;
    },
    []
  );

  const login = useCallback(
    async (email: string, password: string): Promise<LoginAttemptResult> => {
      const res = await apiRequest<{
        requiresEmailAuth?: boolean;
        email?: string;
        companyName?: string;
        emailSent?: boolean;
        message?: string;
        user?: AuthUser;
        csrfToken?: string;
        branding?: Partial<AgencyBranding>;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (res.requiresEmailAuth || !res.user || !res.csrfToken) {
        return {
          status: 'requires_email_auth',
          email: res.email || email,
          companyName: res.companyName || 'Super Travel Agency',
          emailSent: Boolean(res.emailSent),
          message: res.message,
        };
      }

      const authenticatedUser = completeUserLogin({
        user: res.user,
        csrfToken: res.csrfToken,
        branding: res.branding,
      });
      return { status: 'authenticated', user: authenticatedUser };
    },
    [completeUserLogin]
  );

  const verifyLoginOtp = useCallback(
    async (email: string, code: string): Promise<AuthUser> => {
      const res = await apiRequest<{
        user: AuthUser;
        csrfToken: string;
        branding?: Partial<AgencyBranding>;
      }>('/api/auth/verify-login-otp', {
        method: 'POST',
        body: JSON.stringify({ email, code }),
      });
      return completeUserLogin(res);
    },
    [completeUserLogin]
  );

  const setupAdmin = useCallback(
    async (payload: { fullName: string; email: string; phone: string; password: string }): Promise<AuthUser> => {
      const res = await apiRequest<{ user: AuthUser; csrfToken: string }>('/api/auth/setup', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const normalizedUser = enrichUserSlug(res.user);
      setUser(normalizedUser);
      writeCachedAuthUser(normalizedUser);
      setCsrfToken(res.csrfToken);
      setNeedsSetup(false);
      writeCachedNeedsSetup(false);
      prewarmWorkspace(normalizedUser);
      return normalizedUser;
    },
    []
  );

  const setAuthenticatedSession = useCallback((nextUser: AuthUser, csrfToken: string) => {
    const normalizedUser = enrichUserSlug(nextUser);
    setUser(normalizedUser);
    writeCachedAuthUser(normalizedUser);
    setCsrfToken(csrfToken);
    setNeedsSetup(false);
    writeCachedNeedsSetup(false);
    prewarmWorkspace(normalizedUser);
  }, []);

  const logout = useCallback(async () => {
    // 0ms instant logout: clear state & caches immediately, revoke server session in background
    const prevUser = user;
    setUser(null);
    clearWorkspaceMemoryCache();
    if (typeof sessionStorage !== 'undefined' && prevUser) {
      try {
        sessionStorage.removeItem(`sta_dash_cache_${prevUser.company_id}`);
      } catch {
        // Ignore
      }
    }
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem('sta_cached_branding_v1');
      } catch {
        // Ignore
      }
    }
    const firePromise = apiRequest('/api/auth/logout', { method: 'POST', timeoutMs: 4000 }).catch(() => {});
    clearCsrfToken();
    void firePromise;
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        needsSetup,
        refreshSession: () => refreshSession(true),
        login,
        verifyLoginOtp,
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
