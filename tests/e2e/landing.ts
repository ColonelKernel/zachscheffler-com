import { expect, type Page } from "@playwright/test";

/**
 * Whether a link to a section put the reader on that section.
 *
 * The check is where the section's top edge ends up, not merely that some part
 * of it is on screen: a tall section is "in the viewport" long before its
 * heading is, and one that starts on the first screen is in it before any
 * link is followed.
 */

/** The section's top edge sits in the upper part of the screen, below the fixed bar. */
export async function expectLandedOn(page: Page, id: string) {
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
