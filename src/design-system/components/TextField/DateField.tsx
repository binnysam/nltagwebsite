"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cx } from "@/lib/cx";
import styles from "./date-field.module.css";
import fieldStyles from "./text-field.module.css";

export interface DateFieldLabels {
  /** Button name, e.g. "Choose date". */
  open: string;
  /** Dialog name, e.g. "Calendar". */
  dialog: string;
  previousMonth: string;
  nextMonth: string;
  month: string;
  year: string;
  close: string;
  /** Only for fields that accept a partial date. */
  monthOnly?: string;
  yearOnly?: string;
}

export interface DateFieldProps {
  id: string;
  /** Left out when another input posts the value. */
  name?: string;
  label: string;
  hint?: string;
  error?: string;
  requirementText?: string;
  required?: boolean;
  defaultValue?: string;
  /** Called with the new text after every change, including picks from the calendar (which fire no input event). */
  onValueChange?: (value: string) => void;
  autoComplete?: string;
  locale: "ta" | "en";
  labels: DateFieldLabels;
  /** Accept "MM/YYYY" and "YYYY" too (the calendar then offers "month only" and "year only"). */
  partial?: boolean;
  /** Events and schedules: future dates can be picked and the calendar opens on this month. */
  allowFuture?: boolean;
  className?: string;
}

const MIN_YEAR = 1900;

