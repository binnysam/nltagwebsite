import { bigint, boolean, index, int, mediumtext, mysqlEnum, mysqlTable, text, tinyint, uniqueIndex, varchar } from "drizzle-orm/mysql-core";
import { asciiBin, idColumn, timestamp3 } from "../columns";
import { user } from "./auth";
import { contentItem, mediaAsset } from "./content";

/**
 * Public submissions (website completion, Nov 2026; migration 0004_forms_gallery).
 *
 * Nothing here is ever read by a public route. Every read and write goes through
 * src/server/forms/service.ts, which checks the permission matrix (prayer: Church Admin and Prayer
 * Team only; contact: Church Admin only; testimony submissions: Church Admin, and Content Editors
 * without the submitter's contact details).
 *
 * `content_hash` is an HMAC of the normalised text (duplicate refusal within 24 h); it is not
 * reversible and is never shown. Audit rows hold ids and action names only, never this text.
 */

export const SUBMISSION_LOCALES = ["ta", "en"] as const;

/**
 * Prayer requests. Name, contact and request text are encrypted at rest (AES-256-GCM, key
 * NLTAG_DATA_KEY, src/server/forms/crypto.ts): a database dump or backup does not reveal them.
 * Kept until a Church Admin or Prayer Team member deletes them (owner decision: manual deletion);
 * deletion removes the row.
 */
export const PRAYER_STATUSES = ["NEW", "READ", "PRAYED", "ARCHIVED"] as const;
export type PrayerStatus = (typeof PRAYER_STATUSES)[number];

export const prayerRequest = mysqlTable(
  "prayer_request",
  {
    id: idColumn("id").primaryKey(),
    createdAt: timestamp3("created_at").notNull(),
    locale: mysqlEnum("locale", SUBMISSION_LOCALES).notNull(),
    /** Encrypted (base64 "v1.<iv>.<tag>.<ciphertext>"); empty when not given. */
    nameEnc: text("name_enc").notNull(),
    contactEnc: text("contact_enc").notNull(),
    bodyEnc: mediumtext("body_enc").notNull(),
    contactRequested: boolean("contact_requested").notNull().default(false),
    status: mysqlEnum("status", PRAYER_STATUSES).notNull().default("NEW"),
    statusChangedAt: timestamp3("status_changed_at"),
    statusChangedByUserId: idColumn("status_changed_by_user_id").references(() => user.id, { onDelete: "set null" }),
    consentVersion: asciiBin("consent_version", { length: 16 }).notNull(),
    contentHash: asciiBin("content_hash", { length: 64 }).notNull(),
    notifiedAt: timestamp3("notified_at"),
  },
  (t) => [index("prayer_request_created_idx").on(t.createdAt), index("prayer_request_status_idx").on(t.status, t.createdAt), index("prayer_request_hash_idx").on(t.contentHash, t.createdAt)],
);

/** Contact form: Name, Email, optional Phone, Subject, Message (owner-approved fields). */
export const CONTACT_STATUSES = ["NEW", "REPLIED", "ARCHIVED"] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export const contactMessage = mysqlTable(
  "contact_message",
  {
    id: idColumn("id").primaryKey(),
    createdAt: timestamp3("created_at").notNull(),
    locale: mysqlEnum("locale", SUBMISSION_LOCALES).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 254 }).notNull(),
    phone: varchar("phone", { length: 40 }).notNull().default(""),
    subject: varchar("subject", { length: 200 }).notNull(),
    message: text("message").notNull(),
    status: mysqlEnum("status", CONTACT_STATUSES).notNull().default("NEW"),
    handledAt: timestamp3("handled_at"),
    handledByUserId: idColumn("handled_by_user_id").references(() => user.id, { onDelete: "set null" }),
    contentHash: asciiBin("content_hash", { length: 64 }).notNull(),
    notifiedAt: timestamp3("notified_at"),
  },
  (t) => [index("contact_message_created_idx").on(t.createdAt), index("contact_message_status_idx").on(t.status, t.createdAt), index("contact_message_hash_idx").on(t.contentHash, t.createdAt)],
);

