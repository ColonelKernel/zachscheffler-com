import { test, expect, type Page } from "@playwright/test";

import { CAREER_TIMELINE, EDUCATION } from "../../src/content/cv";
import { PROFESSIONAL_PAGES } from "../../src/content/professionalSurfaces";
import { findPhoneNumbers } from "../../src/content/surfaceRules";
import { asOneLine } from "./surfaceText";

/**
 * /cv — the CV renders from the shared content model, exports a real PDF, and
 * shows no phone number. tests/e2e/surface.spec.ts reads the page's links,
 * labels and head tags as well.
 */

function collectOwnOriginErrors(page: Page, appOrigin: string): string[] {
  const errors: string[] = [];

  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const sourceUrl = message.location().url;
    try {
      if (sourceUrl && new URL(sourceUrl).origin !== appOrigin) return;
    } catch {
      // keep — unparseable source counts as own-origin
    }
    errors.push(`[console.error] ${message.text()} (${sourceUrl || "no source"})`);
  });

  page.on("pageerror", (error) => {
    errors.push(`[pageerror] ${error.message}`);
  });

  return errors;
}

test("cv page renders the verified timeline and education", async ({ page, baseURL }) => {
  const appOrigin = new URL(baseURL ?? "http://127.0.0.1:4199").origin;
  const errors = collectOwnOriginErrors(page, appOrigin);

  await page.goto("/cv");

  await expect(page.getByRole("heading", { name: "Zach Scheffler", level: 1 })).toBeVisible();

  // Every timeline role and every institution comes from the shared model.
  for (const entry of CAREER_TIMELINE) {
    await expect(page.getByText(entry.role, { exact: true }).first()).toBeVisible();
  }
  for (const entry of EDUCATION) {
    await expect(page.getByText(entry.institution, { exact: true }).first()).toBeVisible();
  }

  // The verified credential is stated; the stale one never appears.
  await expect(page.getByText("M.M. Music Production, Technology & Innovation").first()).toBeVisible();
  await expect(page.getByText(/Master of Arts/i)).toHaveCount(0);

  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test("cv page never exposes a phone number", async ({ page }) => {
  await page.goto("/cv");
  // /cv is loaded on demand. Read it once its last section is in the page,
  // and only if there is a CV's worth of text to read.
  const { ready } = PROFESSIONAL_PAGES.find((professional) => professional.key === "cv")!;
  await page.locator(ready).waitFor({ state: "attached", timeout: 20_000 });
  const body = await page.locator("body").innerText();
  expect(body.length, "/cv rendered").toBeGreaterThan(800);
  // Drawn text, so ten digits in a row count as a number too. Read as drawn,
  // where a line break is the edge of a block, and again as one line, every
  // run of white space as one space, where a number drawn across two blocks
  // or spread out by tabs, several spaces or spaces of another kind reads
  // whole.
  expect(findPhoneNumbers(body, { unbroken: true })).toEqual([]);
  expect(findPhoneNumbers(asOneLine(body), { unbroken: true })).toEqual([]);
});

test("the download serves the PDF the build emitted", async ({ page }) => {
  await page.goto("/cv");

  // No longer a button that draws the document in the browser — it is a link
  // to the static copy build/emitCvPdfPlugin.ts writes from the same
  // drawCvPdf(). Assert the file is really served, not just that the anchor
  // exists: a dead href would still pass a visibility check.
  const link = page.getByRole("link", { name: /download pdf/i });
  await expect(link).toHaveAttribute("href", "/Zach-Scheffler-CV.pdf");
  await expect(link).toHaveAttribute("download", "");

  const response = await page.request.get("/Zach-Scheffler-CV.pdf");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("pdf");
  // %PDF- magic, so a 200 serving the SPA fallback HTML cannot pass.
  expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
});
