import { expect, test, type Page } from "@playwright/test";

import { ROUTE_META } from "../../src/app/routeMeta";
import { drawnOpacity } from "./drawn";

/**
 * What the site is for, as checks.
 *
 * A hiring manager should see the target and the strongest proof on the first
 * screen, and reach a work sample and its method within two clicks. These
 * tests hold the built site to that on a laptop and on a phone.
 *
 * "On the first screen" means entirely on it, without scrolling: an element
 * that only pokes over the bottom edge has not been seen. And it means drawn:
 * the cards fade in, and a card that is in the window at opacity 0 has not
 * been seen either (see ./drawn.ts).
 *
 * A browser never gets the whole screen. Its own bars take 100 to 180 pixels,
 * so a 1440 by 900 laptop shows a page about 790 high and a 390 by 844 phone
 * about 664. Each test below says which it is checking, the screen or the
 * window, and claims only what is true there.
 */

const ATLAS = ROUTE_META.transitAtlas.path;

/** Where the headline and the link to the work sample need no scrolling. */
const SCREENS = [
  { name: "a laptop screen", width: 1440, height: 900 },
  { name: "a laptop window", width: 1440, height: 790 },
  { name: "a small laptop window", width: 1280, height: 720 },
  { name: "a phone screen", width: 375, height: 812 },
  { name: "a phone window", width: 390, height: 664 },
];

/** Windows too short for the link. The headline still fits, and the link is close. */
const SHORT_WINDOWS = [
  { name: "a small phone window", width: 375, height: 553 },
  { name: "a narrow phone window", width: 360, height: 640 },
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
      await expect(headline).toContainText("Policy Analyst: Transportation & Data");
      await expect(headline).toBeInViewport({ ratio: 1 });

      await expect(proofLink(page)).toBeInViewport({ ratio: 1 });
      await expect(proofLink(page)).toHaveAttribute("href", `${ATLAS}#comparison`);

      // The page has not been scrolled to make any of that true.
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    });
  });
}

for (const screen of SHORT_WINDOWS) {
  test.describe(`the first screen on ${screen.name}`, () => {
    test.use({ viewport: { width: screen.width, height: screen.height } });

    test("states the role, with the work sample less than half a screen further down", async ({ page }) => {
      await page.goto("/");

      const headline = page.locator("h1");
      await expect(headline).toContainText("Policy Analyst: Transportation & Data");
      await expect(headline).toBeInViewport({ ratio: 1 });

      // The link does not fit here: the headline, the sentence under it and
      // the client line come first. It must stay a short scroll away.
      await expect(proofLink(page)).toBeVisible();
      const box = await proofLink(page).boundingBox();
      expect(box).not.toBeNull();
      expect(box!.y + box!.height).toBeLessThanOrEqual(screen.height * 1.5);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    });
  });
}

for (const size of [
  { name: "a laptop window", width: 1440, height: 790 },
  { name: "a small laptop window", width: 1280, height: 720 },
]) {
  test.describe(`on ${size.name}`, () => {
    test.use({ viewport: { width: size.width, height: size.height } });

    test("the heading of the selected work is on the first screen", async ({ page }) => {
      // The cards themselves start just below a window this short. Their
      // heading says what comes next and that there is more to read.
      await page.goto("/");
      const heading = page.getByRole("heading", { level: 2, name: "Selected work" });
      await expect(heading).toBeInViewport({ ratio: 1 });
      await expect.poll(() => drawnOpacity(heading), { timeout: 10_000 }).toBe(1);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    });
  });
}

test.describe("on a laptop screen", () => {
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