/** "DDMMYYYY" digits → "DD/MM/YYYY", adding each slash as soon as a group is complete. */
export function maskDate(raw: string): string {
  const d = raw.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/** Parses a complete "DD/MM/YYYY"; null while incomplete or impossible. */
export function readDate(v: string): { y: number; m: number; d: number } | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
  if (!m) return null;
  const d = +m[1]!, mo = +m[2]!, y = +m[3]!;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? { y, m: mo, d } : null;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Date text field with a calendar. Typing is masked (slashes appear on their own); focusing the field or
 * pressing the calendar button opens a month grid with month and year pickers. Future dates cannot be picked
 * (everything asked for is in the past). Works without JavaScript as a plain text field.
 * The server validates the value; the mask and calendar are conveniences.
 */
export function DateField({ id, name, label, hint, error, requirementText, required, defaultValue = "", onValueChange, autoComplete, locale, labels, partial, allowFuture, className }: DateFieldProps) {
  const [value, setRaw] = useState(defaultValue);
  const setValue = (v: string) => { setRaw(v); onValueChange?.(v); };
  const [open, setOpen] = useState(false);
  const today = useMemo(() => new Date(), []);
  const ty = today.getFullYear(), tm = today.getMonth() + 1, td = today.getDate();
  const parsed = readDate(value);
  const maxY = allowFuture ? ty + 10 : ty;
  const maxM = allowFuture ? 12 : tm;
  const [view, setView] = useState(() => (parsed ? { y: parsed.y, m: parsed.m } : allowFuture ? { y: ty, m: tm } : { y: ty - 30 < MIN_YEAR ? ty : ty - 30, m: 1 }));
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const popId = useId();
  /** Returning focus to the input after a pick/close must not reopen the calendar. */
  const quiet = useRef(false);
  const refocus = () => { quiet.current = true; input.current?.focus(); quiet.current = false; };
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  const fmt = locale === "ta" ? "ta-IN" : "en-GB";
  const monthNames = useMemo(() => {
    const f = new Intl.DateTimeFormat(fmt, { month: "long", timeZone: "UTC" });
    return Array.from({ length: 12 }, (_, i) => f.format(new Date(Date.UTC(2000, i, 1))));
  }, [fmt]);
  const weekdays = useMemo(() => {
    const short = new Intl.DateTimeFormat(fmt, { weekday: "short", timeZone: "UTC" });
    const long = new Intl.DateTimeFormat(fmt, { weekday: "long", timeZone: "UTC" });
    return Array.from({ length: 7 }, (_, i) => ({ short: short.format(new Date(Date.UTC(2023, 0, 1 + i))), long: long.format(new Date(Date.UTC(2023, 0, 1 + i))) }));
  }, [fmt]);

  // Close on a press outside, and when focus leaves for somewhere outside.
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const onType = (next: string) => {
    // Backspace over a slash leaves the same digits; drop one digit so deleting always works.
    const digitsNow = next.replace(/\D/g, "");
    const masked = digitsNow === value.replace(/\D/g, "") && next.length < value.length ? maskDate(digitsNow.slice(0, -1)) : maskDate(next);
    setValue(masked);
    const p = readDate(masked);
    if (p) setView({ y: p.y, m: p.m });
  };

  const daysInMonth = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();
  const lead = new Date(Date.UTC(view.y, view.m - 1, 1)).getUTCDay();
  const isFuture = (y: number, m: number, d: number) => !allowFuture && (y > ty || (y === ty && (m > tm || (m === tm && d > td))));
  const years = useMemo(() => Array.from({ length: maxY - MIN_YEAR + 1 }, (_, i) => maxY - i), [maxY]);
  const atEnd = view.y === maxY && view.m === maxM;
  const atStart = view.y === MIN_YEAR && view.m === 1;
  const shift = (delta: number) => {
    const idx = view.y * 12 + (view.m - 1) + delta;
    const y = Math.floor(idx / 12), m = (idx % 12) + 1;
    if (y < MIN_YEAR || y > maxY || (y === maxY && m > maxM)) return;
    setView({ y, m });
  };
  const pick = (d: number) => {
    setValue(`${pad(d)}/${pad(view.m)}/${view.y}`);
    setOpen(false);
    refocus();
  };
  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const step = keys[e.key];
    if (step === undefined) return;
    const cur = Number((document.activeElement as HTMLElement | null)?.dataset.day);
    if (!cur) return;
    e.preventDefault();
    const target = cur + step;
    if (target < 1 || target > daysInMonth) return;
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${target}"]:not(:disabled)`)?.focus();
  };

  const selectedHere = parsed && parsed.y === view.y && parsed.m === view.m ? parsed.d : null;
  const monthOptions = monthNames.map((n, i) => ({ n, v: i + 1, off: view.y === maxY && i + 1 > maxM }));

  return (
    <div
      ref={wrap}
      className={cx(fieldStyles.field, styles.wrap, className)}
      onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); refocus(); } }}
      onBlur={(e) => { const to = e.relatedTarget as Node | null; if (open && to && !wrap.current?.contains(to)) setOpen(false); }}
    >
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
        {requirementText ? <span className={fieldStyles.requirement}> ({requirementText})</span> : null}
      </label>
      {hint ? <p id={hintId} className={fieldStyles.hint}>{hint}</p> : null}
      <div className={styles.inputRow}>
        <input
          ref={input}
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete={autoComplete}
          placeholder="DD/MM/YYYY"
          maxLength={10}
          required={required}
          value={value}
          lang="en"
          className={fieldStyles.control}
          aria-invalid={error ? true : undefined}
          aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
          onChange={(e) => onType(e.target.value)}
          onFocus={() => { if (!quiet.current) setOpen(true); }}
          onClick={() => setOpen(true)}
        />
        <button
          type="button"
          className={styles.toggle}
          aria-label={labels.open}
          aria-expanded={open}
          aria-controls={popId}
          onClick={() => setOpen((o) => !o)}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
            <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M3.5 10h17M8 3v4M16 3v4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {open ? (
        <div id={popId} role="dialog" aria-label={labels.dialog} className={styles.popover}>
          <div className={styles.pickers}>
            <div className={fieldStyles.selectWrap}>
              <select className={cx(fieldStyles.control, styles.pick)} aria-label={labels.month} value={view.m} onChange={(e) => setView({ ...view, m: +e.target.value })}>
                {monthOptions.map((o) => <option key={o.v} value={o.v} disabled={o.off}>{o.n}</option>)}
              </select>
            </div>
            <div className={fieldStyles.selectWrap}>
              <select
                className={cx(fieldStyles.control, styles.pick)}
                aria-label={labels.year}
                value={view.y}
                onChange={(e) => { const y = +e.target.value; setView({ y, m: y === maxY && view.m > maxM ? maxM : view.m }); }}
              >
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className={styles.head}>
            <button type="button" className={styles.nav} aria-label={labels.previousMonth} disabled={atStart} onClick={() => shift(-1)}>
              <span aria-hidden="true" className={cx(styles.arrow, styles.arrowPrev)} />
            </button>
            <span className={styles.current} aria-hidden="true">{monthNames[view.m - 1]} {view.y}</span>
            <button type="button" className={styles.nav} aria-label={labels.nextMonth} disabled={atEnd} onClick={() => shift(1)}>
              <span aria-hidden="true" className={cx(styles.arrow, styles.arrowNext)} />
            </button>
          </div>
          <div className={styles.weekdays} aria-hidden="true">
            {weekdays.map((w, i) => <span key={i} title={w.long}>{w.short}</span>)}
          </div>
          <div ref={grid} className={styles.days} role="group" aria-label={`${monthNames[view.m - 1]} ${view.y}`} onKeyDown={onGridKey}>
            {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const d = i + 1;
              const future = isFuture(view.y, view.m, d);
              const selected = selectedHere === d;
              return (
                <button
                  key={d}
                  type="button"
                  data-day={d}
                  disabled={future}
                  aria-pressed={selected}
                  aria-label={`${d} ${monthNames[view.m - 1]} ${view.y}`}
                  className={cx(styles.day, selected && styles.daySelected, view.y === ty && view.m === tm && d === td && styles.dayToday)}
                  tabIndex={selected || (!selectedHere && d === 1) ? 0 : -1}
                  onClick={() => pick(d)}
                >
                  {d}
                </button>
              );
            })}
          </div>
          {partial ? (
            <div className={styles.partial}>
              <button type="button" className={styles.link} onClick={() => { setValue(`${pad(view.m)}/${view.y}`); setOpen(false); refocus(); }}>{labels.monthOnly}</button>
              <button type="button" className={styles.link} onClick={() => { setValue(String(view.y)); setOpen(false); refocus(); }}>{labels.yearOnly}</button>
            </div>
          ) : null}
          <button type="button" className={styles.link} onClick={() => { setOpen(false); refocus(); }}>{labels.close}</button>
        </div>
      ) : null}
      {error ? <p id={errorId} className={fieldStyles.error}>{error}</p> : null}
    </div>
  );
}
