import { expect, test, type Page } from "@playwright/test";

import { ROUTE_META, type RouteKey } from "../../src/app/routeMeta";
import { PROFESSIONAL_PAGES } from "../../src/content/professionalSurfaces";
import {
  SURFACE_RULES,
  describeHit,
  findOnSurface,
  isWebAddress,
  type SurfaceRuleId,
} from "../../src/content/surfaceRules";
import { asOneLine, pageText, surfaceOf, type SurfacePiece } from "./surfaceText";

/**
 * No phone number, no link that dials and no street address on any page, and
 * no placeholder text on the professional pages listed in
 * src/content/professionalSurfaces.ts, checked on the pages as a browser
 * draws them.
 *
 * src/content/surfaceRules.test.ts reads the source files, the finished
 * strings, the structured data and the CV PDF. This reads what is left: the
 * page once it has run, the way a reader and a crawler meet it, links and
 * head tags included. The rules are the same ones, from surfaceRules.ts.
 */

const ALL_RULES = SURFACE_RULES.map((rule) => rule.id);

/** The rules that read a piece of a page, and whether ten digits in a row count as a number there. */
interface Reading {
  only: readonly SurfaceRuleId[];
  unbroken: boolean;
}

/** Every hit on the page, one line each, with where it was found. */
function hitsOn(pieces: readonly SurfacePiece[], readingOf: (piece: SurfacePiece) => Reading): string[] {
  return pieces.flatMap((piece) =>
    findOnSurface(piece.text, readingOf(piece)).map((hit) => `${piece.where}: ${describeHit(hit)}`),
  );
}

/**
 * On a professional page every rule applies, and ten digits in a row count
 * as a number everywhere, links included. A link's href is read only for
 * numbers and links that dial: the words in a path are not copy, and a
 * repository can have "placeholder" in its name.
 */
const professionalReading = (piece: SurfacePiece): Reading => ({
  only: piece.kind === "link" ? ["phone-number", "phone-link"] : ALL_RULES,
  unbroken: true,
});

/**
 * Every hit on a professional page. Its text is read a second time as one
 * line, every run of white space as one space, for phone numbers: a line
 * break in it is the edge of a block, and a number drawn across two blocks,
 * or spread out by tabs, by several spaces or by spaces of another kind,
 * reads whole only there. Only for phone numbers, because joined, the cells
 * of a table run into each other and a figure beside a station's name reads
 * as an address.
 */
function professionalHits(pieces: readonly SurfacePiece[]): string[] {
  const oneLine: SurfacePiece = { kind: "text", where: "page text as one line", text: asOneLine(pageText(pieces)) };
  return [
    ...hitsOn(pieces, professionalReading),
    ...hitsOn([oneLine], () => ({ only: ["phone-number"], unbroken: true })),
  ];
}

/** How many characters a professional page shows at the least. Fewer, and it has not been drawn. */
const MIN_PAGE_TEXT = 800;

async function readProfessionalPage(page: Page, key: RouteKey, ready: string): Promise<SurfacePiece[]> {
  await page.goto(ROUTE_META[key].path);
  // Each page is loaded on demand, so the read waits for its last section and
  // for the title the page sets for itself.
  await page.locator(ready).waitFor({ state: "attached", timeout: 20_000 });
  await expect(page).toHaveTitle(ROUTE_META[key].title, { timeout: 15_000 });
  return surfaceOf(page);
}

for (const { key, ready } of PROFESSIONAL_PAGES) {
  const { path } = ROUTE_META[key];

  test(`${path} shows no phone number, phone link, street address or placeholder`, async ({ page }) => {
    const pieces = await readProfessionalPage(page, key, ready);
    // An empty read would pass every rule; make sure there was a page to read.
    expect(pageText(pieces).length, `${path} rendered`).toBeGreaterThan(MIN_PAGE_TEXT);
    // Listed rather than counted, so a failure names what was found and where.
    expect(professionalHits(pieces)).toEqual([]);
  });
}

