# Page composition patterns

> **Public pages since 24 Dec 2026 (minimal redesign, owner approval):** use "Public pages: minimal style" below. The older sections still apply to admin, account and gallery pages.

## Public pages: minimal style
- **Shell:** `PublicShell` → dark `SiteHeader` → `<main>` → closing pale band (`ClosingBand`: Join us this Friday) → dark `SiteFooter` with four groups of links.
- **Opening:** `PageBand`: one flat taupe `ColorBand` with the h1 centred, a short lead and, where it helps, one painted `Cutout` that steps over the band's edge. The homepage band is taller, with David and two fact cards. No gradient, no photo, no shadow.
- **Sections:** `Block` with `Words` (small eyebrow, title, lead). The space between sections is `--site-gap`; no lines between them. At most one dark band between white sections.
- **Cards:** `MediaCard` on a grid or in a `CardRail`; songs use the square picture, everything else 16:9. On phones, songs become list rows (`rowOnPhone`).
- **Pictures:** only church paintings approved in NLTAG_Artwork (`src/content/paintings.ts`) or pictures staff uploaded with a description. Never photos of people and never YouTube thumbnails, except the six built-in songs (`songPictureNames`, owner request 24 Dec 2026): their own thumbnails, square on cards and 16:9 on the song's page.
- **Nothing published yet:** sermons, songs and testimonies come from the church's own YouTube channel (`src/content/channel-content.ts`); other lists show their designed empty state.
- **Movement:** `docs/design-system/motion/motion.md`, "Parallax and reveals".

## Page shell
```tsx
<SiteHeader locale={locale} navItems={…} cta={…} />
<main id="main">
  <Container>
    <Section aria-labelledby="x">
      <SectionIntro headingId="x" eyebrow="…" title="…" lead="…" action={<ButtonLink …/>} />
      {/* content */}
    </Section>
  </Container>
</main>
```

## Section rhythm
Sections are separated by padding only (64px phone, 96px from 1024px). Use a `Divider` only between list items or when two sections share a surface.

## Section micro-hero → content
Eyebrow, display-l heading, lead, one pill CTA, then the content. Left-aligned. At most one CTA per intro.

## Lists before grids
Schedules, events lists and forms are single-column editorial lists with line-10 dividers. Use a bento grid (12-column `Grid`, cards spanning different widths) only when items genuinely differ in weight, e.g. one featured sermon beside smaller ones.

## Gradients on a page
At most one gradient-led element per viewport outside the hero (a verse card or a meeting card row). Everything else stays on paper.

## Bilingual blocks
Page language first; the other language beneath in 14px ink-500 with its own `lang` (schedule names, special meeting titles). Never place Tamil and English at equal weight side by side except in the Split C verse card.

## Empty and fallback states
Use designed fallback copy from `ui-strings` (e.g. `verse.fallback`, `special.empty`). Never fill gaps with invented church content; missing content stays unpublished and is marked CONTENT REQUIRED in the CMS.

## Public pages (Phase 5)
Every public page uses `PublicShell` (`src/app/[locale]/_components/PublicShell.tsx`): SiteHeader (four links, one CTA) → `<main id="main">` → SiteFooter. Dedicated pages open with `PageHead` (one h1, display-l, optional lead) and then the content without a second heading. Homepage sections use `PublicSection` (SectionIntro + content); "View all" is a secondary pill in the intro's action slot. Section renderers in `_components/sections.tsx` are shared by the homepage and the dedicated pages, so a record looks the same everywhere.

Empty CMS sections show one quiet line between hairlines (`section.comingSoon`, or `special.empty` for meetings) — never sample content. Gradients outside the hero: the special-meeting card row and the verse card only, in separate sections.
