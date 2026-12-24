"use client";

import { useEffect, useMemo, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { Button, Dialog, TextField } from "@/design-system/components";
import { Icon, type IconName } from "@/design-system/primitives";
import { Markdown, safeHref } from "@/lib/markdown";
import { richToMarkdown } from "@/lib/rich-markdown";
import { PicturePicker, staffPicture, type LibraryPicture } from "./pictures.client";
import styles from "./content-editor.module.css";

type Tool = "heading" | "bold" | "italic" | "list" | "quote" | "link" | "image";
const TOOLS: { tool: Tool; label: string }[] = [
  { tool: "heading", label: "Heading" }, { tool: "bold", label: "Bold" }, { tool: "italic", label: "Italic" }, { tool: "list", label: "List" },
  { tool: "quote", label: "Quote" }, { tool: "link", label: "Link" }, { tool: "image", label: "Picture" },
];

const run = (command: string, value?: string) => document.execCommand(command, false, value);

/**
 * Text of a content item, written as it will look: headings, bold, italic, lists, quotes, links and
 * library pictures. It posts Markdown (src/lib/rich-markdown.ts), which the server checks and the
 * website renders with its own safe renderer; pasted text arrives without its styling.
 */
export function RichText({ id, name, label, lang, defaultValue, error, pictures, readOnly }: {
  id: string; name: string; label: string; lang?: "ta"; defaultValue: string; error?: string; pictures?: LibraryPicture[]; readOnly?: boolean;
}) {
  const [value, setValue] = useState(defaultValue);
  const [on, setOn] = useState<Partial<Record<Tool, boolean>>>({});
  const [ask, setAsk] = useState<"link" | "image" | null>(null);
  const [linkError, setLinkError] = useState("");
  const area = useRef<HTMLDivElement>(null);
  const place = useRef<Range | null>(null);
  // React writes the first version only; after that the browser owns this part of the page.
  const first = useMemo(() => (defaultValue ? <Markdown source={defaultValue} pictureSrc={(pic) => staffPicture(pic)} /> : <div><p><br /></p></div>), [defaultValue]);

  useEffect(() => {
    const look = () => {
      const s = document.getSelection();
      if (!s?.anchorNode || !area.current?.contains(s.anchorNode)) return;
      const el = s.anchorNode instanceof Element ? s.anchorNode : s.anchorNode.parentElement;
      const inside = (q: string) => { const m = el?.closest(q); return Boolean(m && area.current!.contains(m)); };
      setOn({ heading: inside("h1,h2,h3"), bold: inside("b,strong"), italic: inside("i,em"), list: inside("ul,ol"), quote: inside("blockquote"), link: inside("a") });
      place.current = s.rangeCount ? s.getRangeAt(0).cloneRange() : null;
    };
    document.addEventListener("selectionchange", look);
    return () => document.removeEventListener("selectionchange", look);
  }, []);

  const changed = () => { if (area.current) setValue(richToMarkdown(area.current)); };
  const restore = () => {
    area.current?.focus();
    const s = document.getSelection();
    if (place.current && area.current?.contains(place.current.startContainer)) {
      s?.removeAllRanges();
      s?.addRange(place.current);
    }
  };

  const use = (tool: Tool) => {
    if (tool === "link" && !on.link) { setLinkError(""); setAsk("link"); return; }
    if (tool === "image") { setAsk("image"); return; }
    restore();
    if (tool === "bold" || tool === "italic") run(tool);
    if (tool === "heading") run("formatBlock", on.heading ? "p" : "h2");
    if (tool === "list") run("insertUnorderedList");
    if (tool === "quote") run(on.quote ? "outdent" : "formatBlock", on.quote ? undefined : "blockquote");
    if (tool === "link") run("unlink");
    changed();
  };

  const addLink = (raw: string, words: string) => {
    const typed = raw.trim();
    const href = safeHref(/^[\w-]+(\.[\w-]+)+/.test(typed) ? `https://${typed}` : typed);
    if (!href) { setLinkError("Write a web address, for example https://nltagkuwait.com."); return; }
    setAsk(null);
    // The dialog gives focus back to the page first.
    requestAnimationFrame(() => {
      restore();
      const s = document.getSelection();
      if (s?.isCollapsed) run("insertText", words.trim() || typed);
      if (s?.isCollapsed && s.anchorNode) {
        const n = (words.trim() || typed).length;
        const r = document.createRange();
        r.setStart(s.anchorNode, Math.max(0, s.anchorOffset - n));
        r.setEnd(s.anchorNode, s.anchorOffset);
        s.removeAllRanges();
        s.addRange(r);
      }
      run("createLink", href);
      changed();
    });
  };

  const addPicture = (p: LibraryPicture | null) => {
    if (!p || !area.current) return;
    const figure = document.createElement("figure");
    figure.dataset.picture = p.id;
    figure.contentEditable = "false";
    const img = document.createElement("img");
    img.src = staffPicture(p.id);
    img.alt = "";
    const caption = document.createElement("figcaption");
    caption.contentEditable = "true";
    caption.textContent = (lang === "ta" ? p.altTa || p.altEn : p.altEn || p.altTa) ?? "";
    figure.append(img, caption);
    const root = area.current.firstElementChild instanceof HTMLDivElement ? area.current.firstElementChild : area.current;
    let at: Node | null = place.current?.startContainer ?? null;
    while (at && at.parentNode !== root) at = at.parentNode;
    const after = document.createElement("p");
    after.append(document.createElement("br"));
    if (at) (at as ChildNode).after(figure, after);
    else root.append(figure, after);
    changed();
  };

  const paste = (e: ClipboardEvent) => {
    e.preventDefault();
    run("insertText", e.clipboardData.getData("text/plain"));
  };
  const keys = (e: KeyboardEvent) => {
    // The caption is one line.
    if (e.key === "Enter" && (e.target as HTMLElement).closest?.("figcaption")) e.preventDefault();
  };

  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={styles.rich}>
      <span id={`${id}-label`} className={styles.richLabel}>{label}</span>
      <input type="hidden" name={name} value={value} />
      <div className={styles.richBox} data-invalid={error ? "" : undefined}>
        <div role="toolbar" aria-label={`${label}: tools`} aria-controls={id} className={styles.richTools}>
          {TOOLS.filter((t) => pictures || t.tool !== "image").map(({ tool, label: words }) => (
            <button
              key={tool} type="button" aria-label={words} title={words} aria-pressed={tool === "image" ? undefined : Boolean(on[tool])} disabled={readOnly}
              onMouseDown={(e) => e.preventDefault()} onClick={() => use(tool)}
            >
              <Icon name={tool as IconName} />
            </button>
          ))}
        </div>
        <div
          ref={area} id={id} className={styles.richArea} contentEditable={!readOnly} suppressContentEditableWarning role="textbox" aria-multiline="true" tabIndex={0}
          aria-labelledby={`${id}-label`} aria-describedby={errorId} aria-invalid={error ? true : undefined} aria-readonly={readOnly || undefined} lang={lang} data-empty={value ? undefined : ""}
          onFocus={() => run("defaultParagraphSeparator", "p")} onInput={changed} onPaste={paste} onKeyDown={keys} onDrop={(e) => e.preventDefault()}
        >
          {first}
        </div>
      </div>
      {error ? <p id={errorId} className={styles.richError}>{error}</p> : null}
      <Dialog open={ask === "link"} onClose={() => setAsk(null)} title="Add a link">
        <LinkFields error={linkError} onAdd={addLink} onCancel={() => setAsk(null)} />
      </Dialog>
      {pictures ? <PicturePicker open={ask === "image"} onClose={() => setAsk(null)} pictures={pictures} onPick={addPicture} /> : null}
    </div>
  );
}

/** Not a <form>: this sits inside the editor's own form. */
function LinkFields({ error, onAdd, onCancel }: { error: string; onAdd: (href: string, words: string) => void; onCancel: () => void }) {
  const [href, setHref] = useState("");
  const [words, setWords] = useState("");
  const enter = (e: KeyboardEvent) => { if (e.key === "Enter") { e.preventDefault(); onAdd(href, words); } };
  return (
    <div className={styles.linkFields} onInput={(e) => e.stopPropagation()}>
      <TextField id="link-href" label="Web address" autoFocus inputMode="url" autoComplete="off" value={href} error={error || undefined} onChange={(e) => setHref(e.target.value)} onKeyDown={enter} />
      <TextField id="link-words" label="Words to show" requirementText="Optional" hint="Used when no text is selected." value={words} onChange={(e) => setWords(e.target.value)} onKeyDown={enter} />
      <div className={styles.buttons}><Button onClick={() => onAdd(href, words)}>Add link</Button><Button variant="secondary" onClick={onCancel}>Cancel</Button></div>
    </div>
  );
}
