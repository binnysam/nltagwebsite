// Country rules for phone numbers (membership form), from Google's libphonenumber data (libphonenumber-js).
// Pure (client and server share it, so both apply the same rules). The calling code is kept apart from
// the national number and is never counted in its digit limit.
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/max";
import { Metadata } from "libphonenumber-js/core";
import metadata from "libphonenumber-js/metadata.max.json";
import { MAX_PHONE_DIGITS, phoneDigits } from "./phone";

export type { CountryCode };
export const DEFAULT_COUNTRY: CountryCode = "KW";
/** Listed first (where most members live or come from); every other country follows by name. */
export const PINNED_COUNTRIES: readonly CountryCode[] = ["KW", "IN", "LK", "AE", "SA", "QA", "BH", "OM", "NP", "PH"];

export const countries = (): CountryCode[] => getCountries();
export const isCountry = (v: string): v is CountryCode => (getCountries() as string[]).includes(v);
export const callingCode = (c: CountryCode): string => getCountryCallingCode(c);

const cache = new Map<CountryCode, { lengths: number[]; trunkZero: boolean }>();
function plan(country: CountryCode) {
  let p = cache.get(country);
  if (!p) {
    const m = new Metadata(metadata as never);
    m.selectNumberingPlan(country);
    // Both methods exist at run time; the library's types omit them.
    const np = m.numberingPlan as unknown as { possibleLengths(): number[]; nationalPrefix(): string | undefined; type(t: "MOBILE" | "FIXED_LINE"): { possibleLengths(): number[] } | undefined };
    // Mobile and fixed-line lengths: the general list also holds service numbers no person has.
    const typed = (["MOBILE", "FIXED_LINE"] as const).flatMap((t) => np.type(t)?.possibleLengths() ?? []);
    const lengths = [...new Set(typed.length ? typed : np.possibleLengths())].sort((a, b) => a - b);
    // A leading 0 dialled inside the country is not part of the international number (Italy keeps it).
    p = { lengths, trunkZero: np.nationalPrefix() === "0" && country !== "IT" };
    cache.set(country, p);
  }
  return p;
}

/** The most digits the national number may have (never more than E.164 allows with its calling code). */
export function maxNationalDigits(country: CountryCode): number {
  return Math.min(plan(country).lengths.at(-1)!, MAX_PHONE_DIGITS - callingCode(country).length);
}

/**
 * What was typed or pasted → country and national digits. "+91 …" or "0091 …" chooses that country;
 * a domestic leading 0 is dropped; a number pasted with the chosen country's code but no "+" loses
 * the code when it would otherwise be too long.
 */
export function readNumber(raw: string, country: CountryCode): { country: CountryCode; national: string } {
  const t = raw.trim();
  const international = t.startsWith("+") ? t : t.startsWith("00") ? `+${t.slice(2)}` : "";
  if (international) {
    const parsed = parsePhoneNumberFromString(international);
    if (parsed?.country && phoneDigits(international).length > parsed.countryCallingCode.length) return { country: parsed.country, national: parsed.nationalNumber };
    const own = callingCode(country);
    const d = phoneDigits(international);
    return { country, national: d.startsWith(own) ? d.slice(own.length) : d };
  }
  let national = phoneDigits(t);
  if (plan(country).trunkZero) national = national.replace(/^0+/, "");
  const code = callingCode(country);
  if (national.length > maxNationalDigits(country) && national.startsWith(code)) national = national.slice(code.length);
  return { country, national };
}

export type NumberProblem = "incomplete" | "tooLong" | "invalid";

/** null when the national number is a possible mobile or fixed-line number of that country. */
export function numberProblem(national: string, country: CountryCode): NumberProblem | null {
  if (national.length > maxNationalDigits(country)) return "tooLong";
  const { lengths } = plan(country);
  if (!lengths.includes(national.length)) return national.length < maxNationalDigits(country) ? "incomplete" : "invalid";
  return parsePhoneNumberFromString(`+${callingCode(country)}${national}`)?.isValid() ? null : "invalid";
}

/** The single stored form: "+965 50000000". */
export const joinNumber = (national: string, country: CountryCode) => `+${callingCode(country)} ${national}`;

/** A stored value back into its two parts (for redisplay). */
export function splitNumber(stored: string, fallback: CountryCode = DEFAULT_COUNTRY): { country: CountryCode; national: string } {
  return stored ? readNumber(stored, fallback) : { country: fallback, national: "" };
}
