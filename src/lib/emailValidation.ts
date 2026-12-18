const DISPOSABLE_EMAIL_DOMAINS = new Set([
  '10minutemail.com',
  '10minutemail.net',
  '10minutemail.org',
  '10minmail.com',
  '1secmail.com',
  '1secmail.net',
  '1secmail.org',
  '20minutemail.com',
  '33mail.com',
  'addy.io',
  'anonaddy.com',
  'binkmail.com',
  'bobmail.info',
  'burnermail.io',
  'celebgp.com',
  'chacuo.net',
  'crazymailing.com',
  'discard.email',
  'discardmail.com',
  'disposableemailaddresses.com',
  'disposablemail.com',
  'dispostable.com',
  'dropmail.me',
  'duck.com',
  'emailfake.com',
  'emailondeck.com',
  'example.com',
  'example.net',
  'example.org',
  'eyepaste.com',
  'fakeinbox.com',
  'fakemailgenerator.com',
  'fakermail.com',
  'filzmail.com',
  'generator.email',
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
  'inboxes.com',
  'incognitomail.org',
  'inboxkitten.com',
  'invalid.com',
  'jetable.org',
  'kasmail.com',
  'linshi-email.com',
  'linshiyou.com',
  'linshiyouxiang.net',
  'mail-temp.com',
  'mail.gw',
  'mail.tm',
  'mail7.io',
  'mailcatch.com',
  'maildrop.cc',
  'mailgen.club',
  'mailinator.com',
  'mailinator.net',
  'mailinator.org',
  'mailinator2.com',
  'mailnesia.com',
  'mailnull.com',
  'mailpoof.com',
  'mailsac.com',
  'meltmail.com',
  'mintemail.com',
  'minuteinbox.com',
  'moakt.com',
  'moakt.ws',
  'mohmal.com',
  'mozmail.com',
  'my10minutemail.com',
  'mytemp.email',
  'nada.email',
  'nada.ltd',
  'nowmymail.com',
  'privaterelay.appleid.com',
  'relay.firefox.com',
  'sharklasers.com',
  'simplelogin.co',
  'simplelogin.com',
  'slmail.me',
  'smailpro.com',
  'snapmail.cc',
  'spam4.me',
  'spambog.com',
  'spambog.de',
  'spambox.us',
  'spamgourmet.com',
  'temp-mail.io',
  'temp-mail.org',
  'temp-mail.ru',
  'temp-mailbox.com',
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
  'tempmails.net',
  'tempr.email',
  'test.com',
  'throwawayemailaddress.com',
  'throwawaymail.com',
  'tmail.ws',
  'tmailor.com',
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
  '20min',
  '1secmail',
  'throwaway',
  'disposable',
  'guerrilla',
  'trashmail',
  'fakeinbox',
  'fakemail',
  'fakermail',
  'emailfake',
  'yopmail',
  'mailinator',
  'burnermail',
  'tempinbox',
  'minuteinbox',
  'spambox',
  'spam4',
  'getnada',
  'maildrop',
  'mohmal',
  'mailpoof',
  'dropmail',
  'tmail',
];

const RESERVED_INVALID_TLDS = new Set(['test', 'local', 'invalid', 'localhost', 'onion', 'internal', 'example']);

const PLUS_ALIAS_FREE_PROVIDERS = new Set([
  'gmail.com',
  'googlemail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'yahoo.com',
  'yahoo.co.in',
  'icloud.com',
  'proton.me',
  'protonmail.com',
]);

export function isDisposableEmail(email: string): boolean {
  const normalized = String(email || '').trim().toLowerCase();
  const atIdx = normalized.lastIndexOf('@');
  if (atIdx === -1) return false;
  const localPart = normalized.slice(0, atIdx);
  const domain = normalized.slice(atIdx + 1);
  if (!localPart || !domain || domain.includes('..') || !domain.includes('.')) return true;

  // Reject raw IPv4 domains or brackets
  if (/^\[?(\d{1,3}\.){3}\d{1,3}\]?$/.test(domain)) return true;

  const tld = domain.split('.').pop() || '';
  if (RESERVED_INVALID_TLDS.has(tld) || tld.length < 2) return true;

  // Block +subaddress alias tricks on major free webmail providers (e.g. name+temp1@gmail.com)
  if (localPart.includes('+') && PLUS_ALIAS_FREE_PROVIDERS.has(domain)) {
    return true;
  }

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
    return 'Temporary, disposable, or +alias email addresses are not allowed. Please use your original Gmail or official business email.';
  }
  return null;
}
