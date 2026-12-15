import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { CV_PROFILE } from "../src/content/cv";
import { CV_PDF_FILENAME } from "../src/content/cvPdf";
import { CV_PDF_PROPERTIES, emitCvPdfPlugin } from "./emitCvPdfPlugin";

/**
 * The CV PDF is the file that gets attached and forwarded without the site
 * around it. This runs the build step for real, into a temporary folder, and
 * reads what the file says about itself.
 */
describe("the CV PDF the build writes", () => {
  it("carries a title, an author and a language", async () => {
    const outDir = await mkdtemp(join(tmpdir(), "cv-pdf-"));
    try {
      const plugin = emitCvPdfPlugin();
      // Only the two hooks this plugin defines are called, with the one setting it reads.
      (plugin.configResolved as (config: { build: { outDir: string } }) => void)({ build: { outDir } });
      await (plugin.closeBundle as () => Promise<void>)();

      const bytes = await readFile(join(outDir, CV_PDF_FILENAME));
      const text = bytes.toString("latin1");
      expect(text.startsWith("%PDF-")).toBe(true);
      expect(text).toContain(`/Title (${CV_PDF_PROPERTIES.title})`);
      expect(text).toContain(`/Author (${CV_PDF_PROPERTIES.author})`);
      expect(text).toContain(`/Lang (${CV_PDF_PROPERTIES.language})`);
    } finally {
      await rm(outDir, { recursive: true, force: true });
    }
  });

  it("is titled with the name on the CV", () => {
    expect(CV_PDF_PROPERTIES.title).toBe(`${CV_PROFILE.name}, CV`);
    expect(CV_PDF_PROPERTIES.author).toBe(CV_PROFILE.name);
    expect(CV_PDF_PROPERTIES.subject).toBe(CV_PROFILE.headline);
  });
});
