"use client";

import { useEffect, useMemo, useState } from "react";
import { cx } from "@/lib/cx";
import { callingCode, countries, maxNationalDigits, numberProblem, PINNED_COUNTRIES, readNumber, splitNumber, type CountryCode, type NumberProblem } from "@/lib/phone-country";
import fieldStyles from "../TextField/text-field.module.css";
import { ListboxField, useHydrated } from "../Listbox/ListboxField.client";
import styles from "./phone-field.module.css";

export interface PhoneFieldLabels {
  country: string;
  search: string;
  none: string;
  incomplete: string;
  tooLong: string;
  invalid: string;
}

export interface PhoneFieldProps {
  id: string;
  name: string;
  label: string;
  error?: string;
  required?: boolean;
  requirementText?: string;
  /** A stored number ("+965 50000000") or nothing. */
  defaultValue?: string;
  locale: "ta" | "en";
  labels: PhoneFieldLabels;
  onValueChange?: (value: string) => void;
}

/** Country flags (SVG), fetched only in the browser and only where this field is used. */
function useFlags() {
  const [flags, setFlags] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    let live = true;
    void import("country-flag-icons/string/3x2").then((m) => { if (live) setFlags(m as unknown as Record<string, string>); });
    return () => { live = false; };
  }, []);
  return flags;
}

/**
 * Phone number with its country: the calling code is chosen in the dropdown and is not part of the
 * number's digit limit. Only digits the country allows can be typed or pasted; an incomplete or
 * invalid number is explained. The server applies the same rules (src/lib/phone-country.ts).
 * Posts `name` (the national number) and `name`Country.
 */
export function PhoneField({ id, name, label, error, required, requirementText, defaultValue = "", locale, labels, onValueChange }: PhoneFieldProps) {
  const hydrated = useHydrated();
  const flags = useFlags();
  const [value, setValue] = useState(() => splitNumber(defaultValue));
  const [problem, setProblem] = useState<NumberProblem | null>(null);

  const options = useMemo(() => {
    const names = hydrated ? new Intl.DisplayNames([locale], { type: "region" }) : null;
    const english = hydrated ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
    const all = countries().map((c) => ({ c, label: names?.of(c) ?? c }));
    const rank = (c: CountryCode) => { const i = PINNED_COUNTRIES.indexOf(c); return i < 0 ? PINNED_COUNTRIES.length : i; };
    all.sort((a, b) => rank(a.c) - rank(b.c) || a.label.localeCompare(b.label, locale));
    return all.map(({ c, label }) => ({ value: c, label, detail: `+${callingCode(c)}`, search: `${english?.of(c) ?? ""} ${c}`, c }));
  }, [hydrated, locale]);

  const flag = (c: string) =>
    flags?.[c] ? (
      // eslint-disable-next-line @next/next/no-img-element -- a tiny inline SVG, nothing to optimise
      <img className={styles.flag} alt="" src={`data:image/svg+xml,${encodeURIComponent(flags[c]!)}`} />
    ) : <span className={styles.flag} aria-hidden="true" />;

  const change = (raw: string) => {
    const next = readNumber(raw, value.country);
    if (next.national.length > maxNationalDigits(next.country)) {
      setProblem("tooLong"); // the extra digits are refused; what was there stays
      return;
    }
    // "+" and the first digits of a country code are kept as typed until a country can be read.
    const partial = raw.trim().startsWith("+") && next.national.length < 4 && next.country === value.country;
    setValue(partial ? { country: value.country, national: raw.replace(/[^\d+]/g, "").slice(0, 8) } : next);
    setProblem(null);
    onValueChange?.(partial ? raw : next.national);
  };
  const choose = (c: string) => {
    const country = c as CountryCode;
    setValue((v) => ({ ...v, country }));
    setProblem(value.national ? numberProblem(value.national, country) : null);
    onValueChange?.(value.national);
  };

  const message = error ?? (problem ? labels[problem] : undefined);
  const errorId = message ? `${id}-error` : undefined;

  return (
    <div className={fieldStyles.field}>
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
        {requirementText ? <span className={fieldStyles.requirement}> ({requirementText})</span> : null}
      </label>
      <div className={styles.row}>
        <ListboxField
          id={`${id}-country`} name={`${name}Country`} label={`${labels.country}: ${label}`} hideLabel
          className={styles.country} value={value.country} onValueChange={choose}
          options={options.map((o) => ({ ...o, leading: flag(o.c) }))}
          search={{ label: labels.search, none: labels.none }}
          display={<>{flag(value.country)}<span dir="ltr">+{callingCode(value.country)}</span></>}
        />
        <input
          id={id} name={name} type="tel" inputMode="tel" autoComplete="tel-national" dir="ltr"
          className={cx(fieldStyles.control, styles.number)} value={value.national} required={required}
          aria-invalid={message ? true : undefined} aria-describedby={errorId}
          onChange={(e) => change(e.target.value)}
          onBlur={() => setProblem(value.national ? numberProblem(value.national, value.country) : null)}
        />
      </div>
      {message ? <p id={errorId} className={fieldStyles.error}>{message}</p> : null}
    </div>
  );
}
