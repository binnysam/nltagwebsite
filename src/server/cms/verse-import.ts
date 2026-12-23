import "server-only";
import { parseContentForm, type ContentInput } from "./schemas";
import { authorize, CmsError, createItem, listItems, transition, type Ctx } from "./service";

/**
 * Imports the church's verse worksheet (Markdown table) as DRAFT Bible verses. Columns:
 * #, English reference, Tamil reference, Tamil text, English text, Source. Every row is validated
 * with the ordinary verse form rules before anything is written; references already in the CMS are
 * left alone, so sending the same file again adds nothing. Nothing is submitted or published, and
 * no publishing permission is changed.
 */

const MAX_ROWS = 100;

export function parseVerseWorksheet(text: string): ContentInput[] {
  const rows: ContentInput[] = [];
  const seen = new Set<string>();
  const problems: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const cells = line.trim().split("|").map((c) => c.trim());
    if (!/^\d+$/.test(cells[1] ?? "")) continue;
    const [, n, referenceEn = "", referenceTa = "", textTa = "", textEn = ""] = cells;
    if (!textTa && !textEn) continue; // a verse the church chose to leave out
    // "", #, five columns, "" — anything else means a stray "|" moved text into the wrong column.
    if (cells.length !== 8 || !referenceEn || !referenceTa || !textTa || !textEn) {
      problems.push(n!);
      continue;
    }
    const form = new FormData();
    for (const [k, v] of Object.entries({
      "en.title": referenceEn, "ta.title": referenceTa,
      "detail.referenceEn": referenceEn, "detail.referenceTa": referenceTa,
      "detail.textEn": textEn, "detail.textTa": textTa,
    })) form.set(k, v);
    const parsed = parseContentForm("VERSE", form);
    if (!parsed.ok) problems.push(n!);
    else if (!seen.has(parsed.data.en.title)) {
      seen.add(parsed.data.en.title);
      rows.push(parsed.data);
    }
  }
  if (problems.length) throw new CmsError("INVALID", `Nothing was imported. Check row ${problems.join(", ")}: each needs both references and both texts, without "|" or HTML.`);
  if (!rows.length) throw new CmsError("INVALID", "No filled verse rows were found in that file.");
  if (rows.length > MAX_ROWS) throw new CmsError("INVALID", `Import at most ${MAX_ROWS} verses at a time.`);
  return rows;
}

export async function importVerses(ctx: Ctx, text: string): Promise<{ created: number; skipped: number }> {
  const rows = parseVerseWorksheet(text);
  const existing = new Set((await listItems(ctx, "VERSE", { limit: 500 })).map((v) => v.titleEn));
  const fresh = rows.filter((r) => !existing.has(r.en.title));
  for (const row of fresh) await createItem(ctx, "VERSE", row);
  return { created: fresh.length, skipped: rows.length - fresh.length };
}

/**
 * Publishes every verse that is still a draft (Church Admin only). Each one goes through the
 * ordinary publish step, with its own audit row, so a run that stops part-way can be repeated.
 * Verse text still shows only for translations whose publishing permission is verified.
 */
export async function publishDraftVerses(ctx: Ctx): Promise<number> {
  await authorize(ctx, "content.publish");
  const drafts = await listItems(ctx, "VERSE", { status: "DRAFT", limit: 500 });
  for (const v of drafts) await transition(ctx, v.id, "publish");
  return drafts.length;
}
