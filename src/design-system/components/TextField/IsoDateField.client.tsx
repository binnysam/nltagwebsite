"use client";

import { useState, useSyncExternalStore } from "react";
import { DateField, readDate, type DateFieldLabels } from "./DateField";
import { TextField } from "./TextField";
import styles from "./date-field.module.css";

const LABELS: DateFieldLabels = { open: "Choose date", dialog: "Calendar", previousMonth: "Previous month", nextMonth: "Next month", month: "Month", year: "Year", close: "Close" };
const noSubscribe = () => () => {};

export interface IsoDateFieldProps {
  id: string;
  name: string;
  label: string;
  hint?: string;
  error?: string;
  requirementText?: string;
  required?: boolean;
  /** "YYYY-MM-DD", or "YYYY-MM-DDTHH:mm" with `withTime`. */
  defaultValue?: string;
  withTime?: boolean;
}

const toShown = (iso: string) => iso.replace(/^(\d{4})-(\d{2})-(\d{2}).*$/, "$3/$2/$1");

/** What the form posts. Unfinished or impossible text is posted as typed, so the server rejects it rather than losing it. */
export function isoValue(date: string, time: string, withTime: boolean): string {
  const p = readDate(date);
  const day = p ? `${p.y}-${String(p.m).padStart(2, "0")}-${String(p.d).padStart(2, "0")}` : date;
  if (!withTime) return day;
  return date || time ? `${day}T${time}` : "";
}

/**
 * Staff date (and time) entry with the church calendar (English admin). Posts the same value a
 * native date or datetime-local input would. Without JavaScript it is that native input.
 */
export function IsoDateField({ id, name, label, hint, error, requirementText, required, defaultValue = "", withTime = false }: IsoDateFieldProps) {
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const [date, setDate] = useState(() => toShown(defaultValue));
  const [time, setTime] = useState(() => defaultValue.slice(11, 16));
  if (!hydrated) {
    return <TextField id={id} name={name} type={withTime ? "datetime-local" : "date"} label={label} hint={hint} error={error} requirementText={requirementText} required={required} defaultValue={defaultValue} />;
  }
  return (
    <div className={withTime ? styles.dateTime : undefined}>
      <input type="hidden" name={name} value={isoValue(date, time, withTime)} />
      <DateField id={id} label={label} hint={hint} error={error} requirementText={requirementText} required={required} defaultValue={date} onValueChange={setDate} locale="en" labels={LABELS} allowFuture />
      {withTime ? <TextField id={`${id}-time`} type="time" label={`${label}: time`} required={required} value={time} onChange={(e) => setTime(e.target.value)} /> : null}
    </div>
  );
}
