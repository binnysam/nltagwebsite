"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Button, CheckboxField, DateField, Notice, SelectField, TextField, type DateFieldLabels } from "@/design-system/components";
import { Heading } from "@/design-system/primitives";
import { initialFormState, type PublicFormState } from "./form-state";
import styles from "./public-form.module.css";

/**
 * One public form (prayer request, contact, testimony) built only from design-system fields.
 * Works without JavaScript (plain POST to the server action) and with it (no page reload; typed
 * text kept on errors; focus moves to the result message). Server-side validation is the only
 * one that counts; the browser's `required` and `maxLength` are conveniences.
 * Every visible string arrives already in the page language (`labels`, `errorText`).
 */
/** Show a field (or section) only while another select has this value, e.g. the spouse and children when "Married". */
export interface ShowWhen { field: string; equals: string }

export type LeafField =
  | { kind: "text" | "email" | "tel"; name: string; label: string; hint?: string; required?: boolean; maxLength: number; autoComplete?: string; lang?: string }
  | { kind: "textarea"; name: string; label: string; hint?: string; required?: boolean; maxLength: number; rows?: number }
  | { kind: "checkbox"; name: string; label: string; hint?: string; required?: boolean }
  | { kind: "date"; name: string; label: string; hint?: string; required?: boolean; autoComplete?: string; partial?: boolean; labels: DateFieldLabels }
  | { kind: "select"; name: string; label: string; hint?: string; options: { value: string; label: string }[]; defaultValue: string };

export type FieldSpec =
  | (LeafField & { showWhen?: ShowWhen })
  | { kind: "heading"; label: string; text?: string; showWhen?: ShowWhen }
  | {
      /** Repeated group (the children): submitted as `<name><n>` for each field, n = 1, 2, … in the order shown. */
      kind: "repeat"; max: number; itemLabel: string; addFirst: string; addMore: string; remove: string; fields: LeafField[]; showWhen?: ShowWhen;
    };

export interface FormLabels {
  submit: string;
  received: string;
  receivedTitle: string;
  errorSummary: string;
  busy: string;
  expired: string;
  unavailable: string;
  failed: string;
  notSentTitle: string;
  required: string;
  optional: string;
  honeypot: string;
  pending: string;
  privacyLink: string;
}

