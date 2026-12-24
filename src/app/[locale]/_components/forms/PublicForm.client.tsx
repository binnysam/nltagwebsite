"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Button, ButtonLink, CheckboxField, DateField, Notice, SelectField, TextField, type DateFieldLabels } from "@/design-system/components";
import { Heading } from "@/design-system/primitives";
import type { ListboxField } from "@/design-system/components/Listbox/ListboxField.client";
import type { PhoneField, PhoneFieldLabels } from "@/design-system/components/PhoneField/PhoneField.client";
import { spaceCountryCode } from "@/lib/phone";
import { DownloadCopy, type DownloadLabels } from "./DownloadCopy";
import { cx } from "@/lib/cx";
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
  | { kind: "text" | "email" | "tel"; name: string; label: string; hint?: string; required?: boolean; maxLength: number; autoComplete?: string; lang?: string; placeholder?: string }
  | { kind: "phone"; name: string; label: string; required?: boolean; labels: PhoneFieldLabels }
  | { kind: "textarea"; name: string; label: string; hint?: string; required?: boolean; maxLength: number; rows?: number }
  | { kind: "checkbox"; name: string; label: string; hint?: string; required?: boolean }
  | { kind: "date"; name: string; label: string; hint?: string; required?: boolean; autoComplete?: string; partial?: boolean; labels: DateFieldLabels }
  | { kind: "select"; name: string; label: string; hint?: string; options: { value: string; label: string }[]; defaultValue: string };

export type FieldSpec =
  /** `full`: the whole width of its section (`sections` layout). */
  | (LeafField & { showWhen?: ShowWhen; full?: boolean })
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

interface FormProps {
  id: string;
  locale: "ta" | "en";
  fields: FieldSpec[];
  labels: FormLabels;
  errorText: Record<string, string>;
  /** Turn the browser's own required-field bubbles off, so every message is ours and in the page language (the server still validates). */
  noNativeValidation?: boolean;
  /** Richer controls, passed in by the page that needs them so other forms do not load them. */
  widgets?: { select?: typeof ListboxField; phone?: typeof PhoneField };
  /** `sections`: each heading beside its fields from 1024px, short fields two in a row from 768px. */
  layout?: "column" | "sections";
}

export function PublicForm({
  id, locale, action, initialToken, fields, labels, errorText, intro, noNativeValidation, confirmation, widgets, layout, next,
}: FormProps & {
  /** Where to go after sending, when the form has no confirmation page of its own. */
  next?: { href: string; label: string };
  /** Show success on its own page (`url`), with the sender's PDF copy when the server gave a token. */
  confirmation?: { url: string; download: DownloadLabels };
  action: (prev: PublicFormState, f: FormData) => Promise<PublicFormState>;
  initialToken: string;
  intro?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialFormState(initialToken));
  const resultRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.seq > 0) resultRef.current?.focus();
  }, [state.seq]);
  // The token travels after "#": it is never sent to the server in an address or written to access logs.
  const confirmationUrl = confirmation?.url;
  useEffect(() => {
    // A full load on purpose: the confirmation page reads the address after "#" when it loads.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (state.status === "received" && confirmationUrl) window.location.assign(`${confirmationUrl}#${state.receipt ?? "sent"}`);
  }, [state.status, state.seq, state.receipt, confirmationUrl]);
  // Sent, and nowhere else to go: the thank-you message takes the place of the form.
  const sent = state.status === "received" && Boolean(next) && !confirmation;
  const problem =
    state.status === "invalid" ? labels.errorSummary
    : state.status === "busy" ? labels.busy
    : state.status === "expired" ? labels.expired
    : state.status === "unavailable" ? labels.unavailable
    : state.status === "failed" ? labels.failed
    : null;

  return (
    <div className={cx(styles.wrap, layout === "sections" && styles.wide)}>
      <div ref={resultRef} tabIndex={-1} className={styles.result}>
        {state.status === "received" ? <Notice tone="success" title={labels.receivedTitle}><p>{labels.received}</p></Notice> : null}
        {/* Without JavaScript the page cannot move on, so the copy is offered here. */}
        {state.status === "received" && state.receipt && confirmation ? <DownloadCopy locale={locale} token={state.receipt} labels={confirmation.download} /> : null}
        {problem ? <Notice tone="error" title={labels.notSentTitle}><p>{problem}</p></Notice> : null}
      </div>
      {sent && next ? <div className={styles.actions}><ButtonLink href={next.href} large>{next.label}</ButtonLink></div> : null}
      {intro && !sent ? <p className={styles.intro}>{intro}</p> : null}
      {/* key: a fresh, empty form (and fresh select choices) after a successful send */}
      {sent ? null : (
        <FormBody
          key={state.status === "received" ? `sent-${state.seq}` : "form"}
          id={id} locale={locale} fields={fields} labels={labels} errorText={errorText} noNativeValidation={noNativeValidation} widgets={widgets} layout={layout}
          state={state} formAction={formAction} pending={pending}
        />
      )}
    </div>
  );
}

