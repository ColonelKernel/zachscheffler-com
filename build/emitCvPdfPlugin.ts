import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import type { Plugin } from "vite";

// Relative import, not "@/": this module is loaded through the Vite config
// chain, where the alias does not resolve.
import { CV_PROFILE } from "../src/content/cv";
import { CV_PDF_FILENAME, drawCvPdf } from "../src/content/cvPdf";

/**
 * What the file says about itself. Without a title a screen reader, a browser
 * tab and a document checker all fall back to the file name, and without a
 * language a screen reader has to guess how to pronounce it.
 */
export const CV_PDF_PROPERTIES = {
  title: `${CV_PROFILE.name}, CV`,
  author: CV_PROFILE.name,
  subject: CV_PROFILE.headline,
  language: "en-US",
} as const;

/**
 * Emits the CV as a static file at dist/Zach-Scheffler-CV.pdf, the file the
 * download button on /cv links to.
 *
 * Why a build step rather than a committed binary: applications need a stable,
 * crawlable URL to link, but a checked-in PDF silently rots the moment anyone
 * edits src/content/cv.ts. Drawing it from that file with drawCvPdf() on every
 * build makes drift impossible — if the CV changes, so does the file.
 *
 * jsPDF ships a dedicated Node build (selected by the "node" export condition)
 * that needs no DOM shim. Note that its save() under Node writes to
 * process.cwd() rather than throwing, which would leave a stray PDF at the repo
 * root and nothing in dist — so this uses output("arraybuffer") and writes the
 * file itself.
 */
export function emitCvPdfPlugin(): Plugin {
  let outDir = "dist";

  return {
    name: "emit-cv-pdf",
    apply: "build",

    configResolved(config) {
      outDir = config.build.outDir;
    },

    async closeBundle() {
      const { jsPDF } = await import("jspdf");
      const doc = drawCvPdf(new jsPDF());
      doc.setProperties({
        title: CV_PDF_PROPERTIES.title,
        author: CV_PDF_PROPERTIES.author,
        subject: CV_PDF_PROPERTIES.subject,
      });
      doc.setLanguage(CV_PDF_PROPERTIES.language);
      const bytes = new Uint8Array(doc.output("arraybuffer") as ArrayBuffer);

      if (bytes.length === 0) {
        throw new Error("emit-cv-pdf: jsPDF produced an empty document");
      }

      const target = join(outDir, CV_PDF_FILENAME);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, bytes);

      console.log(
        `[plugin emit-cv-pdf] wrote ${CV_PDF_FILENAME} (${(bytes.length / 1024).toFixed(1)} KB)`,
      );
    },
  };
}
