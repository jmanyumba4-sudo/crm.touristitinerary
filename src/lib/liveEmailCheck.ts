import { validateGenuineEmailClient } from './emailValidation';

const TRUSTED_MAJOR_PROVIDERS = new Set([
  'gmail.com',
  'googlemail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'yahoo.com',
  'yahoo.co.in',
  'icloud.com',
  'zoho.com',
  'zoho.in',
  'proton.me',
  'protonmail.com',
  'rediffmail.com',
]);

async function fetchJsonSafe(url: string, init?: RequestInit, timeoutMs = 2400): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Checks local static rules AND real-time zero-key disposable domain APIs
 * (same-origin Vercel `/api/auth/check-email` plus direct fallback) before
 * any registration or login OTP is ever dispatched.
 */
export async function validateEmailOnlineClient(email: string): Promise<string | null> {
  const staticErr = validateGenuineEmailClient(email);
  if (staticErr) return staticErr;

  const normalized = email.trim().toLowerCase();
  const domain = normalized.slice(normalized.lastIndexOf('@') + 1);
  if (TRUSTED_MAJOR_PROVIDERS.has(domain)) return null;

  // 1. Try same-origin Vercel endpoint first (runs Debounce + MailCheck + Kickbox + DNS MX)
  const sameOrigin = await fetchJsonSafe('/api/auth/check-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: normalized }),
  });

  if (sameOrigin && typeof sameOrigin.valid === 'boolean') {
    return sameOrigin.valid ? null : String(sameOrigin.error || 'Temporary or invalid email domain is not allowed.');
  }

  // 2. Direct browser fallback (works in local Vite dev without `vercel dev`)
  const [debounceData, mailcheckData] = await Promise.all([
    fetchJsonSafe(`https://disposable.debounce.io/?email=${encodeURIComponent(normalized)}`),
    fetchJsonSafe(`https://api.mailcheck.ai/domain/${encodeURIComponent(domain)}`),
  ]);

  const isTemp =
    debounceData?.disposable === true ||
    String(debounceData?.disposable).toLowerCase() === 'true' ||
    mailcheckData?.disposable === true ||
    mailcheckData?.relay_domain === true ||
    mailcheckData?.spam === true;

  if (isTemp) {
    return `Temporary or disposable domain "${domain}" is blocked. Please use your original Gmail or genuine agency email.`;
  }
  if (mailcheckData && mailcheckData.mx === false) {
    return `The email domain "${domain}" cannot receive emails. Please use your original Gmail or working business email.`;
  }

  return null;
}