test("the check notices each kind of hit, wherever on the page it is", async ({ page }) => {
  // Without this, a mistake in how the page is read would make the tests
  // above pass forever. Each rule's first example is planted where the rule
  // has to find it.
  const home = PROFESSIONAL_PAGES.find((professional) => professional.key === "home")!;
  // What the page holds already is the home page test's business; this one
  // looks only at what it adds.
  const before = professionalHits(await readProfessionalPage(page, home.key, home.ready));
  const example = (id: SurfaceRuleId) => SURFACE_RULES.find((rule) => rule.id === id)!.mustCatch[0];
  const number = example("phone-number");
  const unbroken = SURFACE_RULES.find((rule) => rule.id === "phone-number")!.unbroken![0];
  // The same number drawn across two blocks: its first group in one, the
  // rest in the next.
  const cut = number.search(/\D/);
  // And in one block, its groups apart by an ideographic space and by four
  // no-break spaces. A browser draws both as they are, and the finders do not
  // read a number across either: the first is not a space they know, and four
  // are more than they allow between two groups.
  const groups = number.split(/\D+/);
  const planted = {
    number,
    split: [number.slice(0, cut), number.slice(cut + 1)],
    spread: `${groups[0]}\u3000${groups[1]}${"\u00A0".repeat(4)}${groups[2]}`,
    unbroken,
    link: example("phone-link"),
    address: example("street-address"),
    placeholder: example("placeholder"),
  };

  await page.evaluate(({ number, split, spread, unbroken, link, address, placeholder }) => {
    const main = document.querySelector("main")!;
    const paragraph = document.createElement("p");
    paragraph.textContent = `${address}. ${placeholder}. ${unbroken}.`;
    main.append(paragraph);

    for (const part of split) {
      const block = document.createElement("div");
      block.textContent = part;
      main.append(block);
    }

    const spreadOut = document.createElement("p");
    spreadOut.textContent = spread;
    main.append(spreadOut);

    const button = document.createElement("button");
    button.setAttribute("aria-label", number);
    main.append(button);

    const field = document.createElement("input");
    field.setAttribute("placeholder", number);
    main.append(field);

    const anchor = document.createElement("a");
    anchor.setAttribute("href", link);
    anchor.textContent = "Call";
    document.querySelector("footer")!.append(anchor);

    document.querySelector('meta[name="description"]')!.setAttribute("content", number);
  }, planted);

  const added = professionalHits(await surfaceOf(page));
  for (const hit of before) {
    const at = added.indexOf(hit);
    if (at >= 0) added.splice(at, 1);
  }
  expect(added.sort()).toEqual(
    [
      `page text: [a street address] ${planted.address}`,
      `page text: [placeholder text] ${planted.placeholder}`,
      `page text: [a phone number] ${planted.unbroken}`,
      // The text as one line holds the unbroken number too, and the number
      // across two blocks and the one spread out read whole only there.
      `page text as one line: [a phone number] ${planted.unbroken}`,
      `page text as one line: [a phone number] ${planted.split.join(" ")}`,
      `page text as one line: [a phone number] ${groups.join(" ")}`,
      `button[aria-label]: [a phone number] ${planted.number}`,
      `input[placeholder]: [a phone number] ${planted.number}`,
      `meta description: [a phone number] ${planted.number}`,
      `a[href]: [a link that starts a call or a message] ${planted.link}`,
      // The number inside the link, after its scheme.
      `a[href]: [a phone number] ${planted.link.slice(planted.link.indexOf(":") + 1)}`,
    ].sort(),
  );
});

// ---------------------------------------------------------------------------

/**
 * Every route in the route table. The 404 is drawn for any address no other
 * route claims, so it is read at one of those.
 */
const ROUTES = (Object.keys(ROUTE_META) as RouteKey[]).map((key) => ({
  key,
  path: key === "notFound" ? "/no-page-has-this-address" : ROUTE_META[key].path,
}));

/**
 * Waits until the route has drawn: its own title is set, it has a top-level
 * heading, and its text has stopped growing. Some pages load parts of
 * themselves after the first draw.
 */
async function settle(page: Page, key: RouteKey): Promise<void> {
  await expect(page).toHaveTitle(ROUTE_META[key].title, { timeout: 15_000 });
  await page.locator("h1").first().waitFor({ state: "attached", timeout: 20_000 });
  let previous = -1;
  await expect
    .poll(
      async () => {
        const length = (await page.locator("body").innerText()).length;
        const steady = length === previous;
        previous = length;
        return steady;
      },
      { timeout: 20_000, intervals: [500] },
    )
    .toBe(true);
}

/**
 * On every page: no number and no street address in what it shows or tells a
 * crawler, and no link that dials. The address inside a link is a path, not
 * copy, so only the link rule reads it. A web address in the head or in the
 * structured data is read for numbers written in groups, but not for ten
 * digits in a row, which there can be an album's, a video's or an artist's
 * catalogue number. The professional pages are read for those as well, above.
 */
const everyPageReading = (piece: SurfacePiece): Reading =>
  piece.kind === "link"
    ? { only: ["phone-link"], unbroken: false }
    : { only: ["phone-number", "phone-link", "street-address"], unbroken: !isWebAddress(piece.text) };

for (const { key, path } of ROUTES) {
  test(`${path} (${key}) shows no phone number or street address and links to none`, async ({ page }) => {
    await page.goto(path);
    await settle(page, key);
    const pieces = await surfaceOf(page);
    expect(pageText(pieces).length, `${path} rendered`).toBeGreaterThan(100);
    expect(hitsOn(pieces, everyPageReading)).toEqual([]);
  });
}
