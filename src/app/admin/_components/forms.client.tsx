"use client";

import { useActionState } from "react";
import { Button, CheckboxField, ConfirmButton, IsoDateField, Notice, ListboxField, TextField } from "@/design-system/components";
import { grantRoleAction, importVersesAction, publishDraftVersesAction, scheduleVerseAction, translationPermissionAction, uploadMediaAction, versePictureAction } from "../actions";
import type { ActionState } from "../_lib/staff";
import styles from "../admin.module.css";
import { keepValues } from "./keep-values";

const initial: ActionState = { ok: false, message: "", seq: 0 };

function Result({ state }: { state: ActionState }) {
  if (!state.seq) return null;
  return <Notice tone={state.ok ? "success" : "error"} title={state.ok ? "Done" : "Not saved"}><p>{state.message}</p></Notice>;
}

export interface TranslationRow {
  id: "bsi-ta" | "nkjv-en";
  name: string;
  publisher: string;
  creditLine: string;
  permissionReference: string;
  verified: boolean;
  downloadsAllowed: boolean;
}

export function TranslationPermissionForm({ t, canEdit }: { t: TranslationRow; canEdit: boolean }) {
  const [state, action, pending] = useActionState(translationPermissionAction, initial);
  return (
    <form onSubmit={keepValues(action)} className={styles.card}>
      <input type="hidden" name="translationId" value={t.id} />
      <fieldset className={styles.fieldset} disabled={!canEdit}>
        <legend className={styles.legend}>{t.name}</legend>
        <p className={styles.meta}>Publisher: {t.publisher}</p>
        <TextField id={`${t.id}-credit`} name="creditLine" label="Exact credit line" hint="As required by the publisher's permission terms." defaultValue={t.creditLine} error={state.errors?.creditLine} />
        <TextField id={`${t.id}-ref`} name="permissionReference" label="Where the permission is documented" hint="For example a letter or email reference. No personal details." defaultValue={t.permissionReference} error={state.errors?.permissionReference} />
        <CheckboxField id={`${t.id}-verified`} name="verified" label="Publishing permission verified" defaultChecked={t.verified} hint="Until this is ticked, verse text in this translation is never shown on the website." />
        <CheckboxField id={`${t.id}-dl`} name="downloadsAllowed" label="Verse-card downloads allowed" defaultChecked={t.downloadsAllowed} hint="Only takes effect when permission is verified." />
      </fieldset>
      <Result state={state} />
      {canEdit ? <div><Button type="submit" variant="secondary" loading={pending} loadingLabel="Saving">Save permission</Button></div> : null}
    </form>
  );
}

export function ImportVersesForm() {
  const [state, action, pending] = useActionState(importVersesAction, initial);
  return (
    <form action={action} className={styles.card}>
      <TextField id="worksheet" name="worksheet" type="file" label="Verse worksheet" hint="The filled Markdown table (.md): references and text in Tamil and English." accept=".md,text/markdown,text/plain" required error={state.errors?.worksheet} />
      <Result state={state} />
      <div><Button type="submit" variant="secondary" loading={pending} loadingLabel="Importing">Import as drafts</Button></div>
    </form>
  );
}

export function PublishDraftVersesForm({ drafts, hiddenText }: { drafts: number; hiddenText: string }) {
  const [state, action, pending] = useActionState(publishDraftVersesAction, initial);
  return (
    <form action={action} className={styles.card}>
      <p>{drafts ? `${drafts} draft ${drafts === 1 ? "verse" : "verses"}.` : "No draft verses."}{drafts && hiddenText ? ` ${hiddenText}` : ""}</p>
      <Result state={state} />
      {drafts ? (
        <div>
          {pending ? (
            <Button variant="secondary" loading loadingLabel="Publishing">Publish all draft verses</Button>
          ) : (
            <ConfirmButton label="Publish all draft verses" title={`Publish ${drafts} draft ${drafts === 1 ? "verse" : "verses"}?`} message={<p>They appear on the website straight away and join the daily selection. Each can be unpublished later, one at a time.</p>} confirmLabel="Publish all" />
          )}
        </div>
      ) : null}
    </form>
  );
}

