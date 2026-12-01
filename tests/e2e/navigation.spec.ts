import { test, expect, type Locator, type Page } from "@playwright/test";

import { ROUTE_META } from "../../src/app/routeMeta";
import { expectLandedOn } from "./landing";

/**
 * Client-side navigation: follow the bar at the top through the four places it
 * leads, and the "Tool navigation" subnav through every tool, asserting the
 * manifest-driven document title on each page and zero own-origin console
 * errors across the whole journey. Deep-load coverage of every route lives in
 * console-clean.spec.ts; this suite covers the transitions.
 *
 * The bar lists the selected work, About, the CV and Contact. The music page,
 * the project list and the dashboard are still on the site but no longer in
 * the bar, so the last test here checks that they still answer at their own
 * addresses.
 */

function isThirdPartyOrigin(sourceUrl: string, appOrigin: string): boolean {
  if (!sourceUrl) {
    return false;
  }

  try {
    return new URL(sourceUrl).origin !== appOrigin;
  } catch {
    return false;
  }
}

function collectErrors(page: Page, appOrigin: string): string[] {
  const errors: string[] = [];

  page.on("console", (message) => {
    if (message.type() !== "error") {
      return;
    }
    if (isThirdPartyOrigin(message.location().url, appOrigin)) {
      return;
    }
    errors.push(message.text());
  });

  page.on("pageerror", (error) => {
    errors.push(String(error));
  });

  return errors;
}

const toolNav = (page: Page) => page.getByRole("navigation", { name: "Tool navigation" });

/** The bar at the top of the page, as opposed to any link in the page itself. */
const mainNav = (page: Page) => page.getByRole("navigation", { name: "Main" });

