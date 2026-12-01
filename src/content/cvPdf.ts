/**
 * CV PDF layout — the one drawing routine behind the résumé PDF.
 *
 * One caller draws the document: build/emitCvPdfPlugin.ts, which runs this
 * under Node at build time and writes dist/Zach-Scheffler-CV.pdf — a stable,
 * crawlable URL to put on applications. /cv links that file directly.
 *
 * It used to have a second caller: CVPage.tsx dynamic-imported jspdf to redraw
 * the same document in the browser. That shipped ~241 KB gzip of jsPDF,
 * html2canvas and purify to reproduce a file the build already emits, so the
 * download button now points at the artifact. Three tests draw it as well:
 * src/content/cvPdf.test.ts keeps it in step with cv.ts,
 * src/content/cvPdf.layout.test.ts draws it with the real jsPDF and measures
 * where every line lands, and build/emitCvPdfPlugin.test.ts runs the build
 * step that draws it and reads the file it writes.
 *
 * CONSTRAINTS, both load-bearing:
 *   - Relative imports only. The build plugin enters the Vite config load
 *     chain, where the "@/" alias does not resolve.
 *   - No DOM. tsconfig.node.json compiles this with lib ES2023 and no DOM
 *     types, so anything touching window/document fails typecheck.
 */

import {
  CAREER_TIMELINE,
  CV_PDF_FILENAME,
  CV_PROFILE,
  EDUCATION,
  EXPERIENCE,
  METHODS,
  SKILLS,
} from "./cv";

export { CV_PDF_FILENAME };

export interface CvPdfLink {
  label: string;
  url: string;
}

/**
 * Contact and profile links, in the order a hiring reader wants them.
 *
 * The same four, in the same order, as the /cv page (CV_LINKS in ./cv, which
 * says why there are no others); cvPdf.test.ts holds the two together. The
 * list is built here from CV_PROFILE rather than imported, because the layout
 * tests draw this module against made-up CVs that hold a profile and no list.
 */
export const CV_PDF_LINKS: CvPdfLink[] = [
  { label: "Email", url: `mailto:${CV_PROFILE.email}` },
  { label: "Portfolio", url: CV_PROFILE.site },
  { label: "GitHub", url: CV_PROFILE.profiles.github },
  { label: "LinkedIn", url: CV_PROFILE.profiles.linkedin },
];

/**
 * The subset of jsPDF this layout uses. Declared structurally so the module
 * never has to import jspdf's types — the build plugin and the tests each
 * bring their own instance.
 */
export interface CvPdfDoc {
  setFontSize(size: number): unknown;
  setTextColor(gray: number): unknown;
  setDrawColor(gray: number): unknown;
  text(text: string, x: number, y: number): unknown;
  line(x1: number, y1: number, x2: number, y2: number): unknown;
  splitTextToSize(text: string, size: number): string[];
  /**
   * Width of `text` in millimetres at the current font and size. Optional so
   * a stand-in that only records what is drawn can still draw: without it
   * every string measures zero, and the label columns keep their narrowest
   * widths.
   */
  getTextWidth?(text: string): number;
  addPage(): unknown;
}

/** The least space between a label and the column beside it, in millimetres. */
const COLUMN_GAP = 3;

/**
 * The widest a label column grows, in millimetres. A label longer than that
 * wraps inside the column, so the text beside it keeps most of the page.
 */
const LABEL_COLUMN_MAX = 50;

