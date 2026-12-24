import { render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { vi } from "vitest";
import { EntryList, SiteFooter, SpecialMeetingCard } from "@/design-system/components";
import { churchName } from "@/content/church";
import { venueLabel, formatWhere, schedule } from "@/content/schedule";
import { t } from "@/content/ui-strings";
import { formatDateKey, formatKuwaitMeetingTime } from "@/lib/date";
import { Markdown } from "@/lib/markdown";
import { channelUrl, facebookUrl } from "@/content/channel-content";
import { painting } from "@/content/paintings";
import type { PublicVerse } from "@/server/cms/public";
import { SermonCard, SongCard, TestimonyCard } from "@/app/[locale]/_components/cards";
import { MeetingCards, VisitFacts, Empty, joinLead } from "@/app/[locale]/_components/sections";
import { TodaysVerse } from "@/app/[locale]/_components/Verse";
import { footerNav, headerNav, menuMore, menuNav, pageMetadata } from "@/app/[locale]/_components/site";

vi.mock("next/navigation", () => ({ usePathname: () => "/ta" }));

/** Phase 5 public website: components, mapping rules and copy. Fictional bracketed data only. */

async function expectNoA11yViolations(container: HTMLElement) {
  const result = await axe.run(container, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
}

const item = (over: Partial<Record<string, unknown>> = {}) => ({
  id: "00000000-0000-4000-8000-000000000001", type: "SERMON" as const, slug: null, featured: false, unlisted: false, publishedAt: null,
  title: "[Title]", summary: "[Summary]", bodyMd: "", seoTitle: "", seoDescription: "", ...over,
});

describe("EntryList", () => {
  it("renders a labelled list of entries with h3 titles, meta, body and one action", async () => {
    const { container } = render(
      <section aria-labelledby="h">
        <h2 id="h">[Section]</h2>
        <EntryList
          label="[Section]"
          entries={[
            { id: "a", title: "[First]", meta: "[Meta]", children: <p>[Body]</p>, action: <a href="https://example.test">[Action]</a> },
            { id: "b", title: "[Second]", titleLang: "en" },
          ]}
        />
      </section>,
    );
    const list = screen.getByRole("list", { name: "[Section]" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("heading", { level: 3, name: "[First]" })).toBeVisible();
    expect(screen.getByRole("heading", { level: 3, name: "[Second]" })).toHaveAttribute("lang", "en");
    expect(screen.getByText("[Meta]")).toBeVisible();
    await expectNoA11yViolations(container);
  });
});

describe("SiteFooter", () => {
  it("shows the confirmed church name in both languages and a named navigation", async () => {
    const { container } = render(<SiteFooter locale="ta" name={churchName} {...footerNav("ta", [{ slug: "privacy", title: "[Privacy page]" }])} note={t("schedule.timezone", "ta")} />);
    expect(screen.getByRole("contentinfo")).toBeVisible();
    expect(screen.getByText(churchName.ta)).toHaveAttribute("lang", "ta");
    expect(screen.getByText(churchName.en)).toHaveAttribute("lang", "en");
    const nav = screen.getByRole("navigation", { name: t("footer.nav", "ta") });
    // Church 3, watch 4 (with YouTube), worship 2, contact 3 (with directions and Facebook).
    expect(within(nav).getAllByRole("link")).toHaveLength(12);
    expect(within(nav).getAllByRole("heading").map((h) => h.textContent)).toEqual([t("footer.church", "ta"), t("footer.watch", "ta"), t("footer.worship", "ta"), t("footer.touch", "ta")]);
    expect(screen.getByRole("link", { name: t("footer.privacy", "ta") })).toHaveAttribute("href", "/ta/privacy");
    await expectNoA11yViolations(container);
  });
});

describe("SpecialMeetingCard (Phase 5 options)", () => {
  it("puts the page language first and shows the venue line", () => {
    render(<SpecialMeetingCard preset="kadal" typeLabel="Special meeting" dateLabel="[Date]" dateTime="2033-01-01T16:00:00.000Z" titleTa="[தலைப்பு]" titleEn="[Title]" primary="en" location="NECK" />);
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("[Title]");
    expect(screen.getByRole("heading", { level: 3 })).toHaveAttribute("lang", "en");
    expect(screen.getByText("[தலைப்பு]")).toHaveAttribute("lang", "ta");
    expect(screen.getByText("NECK")).toBeVisible();
  });

  it("falls back to the other language when the page language has no title, without an empty line", () => {
    const { container } = render(<SpecialMeetingCard preset="kadal" typeLabel="x" dateLabel="[Date]" dateTime="2033-01-01" titleTa="" titleEn="[Only English]" primary="ta" />);
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("[Only English]");
    expect(container.querySelectorAll("p")).toHaveLength(0);
  });
});

describe("public sections", () => {
  it("empty sections show the designed line, never invented content", () => {
    render(<><Empty locale="ta" /><MeetingCards items={[]} locale="en" /><Empty locale="en" /></>);
    expect(screen.getByText(t("section.comingSoon", "ta"))).toBeVisible();
    expect(screen.getByText(t("special.empty", "en"))).toBeVisible();
  });

  it("meeting cards: Kuwait date and time, venue wording, no address for members' homes", () => {
    render(
      <MeetingCards
        locale="en"
        items={[{ id: "m1", startsAt: new Date("2033-06-12T16:00:00Z"), endsAt: null, locationKind: "MEMBERS_HOMES", locationText: "", featured: false, ta: { title: "[தலைப்பு]", summary: "" }, en: { title: "[Title]", summary: "[Summary]" } }]}
      />,
    );
    expect(screen.getByText("Sunday, 12 June 2033 · 7:00 PM")).toBeVisible();
    expect(screen.getByText(venueLabel("members-homes", "en"))).toBeVisible();
    expect(screen.getByText("[Summary]")).toBeVisible();
  });

  it("cards open the record's own page (never the video) and testimonies show anonymous authors as withheld", async () => {
    const { container } = render(
      <section aria-labelledby="h">
        <h2 id="h">[Section]</h2>
        <SermonCard locale="en" item={{ ...item(), otherTitle: "[தலைப்பு]", speaker: "[Speaker]", bibleReference: "[Book 1:1]", sermonDate: "2035-02-01", videoUrl: "https://video.example.test/x", minutes: 20, picture: painting("house"), chapters: [] }} />
        <SongCard locale="en" item={{ ...item({ id: "s1", title: "[Song]" }), type: "SONG", otherTitle: "", singer: "[Singer]", language: "TA_ML", length: "4:46", sharedOn: "2035-02-01", videoUrl: "https://video.example.test/y", picture: painting("david") }} />
        <TestimonyCard locale="en" item={{ ...item({ id: "t1", type: "TESTIMONY", title: "[Story]" }), author: null }} />
      </section>,
    );
    expect(screen.getAllByRole("link").map((l) => l.getAttribute("href"))).toEqual(["/en/sermons/00000000-0000-4000-8000-000000000001", "/en/music/s1", "/en/testimonies/t1"]);
    expect(screen.getByText("[தலைப்பு]")).toHaveAttribute("lang", "ta");
    expect(screen.getByText("Sermon · [Speaker]")).toBeVisible();
    expect(screen.getByText("20 min")).toBeVisible();
    expect(screen.getByText("Sung by [Singer]")).toBeVisible();
    expect(screen.getByText("Tamil and Malayalam · 4:46")).toBeVisible();
    expect(screen.getByText(t("testimony.anonymous", "en"))).toBeVisible();
    // Church paintings are decoration; nothing comes from YouTube.
    for (const img of container.querySelectorAll("img")) {
      expect(img).toHaveAttribute("alt", "");
      expect(img.getAttribute("src")).toMatch(/^\/images\/site\/[a-z]+-(wide|square)_480\.webp$/);
    }
    await expectNoA11yViolations(container);
  });

  it("a channel video leads with its Tamil title in both languages", () => {
    render(<SermonCard locale="en" item={{ ...item({ id: "channel-x", slug: "x" }), otherTitle: "[தலைப்பு]", speaker: "", bibleReference: "", sermonDate: null, videoUrl: "", minutes: null, picture: painting("house"), chapters: [] }} />);
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("[தலைப்பு]");
    expect(screen.getByRole("heading", { level: 3 })).toHaveAttribute("lang", "ta");
  });

  it("visit facts come only from the Gate 0 schedule: NECK and Friday 7:15–9:15 AM, no address", () => {
    const { container } = render(<VisitFacts locale="en" />);
    expect(screen.getByText("Hall of Happiness, NECK compound, Kuwait")).toBeVisible();
    expect(screen.getByText("Every Friday, 7:15 – 9:15 AM")).toBeVisible();
    expect(container.textContent).not.toMatch(/street|block|road|avenue/i);
    expect(formatWhere(schedule[0]!, "en")).toBe("Hall of Happiness, NECK compound, Kuwait");
    expect(joinLead("en")).toBe("Main worship is every Friday, 7:15 – 9:15 AM, in the Hall of Happiness, NECK compound, Kuwait.");
  });
});

describe("Bible verse mapping (permission-aware)", () => {
  const verse = (text: { ta: string | null; en: string | null }): PublicVerse => ({
    id: "v1", dateKey: "2030-05-01", cardVariant: "compact", preset: "kadal",
    translations: [
      { translationId: "bsi-ta", locale: "ta", name: "[BSI]", reference: "[புத்தகம் 1:1]", text: text.ta, creditLine: text.ta ? "[TA credit]" : "", downloadsAllowed: false },
      { translationId: "nkjv-en", locale: "en", name: "NKJV", reference: "[Book 1:1]", text: text.en, creditLine: text.en ? "[EN credit]" : "", downloadsAllowed: false },
    ],
  });

  const show = (v: PublicVerse | null, locale: "ta" | "en", both = false) =>
    render(<TodaysVerse verse={v} locale={locale} picture="/x.jpg" both={both} />).container;

  it("no verse published → the approved fallback line, no share or download", () => {
    const c = show(null, "ta");
    expect(c).toHaveTextContent(t("verse.fallback", "ta"));
    expect(c.querySelector("button")).toBeNull();
  });

  it("permission not verified → approved placeholder text with the published reference", () => {
    const c = show(verse({ ta: null, en: null }), "en");
    expect(c.querySelector("blockquote")).toHaveTextContent(t("verse.placeholderText", "en"));
    expect(c.querySelector("figcaption")).toHaveTextContent("[Book 1:1]");
    expect(c.querySelector("button")).toBeNull();
  });

  it("homepage: the page language only, short translation name, that translation's credit (23 Dec 2026)", () => {
    const both = verse({ ta: "[கற்பனை]", en: "[Fictional text]" });
    const ta = show(both, "ta");
    expect(ta.querySelector("blockquote")).toHaveTextContent("[கற்பனை]");
    expect(ta.querySelector("figcaption")).toHaveTextContent("[புத்தகம் 1:1] · BSI");
    expect(ta).toHaveTextContent("[TA credit]");
    expect(ta).not.toHaveTextContent("[EN credit]");
    const en = show(both, "en");
    expect(en.querySelector("figcaption")).toHaveTextContent("[Book 1:1] · NKJV");
    expect(en).toHaveTextContent("[EN credit]");
    expect(en).not.toHaveTextContent("[Fictional text][கற்பனை]");
    expect(en.querySelectorAll("blockquote")).toHaveLength(1);
    // Only the other language is verified → placeholder, never the other language's text.
    const other = show(verse({ ta: null, en: "[Fictional text]" }), "ta");
    expect(other).toHaveTextContent(t("verse.placeholderText", "ta"));
    expect(other).not.toHaveTextContent("[Fictional text]");
  });

  it("verse page: both verified languages, each with its credit; an unverified one never shows", () => {
    const c = show(verse({ ta: "[கற்பனை]", en: "[Fictional text]" }), "en", true);
    expect([...c.querySelectorAll("blockquote")].map((b) => b.textContent)).toEqual(["[Fictional text]", "[கற்பனை]"]);
    expect(c).toHaveTextContent("[EN credit]");
    expect(c).toHaveTextContent("[TA credit]");
    expect(show(verse({ ta: null, en: "[Fictional text]" }), "en", true).querySelectorAll("blockquote")).toHaveLength(1);
  });

  it("the picture download is offered only when the church recorded that downloads are allowed", () => {
    const allowed = verse({ ta: null, en: "[Fictional text]" });
    expect(show(allowed, "en").querySelector("[data-verse-download]")).toBeNull();
    allowed.translations[1]!.downloadsAllowed = true;
    expect(show(allowed, "en").querySelector("[data-verse-download]")).not.toBeNull();
  });
});

describe("formatters and metadata", () => {
  it("formats Kuwait meeting times (Tamil uses the 24-hour clock) and calendar dates", () => {
    const d = new Date("2026-11-06T16:30:00Z");
    expect(formatKuwaitMeetingTime(d, "en")).toBe("Friday, 6 November 2026 · 7:30 PM");
    expect(formatKuwaitMeetingTime(d, "ta")).toMatch(/· 19:30$/);
    expect(formatDateKey("2026-11-06", "en")).toBe("6 November 2026");
    expect(formatDateKey("not-a-date", "en")).toBe("");
  });

  it("header has five approved links (24 Dec 2026; wordmark is home); menu and footer list every public page", () => {
    expect(headerNav("ta").map((n) => n.href)).toEqual(["/ta/about", "/ta/worship-times", "/ta/sermons", "/ta/ministries", "/ta/contact"]);
    expect(menuNav("en").map((n) => n.href)).toEqual(["/en/about", "/en/worship-times", "/en/sermons", "/en/music", "/en/ministries", "/en/contact"]);
    const all = (open: ("prayer" | "gallery" | "membership")[] = []) => footerNav("en", [], open).groups.flatMap((g) => g.items.map((i) => i.href));
    expect(all()).toEqual([
      "/en/about", "/en/ministries", "/en/testimonies", "/en/sermons", "/en/music", "/en/articles", channelUrl,
      "/en/worship-times", "/en/verse", "/en/contact", "https://maps.app.goo.gl/Ls9pf7UbKQm3FZA38", facebookUrl,
    ]);
    // Forms, gallery and membership are linked only while they are open to everyone.
    for (const path of ["/en/prayer", "/en/gallery", "/en/membership"]) {
      expect(all()).not.toContain(path);
      expect(all(["prayer", "gallery", "membership"])).toContain(path);
    }
    expect(menuMore("en").map((n) => n.href)).toEqual(["/en/verse", "/en/testimonies"]);
    expect(menuMore("en", ["prayer", "gallery", "membership"]).map((n) => n.href)).toEqual(["/en/membership", "/en/prayer", "/en/verse", "/en/testimonies"]);
  });

  it("page metadata: hreflang pairs, x-default English, and noindex outside production", () => {
    const m = pageMetadata("en", "sermons");
    expect(m.alternates).toEqual({ canonical: "/en/sermons", languages: { ta: "/ta/sermons", en: "/en/sermons", "x-default": "/en/sermons" } });
    expect(m.robots).toEqual({ index: false, follow: false }); // unit tests run as NODE_ENV=test (local)
    expect(pageMetadata("ta", "home").title).toEqual({ absolute: `${churchName.ta} · NLTAG` });
  });

  it("Markdown headings inside list entries start below the entry title", () => {
    render(<Markdown source={"## [Heading]\n\n### [Sub]"} headingLevel={4} />);
    expect(screen.getByRole("heading", { level: 4, name: "[Heading]" })).toBeVisible();
    expect(screen.getByRole("heading", { level: 5, name: "[Sub]" })).toBeVisible();
  });
});
