// Phone numbers on the membership form: a single string, "+<country code> <number>" when a country code is typed.
// Pure (client and server). Digits are counted, not characters: an international number has at most 15 digits (E.164).

/** Longest international number, including the country code (ITU-T E.164). */
export const MAX_PHONE_DIGITS = 15;
export const MIN_PHONE_DIGITS = 6;

/** Country calling codes the church's members most often use; longest match wins. Anything else is left as typed. */
const CODES = ["965", "91", "971", "966", "974", "973", "968", "962", "961", "20", "92", "880", "94", "977", "63", "44", "1"] as const;

/** Allowed characters only: an optional leading +, digits, spaces, hyphens and brackets. */
const SHAPE = /^\+?[0-9 ()-]+$/;

export const phoneDigits = (v: string) => v.replace(/\D/g, "");

export function validPhone(v: string): boolean {
  if (!SHAPE.test(v)) return false;
  const n = phoneDigits(v).length;
  return n >= MIN_PHONE_DIGITS && n <= MAX_PHONE_DIGITS;
}

/**
 * "+96512345678" → "+965 12345678" so the country code stands apart from the number. Only when the number
 * starts with "+" and a known code, and has no space yet; anything else (including numbers the visitor
 * already spaced) is returned unchanged.
 */
export function spaceCountryCode(v: string): string {
  const t = v.trim();
  if (!t.startsWith("+") || /\s/.test(t)) return t;
  const digits = t.slice(1);
  if (!/^\d+$/.test(digits)) return t;
  const code = CODES.filter((c) => digits.startsWith(c) && digits.length > c.length).sort((a, b) => b.length - a.length)[0];
  return code ? `+${code} ${digits.slice(code.length)}` : t;
}