/** Draws the full CV onto `doc`. Returns the same doc for chaining. */
export function drawCvPdf<T extends CvPdfDoc>(doc: T): T {
  const margin = 14;
  const width = 210 - margin * 2;
  const top = 22;
  const bottom = 280;
  let y = top;

  const ensureSpace = (needed: number) => {
    if (y + needed > bottom) {
      doc.addPage();
      y = top;
    }
  };

  // jsPDF counts kerning when it measures a string, but writes its standard
  // fonts without any, so a string can come out wider than getTextWidth says.
  // Measured one character at a time, kerning drops out. This is still
  // jsPDF's measure, and jsPDF's widths run up to about 1% short of the ones a
  // viewer prints Helvetica with, so a full line can print up to about 1 mm
  // into the right margin.
  const widthWithoutKerning = (text: string) => {
    let total = 0;
    for (const character of text) total += doc.getTextWidth?.(character) ?? 0;
    return total;
  };

  // Wraps `text` to `maxWidth` at the current font and size, and trims the
  // spaces a break can leave at either end of a line. jsPDF wraps by its
  // kerned measure, so a line it returns can be wider than `maxWidth` once
  // kerning is left out. When one is, the text is wrapped instead at the
  // widest room, found by halving, at which every line fits `maxWidth`
  // without kerning, by jsPDF's measure.
  const wrap = (text: string, maxWidth: number) => {
    const wrapAt = (room: number) => doc.splitTextToSize(text, room).map((line) => line.trim());
    const fits = (lines: string[]) => lines.every((line) => widthWithoutKerning(line) <= maxWidth);
    let lines = wrapAt(maxWidth);
    if (fits(lines)) return lines;
    for (let narrow = 0, wide = maxWidth, step = 0; step < 20; step += 1) {
      const room = (narrow + wide) / 2;
      const tried = wrapAt(room);
      if (fits(tried)) {
        lines = tried;
        narrow = room;
      } else {
        wide = room;
      }
    }
    return lines;
  };

  // Draws lines `step` millimetres apart, starting a new page whenever the
  // next one would pass the bottom margin, and leaves the cursor `after`
  // millimetres below the last of them.
  const drawLines = (lines: string[], x: number, step: number, { after = step, needed = 5 } = {}) => {
    lines.forEach((line, index) => {
      if (index > 0) y += step;
      ensureSpace(needed);
      doc.text(line, x, y);
    });
    y += after;
  };

  // A label column is as wide as its widest label at the current font and
  // size, plus the gap, but never narrower than `narrowest` and never wider
  // than LABEL_COLUMN_MAX.
  const labelColumn = (labels: string[], narrowest: number) =>
    Math.min(LABEL_COLUMN_MAX, Math.max(narrowest, ...labels.map((label) => widthWithoutKerning(label) + COLUMN_GAP)));

  // A label wraps to its column less the gap, plus a hundredth of a
  // millimetre so that rounding cannot break the widest label, the one the
  // column was measured to fit.
  const wrapLabel = (label: string, column: number) => wrap(label, column - COLUMN_GAP + 0.01);

  // Draws a section: its heading and rule, then each entry. Every entry says
  // how much room its first lines need on one page, and gets a new page when
  // they would not fit. The heading reserves its own 12 mm and the room its
  // first entry needs, never less than 16 mm, so that it is never left alone
  // at the foot of a page.
  const section = <Entry extends { keep: number }>(
    label: string,
    entries: Entry[],
    drawEntry: (entry: Entry) => void,
  ) => {
    ensureSpace(Math.max(16, 12 + (entries.length > 0 ? entries[0].keep : 0)));
    y += 4;
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(label.toUpperCase(), margin, y);
    y += 2;
    doc.setDrawColor(210);
    doc.line(margin, y, margin + width, y);
    y += 6;
    for (const entry of entries) {
      ensureSpace(entry.keep);
      drawEntry(entry);
    }
  };

  // Header. Every line of it wraps when it has to. The lines of a wrapped name
  // sit a 22pt line apart, and the headline stays 7 mm under the last of them.
  doc.setFontSize(22);
  doc.setTextColor(20);
  drawLines(wrap(CV_PROFILE.name, width), margin, 9, { after: 7 });

  // The headline goes through the wrapper as one string and the location takes
  // the next line. Drawn together they were one unwrapped line, which a longer
  // headline pushes past the right margin.
  doc.setFontSize(11);
  doc.setTextColor(60);
  drawLines(wrap(CV_PROFILE.headline, width), margin, 5);
  doc.setFontSize(9.5);
  doc.setTextColor(110);
  drawLines(wrap(CV_PROFILE.location, width), margin, 4.6, { after: 6 });

  // The PDF travels through pipelines detached from the site, so the header
  // has to carry a reply channel of its own.
  doc.setFontSize(9);
  doc.setTextColor(120);
  drawLines(wrap(`${CV_PROFILE.email}  ·  ${CV_PROFILE.site}`, width), margin, 4.6, { after: 8 });

  // Summary
  doc.setFontSize(10);
  doc.setTextColor(60);
  drawLines(wrap(CV_PROFILE.summary, width), margin, 5, { needed: 6 });

  // The ask, stated once, right under the summary. Darker than body copy so a
  // skimming reader lands on it before the timeline.
  y += 2;
  doc.setTextColor(20);
  drawLines(wrap(CV_PROFILE.target, width), margin, 5, { needed: 6 });

  // Experience. This comes before the timeline because it is what a hiring
  // reader is looking for; the timeline that follows is the index, not the
  // account.
  const experience = EXPERIENCE.map((entry) => {
    doc.setFontSize(10.5);
    const heading = wrap(`${entry.role} — ${entry.org}`, width);
    doc.setFontSize(8.5);
    const place = wrap(entry.location ? `${entry.location} · ${entry.period}` : entry.period, width);
    // Keep the role line with at least its first body line rather than
    // stranding a heading at the foot of a page.
    return { entry, heading, place, keep: 18 + (heading.length - 1) * 4.8 + (place.length - 1) * 5 };
  });
  section("Experience", experience, ({ entry, heading, place }) => {
    doc.setFontSize(10.5);
    doc.setTextColor(20);
    drawLines(heading, margin, 4.8);

    doc.setFontSize(8.5);
    doc.setTextColor(130);
    drawLines(place, margin, 5);

    doc.setFontSize(9.5);
    doc.setTextColor(60);
    drawLines(wrap(entry.summary, width), margin, 4.6);

    // The bullet sits on the first line only; continuations hang under it.
    // The bullet's own width comes out of the room the text wraps to.
    doc.setTextColor(80);
    const bullet = "•  ";
    const highlightWidth = width - 1 - widthWithoutKerning(bullet);
    for (const highlight of entry.highlights) {
      const lines = wrap(highlight, highlightWidth).map((line, index) =>
        index === 0 ? `${bullet}${line}` : `   ${line}`,
      );
      drawLines(lines, margin + 1, 4.4);
    }
    y += 3.5;
  });

  // Methods, with the engagement each one comes from.
  //
  // /cv also carries a "Selected engagements" block that re-indexes Experience
  // by client rather than by employer, because a scrolling reader loses USAID
  // and CMS inside NORC and Rios. That problem does not exist here: Experience
  // above is a fixed block a PDF reader takes in at once, so repeating it under
  // different headings would be duplication rather than navigation. Methods is
  // the part that is genuinely absent otherwise — SKILLS answers "what tools",
  // and nothing else answers "what method, and where".
  const methods = METHODS.map((method) => {
    doc.setFontSize(9.5);
    const label = wrap(method.label, width);
    return { method, label, keep: 12 + (label.length - 1) * 4.4 };
  });
  section("Methods", methods, ({ method, label }) => {
    doc.setFontSize(9.5);
    doc.setTextColor(20);
    drawLines(label, margin, 4.4);

    doc.setFontSize(9);
    doc.setTextColor(80);
    drawLines(wrap(method.detail, width - 4), margin + 1, 4.3);
    y += 2.5;
  });

  // The years take a column as wide as the widest of them, and the role and
  // its note share the column beside it.
  doc.setFontSize(9);
  const yearsColumn = labelColumn(CAREER_TIMELINE.map((entry) => entry.years), 30);
  const timeline = CAREER_TIMELINE.map((entry) => {
    doc.setFontSize(9);
    const years = wrapLabel(entry.years, yearsColumn);
    const note = wrap(entry.note, width - yearsColumn);
    doc.setFontSize(10);
    const role = wrap(entry.role, width - yearsColumn);
    return { years, note, role, keep: 12 + (role.length - 1) * 5 };
  });
  section("Experience & Education Timeline", timeline, ({ years, note, role }) => {
    // Row by row, so that a page break moves both columns together: each line
    // of the role and the note opens a row, at its own size and colour and
    // its own distance to the next. Years that wrap to more lines than that
    // run on in rows of their own.
    const beside = [
      ...role.map((text) => ({ text, size: 10, color: 20, step: 5 })),
      ...note.map((text) => ({ text, size: 9, color: 80, step: 4.6 })),
    ];
    for (let row = 0; row < Math.max(beside.length, years.length); row += 1) {
      if (row > 0) ensureSpace(5);
      const cell = beside[row];
      if (cell) {
        doc.setFontSize(cell.size);
        doc.setTextColor(cell.color);
        doc.text(cell.text, margin + yearsColumn, y);
      }
      if (row < years.length) {
        doc.setTextColor(130);
        doc.setFontSize(9);
        doc.text(years[row], margin, y);
      }
      y += cell ? cell.step : 4.6;
    }
    y += 2;
  });

  // Education
  const education = EDUCATION.map((entry) => {
    doc.setFontSize(10);
    const institution = wrap(entry.institution, width);
    doc.setFontSize(9);
    const credential = wrap(`${entry.credential} · ${entry.location} · ${entry.years}`, width);
    return {
      entry,
      institution,
      credential,
      keep: 16 + (institution.length - 1) * 5 + (credential.length - 1) * 4.6,
    };
  });
  section("Education", education, ({ entry, institution, credential }) => {
    doc.setFontSize(10);
    doc.setTextColor(20);
    drawLines(institution, margin, 5);
    doc.setFontSize(9);
    doc.setTextColor(90);
    drawLines(credential, margin, 4.6);
    doc.setTextColor(120);
    drawLines(wrap(entry.detail, width), margin, 4.4);
    y += 3;
  });

  // Skills. The labels take a column as wide as the widest of them. A label
  // too long for the widest column wraps inside it, and its row runs on until
  // the label or the items end, whichever is later.
  doc.setFontSize(9);
  const skillColumn = labelColumn(SKILLS.map((group) => `${group.label}:`), 34);
  const skills = SKILLS.map((group) => {
    const label = wrapLabel(`${group.label}:`, skillColumn);
    const items = wrap(group.items.join(", "), width - skillColumn);
    return { label, items, keep: 10 + (label.length - 1) * 4.6 };
  });
  section("Skills", skills, ({ label, items }) => {
    doc.setFontSize(9);
    for (let row = 0; row < Math.max(label.length, items.length); row += 1) {
      if (row < label.length) {
        doc.setTextColor(20);
        doc.text(label[row], margin, y);
      }
      if (row < items.length) {
        doc.setTextColor(90);
        doc.text(items[row], margin + skillColumn, y);
      }
      y += 4.6;
      ensureSpace(5);
    }
    y += 1.5;
  });

  // Links. Each prints the address itself, not the mailto: scheme prefix, and
  // keeps together only its first line, the 5 mm drawLines asks for.
  doc.setFontSize(9);
  const links = CV_PDF_LINKS.map((link) => ({
    lines: wrap(`${link.label}: ${link.url.replace(/^mailto:/, "")}`, width),
    keep: 5,
  }));
  section("Links", links, ({ lines }) => {
    doc.setFontSize(9);
    doc.setTextColor(90);
    drawLines(lines, margin, 4.6);
  });

  return doc;
}
