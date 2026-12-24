import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Phase 5 public website in real Chrome at 390 and 1280 (plus 768 for screenshots):
 * every public route in Tamil and English, WCAG 2.2 AA (axe, contrast included), 44px targets,
 * no sideways scroll, one h1, noindex, hreflang, and only the approved movement (24 Dec 2026).
 *
 * Two modes:
 *   - default (no database, e.g. `scripts/serve-gallery.sh`): every CMS section shows its designed
 *     empty state and the page still renders.
 *   - PUBLIC_E2E_SEEDED=1 (CI "public-browser" job, after `npm run db:seed:public`): fictional
 *     "[E2E …]" records must appear and every "[E2E hidden …]" record (draft, in review,
 *     archived, deleted, future, expired, past meeting, unpermitted testimony, unapproved contact,
 *     unverified verse text) must not.
 * Screenshots: test-results/public-screens (uploaded by CI).
 */

const SEEDED = process.env.PUBLIC_E2E_SEEDED === "1";
const SHOTS = "test-results/public-screens";
const ROUTES = ["", "/about", "/worship-times", "/sermons", "/music", "/articles", "/verse", "/ministries", "/testimonies", "/contact"] as const;
const LOCALES = ["ta", "en"] as const;

async function open(page: Page, path: string) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const res = await page.goto(path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  return res;
}

async function checkQuality(page: Page) {
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main a, main button, header a, header button, footer a")]
      // Language-switch segments are 38px with a ::after hit area extended to 44px (approved spec).
      .filter((el) => (el as HTMLElement).offsetParent !== null && !el.closest(".ds-visually-hidden, [class*='prose'] p, [class*='prose'] li") && !el.matches("[class*='segment']"))
      .map((el) => ({ el: el.outerHTML.slice(0, 90), h: Math.round(el.getBoundingClientRect().height) }))
      .filter((x) => x.h < 44),
  );
  expect(small).toEqual([]);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("main#main")).toHaveCount(1);
}

