import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import { ATLAS_SECTIONS, RECOVERY_FINDING } from "@/content/atlasFacts";
import { EVIDENCE_CARDS, EVIDENCE_LABELS, textOf, type EvidenceCard } from "@/content/evidence";

import EvidenceCards from "./EvidenceCards";

/**
 * What the cards say is checked in content/evidence.test.ts. This checks how
 * they are drawn: five labelled rows in one order on every card, the lowest
 * number first, and a card that holds something back saying so on the page.
 */
const renderCards = (cards?: readonly EvidenceCard[]) =>
  render(
    <MemoryRouter>
      <EvidenceCards cards={cards} />
    </MemoryRouter>,
  );

const fixture = (id: string, order: number): EvidenceCard => ({
  id,
  order,
  title: `Fixture ${id}`,
  provenance: "independent",
  standing: "A fixture.",
  decision: "A decision.",
  role: "A role.",
  evidence: { text: "Some evidence." },
  finding: { text: "A finding." },
  limit: "A limit.",
  links: [{ label: `Read ${id}`, to: `/fixture/${id}` }],
});

describe("EvidenceCards", () => {
  it("is the section the navigation and the hero link to, under its own heading", () => {
    const { container } = renderCards();
    const section = container.querySelector("section#evidence");
    expect(section).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Selected work" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Selected work" })).toBe(section);
  });

  it("draws one card for each piece of work, each under its own title", () => {
    renderCards();
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(EVIDENCE_CARDS.length);
    cards.forEach((card, index) => {
      expect(within(card).getByRole("heading", { level: 3 })).toHaveTextContent(
        EVIDENCE_CARDS[index].title,
      );
      // Each card is named by its title, for a reader moving between them.
      expect(card).toHaveAccessibleName(EVIDENCE_CARDS[index].title);
    });
  });

  it("gives every card the same five labels, in the same order", () => {
    renderCards();
    for (const card of screen.getAllByRole("article")) {
      const labels = [...card.querySelectorAll("dt")].map((dt) => dt.textContent);
      expect(labels).toEqual([...EVIDENCE_LABELS]);
      // One answer for each label, and none of them blank.
      const answers = [...card.querySelectorAll("dd")].map((dd) => dd.textContent ?? "");
      expect(answers).toHaveLength(EVIDENCE_LABELS.length);
      for (const answer of answers) expect(answer.trim().length).toBeGreaterThan(0);
    }
  });

  it("puts the card with the lowest number first", () => {
    renderCards([fixture("c", 30), fixture("a", 5), fixture("b", 20)]);
    const titles = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual(["Fixture a", "Fixture b", "Fixture c"]);
  });

  it("states the atlas finding and links to the comparison and the finding that did not survive", () => {
    renderCards();
    const atlas = screen.getByRole("article", { name: "World Transit Atlas" });
    expect(atlas).toHaveTextContent(RECOVERY_FINDING);
    expect(atlas).toHaveTextContent("No agency asked for it.");
    expect(atlas).toHaveAttribute("data-provenance", "independent");

    const page = ROUTE_META.transitAtlas.path;
    expect(
      within(atlas).getByRole("link", { name: "Comparison, method and limits" }),
    ).toHaveAttribute("href", `${page}#${ATLAS_SECTIONS.comparison}`);
    expect(
      within(atlas).getByRole("link", { name: "The finding that did not survive" }),
    ).toHaveAttribute("href", `${page}#${ATLAS_SECTIONS.didNotSurvive}`);
  });

  it("says on the page what the Tanzania card cannot show", () => {
    renderCards();
    const tanzania = screen.getByRole("article", { name: /retention in Tanzania/ });
    expect(tanzania).toHaveAttribute("data-provenance", "employment");
    expect(tanzania).toHaveTextContent("Paid work");
    // Both held-back parts are printed in full; what they say is checked with the card's data.
    const card = EVIDENCE_CARDS.find((item) => item.id === "tanzania-retention");
    expect(card).toBeDefined();
    for (const part of [card!.evidence, card!.finding]) {
      expect("withheld" in part).toBe(true);
      expect(tanzania).toHaveTextContent(textOf(part));
    }
    expect(within(tanzania).getByRole("link", { name: "Role and dates on the CV" })).toHaveAttribute(
      "href",
      ROUTE_META.cv.path,
    );
  });

  it("shows no placeholder and no promise of work to come", () => {
    const { container } = renderCards();
    expect(container.textContent).not.toMatch(
      /coming soon|to be (?:confirmed|added|announced)|\bTBD\b|\bTODO\b|placeholder|lorem ipsum|forthcoming/i,
    );
  });

  it("plays nothing and embeds nothing", () => {
    const { container } = renderCards();
    expect(container.querySelector("iframe, audio, video, img, canvas")).toBeNull();
  });
});
