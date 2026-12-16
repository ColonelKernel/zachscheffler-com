import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import {
  ALL_REPORTERS,
  ALL_REPORTERS_MEDIAN,
  ATLAS,
  ATLAS_MODEL,
  ATLAS_ROLE,
  ATLAS_SECTIONS,
  DENVER_LIGHT_RAIL_ONLY,
  DENVER_WITH_COMMUTER_RAIL,
  NTD,
  RECOVERY_FINDING,
  RECOVERY_MEDIAN,
  RECOVERY_RANKED,
  RECOVERY_ROWS,
  REPRODUCE,
  coefficient,
  grouped,
  longDate,
  percent,
  rankPhrase,
  recoveryRank,
  recoveryRow,
  recoveryShare,
} from "@/content/atlasFacts";
import { POSITIONING } from "@/content/positioning";
import { HOME_SECTIONS } from "@/content/siteNav";

import TransitAtlasCaseStudy from "./TransitAtlasCaseStudy";

/**
 * The atlas case page is the work sample the home page sends a hiring reader
 * to. These tests hold it to its order, to the facts module, and to a table a
 * screen reader and a keyboard can both use. The last block holds it, and
 * every source that quotes the atlas, to the numbers the site must not print
 * again.
 */
const renderPage = () =>
  render(
    <MemoryRouter initialEntries={[ROUTE_META.transitAtlas.path]}>
      <TransitAtlasCaseStudy />
    </MemoryRouter>,
  );