test("the bar leads to the selected work, About, the CV and Contact, and home again", async ({
  page,
  baseURL,
}) => {
  const appOrigin = new URL(baseURL ?? "http://127.0.0.1:4199").origin;
  const errors = collectErrors(page, appOrigin);
  // Every click is scoped to the bar with an exact name: the page has its own
  // "Selected work" and "CV" links, and this is a test of the bar.
  const nav = mainNav(page);

  await page.goto("/");
  await expect(page).toHaveTitle(ROUTE_META.home.title);

  // Where each section's top edge ends up, not whether any of it is on
  // screen: the selected work starts on the first screen of the home page, so
  // it is "in the viewport" before the link has done anything.
  await nav.getByRole("link", { name: "Selected Work", exact: true }).click();
  await expect(page).toHaveURL(/\/#evidence$/);
  await expectLandedOn(page, "evidence");

  await nav.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/#about$/);
  await expectLandedOn(page, "about");
  // The bar marks the section the reader arrived at, not the one before it.
  await expect(nav.getByRole("link", { name: "About", exact: true })).toHaveAttribute(
    "aria-current",
    "location",
  );
  await expect(nav.locator("[aria-current]")).toHaveCount(1);

  await nav.getByRole("link", { name: "CV", exact: true }).click();
  await expect(page).toHaveURL(/\/cv$/);
  await expect(page).toHaveTitle(ROUTE_META.cv.title, { timeout: 15_000 });
  await expect(nav.getByRole("link", { name: "CV", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );

  // From another page, a section link has to change page and then find the section.
  await nav.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page).toHaveTitle(ROUTE_META.home.title, { timeout: 15_000 });
  await expectLandedOn(page, "contact");

  await nav.getByRole("link", { name: "ZS", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${appOrigin}/$`));
  await expect(page).toHaveTitle(ROUTE_META.home.title);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  expect(errors).toEqual([]);
});

/**
 * How solid an element's own background is: 0 for none at all, 1 for opaque.
 * The colour comes back as "rgba(18, 18, 18, 0.88)" or, when opaque, "rgb(…)".
 */
const backgroundAlpha = (target: Locator) =>
  target.evaluate((el) => {
    const parts = getComputedStyle(el).backgroundColor.match(/[\d.]+/g)?.map(Number) ?? [];
    return parts.length >= 4 ? parts[3] : parts.length === 3 ? 1 : 0;
  });

test("the bar has a background of its own once a page has scrolled under it", async ({ page }) => {
  // Off the home page the bar is always in its scrolled state. Its background
  // class once named an opacity Tailwind does not generate, so it had none and
  // the page's text ran through the links.
  await page.goto("/cv");
  await expect.poll(() => backgroundAlpha(mainNav(page))).toBeGreaterThan(0.8);
});

test("the wordmark takes a reader who has scrolled down the home page back to the top", async ({
  page,
}) => {
  // The address does not change here ("/" to "/"), so nothing but the
  // wordmark itself can move the reader.
  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);

  await mainNav(page).getByRole("link", { name: "ZS", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("the bar names four places and none of the pages held out of it", async ({ page }) => {
  await page.goto("/");
  const nav = mainNav(page);

  // The wordmark, the four destinations, and the two profile icons.
  await expect(nav.getByRole("link")).toHaveCount(7);
  for (const name of ["Selected Work", "About", "CV", "Contact", "GitHub", "LinkedIn"]) {
    await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  }
  for (const name of ["Home", "Systems", "Work", "Projects", "Analytics", "Spotify", "Instagram"]) {
    await expect(nav.getByRole("link", { name, exact: true })).toHaveCount(0);
  }

  // The footer follows the same rule.
  const footer = page.locator("footer");
  await expect(footer.getByRole("link")).toHaveCount(4);
  for (const name of ["Contact", "CV", "GitHub", "LinkedIn"]) {
    await expect(footer.getByRole("link", { name, exact: true })).toBeVisible();
  }
});

test("the footer's CV link works from a page that is not in the bar", async ({ page }) => {
  await page.goto("/work");
  await expect(page).toHaveTitle(ROUTE_META.work.title, { timeout: 15_000 });

  const cv = page.locator("footer").getByRole("link", { name: "CV", exact: true });
  await cv.scrollIntoViewIfNeeded();
  await cv.click();
  await expect(page).toHaveURL(/\/cv$/);
  await expect(page).toHaveTitle(ROUTE_META.cv.title, { timeout: 15_000 });
});

const OUT_OF_THE_BAR = ["work", "projects", "musicAnalytics", "toolsIndex"] as const;

for (const key of OUT_OF_THE_BAR) {
  test(`${ROUTE_META[key].path} still answers at its own address`, async ({ page }) => {
    // Taken out of the bar, not off the site: a bookmark or an old link must
    // still open the page.
    await page.goto(ROUTE_META[key].path);
    await expect(page).toHaveTitle(ROUTE_META[key].title, { timeout: 15_000 });
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 15_000 });
  });
}

test("resets scroll to the top on client-side navigation", async ({ page }) => {
  await page.goto("/tools/rhythm");
  await expect(page).toHaveTitle(ROUTE_META.rhythm.title, { timeout: 15_000 });

  // Scroll to the bottom, re-issuing the scroll on every poll tick: the
  // stamped shell satisfies toHaveTitle before hydration, and the lazy engine
  // workspace (map Suspense-deferred inside it) grows the page over the next
  // ~700ms — a single scrollTo would clamp against the short pre-mount page
  // and stick there. Once the route is tall, the poll crosses 300 and we know
  // the page is genuinely scrolled down.
  await expect
    .poll(async () => {
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      return page.evaluate(() => window.scrollY);
    }, { timeout: 15_000 })
    .toBeGreaterThan(300);

  await toolNav(page).getByRole("link", { name: "Harmony", exact: true }).click();
  await expect(page).toHaveURL(/\/tools\/harmony$/);

  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("tool subnav navigates across every tool with manifest titles", async ({ page, baseURL }) => {
  const appOrigin = new URL(baseURL ?? "http://127.0.0.1:4199").origin;
  const errors = collectErrors(page, appOrigin);

  await page.goto("/tools");
  await expect(page).toHaveTitle(ROUTE_META.toolsIndex.title, { timeout: 15_000 });

  const stops = [
    { link: "Rhythm", key: "rhythm" },
    { link: "Harmony", key: "harmony" },
    { link: "Circle", key: "circle" },
    { link: "Tonnetz", key: "tonnetz" },
    { link: "Overview", key: "toolsIndex" },
  ] as const;

  for (const stop of stops) {
    await toolNav(page).getByRole("link", { name: stop.link, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${ROUTE_META[stop.key].path.replace(/\//g, "\\/")}$`));
    await expect(page).toHaveTitle(ROUTE_META[stop.key].title, { timeout: 15_000 });
  }

  expect(errors).toEqual([]);
});
