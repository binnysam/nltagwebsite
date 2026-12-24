import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { useState } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Button, Dialog } from "@/design-system/components";
import { Markdown } from "@/lib/markdown";
import { richToMarkdown } from "@/lib/rich-markdown";
import { addressFrom, ContentEditor, editorErrors, langOfError, type FormValues } from "@/app/admin/_components/ContentEditor.client";
import { fileProblem } from "@/app/admin/_components/pictures.client";
import { MODULES } from "@/server/cms/registry";
import { displayStatus } from "@/server/cms/rules";
import { parseContentForm } from "@/server/cms/schemas";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/app/admin/actions", () => ({ saveContentAction: vi.fn() }));

/** Fictional test content only. */
const PICTURE = "0659b97f-0e12-407d-bc30-063e32d11cc6";
const fromHtml = (html: string) => {
  const el = document.createElement("div");
  el.innerHTML = html;
  return richToMarkdown(el);
};

describe("article text: what staff write becomes safe Markdown", () => {
  it("keeps headings, bold, italics, lists, quotes, links and library pictures", () => {
    expect(fromHtml(
      `<p>First <b>bold </b>and <i>soft</i>.</p><h2>Vision</h2><ul><li>one</li><li>two</li></ul><ol><li>a</li><li>b</li></ol><blockquote>Words</blockquote><p><a href="https://example.org/a(b)">site</a></p><figure data-picture="${PICTURE}"><img src="x"><figcaption>A [test] picture</figcaption></figure>`,
    )).toBe(
      `First **bold** and _soft_.\n\n## Vision\n\n- one\n- two\n\n1. a\n2. b\n\n> Words\n\n[site](https://example.org/a%28b%29)\n\n![A test picture](/content-image/${PICTURE}/960)`,
    );
  });

  it("drops styling and anything else that is pasted, but keeps the words", () => {
    expect(fromHtml(`<div style="color:red"><span onclick="x()">Pasted</span> <u>words</u></div><table><tbody><tr><td>cell</td></tr></tbody></table>`)).toBe("Pasted words\n\ncell");
    expect(fromHtml("<p><br></p>")).toBe("");
  });

  it("survives a round trip through the renderer", () => {
    const text = `One **bold** and _soft_ [link](https://example.org/).\n\n## Title\n\n- a\n- b\n\n> Quote\n\n![Picture](/content-image/${PICTURE}/960)`;
    const { container } = render(<Markdown source={text} />);
    container.querySelectorAll("figure").forEach((f) => (f.dataset.picture ??= PICTURE));
    expect(richToMarkdown(container)).toBe(text);
  });

  it("shows only pictures from the church library; others stay text", () => {
    const { container } = render(<Markdown source={`![Ours](/content-image/${PICTURE}/960)\n\n![Theirs](https://example.org/x.png)\n\n![Odd](/content-image/../secret/960)`} />);
    const images = container.querySelectorAll("img");
    expect(images).toHaveLength(1);
    expect(images[0]!.getAttribute("src")).toContain(`/content-image/${PICTURE}/`);
  });
});

describe("article editor helpers", () => {
  it("suggests a web address from the English title", () => {
    expect(addressFrom("  Born from a Desire: God’s house! ")).toBe("born-from-a-desire-gods-house");
    expect(addressFrom("தமிழ்")).toBe("");
    expect(addressFrom("x".repeat(200)).length).toBeLessThanOrEqual(80);
  });

  it("opens the language tab where a field is wrong", () => {
    expect([langOfError("en.title"), langOfError("ta.bodyMd"), langOfError("detail.coverAltTa"), langOfError("detail.coverAltEn"), langOfError("slug")]).toEqual(["en", "ta", "ta", "en", null]);
    expect(editorErrors({ "ta.title": "Add a title" }, { en: " ", ta: "" })).toEqual({ "en.title": "Add a title" });
    expect(editorErrors({ "ta.title": "Too long" }, { en: "", ta: "x" })).toEqual({ "ta.title": "Too long" });
  });

  it("says why a file cannot be uploaded", () => {
    expect(fileProblem({ type: "image/webp", size: 1000 })).toBeNull();
    expect(fileProblem({ type: "application/pdf", size: 1000 })).toMatch(/not a picture/);
    expect(fileProblem({ type: "image/svg+xml", size: 1000 })).toMatch(/not a picture/);
    expect(fileProblem({ type: "image/png", size: 3 * 1024 * 1024 })).toBe("Too large: 3.0 MB. The limit is 2 MB.");
    expect(fileProblem({ type: "image/png", size: 0 })).toMatch(/empty/);
  });

  it("a cover picture needs words in every language the article has", () => {
    const parse = (fields: Record<string, string>) => {
      const f = new FormData();
      for (const [k, v] of Object.entries({ "detail.coverAssetId": PICTURE, ...fields })) f.set(k, v);
      const r = parseContentForm("ARTICLE", f);
      return r.ok ? [] : Object.keys(r.errors);
    };
    expect(parse({ "en.title": "T" })).toEqual(["detail.coverAltEn"]);
    expect(parse({ "ta.title": "த" })).toEqual(["detail.coverAltTa"]);
    expect(parse({ "en.title": "T", "detail.coverAltEn": "What it shows" })).toEqual([]);
  });

  it("a draft that was sent back says Needs changes", () => {
    const base = { type: "ARTICLE" as const, status: "DRAFT" as const, deletedAt: null, publishAt: null, expiresAt: null };
    expect(displayStatus({ ...base, reviewNote: "Add the Tamil text" }, new Date())).toBe("Needs changes");
    expect(displayStatus({ ...base, reviewNote: null }, new Date())).toBe("Draft");
  });
});