for (const locale of LOCALES) {
  for (const route of ROUTES) {
    const path = `/${locale}${route}`;
    test(`${path}: renders, accessible, indexable, hreflang`, async ({ page }) => {
      const res = await open(page, path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      // Production build: public pages are indexable from the launch (10 Dec 2026); testimonies too (owner decision, 10 Dec 2026).
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index, follow$/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://nltagkuwait.com${path}`);
      await expect(page.locator('link[rel="alternate"][hreflang="ta"]')).toHaveAttribute("href", `https://nltagkuwait.com/ta${route}`);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", `https://nltagkuwait.com/en${route}`);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", `https://nltagkuwait.com/en${route}`);
      await expect(page.getByRole("contentinfo")).toBeVisible();
      await checkQuality(page);
      // Never a street address or private data on any public page.
      const text = await page.locator("body").innerText();
      expect(text).not.toMatch(/@nltag\.test|\[E2E hidden/);
    });
  }

  test(`/${locale}: the language switch keeps the page`, async ({ page }) => {
    await open(page, `/${locale}/sermons`);
    const other = locale === "ta" ? "en" : "ta";
    await page.locator(`header a[hreflang="${other}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`/${other}/sermons$`));
  });

  test(`/${locale}: the desktop header stays inside its container (1280 and 1440px)`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop-1280", "one project takes both widths");
    // Staging QA (Nov 2026): with the approved Tamil labels the header row ran 34px past the
    // 1200px container, 6px from the window edge at 1280px.
    for (const width of [1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, `/${locale}/sermons`);
      const { right, containerRight, navLinks } = await page.evaluate(() => {
        const header = document.querySelector("header")!;
        const items = [...header.querySelectorAll("a, button")].filter((e) => (e as HTMLElement).offsetParent !== null);
        const logo = document.querySelector("header a img, header a svg")!.getBoundingClientRect();
        return {
          right: Math.max(...items.map((e) => e.getBoundingClientRect().right)),
          containerRight: window.innerWidth - logo.left, // the container is centred: its right edge mirrors the logo's left edge
          navLinks: header.querySelectorAll("nav a").length,
        };
      });
      expect(navLinks).toBeGreaterThanOrEqual(4);
      expect(right).toBeLessThanOrEqual(containerRight + 0.5);
    }
  });

  test(`/${locale}: homepage paintings load, no overflow (24 Dec 2026)`, async ({ page }) => {
    await page.goto(`/${locale}`, { waitUntil: "networkidle" });
    for (const sel of ["[data-hero-band] img", "#sermons img >> nth=0", "#music img >> nth=0", "#ministries img >> nth=0"]) {
      const img = page.locator(sel);
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth), { message: sel }).toBeGreaterThan(0);
    }
    await expect(page.locator("[data-hero-toggle]")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test(`/${locale}: scroll movement uses opacity and transform only, and nothing repeats`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(`/${locale}`, { waitUntil: "networkidle" });
    const running = await page.evaluate(() =>
      document.getAnimations().map((a) => {
        const e = a.effect as KeyframeEffect;
        return { props: [...new Set(e.getKeyframes().flatMap((k) => Object.keys(k)))].filter((p) => !["offset", "computedOffset", "easing", "composite"].includes(p)), times: e.getTiming().iterations };
      }));
    for (const a of running) {
      expect(a.times).toBe(1);
      expect(a.props.every((p) => ["opacity", "transform"].includes(p)), a.props.join()).toBe(true);
    }
    // Everything is readable once it has been scrolled to.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
    await expect(page.locator('main [data-reveal^="wait"]')).toHaveCount(0);
  });

  test(`/${locale}: with reduced motion nothing moves and nothing is hidden`, async ({ page }) => {
    await open(page, `/${locale}`);
    await page.evaluate(() => window.scrollTo(0, 600));
    const m = await page.evaluate(() => ({
      moved: [...document.querySelectorAll<HTMLElement>("[data-parallax]")].filter((e) => getComputedStyle(e).transform !== "none").length,
      hidden: [...document.querySelectorAll<HTMLElement>("[data-reveal], [data-opening]")].filter((e) => getComputedStyle(e).opacity !== "1").length,
      running: document.getAnimations().filter((a) => a.playState === "running").length,
    }));
    expect(m).toEqual({ moved: 0, hidden: 0, running: 0 });
  });

  test(`/${locale}: complete without JavaScript`, async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(`/${locale}`);
    for (const el of await page.locator("main h1, main h2").all()) await expect(el).toHaveCSS("opacity", "1");
    await expect(page.locator("#schedule li").first()).toBeVisible();
    await ctx.close();
  });
}

test("list pages carry the approved description in both languages, with canonical and share image (10 Nov 2026)", async ({ page, request, baseURL }) => {
  // Exactly the owner-approved wording (English and Tamil approved 10 Nov 2026, QA report §12.5).
  const text: Record<string, { en: string; ta: string }> = {
    "": {
      en: "New Life Tamil AG Church in Kuwait. Worship schedule, sermons, testimonies and upcoming special meetings, in Tamil and English.",
      ta: "புது வாழ்வு தமிழ் AG சபை, குவைத். ஆராதனை அட்டவணை, தேவ செய்திகள், சாட்சிகள் மற்றும் வரவிருக்கும் விசேஷ ஆராதனைகள்.",
    },
    "/sermons": {
      en: "Sermons from New Life Tamil AG Church, Kuwait. Search by title or speaker.",
      ta: "புது வாழ்வு தமிழ் AG சபையின் தேவ செய்திகள். தலைப்பு அல்லது பிரசங்கியார் பெயரால் தேடிப் பாருங்கள்.",
    },
    "/worship-times": {
      en: "Worship schedule and upcoming special meetings of New Life Tamil AG Church. All times are Kuwait time.",
      ta: "புது வாழ்வு தமிழ் AG சபையின் ஆராதனை அட்டவணை மற்றும் வரவிருக்கும் விசேஷ ஆராதனைகள். அனைத்து நேரங்களும் குவைத் நேரம்.",
    },
    "/testimonies": {
      en: "Testimonies from New Life Tamil AG Church, Kuwait. Each testimony is published with the author's permission after the church has read it.",
      ta: "புது வாழ்வு தமிழ் AG சபையின் சாட்சிகள். ஒவ்வொரு சாட்சியும் சபை வாசித்த பின், எழுதியவரின் அனுமதியுடன் வெளியிடப்படுகிறது.",
    },
  };
  const name = { en: "New Life Tamil AG Church", ta: "புது வாழ்வு தமிழ் AG சபை" };
  const origin = new URL(baseURL!).origin;
  for (const [path, byLocale] of Object.entries(text)) {
    for (const locale of ["en", "ta"] as const) {
      const where = `/${locale}${path}`;
      await page.goto(where);
      for (const sel of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
        await expect(page.locator(sel), `${where} ${sel}`).toHaveAttribute("content", byLocale[locale]);
      }
      // Self canonical and og:url on the page's own origin (staging never points at production).
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(new URL(canonical!, origin).pathname, where).toBe(where);
      await expect(page.locator('meta[property="og:url"]'), where).toHaveAttribute("content", canonical!);
      // Share image (owner approval 10 Nov 2026).
      const img = await page.locator('meta[property="og:image"]').getAttribute("content");
      expect(new URL(img!).pathname, where).toBe("/og/nltag-share-1200x630.jpg");
      expect(new URL(img!).origin, where).toBe(new URL(canonical!).origin);
      await expect(page.locator('meta[property="og:image:width"]'), where).toHaveAttribute("content", "1200");
      await expect(page.locator('meta[property="og:image:height"]'), where).toHaveAttribute("content", "630");
      await expect(page.locator('meta[property="og:image:alt"]'), where).toHaveAttribute("content", name[locale]);
      await expect(page.locator('meta[name="twitter:card"]'), where).toHaveAttribute("content", "summary_large_image");
      expect(new URL((await page.locator('meta[name="twitter:image"]').getAttribute("content"))!).pathname, where).toBe("/og/nltag-share-1200x630.jpg");
      await expect(page.locator('meta[name="twitter:image:alt"]'), where).toHaveAttribute("content", name[locale]);
    }
  }
  // The image itself is served.
  const res = await request.get("/og/nltag-share-1200x630.jpg");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toBe("image/jpeg");
  // Other pages never borrow a list page's description.
  const all = Object.values(text).flatMap((t) => [t.en, t.ta]);
  for (const path of ["/en/about", "/en/contact", "/en/ministries", "/ta/about", "/ta/contact", "/ta/ministries"]) {
    await page.goto(path);
    const meta = page.locator('meta[name="description"]');
    const own = (await meta.count()) ? await meta.first().getAttribute("content") : null;
    expect(all, path).not.toContain(own ?? "");
  }
});

test("the Google Search Console ownership file is served as supplied", async ({ request }) => {
  const res = await request.get("/google1ca81fdced7b83d6.html");
  expect(res.status()).toBe(200);
  expect(await res.text()).toBe("google-site-verification: google1ca81fdced7b83d6.html");
});

test("robots.txt and sitemap.xml: production crawl rules, hreflang alternates, nothing private listed (launch 10 Dec 2026)", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("Disallow: /api/");
  expect(robots).toContain("Sitemap: https://nltagkuwait.com/sitemap.xml");
  const res = await request.get("/sitemap.xml");
  expect(res.status()).toBe(200);
  const xml = await res.text();
  for (const path of ["", "/about", "/worship-times", "/sermons", "/music", "/articles", "/verse", "/ministries", "/testimonies", "/contact"]) {
    expect(xml, path).toContain(`<loc>https://nltagkuwait.com/ta${path}</loc>`);
    expect(xml, path).toContain(`<loc>https://nltagkuwait.com/en${path}</loc>`);
  }
  expect(xml).toContain('hreflang="ta"');
  expect(xml).toContain('hreflang="en"');
  for (const hidden of ["/admin", "/account", "/sign-in", "/prayer", "/gallery", "/design-system", "/membership"]) expect(xml, hidden).not.toContain(hidden);
});

test.describe("content visibility", () => {
  test.skip(SEEDED, "empty-state checks run without a database");
  test("unknown page addresses are 404", async ({ page }) => {
    expect((await page.goto("/ta/no-such-page"))?.status()).toBe(404);
    expect((await page.goto("/en/Bad_Slug"))?.status()).toBe(404);
  });

  test("unknown addresses get the site's own 404 in the URL's language (Phase A)", async ({ page }) => {
    for (const [path, h1] of [["/ta/no-such-page", "பக்கம் கிடைக்கவில்லை"], ["/en/a/b/c", "Page not found"], ["/en/sermons/no-such-sermon", "Page not found"], ["/ta/testimonies/x", "பக்கம் கிடைக்கவில்லை"]] as const) {
      expect((await open(page, path))?.status(), path).toBe(404);
      await expect(page.getByRole("heading", { level: 1 }), path).toHaveText(h1);
      await expect(page.getByRole("contentinfo"), path).toBeVisible();
    }
    await checkQuality(page);
  });

  test("without published sermons the page lists and searches the church channel's sermons", async ({ page }) => {
    await open(page, "/en/sermons");
    await page.goto("/en/sermons?q=no-such-words", { waitUntil: "networkidle" });
    await expect(page.locator("main")).toContainText("Nothing matches “no-such-words”.");
    await page.getByRole("link", { name: "Show all sermons" }).click();
    await expect(page).toHaveURL(/\/en\/sermons$/);
    const first = page.locator("[data-media-card] a").first();
    await expect(first).toHaveAttribute("href", /^\/en\/sermons\//);
    await first.click();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("button", { name: /Play video/ })).toBeVisible();
  });

  test("songs and articles have pages before anything is published", async ({ page }) => {
    await open(page, "/en/music");
    await page.locator("main a[href^='/en/music/']").first().click();
    await expect(page).toHaveURL(/\/en\/music\/[a-z0-9-]+$/);
    await expect(page.getByRole("button", { name: /Play video/ })).toBeVisible();
    // Nothing is loaded from YouTube before a visitor asks for it.
    expect(await page.locator("iframe").count()).toBe(0);
    await checkQuality(page);
    await open(page, "/en/articles");
    // Until the first article is published, the church's approved history is the one article.
    await expect(page.locator("main [data-media-card]")).toHaveCount(1);
    await page.locator("main [data-media-card] a").click();
    await expect(page.locator("main")).toContainText("2005");
    await checkQuality(page);
  });

  test("the homepage is complete when nothing is published", async ({ page }) => {
    await open(page, "/ta");
    await expect(page.locator("[data-hero-lead]")).not.toBeEmpty();
    await expect(page.locator("#about")).toContainText("2005");
    await expect(page.locator("main [data-empty-state]")).toHaveCount(0);
    await expect(page.locator("#schedule li")).toHaveCount(5); // Gate 0 schedule never depends on the CMS; special meetings have their own section
    await expect(page.locator("#visit")).toContainText("NECK");
    await open(page, "/ta/verse");
    await expect(page.locator("main")).toContainText("இன்றைய வசனம் விரைவில் வெளியிடப்படும்.");
  });
});

test.describe("published content (seeded fixtures)", () => {
  test.skip(!SEEDED, "needs PUBLIC_E2E_SEEDED=1 and npm run db:seed:public");

  test("homepage (English) shows published records and nothing else", async ({ page }) => {
    await open(page, "/en");
    await expect(page.locator("[data-hero-lead]")).toHaveText("[E2E welcome lead]");
    const main = page.locator("main");
    for (const visible of ["[E2E about]", "[E2E visible announcement]", "[E2E meeting NECK]", "[E2E meeting homes]", "[E2E meeting other]", "[E2E hall]", "[E2E ministry]", "[E2E sermon]", "[E2E testimony]", "[E2E Name]"]) {
      await expect(main, visible).toContainText(visible);
    }
    // Meeting order: soonest first; venue wording; Tamil title beneath the English one.
    const titles = await page.locator("#special-meetings h3").allInnerTexts();
    expect(titles).toEqual(["[E2E meeting NECK]", "[E2E meeting homes]", "[E2E meeting other]"]);
    await expect(page.locator("#special-meetings")).toContainText("Church members' homes");
    await expect(page.locator("#special-meetings [lang=ta]").first()).toBeVisible();
    // Verse: published reference, approved placeholder text (permission not verified).
    await expect(page.locator("#verse figure")).toContainText("[E2E Book 1:1]");
    await expect(page.locator("#verse figure")).toContainText("Verse text appears here once reproduction permission is confirmed.");
    const body = await page.locator("body").innerText();
    expect(body).not.toContain("[E2E hidden");
  });

  test("Tamil pages show the Tamil versions", async ({ page }) => {
    await open(page, "/ta");
    await expect(page.locator("[data-hero-lead]")).toHaveText("[E2E வரவேற்பு முன்னுரை]");
    await expect(page.locator("main")).toContainText("[E2E அறிவிப்பு]");
    await expect(page.locator("#special-meetings h3").first()).toHaveText("[E2E கூட்டம் NECK]");
    await open(page, "/ta/ministries");
    await expect(page.locator("main")).toContainText("[E2E ஊழியம்]");
    await expect(page.locator("main")).not.toContainText("[E2E hidden contact]");
  });

  test("dedicated pages list their records; sermon video links out safely", async ({ page }) => {
    await open(page, "/en/sermons");
    await page.getByRole("link", { name: "[E2E sermon]" }).click();
    const watch = page.getByRole("link", { name: "Watch the sermon" });
    await expect(watch).toHaveAttribute("href", "https://video.example.test/e2e");
    await expect(watch).toHaveAttribute("rel", "noopener noreferrer");
    await open(page, "/en/ministries");
    await expect(page.locator("main")).toContainText("[E2E approved contact]");
    await open(page, "/en/contact");
    await expect(page.locator("main")).toContainText("[E2E contact body]");
    await open(page, "/en/about");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("[E2E about]");
    await expect(page.locator("main")).toContainText("[E2E about body]");
    await open(page, "/en/worship-times");
    await expect(page.locator("main")).toContainText("[E2E visible announcement]");
    await expect(page.locator("main")).not.toContainText("[E2E hidden");
    await open(page, "/en/e2e-extra-page");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("[E2E extra page]");
    expect((await page.goto("/en/e2e-hidden-page"))?.status()).toBe(404);
    expect((await page.goto("/ta/no-such-page"))?.status()).toBe(404);
    await open(page, "/en/testimonies");
    await expect(page.locator("main")).toContainText("[E2E testimony]");
  });
});

test.describe("Phase A: menu, detail pages, sermon search, 404 (seeded fixtures)", () => {
  test.skip(!SEEDED, "needs PUBLIC_E2E_SEEDED=1 and npm run db:seed:public");

  test("published public CMS pages are in the footer; unlisted, draft and reserved pages are not", async ({ page }) => {
    await open(page, "/en/sermons");
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("link", { name: "[E2E extra page]" })).toHaveAttribute("href", "/en/e2e-extra-page");
    await expect(footer).not.toContainText("[E2E hidden page]");
    await expect(footer).not.toContainText("[E2E welcome]");
    await expect(footer.getByRole("link", { name: "[E2E about]" })).toHaveCount(0);
    await open(page, "/ta");
    await expect(page.getByRole("contentinfo").getByRole("link", { name: "[E2E கூடுதல் பக்கம்]" })).toHaveAttribute("href", "/ta/e2e-extra-page");
  });

  test("a sermon has its own page with watch, share and back links", async ({ page }) => {
    await open(page, "/en/sermons");
    await page.getByRole("link", { name: "[E2E sermon]" }).click();
    await expect(page).toHaveURL(/\/en\/sermons\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("[E2E sermon]");
    await expect(page.locator("[data-sermon-meta]")).toContainText("[E2E Speaker]");
    await expect(page.locator("[data-sermon-meta]")).toContainText("[Book 1:1]");
    await expect(page.getByRole("link", { name: "Watch the sermon" })).toHaveAttribute("rel", "noopener noreferrer");
    await expect(page.locator("[data-share]")).toBeVisible();
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "[E2E sermon] · NLTAG");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index, follow$/);
    await checkQuality(page);
    await page.getByRole("main").getByRole("link", { name: "Sermons" }).click();
    await expect(page).toHaveURL(/\/en\/sermons$/);
  });

  test("unpublished sermons and testimonies without permission have no page", async ({ page }) => {
    await open(page, "/en/sermons");
    const href = await page.getByRole("link", { name: "[E2E sermon]" }).getAttribute("href");
    expect((await page.goto(href!.replace("/en/", "/ta/")))?.status()).toBe(200);
    for (const hidden of ["[E2E hidden draft sermon]", "[E2E hidden testimony]"]) await expect(page.locator("body")).not.toContainText(hidden);
    expect((await page.goto("/en/sermons/00000000-0000-4000-8000-000000000000"))?.status()).toBe(404);
  });

  test("a testimony has its own page with the permitted author name", async ({ page }) => {
    await open(page, "/en/testimonies");
    await page.getByRole("link", { name: "[E2E testimony]" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("[E2E testimony]");
    await expect(page.locator("[data-testimony-author]")).toHaveText("[E2E Name]");
    await expect(page.locator("main")).toContainText("[E2E fictional testimony]");
    // After a click the title arrives just after the content; the page must get its own title.
    await expect(page).toHaveTitle(/\[E2E testimony\]/);
    await checkQuality(page);
  });

  test("sermon search and speaker filter work without JavaScript and say when nothing matches", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/en/sermons?q=e2e+speaker");
    await expect(page.locator("main")).toContainText("[E2E sermon]");
    await page.goto("/en/sermons?q=no-such-words");
    await expect(page.locator("main")).toContainText("Nothing matches “no-such-words”.");
    await expect(page.getByRole("link", { name: "Clear search" })).toHaveAttribute("href", "/en/sermons");
    await page.goto("/ta/sermons?q=" + encodeURIComponent("[E2E செய்தி]"));
    await expect(page.locator("main")).toContainText("[E2E செய்தி]");
    await ctx.close();
  });

  test("the search form submits and is accessible", async ({ page }) => {
    await open(page, "/en/sermons");
    await page.getByRole("searchbox", { name: "Search sermons" }).fill("book 1:1");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/q=book/);
    await expect(page.locator("main")).toContainText("[E2E sermon]");
    await checkQuality(page);
  });
});

test("screenshots: every public page in both languages at 390, 768 and 1280", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-1280", "one project takes all three widths");
  test.setTimeout(240_000);
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: width === 768 ? 1024 : 900 });
    for (const locale of LOCALES) {
      for (const route of ROUTES) {
        await open(page, `/${locale}${route}`);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
        const name = `${locale}${route.replace("/", "-") || "-home"}-${width}`;
        await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true, animations: "disabled" });
      }
    }
  }
});
