"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { Button, CheckboxField, Dialog, IsoDateField, ListboxField, Notice, TextField } from "@/design-system/components";
import { Icon, Surface } from "@/design-system/primitives";
import { saveContentAction } from "../actions";
import type { ActionState } from "../_lib/staff";
import type { FormValues } from "./ContentForm.client";
import { PicturePicker, staffPicture, type LibraryPicture } from "./pictures.client";
import { RichText } from "./RichText.client";
import styles from "./article-editor.module.css";

type Lang = "en" | "ta";
type Intent = "save" | "leave" | "preview" | "submit" | "publish";
const fid = (name: string) => `f-${name.replace(/\./g, "-")}`;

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
 * Article editor: English and Tamil in tabs, cover picture, formatted text and the settings beside
 * them. It posts the same fields as every other content form; every rule is checked on the server.
 */
export function ArticleEditor({
  id, version, values, status, published, canSubmit, canPublish, readOnly, readOnlyReason, pictures, notice,
}: {
  id?: string;
  version?: number;
  values: FormValues;
  /** The item's status pill. */
  status: ReactNode;
  published: boolean;
  canSubmit: boolean;
  canPublish: boolean;
  readOnly: boolean;
  readOnlyReason?: string;
  pictures: LibraryPicture[];
  /** Page messages (saved, sent back), shown under the bar. */
  notice?: ReactNode;
}) {
  const [state, action, pending] = useActionState(saveContentAction, { ok: false, message: "", seq: 0, version } as ActionState);
  const [lang, setLang] = useState<Lang>(values.en.title || !values.ta.title ? "en" : "ta");
  const [titles, setTitles] = useState({ en: values.en.title, ta: values.ta.title });
  const [ready, setReady] = useState({ en: values.en.state, ta: values.ta.state });
  const text = (k: string) => (typeof values.detail[k] === "string" ? String(values.detail[k]) : "");
  const [cover, setCover] = useState(text("coverAssetId"));
  const [added, setAdded] = useState<LibraryPicture[]>([]);
  const [alts, setAlts] = useState({ en: text("coverAltEn"), ta: text("coverAltTa") });
  const [slug, setSlug] = useState(values.slug);
  const [dirty, setDirty] = useState(false);
  const [ask, setAsk] = useState<"picture" | "submit" | "publish" | "leave" | null>(null);
  const [copied, setCopied] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const message = useRef<HTMLDivElement>(null);
  const saved = useRef("");
  const sent = useRef("");
  const sentTitles = useRef(titles);
  const goTo = useRef("");
  const ownAddress = useRef(Boolean(values.slug));
  const router = useRouter();
  const [failed, setFailed] = useState<Record<string, string>>({});
  const errors = state.ok ? {} : failed;
  const itemId = state.id ?? id;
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
    sent.current = snapshot(form.current);
    sentTitles.current = titles;
    // The next page follows from this save, so the browser's own warning is not needed.
    if (intent !== "save") setDirty(false);
    startTransition(() => action(fd));
  };

  const copy = async () => {
    const fd = new FormData(form.current!);
    const words = (l: Lang) => [fd.get(`${l}.title`), fd.get(`${l}.summary`), fd.get(`${l}.bodyMd`)].map(String).filter(Boolean).join("\n\n");
    await navigator.clipboard.writeText([words("en"), words("ta")].filter(Boolean).join("\n\n———\n\n")).then(() => setCopied(true), () => setCopied(false));
  };

  const other: Lang = lang === "en" ? "ta" : "en";
  const names = { en: "English", ta: "Tamil" };
  const otherNote = `${names[other]}: ${!titles[other] ? "not started" : ready[other] === "READY" ? "ready" : "still being written"}`;
  const shown = (["en", "ta"] as const).filter((l) => titles[l].trim());
  const n = Object.keys(errors).length;
  const picked = library.find((p) => p.id === cover);
  const main: Intent = canPublish ? "publish" : canSubmit ? "submit" : "save";

  return (
    <div className={styles.editor}>
      <div className={styles.bar}>
        <div className={styles.barState}>
          <Link href="/admin/articles" className={styles.back}><Icon name="arrow-left" />Articles</Link>
          {status}
          <span role="status" className={styles.saveState}>{readOnly ? "" : pending ? "Saving" : dirty ? "Changes not saved" : itemId ? "All changes saved" : "New article"}</span>
        </div>
        {readOnly ? null : (
          <div className={styles.barActions}>
            <Button variant="secondary" onClick={() => send("preview")} disabled={pending}>Preview</Button>
            <Button variant={main === "save" ? "primary" : "secondary"} onClick={() => send("save")} loading={pending} loadingLabel="Please wait">{published ? "Save changes" : "Save draft"}</Button>
            {main === "save" ? null : <Button onClick={() => setAsk(main)} disabled={pending}>{main === "publish" ? "Publish" : "Send for review"}</Button>}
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
        <input type="hidden" name="type" value="ARTICLE" />
        {itemId ? <input type="hidden" name="id" value={itemId} /> : null}
        {state.version ?? version ? <input type="hidden" name="version" value={state.version ?? version} /> : null}
        <input type="hidden" name="detail.coverAssetId" value={cover} />
        <fieldset disabled={readOnly} className={styles.grid}>
          <legend className="ds-visually-hidden">Article</legend>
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

            {cover ? (
              <div className={styles.cover}>
                {/* eslint-disable-next-line @next/next/no-img-element -- private, staff-only bytes */}
                <img src={staffPicture(cover)} alt={alts[lang] || picked?.label || ""} />
                {readOnly ? null : <Button variant="secondary" onClick={() => setAsk("picture")}>Change picture</Button>}
              </div>
            ) : (
              <div className={styles.noCover}><p>No cover picture. The website shows a church painting instead.</p>{readOnly ? null : <Button variant="secondary" onClick={() => setAsk("picture")}>Choose a picture</Button>}</div>
            )}

            {(["en", "ta"] as const).map((l) => {
              const v = values[l];
              const tag = l === "ta" ? "ta" : undefined;
              const alt = l === "en" ? "detail.coverAltEn" : "detail.coverAltTa";
              const topic = l === "en" ? "detail.topicEn" : "detail.topicTa";
              return (
                <div key={l} role="tabpanel" id={`panel-${l}`} aria-labelledby={`tab-${l}`} hidden={lang !== l} className={styles.panel}>
                  {cover ? <TextField id={fid(alt)} name={alt} lang={tag} label="Picture description" requirementText="Required" value={alts[l]} onChange={(e) => setAlts({ ...alts, [l]: e.target.value })} error={errors[alt]} maxLength={300} /> : <input type="hidden" name={alt} value={alts[l]} />}
                  <TextField
                    id={fid(`${l}.title`)} name={`${l}.title`} lang={tag} label="Title" requirementText={l === "en" ? "Required" : "Required for Tamil"} defaultValue={v.title} error={errors[`${l}.title`]} maxLength={200}
                    onChange={(e) => { setTitles({ ...titles, [l]: e.target.value }); if (l === "en" && !ownAddress.current) setSlug(addressFrom(e.target.value)); }}
                  />
                  <TextField multiline id={fid(`${l}.summary`)} name={`${l}.summary`} lang={tag} label="Summary" requirementText="Optional" hint="One or two sentences. Shown on the article card." defaultValue={v.summary} error={errors[`${l}.summary`]} maxLength={500} rows={3} />
                  <RichText id={fid(`${l}.bodyMd`)} name={`${l}.bodyMd`} label="Text" lang={tag} defaultValue={v.bodyMd} error={errors[`${l}.bodyMd`]} pictures={library} readOnly={readOnly} />
                  <TextField id={fid(topic)} name={topic} lang={tag} label="Topic" requirementText="Optional" hint="One or two words above the title, for example Our history." defaultValue={text(topic.slice(7))} error={errors[topic]} maxLength={80} />
                  <ListboxField id={fid(`${l}.state`)} name={`${l}.state`} label={`${names[l]} is`} value={ready[l] === "READY" ? "READY" : "DRAFT"} onValueChange={(s) => setReady({ ...ready, [l]: s === "READY" ? "READY" : "DRAFT" })} options={[{ value: "DRAFT", label: "Still being written" }, { value: "READY", label: "Ready for review" }]} />
                  <details className={styles.more}>
                    <summary>Search results</summary>
                    <div className={styles.panel}>
                      <TextField id={fid(`${l}.seoTitle`)} name={`${l}.seoTitle`} lang={tag} label="Title in search results" requirementText="Optional" hint="Leave empty to use the article title." defaultValue={v.seoTitle} error={errors[`${l}.seoTitle`]} maxLength={120} />
                      <TextField multiline id={fid(`${l}.seoDescription`)} name={`${l}.seoDescription`} lang={tag} label="Description in search results" requirementText="Optional" hint="About 150 characters. Leave empty to use the summary." defaultValue={v.seoDescription} error={errors[`${l}.seoDescription`]} maxLength={320} rows={2} />
                    </div>
                  </details>
                </div>
              );
            })}
          </Surface>

          <Surface className={styles.card}>
            <h2 className={styles.cardTitle}>Settings</h2>
            <TextField id={fid("detail.writer")} name="detail.writer" label="Writer" requirementText="Optional" defaultValue={text("writer")} error={errors["detail.writer"]} maxLength={120} />
            <IsoDateField id={fid("publishAt")} name="publishAt" withTime label="Publish from" requirementText="Optional" hint="Kuwait time. Leave empty to show it as soon as it is published." defaultValue={values.publishAt} error={errors.publishAt} />
            <IsoDateField id={fid("expiresAt")} name="expiresAt" withTime label="Take down" requirementText="Optional" hint="Kuwait time." defaultValue={values.expiresAt} error={errors.expiresAt} />
            <TextField id={fid("slug")} name="slug" label="Address" requirementText="Optional" hint="The last part of the web address." value={slug} onChange={(e) => { ownAddress.current = true; setSlug(e.target.value); }} error={errors.slug} autoComplete="off" spellCheck={false} />
            <CheckboxField id={fid("featured")} name="featured" label="Feature this article" defaultChecked={values.featured} />
          </Surface>
        </fieldset>
      </form>

      <PicturePicker
        open={ask === "picture"} onClose={() => setAsk(null)} pictures={library} current={cover} removable
        onPick={(p) => {
          setCover(p?.id ?? "");
          if (p && !pictures.some((x) => x.id === p.id)) setAdded((a) => [p, ...a]);
          setAlts({ en: p?.altEn ?? "", ta: p?.altTa ?? "" });
          look();
        }}
      />
      <Dialog
        open={ask === "submit"} onClose={() => setAsk(null)} title="Send for review?" lead="Your changes are saved first. A Church Admin will read the article and can publish it or send it back with a note. You can still open it while you wait."
        actions={<><Button onClick={() => send("submit")}>Send for review</Button><Button variant="secondary" onClick={() => setAsk(null)}>Keep editing</Button></>}
      />
      <Dialog
        open={ask === "publish"} onClose={() => setAsk(null)} title="Publish this article?"
        lead={shown.length === 2 ? "Your changes are saved first. The article appears on the website in English and Tamil." : shown.length === 1 ? `Your changes are saved first. The article appears on the website in ${names[shown[0]!]} only, because the ${names[shown[0] === "en" ? "ta" : "en"]} version has no title yet.` : "Add a title first. Nothing is published without one."}
        actions={<><Button onClick={() => send("publish")}>Publish</Button><Button variant="secondary" onClick={() => setAsk(null)}>Not yet</Button></>}
      />
      <Dialog
        open={ask === "leave"} onClose={() => { goTo.current = ""; setAsk(null); }} title="Leave without saving?" lead="Your last changes are not saved yet."
        actions={<><Button onClick={() => send("leave")}>Save and leave</Button><Button variant="secondary" onClick={() => { setAsk(null); setDirty(false); const to = goTo.current; setTimeout(() => router.push(to)); }}>Leave without saving</Button></>}
      />
    </div>
  );
}
