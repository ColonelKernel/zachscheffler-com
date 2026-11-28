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
