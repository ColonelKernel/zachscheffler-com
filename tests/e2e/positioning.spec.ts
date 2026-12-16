import { expect, test } from "@playwright/test";

import { EVIDENCE_CARDS, EVIDENCE_LABELS } from "../../src/content/evidence";

/**
 * The positioning copy is the most consequential text on the site and, until
 * this file existed, the only text nothing asserted. Incidental strings were
 * pinned tightly while the H1, the location, and the contact form's categories
 * were free to drift back to a framing aimed at a different market.
 *
 * The target, since 27 November 2026, is transit policy and data roles in the
 * Bay Area: fares, rider access and performance. The earlier public-sector
 * history is the evidence for it, not a second headline. Tests that used to pin
 * an evidence-before-music DOM order are gone because the music is gone from
 * this page; tests/e2e/work.spec.ts holds that it stayed gone.
 *
 * These assertions encode decisions, not phrasing. Each one can be satisfied by
 * many wordings; what they forbid is the specific regression.
 */

test("the homepage states the role, the focus and the right location", async ({ page }) => {
  await page.goto("/");

  // The headline: the role being pursued, then the subjects
  // inside it. Both tiers sit in the one heading a screener reads first, and
  // there is exactly one such heading.
  await expect(page.locator("h1")).toHaveCount(1);
  const h1 = page.locator("h1").first();
  await expect(h1).toContainText("Policy Analyst: Transportation & Data");
  await expect(h1).toContainText("Bay Area transit service, fares and rider access");

  // He lives in the Bay Area. Saying Valencia reads as sponsorship and a
  // nine-hour gap to anyone screening on location.
  await expect(page.locator("body")).toContainText("San Francisco Bay Area");
  await expect(page.locator("body")).not.toContainText("Based in Valencia");

  // The retired freelance framing.
  await expect(page.locator("body")).not.toContainText("Guitar Lessons");
});

test("the first screenful names who commissioned the work", async ({ page }) => {
  await page.goto("/");

  // A hero that states a role and nothing else is indistinguishable from
  // every other one. The clients are the differentiator, and they are
  // verifiable — each maps to an entry in EXPERIENCE.
  const hero = page.locator("main").locator("section").first();
  await expect(hero).toContainText("World Bank");
  await expect(hero).toContainText("USAID");
});

test("the CV states what he is looking for", async ({ page }) => {
  await page.goto("/cv");

  // /cv listed history for a year and never named the ask, leaving the reader
  // to infer it from a hero on a different route. Since 27 November 2026 the
  // ask is transit, in the same subjects as the headline.
  const body = page.locator("body");
  await expect(body).toContainText("transportation policy and data roles");
  await expect(body).toContainText("transit fares, rider access, and performance");
  await expect(body).toContainText("San Francisco Bay Area");
});

test("the CV links to no music profile and not to the research site", async ({ page }) => {
  await page.goto("/cv");
  await expect(page.getByRole("heading", { name: "Elsewhere" })).toBeVisible();

  // The music has a page of its own. On the CV those links were four more
  // places to click that say nothing about the ask.
  for (const host of ["spotify.com", "soundcloud.com", "youtube.com", "instagram.com", "research.zachscheffler.com"]) {
    await expect(page.locator(`a[href*="${host}"]`), host).toHaveCount(0);
  }
  // What stays: the code, an address, the site and the profile.
  const main = page.locator("main");
  for (const name of ["GitHub", "Email", "Portfolio", "LinkedIn"]) {
    await expect(main.getByRole("link", { name, exact: true })).toBeVisible();
  }
  // In the PDF's order, from the same list.
  const elsewhere = main.locator("h2", { hasText: "Elsewhere" }).locator("xpath=following-sibling::div[1]").getByRole("link");
  expect((await elsewhere.allTextContents()).map((text) => text.trim())).toEqual(["Email", "Portfolio", "GitHub", "LinkedIn"]);
});

test("the CV indexes the work by client, not only by employer", async ({ page }) => {
  await page.goto("/cv");

  const body = page.locator("body");

  // Two of the three most relevant clients were reached through an
  // intermediary, so neither appears as a heading in the employer-grouped
  // Experience list. A screener scanning for federal or multilateral work saw
  // a consultancy and a research institute. Both must be findable by name.
  await expect(body).toContainText("Selected engagements");
  await expect(body).toContainText("USAID");
  await expect(body).toContainText("Centers for Medicare & Medicaid Services");
  await expect(body).toContainText("World Bank");

  // And the method, with its evidence attached — a research or evaluation
  // posting screens on this before it screens on tooling.
  await expect(page.getByRole("heading", { name: "Methods", level: 2 })).toBeVisible();
  await expect(body).toContainText("difference-in-differences");
});

test("the CV does not promote the student project to paid work", async ({ page }) => {
  await page.goto("/cv");

  // The Kyrgyz Republic hospital-financing analysis was a five-person Applied
  // Policy Project for the M.P.P. It is a real line and it stays — under
  // Education, where its provenance is legible. It must not appear among the
  // engagements, which are commissioned work.
  await expect(page.locator("body")).toContainText("Kyrgyz Republic");

  await expect(page.locator("#engagements")).not.toContainText("Kyrgyz");
});

test("the transportation evidence is on the homepage, set out the same way on every card", async ({
  page,
}) => {
  await page.goto("/");

  // The specialism is transportation, so the transit work is on this page as
  // work, not behind a link: the first card, with its finding in full.
  const cards = page.locator("#evidence").getByRole("article");
  await expect(cards).toHaveCount(EVIDENCE_CARDS.length);

  // Every card answers the same five questions in the same order. This used
  // to check that the page contained "201", which "2019" also satisfies.
  for (let index = 0; index < EVIDENCE_CARDS.length; index += 1) {
    await expect(cards.nth(index).locator("dt")).toHaveText([...EVIDENCE_LABELS]);
  }

  const atlas = cards.first();
  await expect(atlas.getByRole("heading", { level: 3 })).toHaveText("World Transit Atlas");
  await expect(atlas).toContainText("No agency asked for it.");
  await expect(atlas.getByRole("link", { name: "Comparison, method and limits" })).toHaveAttribute(
    "href",
    "/projects/transit-atlas#comparison",
  );
  await expect(atlas.getByRole("link", { name: "The finding that did not survive" })).toHaveAttribute(
    "href",
    "/projects/transit-atlas#did-not-survive",
  );
});

const EVIDENCE_ROUTES = [
  "/tools/rhythm",
  "/tools/harmony",
  "/tools/circle",
  "/tools/tonnetz",
];

for (const path of EVIDENCE_ROUTES) {
  test(`${path} explains how it is built`, async ({ page }) => {
    await page.goto(path);

    // Without this block every one of these routes reads as a toy: the
    // engineering behind them was written down only in source comments, which
    // a hiring reader never opens. The heading is owned by the layout, so
    // asserting it here also pins the heading level.
    const heading = page.getByRole("heading", { name: "How this is built", level: 2 });
    await expect(heading).toBeVisible();
  });
}

test("the session-state case study keeps the caveat on its own headline number", async ({ page }) => {
  await page.goto("/projects/session-state");

  // 99.3% is the most quotable figure in the portfolio and the most
  // misleading one without its qualifier: some taxonomy keywords were added
  // because benchmarking exposed them as misses on the same corpus. The
  // source file says so; this page must not quote the number and drop it.
  const body = page.locator("body");
  await expect(body).toContainText("99.3%");
  await expect(body).toContainText("in-sample");
  await expect(body).toContainText("not of held-out generalization");
});
