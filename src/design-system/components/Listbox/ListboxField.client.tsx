"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import fieldStyles from "../TextField/text-field.module.css";
import styles from "./listbox.module.css";

export interface ListboxOption {
  value: string;
  label: string;
  /** Decorative picture before the label (e.g. a flag). */
  leading?: ReactNode;
  /** Short text after the label (e.g. a calling code). */
  detail?: string;
  /** Extra words the search also matches. */
  search?: string;
}

export interface ListboxFieldProps {
  id: string;
  name: string;
  label: string;
  hint?: string;
  error?: string;
  options: readonly ListboxOption[];
  /** Leave out for an uncontrolled field (plain forms, server-rendered pages): it keeps its own choice. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Adds a search box above the list (long lists). */
  search?: { label: string; none: string };
  /** What the closed control shows, if not the chosen label. */
  display?: ReactNode;
  /** Hide the visible label (it still names the control). */
  hideLabel?: boolean;
  className?: string;
}

const noSubscribe = () => () => {};
/** False on the server and during hydration, so the first paint matches and works without JavaScript. */
export const useHydrated = () => useSyncExternalStore(noSubscribe, () => true, () => false);

/**
 * The church's own dropdown (owner request, Dec 2026): TextField anatomy, a button that opens a
 * list, full keyboard use (arrows, Home, End, Enter, Escape, type to find), 44px options. The value
 * is posted by a hidden input. Without JavaScript a native select is shown instead.
 */
export function ListboxField({ id, name, label, hint, error, options, value: controlled, defaultValue, onValueChange, search, display, hideLabel, className }: ListboxFieldProps) {
  const hydrated = useHydrated();
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value ?? "");
  const value = controlled ?? own;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const q = query.trim().toLowerCase();
  const shown = q ? options.filter((o) => `${o.label} ${o.detail ?? ""} ${o.search ?? ""}`.toLowerCase().includes(q)) : options;
  const chosen = options.find((o) => o.value === value);
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const optionId = (i: number) => `${id}-option-${i}`;

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);
  useEffect(() => {
    if (open) document.getElementById(`${id}-option-${active}`)?.scrollIntoView?.({ block: "nearest" });
  }, [open, active, id]);

  const openList = () => {
    setQuery("");
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const close = () => { setOpen(false); button.current?.focus(); };
  const choose = (i: number) => {
    const o = shown[i];
    if (!o) return;
    setOwn(o.value);
    onValueChange?.(o.value);
    close();
  };

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); openList(); }
      return;
    }
    const last = shown.length - 1;
    const move = (i: number) => { e.preventDefault(); setActive(Math.min(last, Math.max(0, i))); };
    if (e.key === "ArrowDown") move(active + 1);
    else if (e.key === "ArrowUp") move(active - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(last);
    else if (e.key === "Enter" || (e.key === " " && !search)) { e.preventDefault(); choose(active); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") setOpen(false);
    else if (!search && e.key.length === 1) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at > 700 ? "" : typed.current.text) + e.key.toLowerCase(), at: now };
      const i = shown.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (i >= 0) setActive(i);
    }
  };

  const labelEl = <label id={`${id}-label`} htmlFor={id} className={cx(fieldStyles.label, hideLabel && "ds-visually-hidden")}>{label}</label>;

  if (!hydrated) {
    return (
      <div className={cx(fieldStyles.field, className)}>
        {labelEl}
        {hint ? <p id={hintId} className={fieldStyles.hint}>{hint}</p> : null}
        <div className={fieldStyles.selectWrap}>
          <select id={id} name={name} className={cx(fieldStyles.control)} defaultValue={value} aria-describedby={describedBy}>
            {options.map((o) => <option key={o.value} value={o.value}>{o.detail ? `${o.label} (${o.detail})` : o.label}</option>)}
          </select>
        </div>
        {error ? <p id={errorId} className={fieldStyles.error}>{error}</p> : null}
      </div>
    );
  }

  return (
    <div className={cx(fieldStyles.field, className)} ref={wrap}>
      {labelEl}
      {hint ? <p id={hintId} className={fieldStyles.hint}>{hint}</p> : null}
      <input type="hidden" name={name} value={value} />
      <div className={styles.anchor}>
        <button
          ref={button} type="button" id={id} className={cx(fieldStyles.control, styles.button)}
          role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`}
          aria-labelledby={`${id}-label ${id}-value`} aria-describedby={describedBy} aria-invalid={error ? true : undefined}
          aria-activedescendant={open && !search ? optionId(active) : undefined}
          onClick={() => (open ? setOpen(false) : openList())} onKeyDown={onKey}
        >
          <span id={`${id}-value`} className={styles.value}>{display ?? chosen?.label}</span>
          <span aria-hidden="true" className={styles.chevron} />
        </button>
        {open ? (
          <div className={styles.popup}>
            {search ? (
              <input
                type="text" className={fieldStyles.control} autoFocus autoComplete="off" value={query}
                role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-label={search.label} placeholder={search.label}
                aria-activedescendant={shown.length ? optionId(active) : undefined}
                // Typing here is not an edit of the form.
                onChange={(e) => { e.stopPropagation(); setQuery(e.target.value); setActive(0); }} onKeyDown={onKey}
              />
            ) : null}
            <ul ref={list} id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} className={styles.list}>
              {shown.map((o, i) => (
                <li
                  key={o.value} id={optionId(i)} role="option" aria-selected={o.value === value}
                  className={cx(styles.option, i === active && styles.active)}
                  // Keep focus where the keyboard is.
                  onMouseDown={(e) => e.preventDefault()} onMouseMove={() => setActive(i)} onClick={() => choose(i)}
                >
                  {o.leading}
                  <span className={styles.label}>{o.label}</span>
                  {o.detail ? <span className={styles.detail}>{o.detail}</span> : null}
                </li>
              ))}
            </ul>
            {search && !shown.length ? <p role="status" className={fieldStyles.hint}>{search.none}</p> : null}
          </div>
        ) : null}
      </div>
      {error ? <p id={errorId} className={fieldStyles.error}>{error}</p> : null}
    </div>
  );
}
