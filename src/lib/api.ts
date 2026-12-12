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

const GAS_TOKEN_KEY = 'sta_gas_auth_token';
const GAS_CSRF_KEY = 'sta_gas_csrf_token';

let csrfTokenMemory =
  typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(GAS_CSRF_KEY) || '' : '';

export function setCsrfToken(token: string) {
  csrfTokenMemory = token;
  if (typeof sessionStorage !== 'undefined') {
    if (token) sessionStorage.setItem(GAS_CSRF_KEY, token);
    else sessionStorage.removeItem(GAS_CSRF_KEY);
  }
}

export function clearCsrfToken() {
  csrfTokenMemory = '';
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.removeItem(GAS_CSRF_KEY);
    sessionStorage.removeItem(GAS_TOKEN_KEY);
  }
}

export function getGasApiUrl(): string {
  const envUrl = (import.meta.env.VITE_GAS_API_URL || '').trim();
  if (envUrl) return envUrl;
  if (typeof localStorage !== 'undefined') {
    return (localStorage.getItem('supertravel_gas_url') || '').trim();
  }
  return '';
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const gasUrl = getGasApiUrl();

  // Google Apps Script Web App adapter (CORS-free text/plain POST envelope)
  if (gasUrl) {
    let payload: unknown = undefined;
    if (options.body && typeof options.body === 'string') {
      try {
        payload = JSON.parse(options.body);
      } catch {
        payload = options.body;
      }
    }

    const authToken =
      typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(GAS_TOKEN_KEY) || '' : '';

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
      });
    } catch {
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

    if (typeof data.authToken === 'string' && data.authToken && typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(GAS_TOKEN_KEY, data.authToken);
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
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS' && csrfTokenMemory) {
    headers.set('X-CSRF-Token', csrfTokenMemory);
  }

  const res = await fetch(path, {
    ...options,
    method,
    headers,
    credentials: 'same-origin',
  });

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
}