export function PublicForm({
  id, locale, action, initialToken, fields, labels, errorText, intro,
}: {
  id: string;
  locale: "ta" | "en";
  action: (prev: PublicFormState, f: FormData) => Promise<PublicFormState>;
  initialToken: string;
  fields: FieldSpec[];
  labels: FormLabels;
  errorText: Record<string, string>;
  intro?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialFormState(initialToken));
  const resultRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.seq > 0) resultRef.current?.focus();
  }, [state.seq]);

  // Values of the selects other fields depend on (kept as the user changes them).
  const [watched, setWatched] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const f of fields) {
      if (f.showWhen) init[f.showWhen.field] = state.values[f.showWhen.field] ?? "";
      if (f.kind === "select") init[f.name] ??= state.values[f.name] ?? f.defaultValue;
    }
    return init;
  });
  // Repeated groups: stable ids so removing one keeps the others' typed text; names follow the order shown.
  const [rows, setRows] = useState<Record<string, number[]>>(() => {
    const init: Record<string, number[]> = {};
    for (const f of fields) {
      if (f.kind !== "repeat") continue;
      let n = 1;
      for (let i = 1; i <= f.max; i++) if (f.fields.some((lf) => state.values[`${lf.name}${i}`])) n = i;
      init[f.itemLabel] = Array.from({ length: n }, (_, i) => i);
    }
    return init;
  });
  const nextId = useRef(100);
  const shown = (f: { showWhen?: ShowWhen }) => !f.showWhen || watched[f.showWhen.field] === f.showWhen.equals;

  const fieldError = (name: string) => (state.errors[name] ? errorText[state.errors[name]!] ?? errorText["form.errorRequired"] : undefined);
  const value = (name: string) => state.values[name];
  const problem =
    state.status === "invalid" ? labels.errorSummary
    : state.status === "busy" ? labels.busy
    : state.status === "expired" ? labels.expired
    : state.status === "unavailable" ? labels.unavailable
    : state.status === "failed" ? labels.failed
    : null;

  const renderLeaf = (f: LeafField, keySuffix = "", keyBase = f.name) => {
    const fid = `${id}-${f.name}`;
    const key = `${keyBase}${keySuffix && `~${keySuffix}`}`;
    if (f.kind === "checkbox") {
      return <CheckboxField key={key} id={fid} name={f.name} label={f.label} hint={f.hint} required={f.required} error={fieldError(f.name)} />;
    }
    if (f.kind === "select") {
      return (
        <SelectField
          key={key} id={fid} name={f.name} label={f.label} hint={f.hint} options={f.options}
          defaultValue={value(f.name) ?? f.defaultValue} error={fieldError(f.name)}
          onChange={(e) => setWatched((w) => ({ ...w, [f.name]: e.target.value }))}
        />
      );
    }
    if (f.kind === "date") {
      return (
        <DateField
          key={key} id={fid} name={f.name} label={f.label} hint={f.hint} error={fieldError(f.name)} required={f.required}
          requirementText={f.required ? labels.required : labels.optional} defaultValue={value(f.name) ?? ""}
          autoComplete={f.autoComplete} locale={locale} labels={f.labels} partial={f.partial}
        />
      );
    }
    const common = {
      id: fid, name: f.name, label: f.label, hint: f.hint, error: fieldError(f.name), required: f.required,
      requirementText: f.required ? labels.required : labels.optional, maxLength: f.maxLength, defaultValue: value(f.name) ?? "",
    };
    if (f.kind === "textarea") return <TextField key={key} {...common} multiline rows={f.rows ?? 6} />;
    return <TextField key={key} {...common} type={f.kind} autoComplete={f.autoComplete} lang={f.lang} />;
  };

  return (
    <div className={styles.wrap}>
      <div ref={resultRef} tabIndex={-1} className={styles.result}>
        {state.status === "received" ? <Notice tone="success" title={labels.receivedTitle}><p>{labels.received}</p></Notice> : null}
        {problem ? <Notice tone="error" title={labels.notSentTitle}><p>{problem}</p></Notice> : null}
      </div>
      {intro ? <p className={styles.intro}>{intro}</p> : null}
      {/* key: a fresh, empty form after a successful send */}
      <form key={state.status === "received" ? `sent-${state.seq}` : "form"} id={id} action={formAction} className={styles.form} noValidate={false}>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="formToken" value={state.token} />
        {/* Honeypot: visually hidden and out of the accessibility tree (aria-hidden); never focusable. */}
        <div className="ds-visually-hidden" aria-hidden="true">
          <label htmlFor={`${id}-website`}>{labels.honeypot}</label>
          <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>
        {fields.map((f) => {
          if (!shown(f)) return null;
          if (f.kind === "heading") {
            return (
              <div key={`h-${f.label}`} className={styles.sectionHead}>
                <Heading level={2} styleAs="h3">{f.label}</Heading>
                {f.text ? <p className={styles.intro}>{f.text}</p> : null}
              </div>
            );
          }
          if (f.kind === "repeat") {
            const list = rows[f.itemLabel] ?? [];
            const setList = (next: number[]) => setRows({ ...rows, [f.itemLabel]: next });
            return (
              <div key={`r-${f.itemLabel}`} className={styles.repeat}>
                {list.map((rid, idx) => (
                  <div key={rid} role="group" aria-labelledby={`${id}-item-${rid}`} className={styles.item}>
                    <p id={`${id}-item-${rid}`} className={styles.itemTitle}>{f.itemLabel.replace("{n}", String(idx + 1))}</p>
                    {f.fields.map((lf) => renderLeaf({ ...lf, name: `${lf.name}${idx + 1}` }, `${rid}`, lf.name))}
                    <div className={styles.itemActions}>
                      <Button variant="tertiary" compact onClick={() => setList(list.filter((x) => x !== rid))}>{`${f.remove} (${f.itemLabel.replace("{n}", String(idx + 1))})`}</Button>
                    </div>
                  </div>
                ))}
                {list.length < f.max ? (
                  <div className={styles.actions}>
                    <Button variant="secondary" onClick={() => setList([...list, nextId.current++])}>{list.length === 0 ? f.addFirst : f.addMore}</Button>
                  </div>
                ) : null}
              </div>
            );
          }
          return renderLeaf(f);
        })}
        <p className={styles.privacy}><Link href={`/${locale}/privacy`}>{labels.privacyLink}</Link></p>
        <div className={styles.actions}>
          <Button type="submit" loading={pending} loadingLabel={labels.pending}>{labels.submit}</Button>
        </div>
      </form>
    </div>
  );
}
