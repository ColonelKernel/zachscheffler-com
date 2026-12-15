import { describe, expect, it } from "vitest";

import { CAREER_TIMELINE, CV_LINKS, CV_PDF_FILENAME, CV_PROFILE, EDUCATION, EXPERIENCE, SKILLS } from "./cv";
import { CV_PDF_LINKS, drawCvPdf, type CvPdfDoc } from "./cvPdf";

/**
 * drawCvPdf has one caller, build/emitCvPdfPlugin.ts, which writes the PDF
 * served at the site root; the download button on /cv links that file. This
 * keeps the drawing wired to src/content/cv.ts: it draws onto a recording
 * stub and checks the essentials actually reach the page.
 *
 * A real jsPDF is deliberately not used here — the point is to pin the content
 * that gets drawn, not to re-test the PDF library. cvPdf.layout.test.ts draws
 * it with the real jsPDF and measures where every line lands.
 */

/** Records every string drawn, so the test can assert on the document body. */
function createRecordingDoc() {
  const lines: string[] = [];
  let pages = 1;
  const doc: CvPdfDoc = {
    setFontSize: () => undefined,
    setTextColor: () => undefined,
    setDrawColor: () => undefined,
    line: () => undefined,
    addPage: () => {
      pages += 1;
    },
    text: (value: string) => {
      lines.push(value);
    },
    // The real jsPDF wraps to the column width; one line per call is enough
    // to keep the recorded text searchable.
    splitTextToSize: (value: string) => [value],
  };
  return { doc, lines, pageCount: () => pages };
}

describe("drawCvPdf", () => {
  const { doc, lines, pageCount } = createRecordingDoc();
  drawCvPdf(doc);
  const body = lines.join("\n");

  it("draws the header identity and a reply channel", () => {
    expect(body).toContain(CV_PROFILE.name);
    expect(body).toContain(CV_PROFILE.headline);
    // The PDF travels detached from the site; without an address on it a
    // recruiter reading the file alone has no way to answer.
    expect(body).toContain(CV_PROFILE.email);
    expect(body).toContain(CV_PROFILE.site);
  });

  it("states what he is looking for", () => {
    // The PDF is read detached from the site, often by someone deciding which
    // pile it goes in. Without this line the reader has history and no ask.
    expect(body).toContain(CV_PROFILE.target);
  });

  it("draws every timeline entry, education entry, and skill group", () => {
    for (const entry of CAREER_TIMELINE) {
      expect(body, `missing timeline role: ${entry.role}`).toContain(entry.role);
    }
    for (const entry of EDUCATION) {
      expect(body, `missing institution: ${entry.institution}`).toContain(entry.institution);
    }
    for (const group of SKILLS) {
      expect(body, `missing skill group: ${group.label}`).toContain(group.label);
    }
  });

  it("draws every experience entry in full, highlights included", () => {
    // The PDF is what reaches an applicant tracking system, so a highlight
    // that renders on /cv and silently misses the document would be invisible
    // exactly where it matters most.
    for (const entry of EXPERIENCE) {
      expect(body, `missing role: ${entry.role} at ${entry.org}`).toContain(
        `${entry.role} — ${entry.org}`,
      );
      expect(body, `missing period: ${entry.period}`).toContain(entry.period);
      expect(body).toContain(entry.summary);
      for (const highlight of entry.highlights) {
        expect(body, `missing highlight: ${highlight.slice(0, 40)}`).toContain(highlight);
      }
    }
  });

  it("keeps the two World Bank engagements distinct", () => {
    // The merged row implied continuous tenure and used the junior title for
    // the more senior posting. Both titles must survive into the document.
    expect(body).toContain("Policy Analyst — World Bank");
    expect(body).toContain("Consultant — World Bank");
    expect(body).toContain("Lima, Peru");
    expect(body).toContain("Washington, DC");
  });

  it("lists email, the site, GitHub and LinkedIn, and nothing else", () => {
    expect(CV_PDF_LINKS.map((link) => link.label)).toEqual(["Email", "Portfolio", "GitHub", "LinkedIn"]);
    // The /cv page shows the same list, so the two cannot drift apart.
    expect(CV_PDF_LINKS).toEqual(CV_LINKS);
  });

  it("names no music profile and not the research site, anywhere in the document", () => {
    // This file is what goes out with an application. The page it comes from
    // keeps the music on a page of its own; the PDF has no such page.
    expect(body).not.toMatch(/spotify|soundcloud|youtube\.com|instagram|research\.zachscheffler/i);
    expect(body).not.toContain(CV_PROFILE.research);
  });

  it("draws each profile link with the mailto scheme stripped", () => {
    for (const link of CV_PDF_LINKS) {
      expect(body).toContain(`${link.label}: ${link.url.replace(/^mailto:/, "")}`);
    }
    expect(body).not.toContain("mailto:");
  });

  it("paginates rather than overflowing a single page", () => {
    expect(pageCount()).toBeGreaterThan(1);
  });

  it("names the file in letters, digits and hyphens, so a link carries the name as it is", () => {
    expect(CV_PDF_FILENAME).toMatch(/^[A-Za-z0-9-]+\.pdf$/);
  });
});
