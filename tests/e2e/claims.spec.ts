import { expect, test, type Page } from "@playwright/test";

import { findClaims } from "../../src/content/claimRules";

/**
 * The never-claim list, checked against what a reader actually sees.
 *
 * src/content/claims.test.ts reads the source files. That catches most of it,
 * but a sentence can be assembled from pieces at run time (a card's Finding is
 * built from the atlas rows, for one) and only exists whole on the rendered
 * page. So the three pages a hiring reader lands on are read here as text and
 * put through the same rules: no fare implementation, no budget authority, no
 * agency commissioning, no employment at a transit agency, no causal impact,
 * no official forecast, no Title VI determination.
 */

const PAGES = [
  // The last section on each page: once it is attached, the page is whole.
  { path: "/", ready: "#contact" },
  { path: "/cv", ready: "#methods" },
  { path: "/projects/transit-atlas", ready: "#limits" },
];

async function readPage(page: Page, path: string, ready: string): Promise<string> {
  await page.goto(path);
  await page.locator(ready).waitFor({ state: "attached", timeout: 20_000 });
  return page.locator("body").innerText();
}

for (const { path, ready } of PAGES) {
  test(`${path} makes none of the claims the owner ruled out`, async ({ page }) => {
    const text = await readPage(page, path, ready);
    // An empty read would pass every rule; make sure there was a page to read.
    expect(text.length, `${path} rendered`).toBeGreaterThan(800);

    const hits = findClaims(text).map((hit) => `[${hit.forbids}] ${hit.sentence.slice(0, 200)}`);
    // Listed rather than counted, so a failure names the sentence.
    expect(hits).toEqual([]);
  });
}

test("the check notices a claim when a page makes one", async ({ page }) => {
  // Without this, a mistake in how the page is read would make the three
  // tests above pass forever.
  await readPage(page, "/", "#contact");
  await page.evaluate(() => {
    const planted = document.createElement("p");
    planted.textContent = "This comparison was commissioned by BART.";
    document.querySelector("main")?.append(planted);
  });

  const hits = findClaims(await page.locator("body").innerText());
  expect(hits.map((hit) => hit.rule)).toEqual(["agency-commissioning"]);
});
