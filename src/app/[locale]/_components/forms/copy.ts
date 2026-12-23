import { t, type Locale, type UiStringKey } from "@/content/ui-strings";
import type { PhoneFieldLabels } from "@/design-system/components/PhoneField/PhoneField.client";
import type { DownloadLabels } from "./DownloadCopy";
import type { FormLabels } from "./PublicForm.client";

/**
 * Splits "Thank you. Your request has been received." into the notice title ("Thank you") and the
 * rest, so the opening words are not shown twice. Every word of the approved text still appears.
 * With no second sentence the whole text stays as the body.
 */
export function splitFirstSentence(text: string): { title: string; rest: string } {
  const m = /^([^.!]*[.!])\s+(\S[\s\S]*)$/.exec(text);
  return m ? { title: m[1]!.replace(/[.!]$/, ""), rest: m[2]! } : { title: text.split(/[.!]/)[0] ?? text, rest: text };
}

/** Labels and error texts for the public forms, in the page language (server side). */
export function formLabels(locale: Locale, submit: UiStringKey, received: UiStringKey): FormLabels {
  return {
    submit: t(submit, locale),
    received: splitFirstSentence(t(received, locale)).rest,
    receivedTitle: splitFirstSentence(t(received, locale)).title,
    errorSummary: t("form.error.summary", locale),
    busy: t("form.busy", locale),
    expired: t("form.expired", locale),
    unavailable: t("form.unavailable", locale),
    failed: t("form.failed", locale),
    notSentTitle: t("form.failed", locale).split(/[.!]/)[0] ?? t("form.failed", locale),
    required: t("form.required", locale),
    optional: t("form.optional", locale),
    honeypot: t("form.honeypot", locale),
    pending: t("form.loading", locale),
    privacyLink: t("form.privacyLink", locale),
  };
}

const ERROR_KEYS = [
  "form.errorRequired", "form.error.tooLong", "form.error.tooShort", "form.error.email", "form.error.contact", "form.error.phone", "form.error.phoneIncomplete", "form.error.phoneTooLong",
  "form.error.links", "form.error.html", "form.error.consent", "form.error.date", "form.error.name", "form.error.emoji",
] as const satisfies readonly UiStringKey[];

export function formErrorText(locale: Locale): Record<string, string> {
  return Object.fromEntries(ERROR_KEYS.map((k) => [k, t(k, locale)]));
}

export function phoneLabels(locale: Locale): PhoneFieldLabels {
  return {
    country: t("membership.phone.country", locale), search: t("membership.phone.search", locale), none: t("membership.phone.none", locale),
    incomplete: t("form.error.phoneIncomplete", locale), tooLong: t("form.error.phoneTooLong", locale), invalid: t("form.error.phone", locale),
  };
}

export function downloadLabels(locale: Locale): DownloadLabels {
  return { button: t("membership.sent.download", locale), note: t("membership.sent.note", locale) };
}
