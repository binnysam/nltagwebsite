import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import type { IconName } from "@/design-system/primitives";
import { can } from "@/server/policy/permissions";
import type { Ctx } from "@/server/cms/service";
import { moduleByType } from "@/server/cms/registry";
import type { ContentType } from "@/server/db/schema";
import { publicFormsEnabled } from "@/server/forms/service";
import { membershipConfigured } from "@/server/membership/mode";
import { AdminNav, type NavItem } from "./AdminNav.client";
import { SignOut } from "./SignOut.client";
import styles from "../admin.module.css";

const MODULE_ICON: Record<ContentType, IconName> = {
  ARTICLE: "pencil", SERMON: "play", SONG: "music", ANNOUNCEMENT: "info", EVENT: "calendar", TESTIMONY: "person", MINISTRY: "people", VERSE: "book", PAGE: "list",
};
/** Order of the menu: what is written most often first. */
const MODULE_ORDER: readonly ContentType[] = ["ARTICLE", "SERMON", "SONG", "ANNOUNCEMENT", "EVENT", "TESTIMONY", "MINISTRY", "VERSE", "PAGE"];

/** Navigation follows the role: staff and audit links appear only for Church Admins (and are enforced on the server). */
export function navFor(ctx: Ctx): NavItem[] {
  const p = ctx.actor.principal;
  const cms = can(p, "admin.access");
  const forms = publicFormsEnabled();
  const members = membershipConfigured();
  return [
    ...(cms ? [{ href: "/admin", label: "Dashboard", icon: "home" as const }] : []),
    ...(cms ? MODULE_ORDER.map(moduleByType).map((m) => ({ href: `/admin/${m.segment}`, label: m.label, icon: MODULE_ICON[m.type] })) : []),
    ...(cms ? [{ href: "/admin/media", label: "Media", icon: "image" as const }] : []),
    ...(forms && cms && can(p, "media.upload") ? [{ href: "/admin/gallery", label: "Gallery", icon: "image" as const }] : []),
    ...(forms && can(p, "prayer.read") ? [{ href: "/admin/prayer", label: "Prayer requests", icon: "phone" as const }] : []),
    ...(forms && can(p, "contact.read") ? [{ href: "/admin/contact", label: "Contact messages", icon: "mail" as const }] : []),
    ...(forms && can(p, "submission.read") ? [{ href: "/admin/testimony-submissions", label: "Testimony submissions", icon: "person" as const }] : []),
    ...(members && can(p, "membership.read_any") ? [{ href: "/admin/membership", label: "Membership applications", icon: "people" as const }] : []),
    ...(members && can(p, "membership.birthdays") ? [{ href: "/admin/membership/birthdays", label: "Birthdays", icon: "calendar" as const }] : []),
    ...(can(p, "staff.manage") ? [{ href: "/admin/staff", label: "Staff and roles", icon: "people" as const }] : []),
    ...(can(p, "audit.read") ? [{ href: "/admin/audit", label: "Audit log", icon: "shield" as const }] : []),
  ];
}

/** Where a staff member lands: the dashboard, or the one inbox a non-CMS role works in. */
export function landingFor(ctx: Ctx): string {
  const p = ctx.actor.principal;
  if (can(p, "admin.access")) return "/admin";
  if (can(p, "membership.read_any") && membershipConfigured() && !can(p, "prayer.read")) return "/admin/membership";
  return "/admin/prayer";
}

export function AdminShell({ ctx, children }: { ctx: Ctx; children: ReactNode }) {
  const roles = ctx.actor.principal.roles;
  const role = roles.includes("CHURCH_ADMIN") ? "Church Admin" : roles.includes("CONTENT_EDITOR") ? "Content Editor" : roles.includes("MEMBERSHIP_TEAM") ? "Membership Team" : "Prayer Team";
  const nav = navFor(ctx);
  return (
    <>
      <a href="#main" className="ds-skip-link">Skip to content</a>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <Link href={landingFor(ctx)} className={styles.wordmark} aria-label="NLTAG Admin">
            {/* Church-approved AG micro mark, the file as supplied, shown white on the dark bar. */}
            <Image src="/brand/new-life-tamil-micro-mark-ag.svg" alt="" width={360} height={305} unoptimized className={styles.mark} />
            <span>NLTAG Admin</span>
          </Link>
          <div className={styles.who}>
            <span className={styles.whoText}>
              {ctx.actor.name} · {role}
            </span>
            <Link href="/en/account" className={styles.topLink}>Account</Link>
            <Link href="/en" className={styles.topLink}>View site</Link>
            <SignOut className={styles.topLink} />
          </div>
        </div>
      </header>
      <div className={styles.frame}>
        <AdminNav items={nav} />
        <main id="main" className={styles.main} tabIndex={-1}>
          {children}
        </main>
      </div>
    </>
  );
}
