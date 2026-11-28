import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import {
  ATLAS,
  ATLAS_ROLE,
  ATLAS_SECTIONS,
  NTD,
  RECOVERY_FINDING,
  RECOVERY_MEDIAN,
  RECOVERY_RANKED,
  RECOVERY_ROWS,
  REPRODUCE,
  grouped,
  percent,
  recoveryShare,
} from "@/content/atlasFacts";
import { HOME_SECTIONS } from "@/content/siteNav";

import TransitAtlasCaseStudy from "./TransitAtlasCaseStudy";

/**
 * The atlas case page is the work sample the home page sends a hiring reader
 * to. These tests hold it to its order, to the facts module, and to a table a
 * screen reader and a keyboard can both use.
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
    expect(container.querySelector(`section#${ATLAS_SECTIONS.withdrawn}`)).toHaveTextContent(
      "The finding that did not survive",
    );
  });

  it("states the finding and the role in the words the home page uses", () => {
    const { container } = renderPage();
    expect(container).toHaveTextContent(RECOVERY_FINDING);
    expect(container).toHaveTextContent(ATLAS_ROLE);
    expect(container).toHaveTextContent("No agency asked for it.");
  });

  it("shows every system once, lowest share first, with the figures from the facts module", () => {
    renderPage();
    const table = screen.getByRole("table");
    const bodyRows = within(table).getAllByRole("row").slice(1, -1);
    expect(bodyRows).toHaveLength(RECOVERY_ROWS.length);

    bodyRows.forEach((row, index) => {
      const expected = RECOVERY_RANKED[index];
      const cells = within(row).getAllByRole("cell").map((cell) => cell.textContent);
      expect(within(row).getByRole("rowheader")).toHaveTextContent(expected.operator);
      expect(within(row).getByRole("rowheader")).toHaveTextContent(expected.city);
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
    expect(hrefs).toContain(`${ATLAS.repo}/blob/${ATLAS.commit}/${ATLAS.modelScript}`);
    expect(hrefs).toContain(`${ATLAS.repo}/blob/${ATLAS.commit}/${ATLAS.comparabilityScript}`);
    expect(screen.getByText(REPRODUCE.command)).toBeInTheDocument();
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