/**
 * Testimony submissions from the public. Never published directly: "Accept as draft" creates a
 * TESTIMONY draft in the CMS (normal workflow, Church Admin publishes) with permission recorded as
 * granted by the submitter. Contact details are visible to Church Admins only.
 */
export const TESTIMONY_DISPLAY = ["FULL_NAME", "FIRST_NAME", "ANONYMOUS"] as const;
export type TestimonyDisplay = (typeof TESTIMONY_DISPLAY)[number];
export const TESTIMONY_SUBMISSION_STATUSES = ["NEW", "ACCEPTED", "REJECTED", "ARCHIVED"] as const;
export type TestimonySubmissionStatus = (typeof TESTIMONY_SUBMISSION_STATUSES)[number];

export const testimonySubmission = mysqlTable(
  "testimony_submission",
  {
    id: idColumn("id").primaryKey(),
    createdAt: timestamp3("created_at").notNull(),
    locale: mysqlEnum("locale", SUBMISSION_LOCALES).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    body: text("body").notNull(),
    display: mysqlEnum("display", TESTIMONY_DISPLAY).notNull(),
    name: varchar("name", { length: 120 }).notNull().default(""),
    contact: varchar("contact", { length: 254 }).notNull().default(""),
    consentVersion: asciiBin("consent_version", { length: 16 }).notNull(),
    status: mysqlEnum("status", TESTIMONY_SUBMISSION_STATUSES).notNull().default("NEW"),
    contentItemId: idColumn("content_item_id").references(() => contentItem.id, { onDelete: "set null" }),
    decidedAt: timestamp3("decided_at"),
    decidedByUserId: idColumn("decided_by_user_id").references(() => user.id, { onDelete: "set null" }),
    contentHash: asciiBin("content_hash", { length: 64 }).notNull(),
    notifiedAt: timestamp3("notified_at"),
  },
  (t) => [index("testimony_submission_created_idx").on(t.createdAt), index("testimony_submission_status_idx").on(t.status, t.createdAt), index("testimony_submission_hash_idx").on(t.contentHash, t.createdAt)],
);

/**
 * Public image gallery. A photo is an uploaded media asset plus captions; it is public only when
 * a Church Admin has recorded the photo permission AND published it. Resized WebP variants
 * (metadata stripped, so no camera or GPS data) are written to the media folder on publish; the
 * original stays private. `variants` is JSON text mapping width → SHA-256 of that file.
 */
export const GALLERY_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export type GalleryStatus = (typeof GALLERY_STATUSES)[number];
export const PHOTO_PERMISSIONS = ["NOT_RECORDED", "GRANTED", "WITHDRAWN"] as const;
export type PhotoPermission = (typeof PHOTO_PERMISSIONS)[number];