describe("TransitAtlasCaseStudy", () => {
  it("puts the sections in the order a reader needs them", () => {
    renderPage();
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual([
      `Rail boardings in ${NTD.compareYear} as a share of ${NTD.baseYear}`,
      "The finding that did not survive",
      "Inputs",
      "Coverage and date",
      "How to reproduce",
      "Limits",
    ]);
  });

  it("gives the home page the two sections it links to", () => {
    const { container } = renderPage();
    expect(container.querySelector(`section#${ATLAS_SECTIONS.comparison} table`)).not.toBeNull();
    // The section's body, not its heading: an emptied section keeps the heading.
    const body = container.querySelector(`section#${ATLAS_SECTIONS.didNotSurvive} > div`);
    expect(body).not.toBeNull();
    expect(body).toHaveTextContent("at p = 0.0001.");
    expect(body).toHaveTextContent("to p = 0.07.");
    expect(body).toHaveTextContent("I did not publish it.");
  });

  it("states the finding and the role in the words the home page uses", () => {
    const { container } = renderPage();
    expect(container).toHaveTextContent(RECOVERY_FINDING);
    expect(container).toHaveTextContent(ATLAS_ROLE);
    expect(container).toHaveTextContent("No agency asked for it.");
  });

  it("says whose work it is, above the title", () => {
    // A reader sent straight to this address sees only two initials in the bar.
    const { container } = renderPage();
    const title = screen.getByRole("heading", { level: 1 });
    const byline = [...container.querySelectorAll("p")].find((p) =>
      p.textContent?.startsWith(`${POSITIONING.name} · Independent project`),
    );
    expect(byline).toBeDefined();
    expect(
      (byline?.compareDocumentPosition(title) ?? 0) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("says how far the headline rank depends on the page's own rules", () => {
    const { container } = renderPage();
    const comparison = container.querySelector(`section#${ATLAS_SECTIONS.comparison}`);
    // On the five modes, and with the left-out modes added back.
    expect(comparison).toHaveTextContent(
      "BART, at 48.5%, is the second-lowest of the 24. Only Denver is lower, and its row is light rail alone.",
    );
    expect(comparison).toHaveTextContent(
      "with each agency\u2019s commuter rail and streetcar added, Denver is at 56.0% and BART is the lowest of the 24.",
    );
    const limits = container.querySelector("section#limits");
    // Among every agency that meets the table's rule, not only the atlas's.
    expect(limits).toHaveTextContent(
      "Across all 39 the median is 70.3% and BART is the fourth-lowest: Jacksonville Transportation Authority (32.8%), Pittsburgh Regional Transit (41.8%) and Denver RTD (43.0%) are lower.",
    );
    expect(limits).toHaveTextContent("the median is 68.4% and BART is the lowest of the 24.");
    expect(limits).toHaveTextContent(
      "Taken as one, the 24 carried 79.7% of their 2019 boardings, but New York City is 65.8% of that 2019 total, so the pooled figure is mostly New York City (85.0%).",
    );
  });

  it("states the median and BART's place in the paragraph under the table", () => {
    // The table's last row prints the median as well, so this reads the
    // paragraph, where a figure typed over the module's would show.
    const { container } = renderPage();
    const bart = recoveryRow("san-francisco-bart");
    const paragraph = [...container.querySelectorAll(`section#${ATLAS_SECTIONS.comparison} p`)].find((p) =>
      p.textContent?.includes(`${bart.operator}, at`),
    );
    expect(paragraph).toBeDefined();
    expect(paragraph).toHaveTextContent(`Half of the systems are below ${percent(RECOVERY_MEDIAN)} and half above.`);
    expect(paragraph).toHaveTextContent(
      `${bart.operator}, at ${percent(recoveryShare(bart))}, is ${rankPhrase(recoveryRank("san-francisco-bart"))} of the ${RECOVERY_ROWS.length}.`,
    );
  });

  it("keeps every limit under its heading, with the figures each one rests on", () => {
    const { container } = renderPage();
    const limits = container.querySelector("section#limits");
    const items = [...(limits?.querySelectorAll("li") ?? [])];
    // The page has eight limits. One more or one fewer is a change to re-read.
    expect(items).toHaveLength(8);
    expect(limits).toHaveTextContent(
      `Denver is ${DENVER_LIGHT_RAIL_ONLY} on light rail alone and ${DENVER_WITH_COMMUTER_RAIL} with its commuter rail.`,
    );
    // Every system above 100% is named in the limit that says so.
    const above = RECOVERY_ROWS.filter((row) => recoveryShare(row) > 1);
    expect(above.length).toBeGreaterThan(0);
    const aboveItem = items.find((item) => item.textContent?.includes("above 100%"));
    expect(aboveItem).toBeDefined();
    for (const row of above) expect(aboveItem, row.slug).toHaveTextContent(row.city);
    expect(limits).toHaveTextContent(
      `Across all ${ALL_REPORTERS.length} the median is ${percent(ALL_REPORTERS_MEDIAN)}`,
    );
  });

  it("does not call the first result withdrawn, because it was never published", () => {
    const { container } = renderPage();
    const section = container.querySelector(`section#${ATLAS_SECTIONS.didNotSurvive}`);
    expect(section).toHaveTextContent("I did not publish it.");
    expect(container.textContent).not.toMatch(/withdr[ae]w/i);
    // The two problems are told apart: one about errors, one about units.
    expect(section).toHaveTextContent("The standard errors. This one had nothing to do with units.");
    // The refit on the systems that pass every check is reported beside the full one.
    expect(section).toHaveTextContent(
      "On the 126 systems that pass all four checks, the same specification gives +0.268 on population (p = 0.075) and +0.366 on age (p = 0.034).",
    );
    expect(section).toHaveTextContent("The geometric mean is 52 trips per person");
  });

  it("credits the change in the age coefficient to both controls the model added at once", () => {
    // atlasFacts.test.ts holds the model's output to this: rung F adds
    // station count and mode to rung D together, and no rung has one
    // without the other.
    const { container } = renderPage();
    expect(container.querySelector(`section#${ATLAS_SECTIONS.didNotSurvive}`)).toHaveTextContent(
      `Adding station count and mode as controls took the network-age coefficient from ${coefficient(
        ATLAS_MODEL.ageElasticityBeforeStations,
      )} to ${coefficient(ATLAS_MODEL.ageElasticity)}.`,
    );
  });

  it("says where the atlas's own network data came from without overstating it", () => {
    const { container } = renderPage();
    expect(container.textContent).not.toMatch(/open dataset|assembled from OpenStreetMap/);
    expect(container.querySelector("section#coverage")).toHaveTextContent(
      "records a source for 37 of the 201 network geometries: those were refetched from OpenStreetMap. The other 164",
    );
  });

  it("tells a phone reader the table scrolls sideways", () => {
    const { container } = renderPage();
    const hint = [...container.querySelectorAll("p")].find((p) =>
      p.textContent?.startsWith("On a narrow screen the table scrolls sideways"),
    );
    expect(hint).toBeDefined();
    // Shown only where the table is wider than the screen.
    expect(hint?.className).toContain("md:hidden");
  });

  it("names the publisher and the release the figures come from", () => {
    const { container } = renderPage();
    expect(container.querySelector("caption")).toHaveTextContent(`Source: ${NTD.publisher}, ${NTD.name}`);
    expect(container.querySelector("section#inputs")).toHaveTextContent(NTD.title);
    expect(container.querySelector("section#limits")).toHaveTextContent(
      "where an agency has not reported a month, the Federal Transit Administration fills it with its own estimate",
    );
    expect(screen.getByRole("columnheader", { name: `Share of ${NTD.baseYear}` })).toBeInTheDocument();
  });

  it("shows every system once, lowest share first, with the figures from the facts module", () => {
    renderPage();
    const table = screen.getByRole("table");
    const bodyRows = within(table).getAllByRole("row").slice(1, -1);
    expect(bodyRows).toHaveLength(RECOVERY_ROWS.length);

    // Inside each row, plain DOM reads: a role query works out every
    // element's role across the whole page, and 24 rows of three took this
    // test past its time limit on a busy machine. The roles themselves are
    // checked in "builds the table so a screen reader and a keyboard can use it".
    bodyRows.forEach((row, index) => {
      const expected = RECOVERY_RANKED[index];
      const cells = Array.from(row.querySelectorAll("td"), (cell) => cell.textContent);
      const header = row.querySelector("th[scope='row']");
      expect(header).toHaveTextContent(expected.operator);
      expect(header).toHaveTextContent(expected.city);
      // The share first, so a phone shows the result before any sideways scroll.
      expect(cells).toEqual([
        percent(recoveryShare(expected)),
        grouped(expected.upt2019),
        grouped(expected.upt2025),
        expected.modes.join(", "),
        expected.ntdId,
      ]);
    });
  });

  it("states the median under the table", () => {
    renderPage();
    const rows = within(screen.getByRole("table")).getAllByRole("row");
    const last = rows[rows.length - 1];
    expect(last).toHaveTextContent(`Median of the ${RECOVERY_ROWS.length} systems`);
    expect(last).toHaveTextContent(percent(RECOVERY_MEDIAN));
  });

  it("builds the table so a screen reader and a keyboard can use it", () => {
    const { container } = renderPage();
    // Named by its caption, and focusable so it can be scrolled without a pointer.
    const region = screen.getByRole("region", { name: /Rail boardings by system/ });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region.className).toContain("overflow-x-auto");
    expect(container.querySelectorAll("thead th[scope='col']")).toHaveLength(6);
    expect(container.querySelectorAll("tbody th[scope='row']")).toHaveLength(RECOVERY_ROWS.length);
    expect(container.querySelector("caption")).toHaveTextContent(NTD.name);
    // No chart: nothing here is drawn as an image a reader cannot select.
    expect(container.querySelector("main svg text, main canvas, main img")).toBeNull();
  });

  it("links the federal dataset, the script and the atlas's own checks", () => {
    renderPage();
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs).toContain(NTD.url);
    expect(hrefs).toContain(REPRODUCE.url);
    expect(hrefs).toContain(REPRODUCE.savedPullUrl);
    expect(hrefs).toContain(`${ATLAS.repo}/blob/${ATLAS.commit}/${ATLAS.modelScript}`);
    expect(hrefs).toContain(`${ATLAS.repo}/blob/${ATLAS.commit}/${ATLAS.comparabilityScript}`);
    expect(screen.getByText(REPRODUCE.command)).toBeInTheDocument();
  });

  it("says what the script needs, and that the pull it matched is saved for a reader to check against", () => {
    const { container } = renderPage();
    const reproduce = container.querySelector("section#reproduce");
    // It reads the facts module, so the script file alone is not enough.
    expect(reproduce).toHaveTextContent(
      "It is in this site’s repository. It needs a copy of that repository and Node 18 or later. " +
        "By default it makes one read-only request and writes nothing.",
    );
    expect(reproduce).toHaveTextContent(
      `On ${longDate(NTD.retrieved)} every total matched. That pull is saved beside the script. ` +
        `Run the script with ${REPRODUCE.savedOption} to check this page against it, ` +
        "which still works after the federal series is revised.",
    );
    expect(within(reproduce as HTMLElement).getByRole("link", { name: "saved beside the script" })).toHaveAttribute(
      "href",
      REPRODUCE.savedPullUrl,
    );
  });

  it("offers the source first and labels the map for what it is", () => {
    const { container } = renderPage();
    const actions = [
      screen.getByRole("link", { name: /Atlas source on GitHub/ }),
      screen.getByRole("link", { name: /Interactive map \(plays sound\)/ }),
    ];
    expect(actions[0]).toHaveAttribute("href", ATLAS.repo);
    expect(actions[1]).toHaveAttribute("href", ATLAS.live);
    expect(
      actions[0].compareDocumentPosition(actions[1]) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(container).toHaveTextContent(`published under the name ${ATLAS.liveName}. It plays sound.`);
  });

  it("leads back to the selected work, the CV and contact, not to another case study", () => {
    renderPage();
    expect(screen.queryByText("Next case study")).toBeNull();
    expect(screen.queryByText("All projects")).toBeNull();
    const work = screen.getAllByRole("link", { name: "Selected work" });
    // Once above the title and once at the end.
    expect(work).toHaveLength(2);
    for (const link of work) expect(link).toHaveAttribute("href", HOME_SECTIONS.evidence);
    expect(screen.getByRole("link", { name: "CV" })).toHaveAttribute("href", ROUTE_META.cv.path);
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "href",
      HOME_SECTIONS.contact,
    );
  });

  it("opens every outside link in a new tab, safely", () => {
    renderPage();
    for (const link of screen.getAllByRole("link")) {
      const href = link.getAttribute("href") ?? "";
      if (!href.startsWith("http")) continue;
      expect(link, href).toHaveAttribute("target", "_blank");
      expect(link, href).toHaveAttribute("rel", "noopener noreferrer");
    }
  });
});

/**
 * Numbers and phrases this site printed about the atlas and should not print
 * again. Each was either overtaken by the atlas's own data or never had a
 * source. Kept here, in a test file, so the list itself is not scanned.
 */
const RETIRED: Array<{ text: string; why: string }> = [
  { text: "1,298", why: `line count before 37 systems were refetched; the files hold ${grouped(ATLAS.lines)}` },
  { text: "22,641", why: `station count before the refetch; the files hold ${grouped(ATLAS.stations)}` },
  { text: "899,105", why: `vertex count before the refetch; the files hold ${grouped(ATLAS.rawVertices)}` },
  { text: "899k", why: "the same stale vertex count, rounded" },
  { text: "217,378", why: `simplified vertex count before the refetch; the generator prints ${grouped(ATLAS.renderedVertices)}` },
  { text: "177 of", why: "the atlas's own audit calls this figure wrong arithmetic" },
  { text: "known for 24 systems", why: "the same wrong arithmetic, stated the other way round" },
  { text: "+0.53", why: "a coefficient that appears nowhere in the atlas repository" },
  { text: "recorded nowhere", why: `mode scope is now graded for ${ATLAS.modeScopeGraded} of ${ATLAS.withAnnualFigure} systems` },
  { text: "urban rail network on earth", why: "an overclaim: the atlas holds 201 systems, not every one" },
  { text: "every urban rail network", why: "the same overclaim" },
  { text: "only 33 of them carry ridership", why: `${ATLAS.withAnnualFigure} carry an annual figure; 33 carry a monthly series` },
];

const ROOT = join(__dirname, "..", "..");
const SRC = join(ROOT, "src");

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sourceFiles(full));
    else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) out.push(full);
  }
  return out;
}

