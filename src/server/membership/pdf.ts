import "server-only";
import { join } from "node:path";
import PDFDocument from "pdfkit";
import { MAX_CHILDREN, type MembershipInput, type PartialDate } from "./validation";

/**
 * The membership application as a printable A4 PDF that follows the church's paper form
 * (owner approval 21 Dec 2026). Fonts: Noto Sans Tamil (Tamil and Latin subsets, SIL OFL) from
 * ./fonts; text is split into Tamil and Latin runs because each subset holds only its own script.
 * The header is transcribed from the church's paper form (owner confirmed 21 Dec 2026). The AG logo
 * is not reproduced until the church supplies the file.
 */
const FONT_DIR = join(process.cwd(), "src", "server", "membership", "fonts");
const FILES = { ta: "NotoSansTamil-Regular-ta.ttf", taB: "NotoSansTamil-Medium-ta.ttf", la: "NotoSans-Regular-latin.ttf", laB: "NotoSans-Medium-latin.ttf" } as const;
const fontPath = (k: keyof typeof FILES) => join(FONT_DIR, FILES[k]);

const TAMIL = /[\u0B80-\u0BFF\u200C\u200D]+/;
/** Splits into alternating Tamil and non-Tamil runs (zero-width joiners stay with Tamil). */
export function scriptRuns(text: string): { text: string; tamil: boolean }[] {
  const runs: { text: string; tamil: boolean }[] = [];
  for (const part of text.split(new RegExp(`(${TAMIL.source})`, "u"))) {
    if (!part) continue;
    runs.push({ text: part, tamil: TAMIL.test(part) });
  }
  return runs;
}

export function displayDate(d: PartialDate): string {
  const [y, m, day] = d.split("-");
  return day ? `${day}/${m}/${y}` : m ? `${m}/${y}` : (y ?? "");
}

const INK = "#000000"; // token-audit-ignore: print colour inside a PDF, not a website UI colour
const MARGIN = 46;
const W = 595.28 - MARGIN * 2;

export interface MembershipPdfMeta {
  id: string;
  submittedAt: Date;
}