export const galleryPhoto = mysqlTable(
  "gallery_photo",
  {
    id: idColumn("id").primaryKey(),
    mediaAssetId: idColumn("media_asset_id")
      .notNull()
      .references(() => mediaAsset.id, { onDelete: "cascade" }),
    captionTa: varchar("caption_ta", { length: 300 }).notNull().default(""),
    captionEn: varchar("caption_en", { length: 300 }).notNull().default(""),
    status: mysqlEnum("status", GALLERY_STATUSES).notNull().default("DRAFT"),
    permission: mysqlEnum("permission", PHOTO_PERMISSIONS).notNull().default("NOT_RECORDED"),
    /** Where the permission is documented (no personal data), e.g. "consent forms on file". */
    permissionNote: varchar("permission_note", { length: 300 }).notNull().default(""),
    permissionRecordedAt: timestamp3("permission_recorded_at"),
    permissionRecordedByUserId: idColumn("permission_recorded_by_user_id").references(() => user.id, { onDelete: "set null" }),
    /** JSON text {"480": sha256, …}; ascii_bin like every other hash column (not MariaDB JSON, which is utf8mb4_bin). */
    variants: asciiBin("variants", { length: 300 }),
    width: int("width", { unsigned: true }),
    height: int("height", { unsigned: true }),
    position: int("position").notNull().default(0),
    publishedAt: timestamp3("published_at"),
    createdByUserId: idColumn("created_by_user_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp3("created_at").notNull(),
    updatedAt: timestamp3("updated_at").notNull(),
    version: int("version", { unsigned: true }).notNull().default(1),
  },
  (t) => [uniqueIndex("gallery_photo_media_uq").on(t.mediaAssetId), index("gallery_photo_public_idx").on(t.status, t.permission, t.publishedAt)],
);

/**
 * Membership applications (owner approval 21 Dec 2026; migration 0005_membership). Everything the
 * applicant typed (names, address, phones, email, every date, spouse, children) is one JSON
 * document encrypted at rest (AES-256-GCM, NLTAG_DATA_KEY, src/server/forms/crypto.ts). Only
 * src/server/membership/service.ts reads or writes these tables (a unit test enforces this).
 *
 * `membership_birthday` holds ONLY the month and day (no year, no name) of each person so the staff
 * birthday list can be built by month without decrypting every application; names are decrypted
 * only for the month being viewed, and opening the list is audited.
 *
 * Retention (owner approved 21 Dec 2026): declined applications are deleted by staff after 12 months
 * (the list marks them "due for deletion"); accepted ones are kept while the person is a member and
 * deleted on request; a Church Admin can delete any record at once.
 */
export const MEMBERSHIP_STATUSES = ["NEW", "ACCEPTED", "DECLINED"] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export const membershipApplication = mysqlTable(
  "membership_application",
  {
    id: idColumn("id").primaryKey(),
    createdAt: timestamp3("created_at").notNull(),
    locale: mysqlEnum("locale", SUBMISSION_LOCALES).notNull(),
    /** Encrypted JSON ("v1.<iv>.<tag>.<ciphertext>"): applicant, spouse, children. */
    dataEnc: mediumtext("data_enc").notNull(),
    status: mysqlEnum("status", MEMBERSHIP_STATUSES).notNull().default("NEW"),
    statusChangedAt: timestamp3("status_changed_at"),
    statusChangedByUserId: idColumn("status_changed_by_user_id").references(() => user.id, { onDelete: "set null" }),
    consentVersion: asciiBin("consent_version", { length: 16 }).notNull(),
    contentHash: asciiBin("content_hash", { length: 64 }).notNull(),
    /** The PDF reached the church mailbox. */
    notifiedAt: timestamp3("notified_at"),
    /** The applicant's confirmation email was sent. */
    confirmedAt: timestamp3("confirmed_at"),
  },
  (t) => [index("membership_application_created_idx").on(t.createdAt), index("membership_application_status_idx").on(t.status, t.createdAt), index("membership_application_hash_idx").on(t.contentHash, t.createdAt)],
);

export const BIRTHDAY_KINDS = ["APPLICANT", "SPOUSE", "CHILD"] as const;
export type BirthdayKind = (typeof BIRTHDAY_KINDS)[number];

export const membershipBirthday = mysqlTable(
  "membership_birthday",
  {
    id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
    applicationId: idColumn("application_id")
      .notNull()
      .references(() => membershipApplication.id, { onDelete: "cascade" }),
    kind: mysqlEnum("kind", BIRTHDAY_KINDS).notNull(),
    /** 0 for applicant and spouse; the row number (0-5) for a child. */
    position: tinyint("position", { unsigned: true }).notNull().default(0),
    birthMonth: tinyint("birth_month", { unsigned: true }).notNull(),
    birthDay: tinyint("birth_day", { unsigned: true }).notNull(),
  },
  (t) => [index("membership_birthday_md_idx").on(t.birthMonth, t.birthDay), uniqueIndex("membership_birthday_person_uq").on(t.applicationId, t.kind, t.position)],
);
