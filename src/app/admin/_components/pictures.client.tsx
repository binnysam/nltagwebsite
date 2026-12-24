"use client";

import { useEffect, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button, CheckboxField, ConfirmButton, Dialog, IconButton, Notice, TextField } from "@/design-system/components";
import { Icon } from "@/design-system/primitives";
import { cx } from "@/lib/cx";
import { deleteMediaAction, uploadMediaAction } from "../actions";
import styles from "./pictures.module.css";

/** One picture of the church's library, ready to show to staff. */
export interface LibraryPicture {
  id: string;
  /** Its description, English first. */
  label: string;
  altEn: string;
  altTa: string;
  /** "WebP · 182 KB" */
  about: string;
}

export const staffPicture = (id: string) => `/admin/media/${id}`;

const MAX_BYTES = 2 * 1024 * 1024; // same limit as the server (MEDIA_MAX_BYTES)
const KINDS: Record<string, string> = { "image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WebP" };
const size = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

/** Why a chosen file cannot be uploaded, in words, or null. The server checks the bytes again. */
export function fileProblem(file: { type: string; size: number }): string | null {
  if (!(file.type in KINDS)) return "This is not a picture. Use JPEG, PNG or WebP.";
  if (file.size > MAX_BYTES) return `Too large: ${size(file.size)}. The limit is 2 MB.`;
  if (file.size === 0) return "This file is empty.";
  return null;
}

interface Chosen {
  key: string;
  file: File;
  name: string;
  /** Local address for the small picture; null when the file is not a picture. */
  url: string | null;
  problem: string | null;
  altEn: string;
  altTa: string;
  state: "ready" | "waiting" | "uploading" | "done" | "failed";
}

let counter = 0;
const choose = (file: File): Chosen => ({
  key: `f${counter++}`, file, name: file.name.replace(/\.(jpe?g|png|webp)$/i, ""), url: file.type in KINDS ? URL.createObjectURL(file) : null,
  problem: fileProblem(file), altEn: "", altTa: "", state: "ready",
});

/**
 * Upload pictures: choose or drop files, describe each one and confirm permission, then upload.
 * Nothing leaves the computer before the description and permission are given.
 */
