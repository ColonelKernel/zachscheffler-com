import { expect, test, type Page } from "@playwright/test";

/**
 * A link to "/#section" has to land on that section.
 *
 * It did not. The page is an empty root that React fills in, so on a cold load
 * the browser looked for the section before it existed and stayed at the top;
 * and a move from another page kept whatever scroll position that page had.
 * src/app/useHashScroll.ts waits for the section and takes the reader to it.
 *
 * The check is where the section's top edge ends up, not merely that some part
 * of it is on screen: a tall section is "in the viewport" long before its
 * heading is.
 */

/** The section's top edge sits in the upper part of the screen, below the fixed bar. */
async function expectLandedOn(page: Page, id: string) {
  const section = page.locator(`#${id}`);
  await expect(section).toBeVisible();
  await expect
    .poll(async () => {
      const top = await section.evaluate((el) => el.getBoundingClientRect().top);
      const viewport = page.viewportSize()?.height ?? 720;
      // Either the top edge is near the top of the screen, or the page has
      // run out of room to scroll (a last section shorter than the screen).
      const atEnd = await page.evaluate(
        () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2,
      );
      return (top >= 0 && top <= viewport * 0.4) || (atEnd && top >= 0 && top < viewport);
    })
    .toBe(true);
}

test("a cold load of /#evidence lands on the selected work", async ({ page }) => {
  await page.goto("/#evidence");
  await expectLandedOn(page, "evidence");
});

test("a cold load of /#contact lands on the contact section", async ({ page }) => {
  await page.goto("/#contact");
  await expectLandedOn(page, "contact");
});

test("the atlas page's way back lands on the selected work", async ({ page }) => {
  await page.goto("/projects/transit-atlas");
  // Scroll well down first: the move must not keep this page's position.
  const ending = page.locator("main").getByRole("link", { name: "Selected work" }).last();
  await ending.scrollIntoViewIfNeeded();
  await ending.click();

  await expect(page).toHaveURL(/\/#evidence$/);
  await expectLandedOn(page, "evidence");
});

test("the atlas page's contact link lands on the contact section", async ({ page }) => {
  await page.goto("/projects/transit-atlas");
  const contact = page.locator("main").getByRole("link", { name: "Contact", exact: true });
  await contact.scrollIntoViewIfNeeded();
  await contact.click();

  await expect(page).toHaveURL(/\/#contact$/);
  await expectLandedOn(page, "contact");
});

/** The bar at the top of the page, as opposed to any link in the page itself. */
const mainNav = (page: Page) => page.getByRole("navigation", { name: "Main" });

/**
 * The bar marks this section's link as where the reader is, and no other.
 *
 * It used to mark the section before the one just arrived at: the bar compared
 * against its own number while the stylesheet put the section somewhere else.
 */
async function expectMarked(page: Page, name: string) {
  const nav = mainNav(page);
  await expect(nav.getByRole("link", { name, exact: true })).toHaveAttribute(
    "aria-current",
    "location",
  );
  await expect(nav.locator("[aria-current]")).toHaveCount(1);
}

test("the bar's Selected Work link lands on the selected work from another page", async ({ page }) => {
  await page.goto("/cv");
  await mainNav(page).getByRole("link", { name: "Selected Work", exact: true }).click();

  await expect(page).toHaveURL(/\/#evidence$/);
  await expectLandedOn(page, "evidence");
  await expectMarked(page, "Selected Work");
});

test("on the home page itself, the bar's links move to their sections", async ({ page }) => {
  await page.goto("/");
  const nav = mainNav(page);

  await nav.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expectLandedOn(page, "contact");
  await expectMarked(page, "Contact");

  // And back up the page, which a link that only ever scrolled down would miss.
  await nav.getByRole("link", { name: "Selected Work", exact: true }).click();
  await expect(page).toHaveURL(/\/#evidence$/);
  await expectLandedOn(page, "evidence");
  await expectMarked(page, "Selected Work");

  await nav.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/#about$/);
  await expectLandedOn(page, "about");
  await expectMarked(page, "About");
});

test("following the same section link twice returns to the section", async ({ page }) => {
  await page.goto("/#about");
  await expectLandedOn(page, "about");

  // The reader scrolls away; the address still says #about.
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
  await mainNav(page).getByRole("link", { name: "About", exact: true }).click();
  await expectLandedOn(page, "about");
});

test("a card's link lands on the comparison, on a page that has not loaded yet", async ({ page }) => {
  // The hardest case: the section is on another page, and that page arrives
  // as its own chunk after the click.
  await page.goto("/");
  await page
    .locator("#evidence")
    .getByRole("link", { name: "Comparison, method and limits" })
    .click();

  await expect(page).toHaveURL(/\/projects\/transit-atlas#comparison$/);
  await expectLandedOn(page, "comparison");
});

test("a card's second link lands on the finding that did not survive", async ({ page }) => {
  await page.goto("/");
  await page
    .locator("#evidence")
    .getByRole("link", { name: "The finding that did not survive" })
    .click();

  await expect(page).toHaveURL(/\/projects\/transit-atlas#withdrawn$/);
  await expectLandedOn(page, "withdrawn");
});

test("a cold load of the comparison's address lands on the comparison", async ({ page }) => {
  // What someone gets when the link is pasted into an email.
  await page.goto("/projects/transit-atlas#comparison");
  await expectLandedOn(page, "comparison");
});

test("the footer's contact link lands on the contact section", async ({ page }) => {
  await page.goto("/cv");
  const contact = page.locator("footer").getByRole("link", { name: "Contact", exact: true });
  await contact.scrollIntoViewIfNeeded();
  await contact.click();

  await expect(page).toHaveURL(/\/#contact$/);
  await expectLandedOn(page, "contact");
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("the menu's links land on their sections and close the menu", async ({ page }) => {
    await page.goto("/cv");
    const toggle = page.getByRole("button", { name: "Toggle menu" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");

    await mainNav(page).getByRole("link", { name: "About", exact: true }).click();
    await expect(page).toHaveURL(/\/#about$/);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expectLandedOn(page, "about");
  });

  test("the menu covers the page behind it", async ({ page }) => {
    // Its background class once named an opacity Tailwind does not generate,
    // so the menu had no background and the page showed through as a blur.
    await page.goto("/");
    await page.getByRole("button", { name: "Toggle menu" }).click();

    const alpha = await page.locator("#site-menu").evaluate((el) => {
      const parts = getComputedStyle(el).backgroundColor.match(/[\d.]+/g)?.map(Number) ?? [];
      return parts.length >= 4 ? parts[3] : parts.length === 3 ? 1 : 0;
    });
    expect(alpha).toBeGreaterThan(0.9);
  });
});

test("focus moves with the jump, so the next Tab continues from the section", async ({ page }) => {
  await page.goto("/#contact");
  await expectLandedOn(page, "contact");
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe("contact");

  await page.keyboard.press("Tab");
  const focusedInside = await page.evaluate(
    () => !!document.activeElement && !!document.getElementById("contact")?.contains(document.activeElement),
  );
  expect(focusedInside).toBe(true);
});

test("a plain page move still starts at the top", async ({ page }) => {
  await page.goto("/projects/transit-atlas");
  const cv = page.locator("main").getByRole("link", { name: "CV", exact: true });
  await cv.scrollIntoViewIfNeeded();
  await cv.click();

  await expect(page).toHaveURL(/\/cv$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