export function ScheduleVerseForm({ verses, defaultDate }: { verses: { id: string; label: string }[]; defaultDate: string }) {
  const [state, action, pending] = useActionState(scheduleVerseAction, initial);
  return (
    <form onSubmit={keepValues(action)} className={styles.card}>
      <div className={styles.fieldGrid}>
        <IsoDateField id="dateKey" name="dateKey" label="Date (Kuwait)" defaultValue={defaultDate} required error={state.errors?.dateKey} />
        <ListboxField id="itemId" name="itemId" label="Verse" search={{ label: "Search the list", none: "No match" }} options={[{ value: "", label: "Automatic (daily selection)" }, ...verses.map((v) => ({ value: v.id, label: v.label }))]} />
      </div>
      <Result state={state} />
      <div><Button type="submit" variant="secondary" loading={pending} loadingLabel="Saving">Save schedule</Button></div>
    </form>
  );
}

export function MediaUploadForm() {
  const [state, action, pending] = useActionState(uploadMediaAction, initial);
  return (
    <form action={action} className={styles.card} key={state.ok ? state.seq : "form"}>
      <TextField id="file" name="file" type="file" label="Image" hint="JPEG, PNG or WebP, up to 2 MB. Only upload images the church has permission to use." accept="image/jpeg,image/png,image/webp" required error={state.errors?.file} />
      <div className={styles.fieldGrid}>
        <TextField id="altEn" name="altEn" label="Description (English)" hint="What the image shows, for people using screen readers." maxLength={300} />
        <TextField id="altTa" name="altTa" label="Description (Tamil)" lang="ta" maxLength={300} />
      </div>
      <Result state={state} />
      <div><Button type="submit" loading={pending} loadingLabel="Uploading">Upload image</Button></div>
    </form>
  );
}

export function VersePictureForm() {
  const [state, action, pending] = useActionState(versePictureAction, initial);
  return (
    <form action={action} className={styles.card} key={state.ok ? state.seq : "form"}>
      <TextField id="verse-file" name="file" type="file" label="New picture" hint="JPEG, PNG or WebP, up to 2 MB. A wide picture fits best; square and tall ones are shown whole. From the artwork library, use the file in the export folder." accept="image/jpeg,image/png,image/webp" error={state.errors?.file} />
      <Result state={state} />
      <div className={styles.filters}>
        <Button type="submit" loading={pending} loadingLabel="Uploading">Use this picture</Button>
        <Button type="submit" variant="secondary" name="intent" value="reset">Use the default picture</Button>
      </div>
    </form>
  );
}

export function GrantRoleForm({ prayerTeam = false, membershipTeam = false }: { prayerTeam?: boolean; membershipTeam?: boolean } = {}) {
  const [state, action, pending] = useActionState(grantRoleAction, initial);
  return (
    <form onSubmit={keepValues(action)} className={styles.card}>
      <div className={styles.fieldGrid}>
        <TextField id="email" name="email" type="email" label="Email of a verified account" autoComplete="off" required error={state.errors?.email} />
        <ListboxField id="role" name="role" label="Role" options={[{ value: "CONTENT_EDITOR", label: "Content Editor" }, ...(prayerTeam ? [{ value: "PRAYER_TEAM", label: "Prayer Team" }] : []), ...(membershipTeam ? [{ value: "MEMBERSHIP_TEAM", label: "Membership Team" }] : []), { value: "CHURCH_ADMIN", label: "Church Admin" }]} />
      </div>
      <Result state={state} />
      <div><Button type="submit" loading={pending} loadingLabel="Saving">Grant role</Button></div>
    </form>
  );
}
