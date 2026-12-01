import { expect, test, type Page } from "@playwright/test";

import { ROUTE_META } from "../../src/app/routeMeta";
import { findClaims } from "../../src/content/claimRules";
import { PROFESSIONAL_PAGES, type ProfessionalPage } from "../../src/content/professionalSurfaces";
import { pageText, surfaceOf, type SurfacePiece } from "./surfaceText";

/**
 * The never-claim list, checked against what a reader actually sees.
 *
 * src/content/claims.test.ts reads the source files and each finished string.
 * That catches most of it, but a sentence can be assembled from pieces at run
 * time (a card's Finding is built from the atlas rows, for one) and only exists
 * whole on the rendered page. So each page a hiring reader is sent to, from the
 * list in src/content/professionalSurfaces.ts, is read here as text and put
 * through the same rules: no fare implementation, no budget authority, no
 * agency commissioning, no employment at a transit agency, no causal impact,
 * no official forecast, no Title VI determination. tests/e2e/surface.spec.ts
 * reads the same pages for phone numbers, street addresses and placeholder
 * text.
 *
 * A page gives more than its text, and all of it is read, with surfaceOf()
 * from ./surfaceText: the title and the tags in the head that a browser tab,
 * a search result or a link preview shows, the structured data a search
 * engine reads, and the labels a screen reader reads out or a tooltip shows.
 * The source check does not read the words of a label written inside an
 * expression, such as a choice between two strings, so this is the only
 * check that reads them. Each piece is shown on its own, so each is read on
 * its own. The address a link points to, whether a path, a full URL or a
 * mailto: address, is not copy, and is left out.
 */

/**
 * The head tags whose content is shown to someone who has not opened the
 * page, as surfaceOf() names them.
 */
const HEAD_TAGS = [
  "meta description",
  "meta og:description",
  "meta twitter:title",
  "meta twitter:description",
];

/** A page on the list, by its key in ROUTE_META. */
const professionalPage = (key: ProfessionalPage["key"]): ProfessionalPage =>
  PROFESSIONAL_PAGES.find((professional) => professional.key === key)!;

/**
 * Opens a page on the list and waits until the app has drawn it and written
 * its head.
 *
 * Each page is loaded on demand, so this waits for the page's `ready`
 * selector, which shows the page has been drawn. The built file for each
 * route ships with a head of its own, whose canonical link names the live
 * site. The app writes the head again once it runs, with this server's
 * address in the canonical link, and writes that link after the title and
 * the descriptions. So a canonical link on this server means the head is the
 * one the app set.
 */
async function openPage(page: Page, { key, ready }: ProfessionalPage): Promise<void> {
  const { path } = ROUTE_META[key];
  await page.goto(path);
  await page.locator(ready).waitFor({ state: "attached", timeout: 20_000 });
  await page.waitForFunction(
    (wanted) =>
      document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ===
      new URL(wanted, location.origin).href,
    path,
    { timeout: 20_000 },
  );
}

/**
 * The page as it is now, and every claim in it, one line each with where on
 * the page it was found. The page tests and the tests that plant a claim all
 * read through this, so a mistake in it shows in the second kind.
 */
async function readPage(page: Page): Promise<{ pieces: SurfacePiece[]; claims: string[] }> {
  const pieces = await surfaceOf(page);
  const claims = pieces
    .filter((piece) => piece.kind !== "link")
    .flatMap((piece) =>
      findClaims(piece.text).map((hit) => `${piece.where}: [${hit.forbids}] ${hit.sentence.slice(0, 200)}`),
    );
  return { pieces, claims };
}

for (const professional of PROFESSIONAL_PAGES) {
  const { path } = ROUTE_META[professional.key];

  test(`${path} makes none of the claims this site must not make`, async ({ page }) => {
    await openPage(page, professional);
    const { pieces, claims } = await readPage(page);
    // An empty read would pass every rule; make sure there was a page to read.
    expect(pageText(pieces).length, `${path} rendered`).toBeGreaterThan(800);

    // The same for the head: every line there, none of them empty.
    const missing = ["title", ...HEAD_TAGS].filter(
      (where) => !pieces.some((piece) => piece.where === where && piece.text.trim()),
    );
    expect(missing, `${path} head`).toEqual([]);

    // Listed rather than counted, so a failure names the sentence and where it is.
    expect(claims).toEqual([]);
  });
}

test("the check notices a claim when a page makes one, in its text or in a label", async ({ page }) => {
  // Without this, a mistake in how the page is read would make the page
  // tests above pass forever. The labels are a tooltip and the name a screen
  // reader gives a button that shows no text.
  await openPage(page, professionalPage("home"));
  await page.evaluate(() => {
    const main = document.querySelector("main");
    const planted = document.createElement("p");
    planted.textContent = "This comparison was commissioned by BART.";
    main?.append(planted);

    document.querySelector("main h2")?.setAttribute("title", "Prepared for SFMTA.");

    const button = document.createElement("button");
    button.setAttribute("aria-label", "Fare analyst at BART");
    main?.append(button);
  });

  const { claims } = await readPage(page);
  expect(claims).toEqual([
    "page text: [agency commissioning] This comparison was commissioned by BART.",
    "h2[title]: [agency commissioning] Prepared for SFMTA.",
    "button[aria-label]: [employment at a transit agency] Fare analyst at BART",
  ]);
});

test("the check notices a claim when the head makes one", async ({ page }) => {
  // The same for the head, through a tag that a visitor to the page never
  // sees: the description a link preview shows.
  await openPage(page, professionalPage("cv"));
  await page.evaluate(() => {
    document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", "Prepared for SFMTA.");
  });

  const { claims } = await readPage(page);
  expect(claims).toEqual(["meta twitter:description: [agency commissioning] Prepared for SFMTA."]);
});