describe("Dialog", () => {
  beforeAll(() => {
    // jsdom has no showModal; emulate it, with the close event.
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) { this.open = true; };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) { this.open = false; this.dispatchEvent(new Event("close")); };
  });
  function Page({ onClose = () => {} }: { onClose?: () => void }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Dialog open={open} onClose={() => { onClose(); setOpen(false); }} title="Choose a picture" lead="From the library." actions={<Button>Use it</Button>}>
          <label>Search <input type="text" /></label>
        </Dialog>
      </>
    );
  }
  it("is named and described, moves focus to the first field, and closes once", async () => {
    const onClose = vi.fn();
    render(<Page onClose={onClose} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    const dialog = screen.getByRole("dialog", { name: "Choose a picture" });
    expect(dialog).toHaveAccessibleDescription("From the library.");
    expect(screen.getByLabelText("Search")).toHaveFocus();
    const result = await axe.run(dialog, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
    expect(result.violations.map((v) => v.id)).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe("one editor for every content type (owner decision, 24 Dec 2026)", () => {
  const blank = { title: "", summary: "", bodyMd: "", seoTitle: "", seoDescription: "", state: "DRAFT" as const };
  const show = (mod: (typeof MODULES)[number], over: Partial<FormValues> = {}) =>
    render(
      <ContentEditor
        mod={mod} status={<span>Draft</span>} published={false} canSubmit canPublish isPublisher readOnly={false} pictures={[]}
        values={{ slug: "", visibility: "PUBLIC", featured: false, publishAt: "", expiresAt: "", ta: { ...blank }, en: { ...blank }, detail: { anonymous: true }, ...over }}
      />,
    );
  /** Every detail field the server reads, by type: none may go missing from a form. */
  const DETAIL: Record<string, string[]> = {
    PAGE: [], ANNOUNCEMENT: [],
    EVENT: ["startsAt", "endsAt", "locationKind", "locationText"],
    SERMON: ["speaker", "bibleReference", "sermonDate", "videoUrl", "thumbnailAssetId"],
    SONG: ["singerTa", "singerEn", "language", "length", "sharedOn", "videoUrl", "coverAssetId"],
    ARTICLE: ["topicTa", "topicEn", "writer", "coverAltTa", "coverAltEn", "coverAssetId"],
    MINISTRY: ["imageAssetId", "contactText"],
    TESTIMONY: ["authorDisplayName", "anonymous"],
    VERSE: ["cardVariant", "preset", "referenceTa", "textTa", "referenceEn", "textEn"],
  };

  it.each(MODULES.map((m) => [m.type, m] as const))("%s: posts every field, one language on screen, no axe violations", async (type, mod) => {
    const { container } = show(mod);
    const keys = new Set([...new FormData(container.querySelector("form")!).keys()]);
    const want = [
      "type", ...(["en", "ta"] as const).flatMap((l) => [`${l}.title`, `${l}.state`, ...(mod.supports.summary ? [`${l}.summary`] : []), ...(mod.supports.body ? [`${l}.bodyMd`] : []), ...(mod.supports.seo ? [`${l}.seoTitle`, `${l}.seoDescription`] : [])]),
      ...(mod.slugAllowed ? ["slug"] : []), ...(mod.supports.visibility ? ["visibility"] : []), ...(mod.supports.schedule ? ["publishAt", "expiresAt"] : []),
      ...DETAIL[type]!.map((k) => `detail.${k}`),
    ];
    expect([...keys].sort()).toEqual(want.sort());
    expect(screen.getByRole("tab", { name: "English" })).toHaveAttribute("aria-selected", "true");
    expect(container.querySelector("#panel-ta")).not.toBeVisible();
    await userEvent.click(screen.getByRole("tab", { name: "தமிழ்" }));
    expect(container.querySelector("#panel-ta")).toBeVisible();
    expect(container.querySelector("#panel-en")).not.toBeVisible();
    const result = await axe.run(container, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
    expect(result.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  });

  it("suggests an address only for types whose page uses it, not for meetings", async () => {
    const mod = (t: string) => MODULES.find((m) => m.type === t)!;
    const typed = async (t: string) => {
      const { container, unmount } = show(mod(t));
      await userEvent.type(container.querySelector("#f-en-title")!, "Hope Today");
      const v = container.querySelector<HTMLInputElement>("#f-slug")!.value;
      unmount();
      return v;
    };
    expect(await typed("SERMON")).toBe("hope-today");
    expect(await typed("EVENT")).toBe("");
  });

  it("a testimony has no picture tool: the website never serves pictures inside one", () => {
    const { unmount } = show(MODULES.find((m) => m.type === "TESTIMONY")!);
    expect(screen.queryByRole("button", { name: /picture/i })).toBeNull();
    unmount();
    show(MODULES.find((m) => m.type === "ANNOUNCEMENT")!);
    expect(screen.getByRole("button", { name: /picture/i })).toBeInTheDocument();
  });

  it("opens on Tamil when only Tamil is written", () => {
    show(MODULES.find((m) => m.type === "TESTIMONY")!, { ta: { ...blank, title: "சோதனை" } });
    expect(screen.getByRole("tab", { name: "தமிழ்" })).toHaveAttribute("aria-selected", "true");
  });
});
