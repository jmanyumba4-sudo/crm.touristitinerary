const KNOWN_FAKE_PHONE_NUMBERS = new Set([
  '1234567890',
  '0123456789',
  '9876543210',
  '0987654321',
  '1111111111',
  '2222222222',
  '3333333333',
  '4444444444',
  '5555555555',
  '6666666666',
  '7777777777',
  '8888888888',
  '9999999999',
  '0000000000',
  '1212121212',
  '9090909090',
  '9898989898',
  '9988776655',
  '9876501234',
  '9998887776',
  '1234512345',
]);

function hasLongSequentialRun(digits: string, minRun = 7): boolean {
  if (digits.length < minRun) return false;
  let asc = 1;
  let desc = 1;
  for (let i = 1; i < digits.length; i++) {
    const prev = digits.charCodeAt(i - 1);
    const curr = digits.charCodeAt(i);
    asc = curr === prev + 1 ? asc + 1 : 1;
    desc = curr === prev - 1 ? desc + 1 : 1;
    if (asc >= minRun || desc >= minRun) return true;
  }
  return false;
}

/**
 * Returns true if the supplied phone number is clearly fake, sequential,
 * all-repeated digits, a US 555 fictional number, or an invalid Indian mobile number.
 */
export function isFakeOrTemporaryPhone(phone: string): boolean {
  const trimmed = String(phone || '').trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return true;

  // Check last 10 digits and full string against known dummy numbers
  const tail10 = digits.length >= 10 ? digits.slice(-10) : digits;
  if (KNOWN_FAKE_PHONE_NUMBERS.has(digits) || KNOWN_FAKE_PHONE_NUMBERS.has(tail10)) {
    return true;
  }

  // All identical digits (e.g. 9999999, 8888888888)
  if (/^(\d)\1+$/.test(digits) || /^(\d)\1+$/.test(tail10)) return true;

  // Short repeating pattern (e.g. 1212121212, 1231231231)
  if (/^(\d{2,3})\1{3,}$/.test(tail10)) return true;

  // Obvious ascending or descending run (e.g. 9123456789, 9876543210)
  if (hasLongSequentialRun(tail10, 7)) return true;

  // Leading too many zeros
  if (/^0{4,}/.test(digits)) return true;

  // Indian mobile validation: +91 / 91xxxxxxxxxx / 0xxxxxxxxxx / bare 10 digits
  const isIndian =
    trimmed.startsWith('+91') ||
    (digits.length === 12 && digits.startsWith('91')) ||
    (digits.length === 11 && digits.startsWith('0')) ||
    digits.length === 10;

  if (isIndian) {
    if (tail10.length !== 10 || !/^[6-9]\d{9}$/.test(tail10)) {
      return true;
    }
    // High repetition inside the 9-digit subscriber tail (e.g. 9800000000)
    if (/(\d)\1{6,}/.test(tail10)) return true;
  }

  // North American fictional 555 exchange numbers
  if (/^1?555\d{7}$/.test(digits) || /^1?\d{3}555\d{4}$/.test(digits)) {
    return true;
  }

  return false;
}

export function validateGenuinePhoneClient(phone: string, label = 'Mobile number'): string | null {
  const raw = String(phone || '').trim();
  const digits = raw.replace(/[\s\-()+]/g, '');
  if (!/^\d{10,15}$/.test(digits)) {
    return `Please enter a valid original ${label.toLowerCase()} (10 digits for India or with country code).`;
  }
  if (isFakeOrTemporaryPhone(raw)) {
    return `Temporary, sequential, or fake ${label.toLowerCase()} is not allowed. Please enter your genuine working mobile number.`;
  }
  return null;
}
