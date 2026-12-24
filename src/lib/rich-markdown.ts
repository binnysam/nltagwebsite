/**
 * What staff write in the article editor (a small set of HTML elements in the browser) → the
 * Markdown that src/lib/markdown.tsx renders. Anything outside that set keeps its words and loses
 * its styling, so nothing pasted or typed can bring markup to the website.
 */
const BLOCKS = new Set(["P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6", "UL", "OL", "LI", "BLOCKQUOTE", "FIGURE", "SECTION", "ARTICLE"]);
const isElement = (n: Node): n is HTMLElement => n.nodeType === 1;
const isBlock = (n: Node) => isElement(n) && BLOCKS.has(n.tagName);
const hasBlock = (el: HTMLElement) => [...el.childNodes].some((c) => isBlock(c));

/** Puts marks around the words only: "** bold **" would not be bold. */
function mark(text: string, sign: string): string {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)!;
  // One mark per line: the renderer reads line by line.
  return m[2] ? `${m[1]}${m[2].split("\n").map((l) => (l.trim() ? `${sign}${l.trim()}${sign}` : l)).join("\n")}${m[3]}` : text;
}

function inline(node: Node): string {
  if (node.nodeType === 3) return (node.nodeValue ?? "").replace(/[\s\u00a0]+/g, " ").replace(/[\u200b\ufeff]/g, "");
  if (!isElement(node)) return "";
  if (node.tagName === "BR") return "\n";
  const text = [...node.childNodes].map(inline).join("");
  switch (node.tagName) {
    case "B": case "STRONG": return mark(text, "**");
    case "I": case "EM": return mark(text, "_");
    case "A": {
      const href = node.getAttribute("href") ?? "";
      return text.trim() && href ? `[${text.trim()}](${href.replace(/\s/g, "%20").replace(/[()]/g, (c) => (c === "(" ? "%28" : "%29"))})` : text;
    }
    default: return text;
  }
}

const tidy = (text: string) => text.split("\n").map((l) => l.replace(/ {2,}/g, " ").trim()).join("\n").trim();
const oneLine = (text: string) => tidy(text).replace(/\n+/g, " ");

function blocksOf(parent: HTMLElement): string[] {
  const out: string[] = [];
  let run = "";
  const flush = () => {
    const t = tidy(run);
    if (t) out.push(...t.split(/\n{2,}/));
    run = "";
  };
  for (const node of parent.childNodes) {
    if (!isElement(node) || !isBlock(node)) {
      run += inline(node);
      continue;
    }
    flush();
    if (node.tagName === "FIGURE") {
      const id = node.dataset.picture;
      const caption = oneLine(node.querySelector("figcaption")?.textContent ?? "").replace(/[[\]]/g, "");
      if (id) out.push(`![${caption}](/content-image/${id}/960)`);
    } else if (/^H[1-6]$/.test(node.tagName)) {
      const t = oneLine(inline(node)).replace(/\*\*/g, "");
      if (t) out.push(`${node.tagName === "H1" || node.tagName === "H2" ? "##" : "###"} ${t}`);
    } else if (node.tagName === "UL" || node.tagName === "OL") {
      const items = [...node.querySelectorAll("li")].map((li) => {
        const own = li.cloneNode(true) as HTMLElement;
        own.querySelectorAll("ul,ol").forEach((n) => n.remove());
        return oneLine(blocksOf(own).join(" "));
      }).filter(Boolean);
      if (items.length) out.push(items.map((t, i) => (node.tagName === "UL" ? `- ${t}` : `${i + 1}. ${t}`)).join("\n"));
    } else if (node.tagName === "BLOCKQUOTE") {
      const t = blocksOf(node).join("\n");
      if (t) out.push(t.split("\n").map((l) => `> ${l}`).join("\n"));
    } else if (hasBlock(node)) {
      out.push(...blocksOf(node));
    } else {
      const t = tidy(inline(node));
      if (t) out.push(...t.split(/\n{2,}/));
    }
  }
  flush();
  return out;
}

export const richToMarkdown = (root: HTMLElement) => blocksOf(root).join("\n\n");
