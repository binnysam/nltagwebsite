"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { Button, ButtonLink, CheckboxField, Dialog, IsoDateField, ListboxField, Notice, TextField } from "@/design-system/components";
import { Icon, Surface } from "@/design-system/primitives";
import { utcToKuwaitLocal } from "@/lib/date";
import { saveContentAction } from "../actions";
import type { ActionState } from "../_lib/staff";
import { fid, LanguageFields, PICTURE_FIELD, TypeDetails } from "./EditorFields.client";
import { PicturePicker, staffPicture, type LibraryPicture } from "./pictures.client";
import { RichText } from "./RichText.client";
import styles from "./content-editor.module.css";

export interface TranslationValues {
  title: string;
  summary: string;
  bodyMd: string;
  seoTitle: string;
  seoDescription: string;
  state: "EMPTY" | "DRAFT" | "READY";
}

export interface FormValues {
  slug: string;
  visibility: "PUBLIC" | "UNLISTED";
  featured: boolean;
  publishAt: string;
  expiresAt: string;
  ta: TranslationValues;
  en: TranslationValues;
  detail: Record<string, string | boolean>;
}

export interface FormModule {
  type: string;
  segment: string;
  label: string;
  singular: string;
  slugAllowed: boolean;
  slugRequired: boolean;
  supports: { summary: boolean; body: boolean; seo: boolean; featured: boolean; schedule: boolean; visibility: boolean };
}

type Lang = "en" | "ta";
type Intent = "save" | "leave" | "preview" | "submit" | "publish";
/** Types whose own page uses the address, so the editor suggests one from the English title. */
const SUGGEST_ADDRESS = new Set(["PAGE", "ARTICLE", "SERMON", "SONG"]);

/** "Born from a desire" → "born-from-a-desire" (same rules as slugSchema). */
export const addressFrom = (title: string) =>
  title.normalize("NFKD").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");

/** The language a field error belongs to, so the editor can show that tab. */
export function langOfError(key: string): Lang | null {
  if (/^en\.|En$/.test(key)) return "en";
  if (/^ta\.|Ta$/.test(key)) return "ta";
  return null;
}

/** No title in either language: the server names the Tamil field; the editor opens on English. */
export function editorErrors(errors: Record<string, string>, titles: { en: string; ta: string }): Record<string, string> {
  if (!errors["ta.title"] || titles.en.trim() || titles.ta.trim()) return errors;
  const { "ta.title": title, ...rest } = errors;
  return { ...rest, "en.title": title };
}

/** Everything typed, as one comparable text. The version and intent are not the writer's work. */
const snapshot = (form: HTMLFormElement) =>
  JSON.stringify([...new FormData(form)].filter(([k]) => k !== "version" && k !== "intent").map(([k, v]) => [k, String(v)]));

/**
 * The editor of every content type (owner decision, 24 Dec 2026): English and Tamil in tabs, the
 * picture, formatted text, and the details and settings beside them. What a type has comes from its
 * module (src/server/cms/registry.ts) and EditorFields; every rule is checked on the server.
 */
