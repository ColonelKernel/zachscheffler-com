import { expect, test, type Page } from "@playwright/test";

import { expectLandedOn } from "./landing";

/**
 * A link to "/#section" has to land on that section.
 *
 * It did not. The page is an empty root that React fills in, so on a cold load
 * the browser looked for the section before it existed and stayed at the top;
 * and a move from another page kept whatever scroll position that page had.
 * src/app/useHashScroll.ts waits for the section and takes the reader to it.
 *
 * Landing is half of it. The other half is leaving the reader alone. Back and
 * Forward return them to where they were, not to the section the address
 * names: the hook used to put them there, and Chrome on its own can too. And
 * a section that has just been landed on is let go the moment the reader
 * moves the page.
 */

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

/** How far down the page the window is, in whole pixels. */
const scrolledTo = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

/** Where the page comes to rest once whatever is scrolling it has finished. */
async function restingPlace(page: Page): Promise<number> {
  let last = -1;
  await expect
    .poll(
      async () => {
        const now = await scrolledTo(page);
        const still = now === last;
        last = now;
        return still;
      },
      { intervals: [150] },
    )
    .toBe(true);
  return last;
}

/** Puts the pointer over the middle of the page, where a wheel scrolls the page itself. */
async function pointAtThePage(page: Page) {
  const { width, height } = page.viewportSize() ?? { width: 1280, height: 720 };
  await page.mouse.move(width / 2, height / 2);
}

/**
 * Turns the mouse wheel, down the page for a positive distance and up it for a
 * negative one, and returns where the page comes to rest.
 *
 * A real wheel and not a scripted scroll: it is what a reader does, and it is
 * an input the hook hears.
 */
async function wheel(page: Page, distance: number): Promise<number> {
  await pointAtThePage(page);
  await page.mouse.wheel(0, distance);
  return restingPlace(page);
}

/** Wheels until the page will go no further, and returns where that is. */
async function wheelToTheFoot(page: Page): Promise<number> {
  await pointAtThePage(page);
  const atTheFoot = () =>
    page.evaluate(
      () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2,
    );
  for (let turns = 0; turns < 60 && !(await atTheFoot()); turns += 1) {
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(40);
  }
  return restingPlace(page);
}

/** Two scroll positions this close are the same place: a restored position is rounded. */
const SAME_PLACE_PX = 4;

/**
 * The page is at `y`, and is still there two seconds later.
 *
 * The hook holds a section in place for a second and a half after it lands on
 * one. Two seconds on, anything that was going to pull the page somewhere else
 * has done it.
 */
async function expectToStayAt(page: Page, y: number) {
  const distance = async () => Math.abs((await scrolledTo(page)) - y);
  await expect
    .poll(distance, { message: `how far the page is from ${y}px` })
    .toBeLessThanOrEqual(SAME_PLACE_PX);
  await page.waitForTimeout(2000);
  expect(await distance(), `how far the page is from ${y}px two seconds later`).toBeLessThanOrEqual(
    SAME_PLACE_PX,
  );
}

/** The id of whatever has keyboard focus, or "" for none. */
const focusedId = (page: Page) => page.evaluate(() => document.activeElement?.id ?? "");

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

  // The reader wheels back up the page; the address still says #about. The
  // section has to be off the screen before the second click, or the click
  // would prove nothing.
  await wheel(page, -1500);
  const viewport = page.viewportSize()?.height ?? 720;
  await expect
    .poll(() => page.locator("#about").evaluate((el) => el.getBoundingClientRect().top))
    .toBeGreaterThan(viewport);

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

  await expect(page).toHaveURL(/\/projects\/transit-atlas#did-not-survive$/);
  await expectLandedOn(page, "did-not-survive");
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

  test("a Tab past the menu's last link closes the menu and goes on into the page", async ({ page }) => {
    // Focus leaving the bar closes the menu. The browser lets go of focus
    // before it moves it on, so the close must not take that moment to give
    // focus back to the menu's button: that stops the move, and the reader
    // has to press Tab again to reach the page.
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Toggle menu" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");

    const last = page.locator("#site-menu").getByRole("link").last();
    const lastIsFocused = () => last.evaluate((link) => link === document.activeElement);
    for (let tabs = 0; tabs < 10 && !(await lastIsFocused()); tabs += 1) {
      await page.keyboard.press("Tab");
    }
    await expect(last).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#site-menu")).toHaveCount(0);
    await expect(
      page.locator("#hero").getByRole("link", { name: "See the comparison", exact: true }),
    ).toBeFocused();
  });

  test("the menu is no taller than the window under the bar", async ({ page }) => {
    // Navbar.test.tsx checks the class that sets the limit, but a class
    // Tailwind does not generate does nothing. So the limit is read here as
    // the browser applies it, on the phone turned sideways, where the window
    // is short.
    const sideways = { width: 812, height: 375 };
    await page.setViewportSize(sideways);
    await page.goto("/");
    await page.getByRole("button", { name: "Toggle menu" }).click();

    const limit = await page.locator("#site-menu").evaluate((menu) => getComputedStyle(menu).maxHeight);
    // The bar above the menu is 4rem, 64px, tall.
    expect(limit).toBe(`${sideways.height - 64}px`);
  });
});