export function UploadDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: (added: LibraryPicture[]) => void }) {
  const [files, setFiles] = useState<Chosen[]>([]);
  const [step, setStep] = useState<"choose" | "upload" | number>("choose");
  const [over, setOver] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const input = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const urls = useRef(new Set<string>());
  const router = useRouter();
  const good = files.filter((f) => !f.problem);
  const busy = files.some((f) => f.state === "uploading" || f.state === "waiting");

  useEffect(() => {
    const made = urls.current;
    return () => made.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const add = (list: FileList | null) => {
    const next = [...(list ?? [])].map(choose);
    next.forEach((f) => f.url && urls.current.add(f.url));
    setFiles((now) => [...now, ...next]);
  };
  const remove = (key: string) => setFiles((now) => now.filter((f) => f.key !== key));
  const patch = (key: string, change: Partial<Chosen>) => setFiles((now) => now.map((f) => (f.key === key ? { ...f, ...change } : f)));
  const close = () => {
    if (busy) return;
    setFiles([]);
    setStep("choose");
    setErrors({});
    onClose();
  };
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    add(e.dataTransfer.files);
  };

  const upload = async (list: Chosen[]) => {
    setStep("upload");
    setFiles((now) => now.map((f) => (list.some((l) => l.key === f.key) ? { ...f, state: "waiting", problem: null } : f)));
    const added: LibraryPicture[] = [];
    let failed = false;
    // One after the other: a phone connection is not split between pictures, and the order is kept.
    for (const f of list) {
      patch(f.key, { state: "uploading" });
      const fd = new FormData();
      fd.set("file", f.file);
      fd.set("altEn", f.altEn);
      fd.set("altTa", f.altTa);
      fd.set("permission", "on");
      const r = await uploadMediaAction({ ok: false, message: "", seq: 0 }, fd).catch(() => ({ ok: false, message: "The connection was lost. Try again.", id: undefined }));
      if (r.ok && r.id) {
        patch(f.key, { state: "done" });
        added.push({ id: r.id, label: f.altEn || f.altTa, altEn: f.altEn, altTa: f.altTa, about: `${KINDS[f.file.type]} · ${size(f.file.size)}` });
      } else {
        failed = true;
        patch(f.key, { state: "failed", problem: r.message });
      }
    }
    if (added.length) {
      onDone(added);
      router.refresh();
    }
    if (!failed) {
      setFiles([]);
      setStep("choose");
      onClose();
    }
  };

  const describe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // The dialog also lives inside the article editor's page: its events are its own.
    e.stopPropagation();
    if (typeof step !== "number") return;
    const f = good[step]!;
    const fd = new FormData(e.currentTarget);
    const altEn = String(fd.get("altEn") ?? "").trim();
    const altTa = String(fd.get("altTa") ?? "").trim();
    const wrong: Record<string, string> = {};
    if (!altEn) wrong.altEn = "Describe the picture in English.";
    if (!altTa) wrong.altTa = "Describe the picture in Tamil.";
    if (/<[a-z!/?]/i.test(altEn)) wrong.altEn = "HTML is not allowed in descriptions.";
    if (/<[a-z!/?]/i.test(altTa)) wrong.altTa = "HTML is not allowed in descriptions.";
    if (!fd.get("permission")) wrong.permission = "Tick this only if the church may use the picture.";
    setErrors(wrong);
    if (Object.keys(wrong).length) {
      const first = Object.keys(wrong)[0]!;
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
      return;
    }
    const list = good.map((g) => (g.key === f.key ? { ...g, altEn, altTa } : g));
    patch(f.key, { altEn, altTa });
    if (step + 1 < list.length) setStep(step + 1);
    else void upload(list);
  };

  if (typeof step === "number" && good[step]) {
    const f = good[step];
    return (
      <Dialog open={open} onClose={close} title="Describe the picture" lead="People using screen readers hear this instead of seeing it." wide>
        <form key={f.key} ref={form} onSubmit={describe} className={styles.describe} noValidate>
          <div className={styles.subject}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a file on this computer */}
            <img src={f.url!} alt="" className={styles.subjectPicture} />
            <p className={styles.words}><strong>{f.name}</strong><span>{KINDS[f.file.type]} · {size(f.file.size)}</span>{good.length > 1 ? <span>Picture {step + 1} of {good.length}</span> : null}</p>
          </div>
          <TextField id="up-alt-en" name="altEn" label="Description (English)" requirementText="Required" hint="What the picture shows." defaultValue={f.altEn} error={errors.altEn} maxLength={300} autoFocus />
          <TextField id="up-alt-ta" name="altTa" lang="ta" label="Description (Tamil)" requirementText="Required" defaultValue={f.altTa} error={errors.altTa} maxLength={300} />
          <CheckboxField id="up-permission" name="permission" label="The church has permission to use this picture." error={errors.permission} />
          <div className={styles.buttons}>
            <Button type="submit">{step + 1 < good.length ? "Next picture" : "Add to library"}</Button>
            <Button variant="secondary" onClick={() => (step > 0 ? setStep(step - 1) : setStep("choose"))}>Back</Button>
          </div>
        </form>
      </Dialog>
    );
  }

  const done = files.filter((f) => f.state === "done").length;
  const total = files.filter((f) => f.state !== "ready").length;
  const failed = files.filter((f) => f.state === "failed");
  return (
    <Dialog
      open={open} onClose={close} title="Upload pictures" wide
      lead="JPEG, PNG or WebP, up to 2 MB each. Only upload pictures the church has permission to use."
      actions={
        step === "upload" ? (
          <>
            {busy ? <Button loading loadingLabel="Please wait">{`Uploading ${Math.min(done + 1, total)} of ${total}`}</Button> : <Button onClick={() => void upload(failed)}>Try again</Button>}
            {busy ? null : <Button variant="secondary" onClick={close}>Close</Button>}
          </>
        ) : (
          <>
            {files.length ? <Button disabled={!good.length} onClick={() => setStep(0)}>{`Continue with ${good.length}`}</Button> : null}
            {files.some((f) => f.problem) ? <Button variant="secondary" onClick={() => { setFiles([]); input.current?.click(); }}>Choose again</Button> : <Button variant="secondary" onClick={close}>Cancel</Button>}
          </>
        )
      }
    >
      {step === "choose" ? (
        <div className={cx(styles.drop, over && styles.over, files.length > 0 && styles.dropSmall)} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
          {files.length ? null : <Icon name="upload" />}
          <p>{files.length ? "Drop more pictures here" : "Drop pictures here"}</p>
          <Button variant={files.length ? "secondary" : "primary"} onClick={() => input.current?.click()}>Choose files</Button>
          <input ref={input} type="file" multiple accept={Object.keys(KINDS).join(",")} aria-label="Pictures" tabIndex={-1} className="ds-visually-hidden" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </div>
      ) : (
        <div className={styles.progress} role="progressbar" aria-label="Upload" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}><span style={{ inlineSize: `${(done / Math.max(1, total)) * 100}%` }} /></div>
      )}
      {files.length ? (
        <ul className={styles.files} role="list" aria-label="Chosen files">
          {files.filter((f) => step === "choose" || f.state !== "ready").map((f) => (
            <li key={f.key}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a file on this computer */}
              {f.url && (f.state === "failed" || !f.problem) ? <img src={f.url} alt="" className={styles.filePicture} /> : <span className={styles.filePicture}><Icon name="list" /></span>}
              <p className={styles.words}>
                <strong>{f.name}</strong>
                <span className={f.problem ? styles.bad : f.state === "ready" || f.state === "done" ? styles.good : undefined} role={f.problem ? "alert" : undefined}>
                  {f.problem ?? { ready: "Ready", waiting: "Waiting", uploading: "Uploading", done: "Added", failed: "" }[f.state]}
                </span>
              </p>
              {step === "choose" ? <IconButton variant="secondary" className={styles.quiet} label={`Remove ${f.name}`} icon={<Icon name="close" />} onClick={() => remove(f.key)} /> : f.state === "done" ? <Icon name="check" /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </Dialog>
  );
}

function useSearch(pictures: LibraryPicture[]) {
  const [q, setQ] = useState("");
  const words = q.normalize("NFC").trim().toLowerCase();
  return { q, setQ, shown: words ? pictures.filter((p) => `${p.altEn} ${p.altTa} ${p.label}`.toLowerCase().includes(words)) : pictures };
}

function SearchBox({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className={styles.search}>
      <Icon name="search" />
      <TextField id={id} type="search" label="Search pictures" labelHidden placeholder="Search pictures" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/** The media page: search, picture grid, upload and (Church Admin) delete. */
export function MediaLibrary({ head, pictures, canUpload, canDelete }: { head: ReactNode; pictures: LibraryPicture[]; canUpload: boolean; canDelete: boolean }) {
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(0);
  const { q, setQ, shown } = useSearch(pictures);
  return (
    <>
      <div className={styles.head}>{head}{canUpload ? <Button onClick={() => setOpen(true)}>Upload pictures</Button> : null}</div>
      <div role="status">{added ? <div className={styles.notice}><Notice tone="success" title={added === 1 ? "1 picture added" : `${added} pictures added`}><p>You can use them in articles, sermons, music and ministries.</p></Notice></div> : null}</div>
      {pictures.length ? (
        <>
          <div className={styles.tools}>
            <SearchBox id="media-q" value={q} onChange={setQ} />
            <p className={styles.count} role="status">{shown.length === 1 ? "1 picture" : `${shown.length} pictures`}</p>
          </div>
          {shown.length ? (
            <ul className={styles.grid} role="list" aria-label="Pictures">
              {shown.map((p) => (
                <li key={p.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- private, staff-only bytes; no public optimisation */}
                  <img src={staffPicture(p.id)} alt="" className={styles.picture} loading="lazy" />
                  <div className={styles.caption}>
                    <p className={styles.words}><strong lang={p.altEn ? undefined : "ta"}>{p.label}</strong><span>{p.about}</span></p>
                    {canDelete ? (
                      <form action={deleteMediaAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <ConfirmButton label="Delete" compact variant="tertiary" danger cancelLabel="Keep it" title="Delete this picture?" message={<p>“{p.label}”. Articles, sermons, songs and ministries that use it will no longer show it. This cannot be undone.</p>} confirmLabel="Delete" />
                      </form>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className={styles.none}>No picture matches “{q.trim()}”.</p>}
        </>
      ) : (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}><Icon name="image" /></span>
          <h2>No pictures yet</h2>
          <p>Add pictures for articles, sermons and ministries.</p>
          {canUpload ? <Button variant="secondary" onClick={() => setOpen(true)}>Upload the first picture</Button> : null}
        </div>
      )}
      <UploadDialog open={open} onClose={() => setOpen(false)} onDone={(list) => setAdded(list.length)} />
    </>
  );
}

/** Choose one library picture, or upload a new one. */
export function PicturePicker({ open, onClose, pictures, current, onPick, removable }: {
  open: boolean; onClose: () => void; pictures: LibraryPicture[]; current?: string; onPick: (p: LibraryPicture | null) => void; removable?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const { q, setQ, shown } = useSearch(pictures);
  return (
    <>
      <Dialog
        open={open && !uploading} onClose={onClose} title="Choose a picture" wide
        actions={<><Button variant="secondary" onClick={() => setUploading(true)}>Upload a new picture</Button>{removable && current ? <Button variant="tertiary" onClick={() => { onPick(null); onClose(); }}>Use no picture</Button> : null}</>}
      >
        {pictures.length ? <SearchBox id="pick-q" value={q} onChange={setQ} /> : <p>No pictures yet. Upload the first one.</p>}
        <ul className={cx(styles.grid, styles.pick)} role="list">
          {shown.map((p) => (
            <li key={p.id}>
              <button type="button" className={styles.choice} aria-pressed={p.id === current} onClick={() => { onPick(p); onClose(); }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- private, staff-only bytes */}
                <img src={staffPicture(p.id)} alt="" className={styles.picture} loading="lazy" />
                <span lang={p.altEn ? undefined : "ta"}>{p.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </Dialog>
      <UploadDialog open={open && uploading} onClose={() => setUploading(false)} onDone={(list) => { setUploading(false); onPick(list[0]!); onClose(); }} />
    </>
  );
}
