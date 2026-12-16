const DISPOSABLE_EMAIL_DOMAINS = new Set([
  '10minutemail.com',
  '10minutemail.net',
  '10minutemail.org',
  '10minmail.com',
  '20minutemail.com',
  '33mail.com',
  'anonaddy.com',
  'binkmail.com',
  'bobmail.info',
  'burnermail.io',
  'chacuo.net',
  'crazymailing.com',
  'discard.email',
  'discardmail.com',
  'disposableemailaddresses.com',
  'dispostable.com',
  'dropmail.me',
  'emailondeck.com',
  'fakeinbox.com',
  'fakemailgenerator.com',
  'filzmail.com',
  'getairmail.com',
  'getnada.com',
  'grr.la',
  'guerrillamail.biz',
  'guerrillamail.com',
  'guerrillamail.de',
  'guerrillamail.info',
  'guerrillamail.net',
  'guerrillamail.org',
  'guerrillamailblock.com',
  'harakirimail.com',
  'incognitomail.org',
  'inboxkitten.com',
  'jetable.org',
  'kasmail.com',
  'linshi-email.com',
  'linshiyouxiang.net',
  'mail-temp.com',
  'mail7.io',
  'mailcatch.com',
  'maildrop.cc',
  'mailinator.com',
  'mailinator.net',
  'mailinator.org',
  'mailinator2.com',
  'mailnesia.com',
  'mailnull.com',
  'mailsac.com',
  'meltmail.com',
  'mintemail.com',
  'moakt.com',
  'moakt.ws',
  'mohmal.com',
  'my10minutemail.com',
  'mytemp.email',
  'nada.email',
  'nada.ltd',
  'nowmymail.com',
  'sharklasers.com',
  'simplelogin.co',
  'simplelogin.com',
  'spam4.me',
  'spambog.com',
  'spambog.de',
  'spambox.us',
  'spamgourmet.com',
  'temp-mail.io',
  'temp-mail.org',
  'temp-mail.ru',
  'tempail.com',
  'tempemail.co',
  'tempemail.net',
  'tempinbox.com',
  'tempmail.com',
  'tempmail.de',
  'tempmail.dev',
  'tempmail.net',
  'tempmail.org',
  'tempmail.plus',
  'tempmailaddress.com',
  'tempmailin.com',
  'tempmailo.com',
  'tempr.email',
  'throwawayemailaddress.com',
  'throwawaymail.com',
  'tmail.ws',
  'tmpmail.net',
  'tmpmail.org',
  'trash-mail.com',
  'trashmail.at',
  'trashmail.com',
  'trashmail.de',
  'trashmail.me',
  'trashmail.net',
  'wegwerfmail.de',
  'wegwerfmail.net',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net',
]);

const DISPOSABLE_DOMAIN_PATTERNS = [
  'tempmail',
  'temp-mail',
  '10min',
  'throwaway',
  'disposable',
  'guerrilla',
  'trashmail',
  'fakeinbox',
  'fakemail',
  'yopmail',
  'mailinator',
  'burnermail',
];

export function isDisposableEmail(email: string): boolean {
  const normalized = String(email || '').trim().toLowerCase();
  const atIdx = normalized.lastIndexOf('@');
  if (atIdx === -1) return false;
  const domain = normalized.slice(atIdx + 1);
  if (!domain) return false;

  if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) return true;

  const parts = domain.split('.');
  for (let i = 1; i < parts.length - 1; i++) {
    if (DISPOSABLE_EMAIL_DOMAINS.has(parts.slice(i).join('.'))) return true;
  }

  return DISPOSABLE_DOMAIN_PATTERNS.some((kw) => domain.includes(kw));
}

export function validateGenuineEmailClient(email: string): string | null {
  const cleaned = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
    return 'Please enter a valid original email address (e.g. name@gmail.com).';
  }
  if (isDisposableEmail(cleaned)) {
    return 'Temporary or disposable email addresses are not allowed. Please use your original Gmail or official business email.';
  }
  return null;
}
