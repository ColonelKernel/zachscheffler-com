import { test, expect } from "@playwright/test";

import { RECOVERY_RANKED, percent, recoveryShare } from "../../src/content/atlasFacts";
import { drawnOpacity } from "./drawn";

/**
 * No page may scroll horizontally on a 375px phone.
 *
 * Regression guard: the footer's five social links sat in a non-wrapping flex
 * row with gap-6, needing ~395px. That overflowed every page of the site with
 * a horizontal scrollbar, because the footer renders on all routes.
 */

const ROUTES = ["/", "/cv", "/work", "/projects", "/tools", "/tools/rhythm", "/projects/transit-atlas", "/projects/audio-agents", "/projects/tonnetzmetro", "/projects/groove-prediction", "/projects/ableton-tools", "/projects/jsfx-forge", "/projects/portfolio-engineering"];

test.use({ viewport: { width: 375, height: 812 } });

for (const route of ROUTES) {
  test(`no horizontal overflow at 375px on ${route}`, async ({ page }) => {
    await page.goto(route);
    // Let lazy route chunks and fade-in transitions settle.
    await page.waitForLoadState("networkidle");

    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));

    expect(
      scrollWidth,
      `${route} overflows by ${scrollWidth - clientWidth}px at 375px`,
    ).toBeLessThanOrEqual(clientWidth);
  });
}

/**
 * The atlas table scrolls sideways inside its own region, so the check above
 * passes however wide the table grows. What a phone reader needs is the
 * result before any sideways scroll: each system's name and its share.
 */
test("at 375px the atlas table shows the first system and its share without a sideways scroll", async ({ page }) => {
  await page.goto("/projects/transit-atlas");
  const region = page.getByRole("region", { name: /Rail boardings by system/ });
  await expect(region).toBeAttached({ timeout: 15_000 });

  // The cells are found by their place in the markup, under the column's
  // heading, not by role: a role query skips hidden cells, so a share column
  // hidden on phones would hand over the next cell, a count, in its place.
  const shareColumn = await region
    .locator("thead th")
    .evaluateAll((headings) =>
      headings.findIndex((heading) => /^Share of \d{4}$/.test(heading.textContent?.trim() ?? "")),
    );
  expect(shareColumn, "the column headed Share of the base year").toBeGreaterThan(0);
  const firstRow = region.locator("tbody tr").first();
  const cells = firstRow.locator(":scope > th, :scope > td");
  const name = cells.first();
  const share = cells.nth(shareColumn);

  // Bring the row into the window by scrolling the page, not the region: the
  // name cell is at the left, so "nearest" moves nothing sideways.
  await name.evaluate((cell) => cell.scrollIntoView({ block: "center", inline: "nearest" }));
  // The page body fades in. In the window is not the same as drawn.
  await expect.poll(() => drawnOpacity(firstRow), { timeout: 10_000 }).toBe(1);

  // The lowest share comes first.
  const lowest = RECOVERY_RANKED[0];
  await expect(name).toBeVisible();
  await expect(name).toContainText(lowest.operator);
  await expect(share).toBeVisible();
  await expect(share).toHaveText(percent(recoveryShare(lowest)));

  expect(await region.evaluate((element) => element.scrollLeft)).toBe(0);
  await expect(name).toBeInViewport({ ratio: 1 });
  await expect(share).toBeInViewport({ ratio: 1 });
});

/**
 * The navbar must stay one row at every width.
 *
 * Regression guard: the desktop nav used to appear at md (768px). With ten
 * items plus social icons it was too tight there, and the longest link
 * wrapped onto a second line. It now switches at lg, so 768–1023px gets the
 * menu button instead.
 */
const NAV_WIDTHS = [768, 900, 1023, 1024, 1280, 1440];

for (const width of NAV_WIDTHS) {
  test(`navbar stays a single row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/cv");
    await page.waitForLoadState("networkidle");

    const nav = page.locator("nav").first();
    const box = await nav.boundingBox();
    expect(box, "navbar should render").not.toBeNull();
    // One row is the h-16 bar (64px) plus the 1px bottom border.
    expect(box!.height, `navbar wrapped to multiple rows at ${width}px`).toBeLessThanOrEqual(72);

    // Below lg the menu button drives navigation; at/above it the links show.
    const menuButton = page.getByRole("button", { name: "Toggle menu" });
    const cvLink = page.getByRole("link", { name: "CV", exact: true });
    if (width >= 1024) {
      await expect(cvLink.first()).toBeVisible();
      await expect(menuButton).toBeHidden();
    } else {
      await expect(menuButton).toBeVisible();
    }
  });
}