test("focus moves with the jump, so the next Tab continues from the section", async ({ page }) => {
  await page.goto("/#contact");
  await expectLandedOn(page, "contact");
  await expect.poll(() => focusedId(page)).toBe("contact");

  await page.keyboard.press("Tab");
  const focusedInside = await page.evaluate(
    () => !!document.activeElement && !!document.getElementById("contact")?.contains(document.activeElement),
  );
  expect(focusedInside).toBe(true);
});

test("a link to a heading puts focus on the heading and draws no focus ring round it", async ({
  page,
}) => {
  // The one link on the site that names a heading rather than a section, from
  // the session-state page. On a page the reader has not touched yet, the
  // browser rings an element that script has focused.
  await page.goto("/projects/audio-agents#reaper-demo-title");
  await expectLandedOn(page, "reaper-demo-title");
  const heading = page.locator("#reaper-demo-title");
  await expect(heading).toBeFocused();
  expect(await heading.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("none");
});

test("a plain page move still starts at the top", async ({ page }) => {
  await page.goto("/projects/transit-atlas");
  const cv = page.locator("main").getByRole("link", { name: "CV", exact: true });
  await cv.scrollIntoViewIfNeeded();
  await cv.click();

  await expect(page).toHaveURL(/\/cv$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("a scroll that is not a wheel, a touch or a key also lets go of the section", async ({
  page,
}) => {
  // A screen reader's scroll command, a search of the page or a drag of the
  // scrollbar sends nothing the page can listen for. A scroll by script, in
  // the first moments after landing, stands in for all of them.
  await page.goto("/projects/transit-atlas#comparison");
  await expectLandedOn(page, "comparison");
  const readTo = await page.evaluate(() => {
    window.scrollBy({ top: 600, behavior: "instant" });
    return Math.round(window.scrollY);
  });

  await expectToStayAt(page, readTo);
});

test("a scroll that is not a wheel, a touch or a key still lets go after the browser keeps the section in place", async ({
  page,
}) => {
  // When the page above a section grows, a browser can keep the reader's
  // place by scrolling the window just as far, so that the section does not
  // move on screen (scroll anchoring). That move is the browser's, so the hook
  // counts the reader's scrolling from where it left the window. Counted from
  // the jump, a later scroll with no wheel, touch or key would look like the
  // page changing, and be pulled back. Chrome keeps the place like this on the
  // home page, but not every time, so where it has not, the test moves the
  // window itself.
  await page.goto("/cv");
  // The hook holds the section for a second and a half from the jump, and the
  // jump moves focus to the section. The time focus arrives shows whether the
  // scroll below comes while the hold is on: after it, the test proves nothing.
  await page.evaluate(() =>
    document.addEventListener("focusin", (event) => {
      if (event.target instanceof Element && event.target.id === "about") {
        performance.mark("landed");
      }
    }),
  );
  await mainNav(page).getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/#about$/);
  await expectLandedOn(page, "about");

  const run = await page.locator("#about").evaluate(async (section) => {
    const frame = () => new Promise<void>((done) => requestAnimationFrame(() => done()));
    const before = { y: window.scrollY, top: section.getBoundingClientRect().top };

    // 200px more page above the section and, unless Chrome has already moved
    // the window by itself, the window 200px further down. Both at once, with
    // no frame between them, so the hook never sees one without the other.
    const added = document.createElement("div");
    added.style.height = "200px";
    document.querySelector("main")?.prepend(added);
    if (window.scrollY === before.y) window.scrollBy({ top: 200, behavior: "instant" });
    const windowMoved = window.scrollY - before.y;
    const sectionMoved = section.getBoundingClientRect().top - before.top;

    // A few frames for the hook to see the window moved and the section where
    // it was. Then the reader scrolls on.
    for (let frames = 0; frames < 3; frames += 1) await frame();
    window.scrollBy({ top: 600, behavior: "instant" });
    const landedAt = performance.getEntriesByName("landed")[0]?.startTime ?? Number.NaN;
    return {
      windowMoved,
      sectionMoved,
      readTo: Math.round(window.scrollY),
      sinceLanding: performance.now() - landedAt,
    };
  });

  // The page was as a browser that keeps the place leaves it: the window 200px
  // further down, the section where it was on screen. And the scroll came well
  // inside the hold.
  expect(Math.abs(run.windowMoved - 200), "the window's move, less 200px").toBeLessThanOrEqual(1);
  expect(Math.abs(run.sectionMoved), "how far the section moved on screen").toBeLessThanOrEqual(1);
  expect(run.sinceLanding, "milliseconds from the jump to the reader's scroll").toBeLessThan(1000);
  await expectToStayAt(page, run.readTo);
});

test("the section stays where the link put it while the page around it fades in", async ({
  page,
}) => {
  // The comparison sits in a block that fades in once the jump brings it on
  // screen, sliding 24px up the screen as it does (.fade-up in
  // src/index.css). The hook keeps the section where the jump put it, the
  // page's scroll padding and the section's scroll margin below the top of
  // the window, until the slide is over. A hold that took the first small
  // step for the reader would leave it most of those 24px higher.
  await page.goto("/projects/transit-atlas#comparison");
  await expectLandedOn(page, "comparison");
  const section = page.locator("#comparison");
  const placedAt = await section.evaluate(
    (el) =>
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) +
      parseFloat(getComputedStyle(el).scrollMarginTop),
  );

  // The slide takes 0.7 seconds, and the hold a second and a half.
  await page.waitForTimeout(2000);
  const top = await section.evaluate((el) => el.getBoundingClientRect().top);
  expect(
    Math.abs(top - placedAt),
    `how far the section's top, at ${top}px, is from ${placedAt}px`,
  ).toBeLessThanOrEqual(SAME_PLACE_PX);
});

test.describe("Back and Forward return the reader to where they were", () => {
  test("Back to a page that was reached by a section link", async ({ page }) => {
    await page.goto("/");
    await page.locator("#hero").getByRole("link", { name: "See the comparison" }).click();
    await expect(page).toHaveURL(/\/projects\/transit-atlas#comparison$/);
    await expectLandedOn(page, "comparison");
    const landing = await scrolledTo(page);

    // The reader reads to the foot of the page and leaves from there.
    const foot = await wheelToTheFoot(page);
    expect(foot).toBeGreaterThan(landing + 1000);
    const cv = page.locator("footer").getByRole("link", { name: "CV", exact: true });
    // Already on screen, so following it does not move the page first.
    await expect(cv).toBeInViewport({ ratio: 1 });
    await cv.click();
    await expect(page).toHaveURL(/\/cv$/);

    await page.goBack();
    await expect(page).toHaveURL(/\/projects\/transit-atlas#comparison$/);
    await expectToStayAt(page, foot);
  });

  test("Back to a section of the home page", async ({ page }) => {
    await page.goto("/");
    await mainNav(page).getByRole("link", { name: "Selected Work", exact: true }).click();
    await expect(page).toHaveURL(/\/#evidence$/);
    await expectLandedOn(page, "evidence");
    const landing = await scrolledTo(page);

    const foot = await wheelToTheFoot(page);
    expect(foot).toBeGreaterThan(landing + 1000);
    await mainNav(page).getByRole("link", { name: "CV", exact: true }).click();
    await expect(page).toHaveURL(/\/cv$/);

    await page.goBack();
    await expect(page).toHaveURL(/\/#evidence$/);
    await expectToStayAt(page, foot);
  });

  test("Forward to a page that was reached by a section link", async ({ page }) => {
    await page.goto("/");
    await page.locator("#hero").getByRole("link", { name: "See the comparison" }).click();
    await expect(page).toHaveURL(/\/projects\/transit-atlas#comparison$/);
    await expectLandedOn(page, "comparison");
    const landing = await scrolledTo(page);

    const readTo = await wheel(page, 900);
    expect(readTo).toBeGreaterThan(landing + 500);

    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/projects\/transit-atlas#comparison$/);
    await expectToStayAt(page, readTo);
  });

  test("Back and Forward between two sections of one page", async ({ page }) => {
    await page.goto("/");
    const nav = mainNav(page);

    await nav.getByRole("link", { name: "About", exact: true }).click();
    await expectLandedOn(page, "about");
    const about = await restingPlace(page);
    // A little further on than the link put them, so the two can be told apart.
    const readTo = await wheel(page, 200);
    expect(readTo).toBeGreaterThan(about + 100);

    await nav.getByRole("link", { name: "Contact", exact: true }).click();
    await expect(page).toHaveURL(/\/#contact$/);
    await expectLandedOn(page, "contact");
    const contact = await restingPlace(page);
    await expect.poll(() => focusedId(page)).toBe("contact");

    // Nor is focus sent to the section on the way back: only following a link
    // does that. Chrome itself lets go of focus here, as it does on any page
    // whose address names a part that cannot take focus.
    await page.goBack();
    await expect(page).toHaveURL(/\/#about$/);
    await expectToStayAt(page, readTo);
    expect(await focusedId(page)).not.toBe("about");

    await page.goForward();
    await expect(page).toHaveURL(/\/#contact$/);
    await expectToStayAt(page, contact);
  });

  test("Back to a page with no section in its address, which the browser has always got right", async ({
    page,
  }) => {
    await page.goto("/cv");
    const readTo = await wheel(page, 3000);
    expect(readTo).toBeGreaterThan(2000);

    await mainNav(page).getByRole("link", { name: "ZS", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect.poll(() => scrolledTo(page)).toBe(0);

    await page.goBack();
    await expect(page).toHaveURL(/\/cv$/);
    await expectToStayAt(page, readTo);
  });
});