export function ContentEditor({
  mod, id, version, values, status, published, canSubmit, canPublish, isPublisher, readOnly, readOnlyReason, previewable, pictures, notice,
}: {
  mod: FormModule;
  id?: string;
  version?: number;
  values: FormValues;
  /** The item's status pill. */
  status: ReactNode;
  published: boolean;
  canSubmit: boolean;
  canPublish: boolean;
  /** A Church Admin; some fields are theirs alone. */
  isPublisher: boolean;
  readOnly: boolean;
  readOnlyReason?: string;
  /** A read-only item that still has a preview (not a deleted one). */
  previewable?: boolean;
  pictures: LibraryPicture[];
  /** Page messages (saved, sent back), shown under the bar. */
  notice?: ReactNode;
}) {
  const [state, action, pending] = useActionState(saveContentAction, { ok: false, message: "", seq: 0, version } as ActionState);
  const [lang, setLang] = useState<Lang>(values.en.title || !values.ta.title ? "en" : "ta");
  const [titles, setTitles] = useState({ en: values.en.title, ta: values.ta.title });
  const [ready, setReady] = useState({ en: values.en.state, ta: values.ta.state });
  const text = (k: string) => (typeof values.detail[k] === "string" ? String(values.detail[k]) : "");
  const pictureField = PICTURE_FIELD[mod.type];
  const hasAlt = mod.type === "ARTICLE";
  const verse = mod.type === "VERSE";
  const [cover, setCover] = useState(pictureField ? text(pictureField) : "");
  const [added, setAdded] = useState<LibraryPicture[]>([]);
  const [alts, setAlts] = useState({ en: text("coverAltEn"), ta: text("coverAltTa") });
  const [slug, setSlug] = useState(values.slug);
  const [dirty, setDirty] = useState(false);
  const [ask, setAsk] = useState<"picture" | "submit" | "publish" | "leave" | null>(null);
  const [later, setLater] = useState(false);
  const [copied, setCopied] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const message = useRef<HTMLDivElement>(null);
  const saved = useRef("");
  const sent = useRef("");
  const sentTitles = useRef(titles);
  const goTo = useRef("");
  const ownAddress = useRef(Boolean(values.slug) || published || !SUGGEST_ADDRESS.has(mod.type));
  const router = useRouter();
  const [failed, setFailed] = useState<Record<string, string>>({});
  const errors = state.ok ? {} : failed;
  const itemId = state.id ?? id;
  const hasSettings = mod.slugAllowed || mod.supports.schedule || mod.supports.visibility || mod.supports.featured;
  const library = [...added.filter((a) => !pictures.some((p) => p.id === a.id)), ...pictures];

  useEffect(() => {
    // After the fields have taken over from the server's first version.
    const t = setTimeout(() => { if (form.current) saved.current = snapshot(form.current); });
    return () => clearTimeout(t);
  }, []);
  // Some fields (calendar, lists, text) change without an input event of their own: compare instead.
  const look = () => setTimeout(() => { if (form.current && saved.current) setDirty(snapshot(form.current) !== saved.current); });

  useEffect(() => {
    if (!state.seq) return;
    if (state.ok) {
      saved.current = sent.current;
      setDirty(form.current ? snapshot(form.current) !== sent.current : false);
      if (goTo.current) router.push(goTo.current);
    } else {
      goTo.current = "";
      const wrong = editorErrors(state.errors ?? {}, sentTitles.current);
      setFailed(wrong);
      const first = Object.keys(wrong).map(langOfError).find(Boolean);
      if (first) setLang(first);
    }
    message.current?.focus();
  }, [state, router]);

  useEffect(() => {
    if (!dirty) return;
    const unload = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank" || a.origin !== location.origin) return;
      if (a.pathname === location.pathname && a.hash) return;
      e.preventDefault();
      e.stopPropagation();
      goTo.current = a.pathname + a.search;
      setAsk("leave");
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", unload); document.removeEventListener("click", click, true); };
  }, [dirty]);

  const send = (intent: Intent) => {
    if (!form.current || pending) return;
    setAsk(null);
    setCopied(false);
    if (intent !== "leave") goTo.current = "";
    const fd = new FormData(form.current);
    fd.set("intent", intent);
    if (intent === "preview") fd.set("lang", lang);
    sent.current = snapshot(form.current);
    sentTitles.current = titles;
    // The next page follows from this save, so the browser's own warning is not needed.
    if (intent !== "save") setDirty(false);
    startTransition(() => action(fd));
  };

  const copy = async () => {
    const fd = new FormData(form.current!);
    const words = (l: Lang) => [...fd].filter(([k]) => langOfError(k) === l && !k.endsWith(".state")).map(([, v]) => String(v)).filter(Boolean).join("\n\n");
    await navigator.clipboard.writeText([words("en"), words("ta")].filter(Boolean).join("\n\n———\n\n")).then(() => setCopied(true), () => setCopied(false));
  };

  const other: Lang = lang === "en" ? "ta" : "en";
  const names = { en: "English", ta: "Tamil" };
  const otherNote = `${names[other]}: ${!titles[other] ? "not started" : ready[other] === "READY" ? "ready" : "still being written"}`;
  const shown = (["en", "ta"] as const).filter((l) => titles[l].trim());
  const n = Object.keys(errors).length;
  const picked = library.find((p) => p.id === cover);
  const askPublish = () => {
    // Both are Kuwait local times in the same form, so they compare as text.
    const from = String(new FormData(form.current!).get("publishAt") ?? "");
    setLater(from > utcToKuwaitLocal(new Date()));
    setAsk("publish");
  };
  const where = later ? "on the website at the time in Publish from" : "on the website";
  const main: Intent = canPublish ? "publish" : canSubmit ? "submit" : "save";

  return (
    <div className={styles.editor}>
      <div className={styles.bar}>
        <div className={styles.barState}>
          <Link href={`/admin/${mod.segment}`} className={styles.back}><Icon name="arrow-left" />{mod.label}</Link>
          {status}
          <span role="status" className={styles.saveState}>{readOnly ? "" : pending ? "Saving" : dirty ? "Changes not saved" : itemId ? "All changes saved" : `New ${mod.singular}`}</span>
        </div>
        {readOnly ? previewable ? <div className={styles.barActions}><ButtonLink href={`/admin/preview/${id}?lang=${lang}`} variant="secondary">Preview</ButtonLink></div> : null : (
          <div className={styles.barActions}>
            <Button variant="secondary" onClick={() => send("preview")} disabled={pending}>Preview</Button>
            <Button variant={main === "save" ? "primary" : "secondary"} onClick={() => send("save")} loading={pending} loadingLabel="Please wait">{published ? "Save changes" : "Save draft"}</Button>
            {main === "save" ? null : <Button onClick={() => (main === "publish" ? askPublish() : setAsk(main))} disabled={pending}>{main === "publish" ? "Publish" : "Send for review"}</Button>}
          </div>
        )}
      </div>

      <div ref={message} tabIndex={-1} className={styles.messages}>
        {state.seq && !state.ok ? (
          <Notice tone={state.conflict ? "warning" : "error"} title={state.conflict ? "Someone else saved this item after you opened it." : n ? `${n} ${n === 1 ? "field needs" : "fields need"} attention. Nothing was saved.` : "Not saved"}>
            {state.conflict ? <p>Reload to see their changes, then edit again. Copy your text first so you do not lose it.</p> : n ? (
              <ul>{Object.entries(errors).map(([k, v]) => <li key={k}><a href={`#${fid(k)}`} onClick={() => { const l = langOfError(k); if (l) setLang(l); }}>{v}</a></li>)}</ul>
            ) : <p>{state.message}</p>}
          </Notice>
        ) : state.seq && !dirty && !pending ? <Notice tone="success" title="Saved"><p>{published ? "The website shows your changes." : "Only staff can see it until it is published."}</p></Notice> : notice}
        {state.conflict ? (
          <div className={styles.buttons}>
            <Button onClick={copy}>{copied ? "Copied" : "Copy my text"}</Button>
            <Button variant="secondary" onClick={() => { setDirty(false); setTimeout(() => location.reload()); }}>Reload</Button>
          </div>
        ) : null}
        {readOnly && readOnlyReason ? <Notice tone="info" title="Read only"><p>{readOnlyReason}</p></Notice> : null}
      </div>

      <form ref={form} className={styles.form} noValidate onInput={look} onClick={look} onKeyUp={look} onSubmit={(e) => { e.preventDefault(); send("save"); }}>
        <input type="hidden" name="type" value={mod.type} />
        {itemId ? <input type="hidden" name="id" value={itemId} /> : null}
        {state.version ?? version ? <input type="hidden" name="version" value={state.version ?? version} /> : null}
        {pictureField ? <input type="hidden" name={`detail.${pictureField}`} value={cover} /> : null}
        <fieldset disabled={readOnly} className={styles.grid}>
          <legend className="ds-visually-hidden">Content</legend>
          <Surface className={styles.card}>
            <div className={styles.tabsRow}>
              <div role="tablist" aria-label="Language" className={styles.tabs}>
                {(["en", "ta"] as const).map((l) => (
                  <button
                    key={l} type="button" role="tab" id={`tab-${l}`} aria-controls={`panel-${l}`} aria-selected={lang === l} tabIndex={lang === l ? 0 : -1}
                    onClick={() => setLang(l)}
                    onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); setLang(other); document.getElementById(`tab-${other}`)?.focus(); } }}
                  >
                    {l === "en" ? "English" : <span lang="ta">தமிழ்</span>}
                  </button>
                ))}
              </div>
              <span className={styles.note}>{otherNote}</span>
            </div>

            {!pictureField ? null : cover ? (
              <div className={styles.cover}>
                {/* eslint-disable-next-line @next/next/no-img-element -- private, staff-only bytes */}
                <img src={staffPicture(cover)} alt={(hasAlt && alts[lang]) || picked?.label || ""} />
                {readOnly ? null : <Button variant="secondary" onClick={() => setAsk("picture")}>Change picture</Button>}
              </div>
            ) : (
              <div className={styles.noCover}><p>No picture. The website shows a church painting instead.</p>{readOnly ? null : <Button variant="secondary" onClick={() => setAsk("picture")}>Choose a picture</Button>}</div>
            )}

            {(["en", "ta"] as const).map((l) => {
              const v = values[l];
              const tag = l === "ta" ? "ta" : undefined;
              const alt = l === "en" ? "detail.coverAltEn" : "detail.coverAltTa";
              return (
                <div key={l} role="tabpanel" id={`panel-${l}`} aria-labelledby={`tab-${l}`} hidden={lang !== l} className={styles.panel}>
                  {!hasAlt ? null : cover ? <TextField id={fid(alt)} name={alt} lang={tag} label="Picture description" requirementText="Required" value={alts[l]} onChange={(e) => setAlts({ ...alts, [l]: e.target.value })} error={errors[alt]} maxLength={300} /> : <input type="hidden" name={alt} value={alts[l]} />}
                  <TextField
                    id={fid(`${l}.title`)} name={`${l}.title`} lang={tag} label={verse ? "Card label (staff only)" : "Title"} requirementText={l === "en" ? "Required" : "Required for Tamil"} hint={verse ? "Helps staff find the verse. Not shown on the card." : undefined} defaultValue={v.title} error={errors[`${l}.title`]} maxLength={200}
                    onChange={(e) => { setTitles({ ...titles, [l]: e.target.value }); if (l === "en" && !ownAddress.current) setSlug(addressFrom(e.target.value)); }}
                  />
                  {verse ? <LanguageFields type={mod.type} l={l} text={text} errors={errors} /> : null}
                  {mod.supports.summary ? <TextField multiline id={fid(`${l}.summary`)} name={`${l}.summary`} lang={tag} label="Summary" requirementText="Optional" hint={mod.type === "ARTICLE" ? "One or two sentences. Shown on the article card." : "One or two sentences for lists and previews."} defaultValue={v.summary} error={errors[`${l}.summary`]} maxLength={500} rows={3} /> : null}
                  {mod.supports.body ? <RichText id={fid(`${l}.bodyMd`)} name={`${l}.bodyMd`} label="Text" lang={tag} defaultValue={v.bodyMd} error={errors[`${l}.bodyMd`]} pictures={mod.type === "TESTIMONY" ? undefined : library} readOnly={readOnly} /> : null}
                  {verse ? null : <LanguageFields type={mod.type} l={l} text={text} errors={errors} />}
                  <ListboxField id={fid(`${l}.state`)} name={`${l}.state`} label={`${names[l]} is`} value={ready[l] === "READY" ? "READY" : "DRAFT"} onValueChange={(s) => setReady({ ...ready, [l]: s === "READY" ? "READY" : "DRAFT" })} options={[{ value: "DRAFT", label: "Still being written" }, { value: "READY", label: "Ready for review" }]} />
                  {mod.supports.seo ? <details className={styles.more}>
                    <summary>Search results</summary>
                    <div className={styles.panel}>
                      <TextField id={fid(`${l}.seoTitle`)} name={`${l}.seoTitle`} lang={tag} label="Title in search results" requirementText="Optional" hint="Leave empty to use the title." defaultValue={v.seoTitle} error={errors[`${l}.seoTitle`]} maxLength={120} />
                      <TextField multiline id={fid(`${l}.seoDescription`)} name={`${l}.seoDescription`} lang={tag} label="Description in search results" requirementText="Optional" hint="About 150 characters. Leave empty to use the summary." defaultValue={v.seoDescription} error={errors[`${l}.seoDescription`]} maxLength={320} rows={2} />
                    </div>
                  </details> : null}
                </div>
              );
            })}
          </Surface>

          <div className={styles.side}>
            <TypeDetails type={mod.type} text={text} detail={values.detail} errors={errors} isPublisher={isPublisher} />
            {hasSettings ? (
              <Surface className={styles.card}>
                <h2 className={styles.cardTitle}>Settings</h2>
                {mod.type === "ARTICLE" ? <TextField id={fid("detail.writer")} name="detail.writer" label="Writer" requirementText="Optional" defaultValue={text("writer")} error={errors["detail.writer"]} maxLength={120} /> : null}
                {mod.supports.schedule ? (
                  <>
                    <IsoDateField id={fid("publishAt")} name="publishAt" withTime label="Publish from" requirementText="Optional" hint="Kuwait time. Leave empty to show it as soon as it is published." defaultValue={values.publishAt} error={errors.publishAt} />
                    <IsoDateField id={fid("expiresAt")} name="expiresAt" withTime label="Take down" requirementText="Optional" hint="Kuwait time." defaultValue={values.expiresAt} error={errors.expiresAt} />
                  </>
                ) : null}
                {mod.slugAllowed ? <TextField id={fid("slug")} name="slug" label="Address" requirementText={mod.slugRequired ? "Required" : "Optional"} hint="The last part of the web address: small letters, numbers and hyphens, for example about-us." value={slug} onChange={(e) => { ownAddress.current = true; setSlug(e.target.value); }} error={errors.slug} autoComplete="off" spellCheck={false} /> : null}
                {mod.supports.visibility ? <ListboxField id={fid("visibility")} name="visibility" label="Visibility" hint="Unlisted pages work by their address but are left out of menus and the sitemap." defaultValue={values.visibility} options={[{ value: "PUBLIC", label: "Public" }, { value: "UNLISTED", label: "Unlisted" }]} /> : null}
                {mod.supports.featured ? <CheckboxField id={fid("featured")} name="featured" label={`Feature this ${mod.singular}`} hint="Featured items are listed first." defaultChecked={values.featured} /> : null}
              </Surface>
            ) : null}
          </div>
        </fieldset>
      </form>

      {pictureField ? <PicturePicker
        open={ask === "picture"} onClose={() => setAsk(null)} pictures={library} current={cover} removable
        onPick={(p) => {
          setCover(p?.id ?? "");
          if (p && !pictures.some((x) => x.id === p.id)) setAdded((a) => [p, ...a]);
          setAlts({ en: p?.altEn ?? "", ta: p?.altTa ?? "" });
          look();
        }}
      /> : null}
      <Dialog
        open={ask === "submit"} onClose={() => setAsk(null)} title="Send for review?" lead="Your changes are saved first. A Church Admin will read it and can publish it or send it back with a note. You can still open it while you wait."
        actions={<><Button onClick={() => send("submit")}>Send for review</Button><Button variant="secondary" onClick={() => setAsk(null)}>Keep editing</Button></>}
      />
      <Dialog
        open={ask === "publish"} onClose={() => setAsk(null)} title={`${later ? "Schedule" : "Publish"} this ${mod.singular}?`}
        lead={!shown.length ? `Add a ${verse ? "card label" : "title"} first. Nothing is published without one.` : `Your changes are saved first. ${verse ? "The verse joins the daily verses. Its text shows only in a translation whose permission is recorded." : shown.length === 2 ? `The ${mod.singular} appears ${where} in English and Tamil.` : `The ${mod.singular} appears ${where} in ${names[shown[0]!]} only, because the ${names[shown[0] === "en" ? "ta" : "en"]} version has no title yet.`}`}
        actions={<><Button onClick={() => send("publish")}>{later ? "Schedule" : "Publish"}</Button><Button variant="secondary" onClick={() => setAsk(null)}>Not yet</Button></>}
      />
      <Dialog
        open={ask === "leave"} onClose={() => { goTo.current = ""; setAsk(null); }} title="Leave without saving?" lead="Your last changes are not saved yet."
        actions={<><Button onClick={() => send("leave")}>Save and leave</Button><Button variant="secondary" onClick={() => { setAsk(null); setDirty(false); const to = goTo.current; setTimeout(() => router.push(to)); }}>Leave without saving</Button></>}
      />
    </div>
  );
}