/** Splits the fields at each heading (`sections` layout), or keeps one plain list. */
function sectionsOf(fields: FieldSpec[], layout?: "column" | "sections"): { key: string | null; items: FieldSpec[] }[] {
  if (layout !== "sections") return [{ key: null, items: fields }];
  const out: { key: string | null; items: FieldSpec[] }[] = [];
  for (const f of fields) {
    if (f.kind === "heading") out.push({ key: f.label, items: [f] });
    else if (out.length) out.at(-1)!.items.push(f);
    else out.push({ key: null, items: [f] });
  }
  return out;
}

function FormBody({
  id, locale, fields, labels, errorText, noNativeValidation, widgets, layout, state, formAction, pending,
}: FormProps & { state: PublicFormState; formAction: (f: FormData) => void; pending: boolean }) {
  // Choices of every select, kept here so a failed send never loses them. React ignores a changed
  // defaultValue on an existing select and resets the form after each send, which put every select back
  // on its first option. So each select is mounted again after every send (key includes `seq`) with
  // its current choice as the default, which is what the reset returns to. Repeated rows: `<name>~<row id>`.
  const [sel, setSel] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const f of fields) if (f.kind === "select") init[f.name] = state.values[f.name] ?? f.defaultValue;
    return init;
  });
  // Fields edited since the last send: their old error is hidden until the next send.
  const [edited, setEdited] = useState<{ seq: number; names: ReadonlySet<string> }>({ seq: state.seq, names: new Set() });
  const markEdited = (name: string, filled: boolean) =>
    setEdited((e) => {
      const names = new Set(e.seq === state.seq ? e.names : []);
      if (filled) names.add(name); else names.delete(name);
      return { seq: state.seq, names };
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
  const shown = (f: { showWhen?: ShowWhen }) => !f.showWhen || sel[f.showWhen.field] === f.showWhen.equals;

  const fieldError = (name: string) =>
    state.errors[name] && !(edited.seq === state.seq && edited.names.has(name)) ? errorText[state.errors[name]!] ?? errorText["form.errorRequired"] : undefined;
  const value = (name: string) => state.values[name];

  const renderLeaf = (f: LeafField, keySuffix = "", keyBase = f.name) => {
    const fid = `${id}-${f.name}`;
    const key = `${keyBase}${keySuffix && `~${keySuffix}`}`;
    if (f.kind === "checkbox") {
      return <CheckboxField key={key} id={fid} name={f.name} label={f.label} hint={f.hint} required={f.required} error={fieldError(f.name)} />;
    }
    if (f.kind === "select" && widgets?.select) {
      const Select = widgets.select;
      return (
        <Select
          key={key} id={fid} name={f.name} label={f.label} hint={f.hint} options={f.options}
          value={sel[key] ?? f.defaultValue} error={fieldError(f.name)}
          onValueChange={(v) => { setSel((w) => ({ ...w, [key]: v })); markEdited(f.name, v !== ""); }}
        />
      );
    }
    if (f.kind === "phone") {
      const Phone = widgets?.phone;
      const shared = { id: fid, name: f.name, label: f.label, required: f.required, requirementText: f.required ? labels.required : labels.optional, error: fieldError(f.name), defaultValue: value(f.name) ?? "" };
      if (!Phone) return <TextField key={key} {...shared} type="tel" />;
      return <Phone key={key} {...shared} locale={locale} labels={f.labels} onValueChange={(v) => markEdited(f.name, v.trim() !== "")} />;
    }
    if (f.kind === "select") {
      return (
        <SelectField
          key={`${key}~${state.seq}`} id={fid} name={f.name} label={f.label} hint={f.hint} options={f.options}
          defaultValue={sel[key] ?? f.defaultValue} error={fieldError(f.name)}
          onChange={(e) => setSel((w) => ({ ...w, [key]: e.target.value }))}
        />
      );
    }
    if (f.kind === "date") {
      return (
        <DateField
          key={key} id={fid} name={f.name} label={f.label} hint={f.hint} error={fieldError(f.name)} required={f.required}
          requirementText={f.required ? labels.required : labels.optional} defaultValue={value(f.name) ?? ""}
          autoComplete={f.autoComplete} locale={locale} labels={f.labels} partial={f.partial}
          onValueChange={(v) => markEdited(f.name, v.trim() !== "")}
        />
      );
    }
    const common = {
      id: fid, name: f.name, label: f.label, hint: f.hint, error: fieldError(f.name), required: f.required,
      requirementText: f.required ? labels.required : labels.optional, maxLength: f.maxLength, defaultValue: value(f.name) ?? "",
    };
    if (f.kind === "textarea") return <TextField key={key} {...common} multiline rows={f.rows ?? 6} />;
    return (
      <TextField
        key={key} {...common} type={f.kind} autoComplete={f.autoComplete} lang={f.lang} placeholder={f.placeholder}
        // "+96512345678" → "+965 12345678": the country code stands apart from the number.
        onBlur={f.kind === "tel" ? (e) => { e.currentTarget.value = spaceCountryCode(e.currentTarget.value); } : undefined}
      />
    );
  };

  const renderField = (f: FieldSpec) => {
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
    return layout === "sections" && f.full ? <div key={`w-${f.name}`} className={styles.full}>{renderLeaf(f)}</div> : renderLeaf(f);
  };

  return (
      <form
        id={id} action={formAction} className={styles.form} noValidate={noNativeValidation}
        onChange={(e) => {
          const t = e.target as unknown as HTMLInputElement;
          if (t.name) markEdited(t.name, t.type === "checkbox" ? t.checked : t.value.trim() !== "");
        }}
      >
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="formToken" value={state.token} />
        {/* Honeypot: visually hidden and out of the accessibility tree (aria-hidden); never focusable. */}
        <div className="ds-visually-hidden" aria-hidden="true">
          <label htmlFor={`${id}-website`}>{labels.honeypot}</label>
          <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>
        {sectionsOf(fields.filter(shown), layout).map(({ key: sectionKey, items }) => {
          if (sectionKey === null) return items.map(renderField);
          const [head, ...rest] = items;
          return (
            <div key={sectionKey} className={styles.section}>
              {renderField(head!)}
              <div className={styles.fields}>{rest.map(renderField)}</div>
            </div>
          );
        })}
        <p className={styles.privacy}><Link href={`/${locale}/privacy`}>{labels.privacyLink}</Link></p>
        <div className={styles.actions}>
          <Button type="submit" large loading={pending} loadingLabel={labels.pending}>{labels.submit}</Button>
        </div>
      </form>
  );
}
