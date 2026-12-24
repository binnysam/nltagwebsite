import { act, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { existsSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { channelSongs } from "@/content/channel-content";
import { CardPicture, CardRail, ColorBand, Cutout, MediaCard, PageMotion, TrackList } from "@/design-system/components";

vi.mock("next/navigation", () => ({ usePathname: () => "/en" }));

/** Fictional test content only. */
const publicFile = (src: string) => existsSync(path.join(process.cwd(), "public", src));
async function noViolations(el: HTMLElement) {
  const r = await axe.run(el, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
  expect(r.violations.map((v) => v.id)).toEqual([]);
}
afterEach(() => { vi.unstubAllGlobals(); document.body.innerHTML = ""; });

describe("MediaCard", () => {
  const painting = { kind: "painting", name: "david" } as const;
  it("is one link named by its title; the painting is decoration and the action word is not read twice", async () => {
    const { container } = render(
      <MediaCard picture={painting} type="Sermon" title={{ text: "[Test sermon]", lang: "en" }} subtitle={{ text: "[சோதனை]", lang: "ta" }} details="20 min" href="/en/sermons/x" action="Watch" play />,
    );
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "[Test sermon]" })).toHaveAttribute("href", "/en/sermons/x");
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
    expect(screen.getByText("[சோதனை]")).toHaveAttribute("lang", "ta");
    expect(screen.getByText("Watch")).toHaveAttribute("aria-hidden", "true");
    for (const src of container.querySelector("img")!.getAttribute("srcset")!.split(", ").map((s) => s.split(" ")[0]!)) expect(publicFile(src), src).toBe(true);
    await noViolations(container);
  });
  it("without a page of its own it has no link; an uploaded picture keeps its description", () => {
    const { container } = render(<MediaCard picture={{ kind: "upload", assetId: "abc", alt: "A test picture" }} title={{ text: "[Card]", lang: "en" }} />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("img", { name: "A test picture" })).toHaveAttribute("src", "/content-image/abc/480");
    expect(container.querySelector("img")).toHaveAttribute("loading", "lazy");
  });
});

describe("Song thumbnails", () => {
  const files = (el: HTMLElement) => el.querySelector("img")!.getAttribute("srcset")!.split(", ").map((x) => x.split(" ")[0]!);
  it("every built-in song has its own square picture for cards and 16:9 picture for its page", () => {
    const songs = channelSongs("en");
    expect(new Set(songs.map((s) => JSON.stringify(s.picture))).size).toBe(songs.length);
    for (const s of songs) for (const shape of ["square", "wide"] as const) {
      const { container, unmount } = render(<CardPicture picture={s.picture} shape={shape} sizes="100vw" />);
      expect(container.querySelector("img")).toHaveAttribute("alt", "");
      for (const src of files(container)) {
        expect(src).toMatch(new RegExp(`^/images/site/song-[a-z-]+-${shape}_\\d+\\.webp$`));
        expect(publicFile(src), src).toBe(true);
      }
      unmount();
    }
  });
});

describe("Cutout, ColorBand and TrackList", () => {
  it("every cut-out has both files and a fixed size", () => {
    for (const name of ["david", "ruth", "sister", "check"] as const) {
      const { container, unmount } = render(<Cutout name={name} alt="" />);
      const img = container.querySelector("img")!;
      expect(Number(img.getAttribute("width"))).toBeGreaterThan(0);
      for (const src of img.getAttribute("srcset")!.split(", ").map((s) => s.split(" ")[0]!)) expect(publicFile(src), src).toBe(true);
      unmount();
    }
  });
  it("dark bands switch the focus ring and text; the pale one does not", () => {
    const { container } = render(<><ColorBand>a</ColorBand><ColorBand tone="strong">b</ColorBand><ColorBand tone="subtle">c</ColorBand></>);
    expect([...container.children].map((e) => e.hasAttribute("data-on-dark"))).toEqual([true, true, false]);
  });
  it("lists tracks as links with title and length", async () => {
    const { container } = render(<TrackList label="Songs" items={[{ id: "1", title: "[Song]", length: "4:46", href: "https://example.org/", data: { "data-start": "12" } }]} />);
    const link = within(screen.getByRole("list", { name: "Songs" })).getByRole("link", { name: /\[Song\]\s*4:46/ });
    expect(link).toHaveAttribute("data-start", "12");
    await noViolations(container);
  });
});

describe("CardRail", () => {
  it("shows no arrows when everything fits", () => {
    render(<CardRail heading={<h2>Songs</h2>} label="Songs" earlierLabel="Earlier" moreLabel="More"><li>one</li></CardRail>);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("list", { name: "Songs" })).not.toHaveAttribute("tabindex");
  });
  it("shows arrows and can be reached by keyboard when it scrolls", () => {
    const wide = vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(900);
    const seen = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
    try {
      render(<CardRail heading={<h2>Songs</h2>} label="Songs" earlierLabel="Earlier" moreLabel="More"><li>one</li><li>two</li></CardRail>);
      expect(screen.getByRole("button", { name: "Earlier" })).toHaveAttribute("aria-disabled", "true");
      expect(screen.getByRole("button", { name: "More" })).not.toHaveAttribute("aria-disabled");
      expect(screen.getByRole("list", { name: "Songs" })).toHaveAttribute("tabindex", "0");
    } finally { wide.mockRestore(); seen.mockRestore(); }
  });
});

describe("PageMotion", () => {
  let report: (entries: { isIntersecting: boolean; target: Element }[]) => void = () => {};
  function browser(reduced: boolean) {
    const listeners: (() => void)[] = [];
    vi.stubGlobal("matchMedia", () => ({ matches: reduced, addEventListener: (_: string, f: () => void) => listeners.push(f), removeEventListener: () => {} }));
    vi.stubGlobal("IntersectionObserver", class { constructor(cb: typeof report) { report = cb; } observe() {} unobserve() {} disconnect() {} });
    document.body.innerHTML = '<div id="a" data-reveal=""></div><div id="b" data-reveal="card"></div><div id="c" data-parallax="figure"></div>';
    const below = (id: string) => vi.spyOn(document.getElementById(id)!, "getBoundingClientRect").mockReturnValue({ top: 5000, bottom: 5100, height: 100 } as DOMRect);
    below("b");
    return { listeners, b: document.getElementById("b")!, a: document.getElementById("a")!, c: document.getElementById("c")! };
  }
  it("hides only what is below the screen, and shows it once it arrives", () => {
    const { a, b } = browser(false);
    render(<PageMotion />);
    expect(a.dataset.reveal).toBe("");
    expect(b.dataset.reveal).toBe("wait-card");
    act(() => report([{ isIntersecting: true, target: b }]));
    expect(b.dataset.reveal).toBe("in-card");
  });
  it("leaves cards further along a sideways row alone", () => {
    const { b } = browser(false);
    vi.spyOn(b, "getBoundingClientRect").mockReturnValue({ top: 5000, left: 4000 } as DOMRect);
    render(<PageMotion />);
    expect(b.dataset.reveal).toBe("card");
  });
  it("does nothing with reduced motion", () => {
    const { b, c } = browser(true);
    render(<PageMotion />);
    expect(b.dataset.reveal).toBe("card");
    expect(c.style.transform).toBe("");
  });
  it("stops at once when reduced motion is turned on, and shows everything", () => {
    const { b, c, listeners } = browser(false);
    render(<PageMotion />);
    expect(c.style.transform).not.toBe("");
    act(() => listeners.forEach((f) => f()));
    expect(b.dataset.reveal).toBe("card");
    expect(c.style.transform).toBe("");
  });
});
