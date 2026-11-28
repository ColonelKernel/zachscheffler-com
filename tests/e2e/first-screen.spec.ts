import { expect, test, type Page } from "@playwright/test";

import { ROUTE_META } from "../../src/app/routeMeta";
import { drawnOpacity } from "./drawn";

/**
 * What the site is for, as checks.
 *
 * A hiring manager should see the target and the strongest proof on the first
 * screen, and reach a work sample and its method within two clicks. These
 * tests hold the built site to that on a laptop screen and on a phone.
 *
 * "On the first screen" means entirely on it, without scrolling: an element
 * that only pokes over the bottom edge has not been seen. And it means drawn:
 * the cards fade in, and a card that is in the window at opacity 0 has not
 * been seen either (see ./drawn.ts).
 */

const ATLAS = ROUTE_META.transitAtlas.path;

const SCREENS = [
  { name: "a laptop", width: 1440, height: 900 },
  { name: "a phone", width: 375, height: 812 },
];

/** The link under the headline that leads straight to the comparison. */
const proofLink = (page: Page) =>
  page.locator("#hero").getByRole("link", { name: "See the comparison", exact: true });

for (const screen of SCREENS) {
  test.describe(`the first screen on ${screen.name}`, () => {
    test.use({ viewport: { width: screen.width, height: screen.height } });

    test("states the role and offers the work sample without scrolling", async ({ page }) => {
      await page.goto("/");

      const headline = page.locator("h1");
      await expect(headline).toContainText("Transportation policy analyst");
      await expect(headline).toBeInViewport({ ratio: 1 });

      await expect(proofLink(page)).toBeInViewport({ ratio: 1 });
      await expect(proofLink(page)).toHaveAttribute("href", `${ATLAS}#comparison`);

      // The page has not been scrolled to make any of that true.
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    });
  });
}

test.describe("on a laptop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the selected work starts on the first screen", async ({ page }) => {
    // The hero is short on purpose. A full-screen hero pushed the work a
    // whole screen down.
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2, name: "Selected work" })).toBeInViewport({
      ratio: 1,
    });
    const firstCard = page.locator("#evidence").getByRole("article").first();
    await expect(firstCard).toBeInViewport();
    // In the window is not the same as drawn. The card fades in, and it used
    // to wait for a tenth of its own height, which this screen does not show.
    await expect.poll(() => drawnOpacity(firstCard), { timeout: 10_000 }).toBe(1);
    await expect(firstCard.getByRole("heading", { level: 3 })).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});

test("the work sample is one click from the home page, with its method on the same page", async ({
  page,
}) => {
  await page.goto("/");

  await proofLink(page).click();
  await expect(page).toHaveURL(new RegExp(`${ATLAS}#comparison$`));

  // One click in: the comparison itself...
  await expect(page.getByRole("table")).toBeVisible({ timeout: 15_000 });
  // ...and, on the same page, how it was made and where it stops.
  for (const name of ["Inputs", "How to reproduce", "Limits"]) {
    await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeAttached();
  }
});

test("the first card leads to the same place", async ({ page }) => {
  await page.goto("/");

  const atlas = page.locator("#evidence").getByRole("article").first();
  await atlas.getByRole("link", { name: "Comparison, method and limits" }).click();
  await expect(page).toHaveURL(new RegExp(`${ATLAS}#comparison$`));
  await expect(page.getByRole("table")).toBeVisible({ timeout: 15_000 });
});

test("the work sample is two clicks from the CV", async ({ page }) => {
  await page.goto("/cv");

  // One: the bar's link to the selected work.
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Selected Work", exact: true })
    .click();
  await expect(page).toHaveURL(/\/#evidence$/);

  // Two: the first card's link to the comparison.
  await page
    .locator("#evidence")
    .getByRole("link", { name: "Comparison, method and limits" })
    .click();
  await expect(page).toHaveURL(new RegExp(`${ATLAS}#comparison$`));
  await expect(page.getByRole("table")).toBeVisible({ timeout: 15_000 });
});
