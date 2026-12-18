import { isDisposableEmail } from '../../src/lib/emailValidation';

interface IncomingReq {
  method?: string;
  body?: unknown;
}

interface OutgoingRes {
  status: (code: number) => OutgoingRes;
  json: (data: unknown) => void;
}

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

async function fetchJsonWithTimeout(url: string, timeoutMs = 2500): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req: IncomingReq, res: OutgoingRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  const email = String(body.email ?? '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return res.status(400).json({ valid: false, error: 'Please enter a valid email address.' });
  }

  if (isDisposableEmail(email)) {
    return res.status(200).json({
      valid: false,
      disposable: true,
      error: 'Temporary, disposable, or +alias email addresses are not allowed. Please use your original Gmail or official business email.',
    });
  }

  const domain = email.slice(email.lastIndexOf('@') + 1);
  if (TRUSTED_MAJOR_PROVIDERS.has(domain)) {
    return res.status(200).json({ valid: true, disposable: false, trustedProvider: true });
  }

  const [debounceData, mailcheckData, kickboxData, dnsData] = await Promise.all([
    fetchJsonWithTimeout(`https://disposable.debounce.io/?email=${encodeURIComponent(email)}`),
    fetchJsonWithTimeout(`https://api.mailcheck.ai/domain/${encodeURIComponent(domain)}`),
    fetchJsonWithTimeout(`https://open.kickbox.com/v1/disposable/${encodeURIComponent(domain)}`),
    fetchJsonWithTimeout(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`),
  ]);

  const debounceFlag =
    debounceData?.disposable === true || String(debounceData?.disposable).toLowerCase() === 'true';
  const mailcheckFlag =
    mailcheckData?.disposable === true ||
    mailcheckData?.relay_domain === true ||
    mailcheckData?.spam === true;
  const mailcheckNoMx = mailcheckData?.mx === false;
  const kickboxFlag = kickboxData?.disposable === true;

  if (debounceFlag || mailcheckFlag || kickboxFlag) {
    return res.status(200).json({
      valid: false,
      disposable: true,
      error: `Temporary or disposable domain "${domain}" is blocked. Please use your original Gmail or genuine agency email.`,
    });
  }

  const answers = Array.isArray(dnsData?.Answer) ? (dnsData.Answer as Array<{ data?: string }>) : [];
  const hasRealMx = answers.some((rec) => {
    const mx = String(rec?.data || '').trim();
    return mx.length > 0 && mx !== '0 .';
  });

  if (dnsData && (dnsData.Status === 3 || dnsData.Status !== 0 || !hasRealMx)) {
    return res.status(200).json({
      valid: false,
      disposable: false,
      error: `The email domain "${domain}" cannot receive real emails. Please use your original Gmail or working business email.`,
    });
  }

  if (mailcheckNoMx) {
    return res.status(200).json({
      valid: false,
      disposable: false,
      error: `The email domain "${domain}" has no valid mail server.`,
    });
  }

  return res.status(200).json({ valid: true, disposable: false });
}
