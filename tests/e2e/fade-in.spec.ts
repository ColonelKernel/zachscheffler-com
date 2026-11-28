import { expect, test } from "@playwright/test";

import { ROUTE_META } from "../../src/app/routeMeta";
import { blocksNotDrawn, drawnOpacity, readToTheEnd } from "./drawn";

/**
 * Every block that fades in must end up drawn.
 *
 * The reveal used to wait until a tenth of a block's own height was in the
 * window. The body of the transit atlas case page is one block, about 6,800px
 * tall on a phone, and a phone window shorter than about 720px can never hold
 * a tenth of it. On an iPhone the work sample stopped after its summary: no
 * table, no method, no limits, however far the reader scrolled. Every
 * toBeVisible check in this suite passed, because an element at opacity 0
 * still has a size.
 *
 * These tests look at what is drawn (see ./drawn.ts).
 */

const ATLAS = ROUTE_META.transitAtlas.path;

/** Phone windows too short to hold a tenth of the atlas page's body. */
const SHORT_PHONES = [
  { name: "390 by 664", width: 390, height: 664 },
  { name: "360 by 640", width: 360, height: 640 },
];

/** The pages a hiring reader is sent to, and the two longest of the rest. */
const PAGES = [
  ROUTE_META.home.path,
  ROUTE_META.cv.path,
  ATLAS,
  ROUTE_META.sessionState.path,
  ROUTE_META.work.path,
];

for (const phone of SHORT_PHONES) {
  test.describe(`on a short phone, ${phone.name}`, () => {
    test.use({ viewport: { width: phone.width, height: phone.height } });

    test("the comparison can be seen by scrolling down the work sample", async ({ page }) => {
      await page.goto(ATLAS);
      const table = page.getByRole("table");
      await expect(table).toBeAttached({ timeout: 15_000 });

      await readToTheEnd(page);
      await table.scrollIntoViewIfNeeded();

      await expect.poll(() => drawnOpacity(table), { timeout: 10_000 }).toBe(1);
    });

    test("the comparison can be seen on arriving from the home page", async ({ page }) => {
      await page.goto("/");
      await page
        .locator("#hero")
        .getByRole("link", { name: "See the comparison", exact: true })
        .click();
      await expect(page).toHaveURL(new RegExp(`${ATLAS}#comparison$`));

      const table = page.getByRole("table");
      await expect(table).toBeAttached({ timeout: 15_000 });
      await expect.poll(() => drawnOpacity(table), { timeout: 10_000 }).toBe(1);
    });

    for (const path of PAGES) {
      test(`nothing on ${path} is still invisible after reading to the end`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator("footer")).toBeAttached({ timeout: 15_000 });
        await expect(page.locator(".fade-up").first()).toBeAttached({ timeout: 15_000 });

        await readToTheEnd(page);

        await expect.poll(() => blocksNotDrawn(page), { timeout: 10_000 }).toEqual([]);
      });
    }
  });
}

test("on paper, nothing waits to be scrolled into view", async ({ page }) => {
  // A printed page has no scrolling, so a block that fades in on scroll would
  // print as a blank space. The CV is the page most likely to be printed.
  await page.emulateMedia({ media: "print" });
  await page.goto(ROUTE_META.cv.path);
  await expect(page.locator("footer")).toBeAttached({ timeout: 15_000 });
  await expect(page.locator(".fade-up").first()).toBeAttached({ timeout: 15_000 });

  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect.poll(() => blocksNotDrawn(page), { timeout: 5_000 }).toEqual([]);
});