/** Comments out, as in contrast.test.ts: a postmortem is not a violation. */
const code = (source: string) =>
  source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[\s;{}(),])\/\/[^\n]*/g, "$1");

/**
 * A retired figure where a reader would see it on its own, not inside a
 * longer number: the page prints dozens of grouped counts and signed
 * coefficients, and "21,298,000" or "+0.531" is an honest figure, not
 * "1,298" or "+0.53". Zeros after a decimal still count, because the page
 * prints 0.53 as "+0.530".
 */
function printedAlone(text: string): RegExp {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const zeros = /\.\d+$/.test(text) ? "0*" : "";
  return new RegExp(`(?<![\\d,.])${escaped}${zeros}(?![\\d]|[,.]\\d)`);
}

describe("retired atlas numbers", () => {
  const files = [
    ...sourceFiles(SRC),
    join(ROOT, "index.html"),
    join(ROOT, "scripts", "generate-og-card.mjs"),
    join(ROOT, "public", "og-image.meta.json"),
  ].map((path) => ({ path: path.slice(ROOT.length + 1), body: code(readFileSync(path, "utf8")) }));

  it("scans a source tree that actually exists", () => {
    expect(files.length).toBeGreaterThan(50);
    expect(files.some((file) => file.path.endsWith("TransitAtlasCaseStudy.tsx"))).toBe(true);
  });

  it("appear nowhere in the shipped source", () => {
    const offenders: string[] = [];
    for (const { path, body } of files) {
      for (const { text, why } of RETIRED) {
        if (body.includes(text)) offenders.push(`${path}: "${text}" (${why})`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("appear nowhere on the rendered atlas page", () => {
    // The page prints "1,327" from the integer 1327, so a constant set back to
    // a retired value never shows in the source in the form a reader sees.
    // Rendered, it does. The whole document is read, head included: the
    // title, the meta tags and the structured data are printed too.
    renderPage();
    const page = document.documentElement;
    // A line break after each block and table cell, as on screen. Without it
    // the text of one cell runs straight into the next ("43.0%24,585,300"),
    // and a figure at either edge would not read as a figure on its own.
    for (const block of page.querySelectorAll("title, h1, h2, h3, h4, h5, h6, p, li, caption, th, td, div")) {
      block.append("\n");
    }
    const printed = [
      page.textContent ?? "",
      ...[...page.querySelectorAll("*")].flatMap((element) =>
        [...element.attributes].map((attribute) => attribute.value),
      ),
    ].join("\n");
    // The counts the retired figures were replaced by are there to be read.
    expect(printed).toContain(`${grouped(ATLAS.lines)} lines`);
    expect(printed).toContain(`${grouped(ATLAS.stations)} stations`);
    expect(printed).toContain(ROUTE_META.transitAtlas.description);

    const offenders = RETIRED.filter(({ text }) => printedAlone(text).test(printed)).map(
      ({ text, why }) => `"${text}" (${why})`,
    );
    expect(offenders).toEqual([]);
  });

  it("finds a retired figure printed on its own, and not inside a longer one", () => {
    const found = (text: string, printed: string) => printedAlone(text).test(printed);
    expect(found("1,298", "1,298 lines")).toBe(true);
    expect(found("1,298", "lines: 1,298.")).toBe(true);
    expect(found("1,298", "21,298,000")).toBe(false);
    expect(found("1,298", "1,298,000")).toBe(false);
    expect(found("+0.53", "+0.53 on age")).toBe(true);
    expect(found("+0.53", "(+0.530)")).toBe(true);
    expect(found("+0.53", "+0.531")).toBe(false);
    expect(found("177 of", "177 of 196")).toBe(true);
    expect(found("177 of", "1177 of 1196")).toBe(false);
    expect(found("899k", "899k vertices")).toBe(true);
    // In the forms the page prints: an honest count or coefficient that
    // contains a retired one passes, a constant set back to a retired value
    // does not.
    expect(found("1,298", grouped(21298000))).toBe(false);
    expect(found("+0.53", coefficient(0.531))).toBe(false);
    expect(found("+0.53", coefficient(0.53))).toBe(true);
    expect(found("1,298", grouped(1298))).toBe(true);
  });
});
