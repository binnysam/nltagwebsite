"use client";

import { useEffect, useState } from "react";
import { Button } from "@/design-system/components";

const SIZE = { width: 1080, height: 1350 };
const MARGIN = 96;

/** Breaks text into lines that fit, measured with the font that will draw it. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
  }
  return line ? [...lines, line] : lines;
}

const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = src;
});

/**
 * "Download picture": draws today's verse on the church's verse picture (1080 × 1350) in the
 * browser and saves it. The browser shapes the Tamil letters; the publisher's credit line is always
 * part of the picture. Offered only when the church recorded that downloads are allowed.
 */
export function VersePicture({ label, lang, text, reference, credit, church, background, fileName }: {
  label: string; lang: "ta" | "en"; text: string; reference: string; credit: string; church: string; background: string; fileName: string;
}) {
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration flag: render only in the browser
  useEffect(() => setReady(true), []);
  if (!ready) return null;

  async function save() {
    setBusy(true);
    try {
      const css = getComputedStyle(document.documentElement);
      const token = (name: string) => css.getPropertyValue(name).trim();
      const face = lang === "ta" ? token("--font-stack-ta-scripture") : token("--font-stack-en-scripture");
      const canvas = document.createElement("canvas");
      Object.assign(canvas, SIZE);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const probe = document.createElement("span"); // resolves var() and color-mix() to plain values
      document.body.append(probe);
      const colour = (name: string) => { probe.style.color = `var(${name})`; return getComputedStyle(probe).color; };
      const family = (value: string) => { probe.style.fontFamily = value; return getComputedStyle(probe).fontFamily; };
      const dark = colour("--band-surface-strong");
      const light = colour("--band-text");
      const verseFace = family(face);
      const plainFace = family(token(lang === "ta" ? "--font-stack-ta-body" : "--font-stack-en-body"));
      probe.remove();

      ctx.fillStyle = dark;
      ctx.fillRect(0, 0, SIZE.width, SIZE.height);
      try {
        const img = await load(background);
        const scale = Math.max(SIZE.width / img.width, SIZE.height / img.height);
        ctx.drawImage(img, (SIZE.width - img.width * scale) / 2, (SIZE.height - img.height * scale) / 2, img.width * scale, img.height * scale);
      } catch { /* the flat band colour stays */ }
      ctx.globalAlpha = 0.72; // keeps white text readable on any picture
      ctx.fillStyle = dark;
      ctx.fillRect(0, 0, SIZE.width, SIZE.height);
      ctx.globalAlpha = 1;
      ctx.fillStyle = light;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      const centre = SIZE.width / 2;
      const width = SIZE.width - MARGIN * 2;

      let size = 72;
      let lines: string[] = [];
      for (; size > 30; size -= 4) {
        ctx.font = `400 ${size}px ${verseFace}`; // token-audit-ignore: canvas drawing size in export pixels, not page style
        await document.fonts.load(ctx.font, text);
        lines = wrap(ctx, text, width);
        if (lines.length * size * 1.5 < SIZE.height * 0.56) break;
      }
      const step = size * 1.5;
      let y = SIZE.height / 2 - (lines.length * step) / 2;
      for (const line of lines) { ctx.fillText(line, centre, y); y += step; }
      ctx.font = `500 34px ${plainFace}`; // token-audit-ignore: canvas drawing size in export pixels, not page style
      ctx.fillText(reference, centre, y + 24);
      ctx.fillText(church, centre, MARGIN + 34);
      ctx.font = `400 20px ${plainFace}`; // token-audit-ignore: canvas drawing size in export pixels, not page style
      const small = wrap(ctx, credit, width);
      small.forEach((line, i) => ctx.fillText(line, centre, SIZE.height - MARGIN + 20 - (small.length - 1 - i) * 30));

      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
      if (!blob) return;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10_000); // token-audit-ignore: clean-up delay, not motion
    } finally {
      setBusy(false);
    }
  }
  return <Button variant="secondary" large loading={busy} onClick={save} data-verse-download="">{label}</Button>;
}