export function renderMembershipPdf(d: MembershipInput, meta: MembershipPdfMeta): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: MARGIN, info: { Title: "Membership Application Form", Author: "New Life Tamil AG Church, Kuwait" }, compress: true });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    for (const k of Object.keys(FILES) as (keyof typeof FILES)[]) doc.registerFont(k, fontPath(k));

    const run = (text: string, size: number, bold: boolean, opts: PDFKit.Mixins.TextOptions & { x?: number; y?: number } = {}) => {
      const runs = scriptRuns(text);
      if (!runs.length) return;
      const { x, y, ...rest } = opts;
      runs.forEach((r, i) => {
        doc.font(r.tamil ? (bold ? "taB" : "ta") : bold ? "laB" : "la").fontSize(size).fillColor(INK);
        const o = { ...rest, continued: i < runs.length - 1 };
        if (i === 0 && x !== undefined && y !== undefined) doc.text(r.text, x, y, o);
        else doc.text(r.text, o);
      });
    };
    const heightOf = (text: string, size: number, width: number) => {
      const t = TAMIL.test(text);
      doc.font(t ? "ta" : "la").fontSize(size);
      return doc.heightOfString(text || " ", { width });
    };

    // Header (transcribed from the paper form)
    run("NEW LIFE TAMIL ASSEMBLIES OF GOD CHURCH, KUWAIT", 14, true, { align: "center" });
    run("SOUTHERN DISTRICT COUNCIL OF THE SOUTH INDIA ASSEMBLIES OF GOD", 8.5, true, { align: "center" });
    run("(Registration No.2701 of August 17,1951, Bombay – Under the Societies Act of 1860)", 7.5, false, { align: "center" });
    doc.moveDown(0.8);
    run("MEMBERSHIP APPLICATION FORM", 13, true, { align: "center", underline: true });
    doc.moveDown(0.6);
    run("I hereby apply for membership of New Life Tamil Assemblies of God Church, Kuwait for me/and my family members whose names and details are given below-", 9.5, false, { width: W });
    doc.moveDown(0.6);

    const LABEL_W = 150;
    const row = (label: string, value: string) => {
      const y = doc.y;
      const h = Math.max(heightOf(value, 10, W - LABEL_W - 12), 14);
      if (y + h > 800) doc.addPage();
      const top = doc.y;
      run(label, 10, false, { x: MARGIN, y: top, width: LABEL_W });
      run(":", 10, false, { x: MARGIN + LABEL_W, y: top });
      run(value, 10, true, { x: MARGIN + LABEL_W + 12, y: top, width: W - LABEL_W - 12 });
      doc.y = top + h + 5;
      doc.x = MARGIN;
    };
    const a = d.applicant;
    row("Name", a.name);
    row("Gender", a.gender === "MALE" ? "Male" : "Female");
    row("Marital Status", a.marital === "MARRIED" ? "Married" : "Single");
    row("Home Address (native country)", a.homeAddress);
    row("Residence in Kuwait", a.kuwaitResidence);
    row("Phone Numbers", `Home: ${a.phoneHome || "-"}     Mobile: ${a.phoneMobile}`);
    row("Email address", a.email);
    row("Birth Date", displayDate(a.birth));
    row("Salvation Date", displayDate(a.salvation));
    row("Baptized Date", displayDate(a.baptized));
    row("Holy Spirit Received Date", displayDate(a.holySpirit));

    doc.moveDown(0.4);
    run("Wife / Husband's Details", 10.5, true, { underline: true, x: MARGIN, y: doc.y });
    doc.moveDown(0.4);
    row("Name", d.spouse?.name ?? "");
    row("Marriage Date", d.spouse ? displayDate(d.spouse.marriage) : "");
    row("Birth Date", d.spouse ? displayDate(d.spouse.birth) : "");

    doc.moveDown(0.4);
    run("Children's Details", 10.5, true, { underline: true, x: MARGIN, y: doc.y });
    doc.moveDown(0.5);

    // Children table: SI | Name | Date of Birth | Gender (six rows, as on the paper form)
    const cols = [34, W - 34 - 110 - 80, 110, 80];
    const xs = [MARGIN, MARGIN + cols[0]!, MARGIN + cols[0]! + cols[1]!, MARGIN + cols[0]! + cols[1]! + cols[2]!];
    const rowH = 22;
    let y = doc.y;
    if (y + rowH * (MAX_CHILDREN + 1) > 790) {
      doc.addPage();
      y = doc.y;
    }
    const cell = (i: number, yy: number, text: string, bold = false) => {
      doc.rect(xs[i]!, yy, cols[i]!, rowH).lineWidth(0.6).stroke(INK);
      if (text) run(text, 9.5, bold, { x: xs[i]! + 5, y: yy + 6, width: cols[i]! - 10, height: rowH - 8, ellipsis: true, lineBreak: false });
    };
    ["Sl", "Name", "Date of Birth", "Gender"].forEach((t, i) => cell(i, y, t, true));
    for (let r = 0; r < MAX_CHILDREN; r++) {
      const c = d.children[r];
      const yy = y + rowH * (r + 1);
      cell(0, yy, String(r + 1));
      cell(1, yy, c?.name ?? "", true);
      cell(2, yy, c ? displayDate(c.birth) : "", true);
      cell(3, yy, c ? (c.gender === "MALE" ? "Male" : c.gender === "FEMALE" ? "Female" : "") : "", true);
    }
    doc.x = MARGIN;
    doc.y = y + rowH * (MAX_CHILDREN + 1) + 18;
    if (doc.y > 760) doc.addPage();

    const dateStr = meta.submittedAt.toISOString().slice(0, 10).split("-").reverse().join("/");
    const yy = doc.y;
    run(`Date: ${dateStr}`, 10, false, { x: MARGIN, y: yy });
    run("Signature: ..............................................................", 10, false, { x: MARGIN + 250, y: yy });
    run("The applicant accepted the declaration above online when submitting this form.", 8, false, { x: MARGIN, y: yy + 24, width: W });
    run(`Submitted through the church website · reference ${meta.id.slice(0, 8)}`, 7.5, false, { x: MARGIN, y: yy + 38, width: W });
    doc.end();
  });
}
