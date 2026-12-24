"use client";

import type { ReactNode } from "react";
import { CheckboxField, IsoDateField, ListboxField, Notice, TextField } from "@/design-system/components";
import { Surface } from "@/design-system/primitives";
import styles from "./content-editor.module.css";

export const fid = (name: string) => `f-${name.replace(/\./g, "-")}`;

/** What the fields of one content type need: the stored values and the messages from the server. */
export interface FieldProps {
  type: string;
  text: (k: string) => string;
  detail: Record<string, string | boolean>;
  errors: Record<string, string>;
  isPublisher: boolean;
}

/** Field that holds the item's main picture, for the types that have one. */
export const PICTURE_FIELD: Record<string, string> = { ARTICLE: "coverAssetId", SONG: "coverAssetId", SERMON: "thumbnailAssetId", MINISTRY: "imageAssetId" };

const VIDEO_HINT = "A https:// link to the church's own video (YouTube). The video is linked, never downloaded or re-hosted.";

/** Fields one type has in each language, before (verse) or after (article, song) the shared ones. */
export function LanguageFields({ type, l, text, errors }: Pick<FieldProps, "type" | "text" | "errors"> & { l: "en" | "ta" }) {
  const lang = l === "ta" ? "ta" : undefined;
  const key = (k: string) => `${k}${l === "ta" ? "Ta" : "En"}`;
  const field = (k: string) => ({ id: fid(`detail.${key(k)}`), name: `detail.${key(k)}`, lang, defaultValue: text(key(k)), error: errors[`detail.${key(k)}`] }) as const;
  switch (type) {
    case "ARTICLE":
      return <TextField {...field("topic")} label="Topic" requirementText="Optional" hint="One or two words above the title, for example Our history." maxLength={80} />;
    case "SONG":
      return <TextField {...field("singer")} label="Singer" requirementText="Optional" maxLength={200} />;
    case "VERSE": {
      const edition = l === "ta" ? "BSI" : "NKJV";
      return (
        <>
          <TextField {...field("reference")} label={`Reference (${edition})`} maxLength={120} />
          <TextField multiline {...field("text")} label={`Verse text (${edition})`} rows={4} maxLength={2000} />
        </>
      );
    }
    default:
      return null;
  }
}

/** Card with the details only one type has, above the settings. */
export function TypeDetails({ type, text, detail, errors, isPublisher }: FieldProps) {
  const field = (k: string) => ({ id: fid(`detail.${k}`), name: `detail.${k}`, defaultValue: text(k), error: errors[`detail.${k}`] });
  const card = (title: string, children: ReactNode) => (
    <Surface className={styles.card}>
      <h2 className={styles.cardTitle}>{title}</h2>
      {children}
    </Surface>
  );
  switch (type) {
    case "EVENT":
      return card("Date, time and place", (
        <>
          <IsoDateField {...field("startsAt")} withTime label="Starts" requirementText="Required" hint="Kuwait time." />
          <IsoDateField {...field("endsAt")} withTime label="Ends" requirementText="Optional" hint="Kuwait time." />
          <ListboxField
            id={fid("detail.locationKind")} name="detail.locationKind" label="Where" defaultValue={text("locationKind") || "TO_BE_ANNOUNCED"}
            options={[{ value: "TO_BE_ANNOUNCED", label: "To be announced" }, { value: "NECK", label: "NECK" }, { value: "MEMBERS_HOMES", label: "Church members' homes (no address shown)" }, { value: "OTHER", label: "Another place" }]}
          />
          <TextField {...field("locationText")} label="Place name" requirementText="Only for “Another place”" hint="A hall or venue name. Never a member's home address." maxLength={200} />
        </>
      ));
    case "SERMON":
      return card("Sermon details", (
        <>
          <TextField {...field("videoUrl")} type="url" label="Video link" requirementText="Optional" hint={VIDEO_HINT} />
          <TextField {...field("speaker")} label="Speaker" requirementText="Optional" maxLength={200} />
          <TextField {...field("bibleReference")} label="Bible reference" requirementText="Optional" hint="For example John 3:16. Reference only, no verse text." maxLength={120} />
          <IsoDateField {...field("sermonDate")} label="Sermon date" requirementText="Optional" />
        </>
      ));
    case "SONG":
      return card("Song details", (
        <>
          <TextField {...field("videoUrl")} type="url" label="Video link" requirementText="Optional" hint={VIDEO_HINT} />
          <ListboxField id={fid("detail.language")} name="detail.language" label="Language" defaultValue={text("language") || "TA"} options={[{ value: "TA", label: "Tamil" }, { value: "ML", label: "Malayalam" }, { value: "TA_ML", label: "Tamil and Malayalam" }, { value: "EN", label: "English" }, { value: "HI", label: "Hindi" }]} />
          <TextField {...field("length")} label="Length" requirementText="Optional" hint="Minutes and seconds, for example 4:46." maxLength={8} />
          <IsoDateField {...field("sharedOn")} label="Date shared" requirementText="Optional" />
        </>
      ));
    case "MINISTRY":
      return card("Ministry details", (
        <>
          <TextField {...field("contactText")} label="Public contact line" requirementText="Optional" hint="Shown only after a Church Admin approves it. Changing it withdraws approval." maxLength={300} />
          <CheckboxField id={fid("detail.contactApproved")} name="detail.contactApproved" label="Contact line approved for publication" defaultChecked={detail.contactApproved === true} disabled={!isPublisher} hint={isPublisher ? undefined : "Church Admin only."} />
        </>
      ));
    case "TESTIMONY":
      return card("Author", (
        <>
          <CheckboxField id={fid("detail.anonymous")} name="detail.anonymous" label="Publish anonymously" defaultChecked={detail.anonymous !== false} hint="Recommended unless the author asked to be named." />
          <TextField {...field("authorDisplayName")} label="Display name" requirementText="Only if not anonymous" hint="Exactly as the author agreed. No surnames, contact details or private information." maxLength={120} />
        </>
      ));
    case "VERSE":
      return card("Verse card", (
        <>
          <Notice tone="warning" title="Bible text stays private">
            <p>Verse text is stored for later. The website shows it only after the publisher&apos;s permission for that translation is recorded under Bible verses → Translations.</p>
          </Notice>
          <ListboxField id={fid("detail.cardVariant")} name="detail.cardVariant" label="Card variant" defaultValue={text("cardVariant") || "compact"} options={[{ value: "compact", label: "Compact" }, { value: "landscape", label: "Landscape" }, { value: "square", label: "Square (social)" }, { value: "portrait", label: "Portrait (social)" }]} />
          <ListboxField id={fid("detail.preset")} name="detail.preset" label="Background" defaultValue={text("preset") || "vaigarai"} options={[{ value: "vaigarai", label: "Vaigarai" }, { value: "manal", label: "Manal" }, { value: "kadal", label: "Kadal" }, { value: "andhi", label: "Andhi" }, { value: "thalir", label: "Thalir" }]} />
        </>
      ));
    default:
      return null;
  }
}
