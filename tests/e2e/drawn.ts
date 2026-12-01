import type { Locator, Page } from "@playwright/test";

/**
 * What is on the page and what a reader can see are different questions.
 *
 * Playwright calls an element "visible" when it has a size and is not
 * `visibility: hidden`. Opacity does not count: a block at `opacity: 0` passes
 * toBeVisible and toBeInViewport. Most of this site starts at `opacity: 0` and
 * fades in when it comes into the window, so those checks cannot tell a page
 * that has appeared from one that never will. These helpers look at what is
 * drawn.
 */

/**
 * How solidly an element is drawn, counting every ancestor: 1 is fully drawn,
 * 0 is invisible, anything between is part-way through a fade.
 */
export const drawnOpacity = (target: Locator): Promise<number> =>
  target.evaluate((element) => {
    let opacity = 1;
    for (let node: Element | null = element; node; node = node.parentElement) {
      opacity *= Number(getComputedStyle(node).opacity);
    }
    return opacity;
  });

/**
 * The blocks that fade in and are not fully drawn right now. Each is named by
 * its class and its height, which is usually enough to find it on the page and
 * to see whether its size is what keeps it hidden.
 */
export const blocksNotDrawn = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll(".fade-up")]
      .filter((block) => getComputedStyle(block).opacity !== "1")
      .map((block) => `${block.className} (${Math.round(block.getBoundingClientRect().height)}px tall)`),
  );

/**
 * Scrolls from where the page is to its end, half a window at a time, giving
 * the page a moment at each stop, the way a reader moves down a page.
 */
export async function readToTheEnd(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const frame = () => new Promise<void>((done) => requestAnimationFrame(() => done()));
    const atEnd = () =>
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const step = Math.round(window.innerHeight / 2);
    for (let stops = 0; stops < 400 && !atEnd(); stops += 1) {
      window.scrollBy({ top: step, behavior: "instant" });
      // Two frames: one to lay the page out at the new position, one for the
      // page's own observers to hear about it.
      await frame();
      await frame();
    }
  });
}
