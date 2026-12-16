import type { AuthUser } from '../types';

export class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;

  constructor(message: string, status: number, data: Record<string, unknown> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export interface ApiRequestOptions extends RequestInit {
  timeoutMs?: number;
}

const GAS_TOKEN_KEY = 'sta_gas_auth_token';
const GAS_CSRF_KEY = 'sta_gas_csrf_token';
const CACHED_USER_KEY = 'sta_cached_user_v1';
const CACHED_NEEDS_SETUP_KEY = 'sta_cached_needs_setup_v1';

function readStorageItem(key: string): string {
  try {
    if (typeof sessionStorage !== 'undefined') {
      const s = sessionStorage.getItem(key);
      if (s) return s;
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key) || '';
    }
  } catch {
    // Ignore storage access restriction
  }
  return '';
}

function writeStorageItem(key: string, value: string): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      if (value) sessionStorage.setItem(key, value);
      else sessionStorage.removeItem(key);
    }
    if (typeof localStorage !== 'undefined') {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access restriction
  }
}

let csrfTokenMemory = readStorageItem(GAS_CSRF_KEY);

export function getStoredGasToken(): string {
  return readStorageItem(GAS_TOKEN_KEY);
}

export function setCsrfToken(token: string) {
  csrfTokenMemory = token;
  writeStorageItem(GAS_CSRF_KEY, token);
}

export function clearCsrfToken() {
  csrfTokenMemory = '';
  writeStorageItem(GAS_CSRF_KEY, '');
  writeStorageItem(GAS_TOKEN_KEY, '');
  writeCachedAuthUser(null);
}

export function readCachedAuthUser(): AuthUser | null {
  try {
    const raw = readStorageItem(CACHED_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && parsed.id && parsed.email) {
      return parsed;
    }
  } catch {
    // Corrupt cache
  }
  return null;
}

export function writeCachedAuthUser(user: AuthUser | null): void {
  try {
    writeStorageItem(CACHED_USER_KEY, user ? JSON.stringify(user) : '');
  } catch {
    // Ignore
  }
}

export function readCachedNeedsSetup(): boolean {
  return readStorageItem(CACHED_NEEDS_SETUP_KEY) === '1';
}

export function writeCachedNeedsSetup(needsSetup: boolean): void {
  writeStorageItem(CACHED_NEEDS_SETUP_KEY, needsSetup ? '1' : '0');
}

export function getGasApiUrl(): string {
  const envUrl = (import.meta.env.VITE_GAS_API_URL || '').trim();
  if (envUrl) return envUrl;
  if (typeof localStorage !== 'undefined') {
    try {
      return (localStorage.getItem('supertravel_gas_url') || '').trim();
    } catch {
      return '';
    }
  }
  return '';
}

let lastGasWarmMs = 0;

/** Pre-warms Google Apps Script container in background so login/API has zero cold start. */
export function warmGasBackend(): void {
  if (typeof fetch === 'undefined') return;
  const gasUrl = getGasApiUrl();
  if (!gasUrl) return;
  const now = Date.now();
  if (now - lastGasWarmMs < 90_000) return;
  lastGasWarmMs = now;
  try {
    const sep = gasUrl.includes('?') ? '&' : '?';
    void fetch(`${gasUrl}${sep}ping=1`, {
      method: 'GET',
      mode: 'no-cors',
      cache: 'no-store',
    }).catch(() => {});
  } catch {
    // Ignore pre-warm errors
  }
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const gasUrl = getGasApiUrl();
  const { timeoutMs = 15000, ...fetchOptions } = options;

  const controller = !fetchOptions.signal && timeoutMs > 0 ? new AbortController() : null;
  const timeoutHandle =
    controller && timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : null;
  const signal = fetchOptions.signal || controller?.signal;

  try {
    // Google Apps Script Web App adapter (CORS-free text/plain POST envelope)
    if (gasUrl) {
      let payload: unknown = undefined;
      if (fetchOptions.body && typeof fetchOptions.body === 'string') {
        try {
          payload = JSON.parse(fetchOptions.body);
        } catch {
          payload = fetchOptions.body;
        }
      }

      const authToken = getStoredGasToken();

      let res: Response;
      try {
        res = await fetch(gasUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            route: path,
            method,
            authToken,
            csrfToken: csrfTokenMemory,
            payload,
          }),
          signal,
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          throw new ApiError('Server request timed out. Please try again.', 408);
        }
        throw new ApiError(
          'Cannot connect to Google Apps Script backend. Open Apps Script -> Deploy -> Manage deployments -> Edit -> set "Who has access" to "Anyone" (not "Only myself") and click Deploy.',
          0
        );
      }

      const text = await res.text();
      if (text.trim().startsWith('<') && text.includes('ServiceLogin')) {
        throw new ApiError(
          'Google Apps Script requires "Who has access: Anyone". Please update your Apps Script deployment access to Anyone.',
          401
        );
      }
      let data: Record<string, unknown> = {};
      if (text) {
        try {
          data = JSON.parse(text) as Record<string, unknown>;
        } catch {
          data = { error: text };
        }
      }

      const logicalStatus =
        typeof data.__status === 'number' ? data.__status : res.ok ? 200 : res.status;

      if (typeof data.authToken === 'string' && data.authToken) {
        writeStorageItem(GAS_TOKEN_KEY, data.authToken);
      }
      if (path === '/api/auth/logout' || logicalStatus === 401) {
        clearCsrfToken();
      }

      if (logicalStatus >= 400 || !res.ok) {
        const message =
          typeof data.error === 'string'
            ? data.error
            : `Request failed with status ${logicalStatus}`;
        throw new ApiError(message, logicalStatus, data);
      }

      return data as T;
    }

    // Standard Cloudflare Workers / same-origin REST API fetch
    const headers = new Headers(fetchOptions.headers);

    if (!headers.has('Content-Type') && fetchOptions.body && typeof fetchOptions.body === 'string') {
      headers.set('Content-Type', 'application/json');
    }

    if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS' && csrfTokenMemory) {
      headers.set('X-CSRF-Token', csrfTokenMemory);
    }

    let res: Response;
    try {
      res = await fetch(path, {
        ...fetchOptions,
        method,
        headers,
        credentials: 'same-origin',
        signal,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new ApiError('Request timed out.', 408);
      }
      throw err;
    }

    const text = await res.text();
    let data: Record<string, unknown> = {};
    if (text) {
      try {
        data = JSON.parse(text) as Record<string, unknown>;
      } catch {
        data = { error: text };
      }
    }

    if (!res.ok) {
      const message =
        typeof data.error === 'string'
          ? data.error
          : `Request failed with status ${res.status}`;
      throw new ApiError(message, res.status, data);
    }

    return data as T;
  } finally {
    if (timeoutHandle) clearTimeout(timeoutHandle);
  }
}
