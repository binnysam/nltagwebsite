# Motion

**Status:** tokens (Phase 2) and homepage hero (Phase 3) implemented · Spec: Phase 1 §8

## Tokens
| Token | Value | Use |
|---|---|---|
| `--motion-duration-instant` | 80ms | press scale |
| `--motion-duration-fast` | 140ms | colour, border |
| `--motion-duration-standard` | 220ms | hover lift, row tint, header shadow |
| `--motion-duration-emphasis` | 360ms | reveals, dialogs in |
| `--motion-duration-slow` | 560ms | rare large panels |
| `--motion-hero-cycle` | 48s | hero field drift |
| `--motion-hero-preset-cycle` | 120s (`hero-cycle × 2.5`) | hero preset crossfade: 24s per preset `[ADDITION]` |
| `--motion-ease-standard / -enter / -exit / -ambient` | (0.2,0,0,1) / (0.05,0.7,0.1,1) / (0.3,0,0.8,0.15) / (0.45,0,0.55,1) | |
| `--motion-distance-subtle / -standard` | 8 / 16px | reveal offsets |
| `--motion-lift-hover` / `--motion-scale-press` | −2px / 0.98 | cards / buttons |
| `--motion-stagger` | 60ms, max 4 items | list reveals |

## Rules
- Under `prefers-reduced-motion: reduce` every duration, distance, lift, and scale resolve to zero/neutral (verified in the browser suite).
- Only `transform` and `opacity` animate; colour changes use the fast duration.
- No scroll-jacking, bounce, or looping motion outside the hero. Parallax is allowed only as described in "Parallax and reveals" (owner approval, 24 Dec 2026). The loading indicator is static (owner decision, Phase 2 review). `npm run test` fails if any `@keyframes` appears outside `Hero/hero.module.css` and `styles/motion.css`, or if they change anything but `opacity` and `transform`; the browser suite fails if a homepage animation repeats or changes anything else.
- Content is visible without JavaScript and before any reveal.
- Gradients other than the hero never animate (`animation-name: none` is asserted on the verse card).

## Parallax and reveals (public site, owner approval 24 Dec 2026)
Files: `src/design-system/styles/motion.css` (opening, reveals) and `components/PageMotion/PageMotion.client.tsx` (scroll). Mark elements with data attributes; never write scroll code in a page.

| Attribute | Movement |
|---|---|
| `data-opening`, `data-opening="figure"` | Once, on arrival: fade and rise 24px, 560ms; the figure starts 240ms later |
| `data-reveal`, `data-reveal="card"` | Once, when a block that started below the screen arrives: fade and rise 16px (cards 24px), staggered by `order(n)` |
| `data-parallax="lead"` | Opening words drift down at 30% of the scroll and fade by 420px |
| `data-parallax="figure"` | Opening figure moves 10% slower than the page, at most 90px |
| `data-parallax="rise"` | A portrait rises 56px into its band |
| `data-parallax="drift"` | A standing figure slides 90px while its band crosses the screen |

- `data-parallax-area` marks the band that drives `rise` and `drift`. Under 561px every distance is halved.
- Only what starts below the screen is ever hidden, so a page is complete without JavaScript and before hydration.
- Reduced motion: no opening, no reveals, no parallax; turning it on while a page is open stops everything at once.
- Never on text people are reading, forms, admin or account pages.

## Homepage hero (Phase 3)
> The homepage has shown a still picture since 23 Dec 2026 and the taupe band with David since the redesign of 24 Dec 2026 (owner decisions); the animated `Hero` below is kept in the design system and tested on the gallery page `/design-system/hero`.

Component spec: `components/hero.md`.

| Layer | Motion | Rule |
|---|---|---|
| Five approved presets (Vaigarai → Andhi → Kadal → Thalir → Manal) | `hero-preset-crossfade`: opacity, 120s cycle, ≈17s hold and ≈7s crossfade each, `--motion-ease-ambient` | Same timeline for all layers; first frame is Vaigarai |
| Four approved hero fields at 0.35 opacity | `hero-field-drift`: transform, 48s alternate (Phase 1 keyframes) | Soft edges in `radial-gradient(closest-side, …)`; no blur filter |
| Grain | none | Static tile |

When it moves: only after hydration, while the viewer has not paused it, while it is on screen, and when reduced motion is not requested. Otherwise it shows the first frame, still.

Control: 44px glass icon button (solid fill, no backdrop blur), bottom right, pause/play in the page language, remembered for the visit. Hidden under reduced motion and absent without JavaScript (the hero is then still).

Measured (Phase 3 report §3): 60 fps at 390px / 3× DPR with CPU slowed 4× and 6×; no layout or paint during motion; CLS from motion and the control: 0. **Still open: a check on a real low-end Android phone** (pre-launch checklist item 10).
