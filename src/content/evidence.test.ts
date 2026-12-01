import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";

import {
  ATLAS_ROLE,
  ATLAS_SECTIONS,
  NTD,
  RECOVERY_FINDING,
  RECOVERY_MEDIAN,
  RECOVERY_PROOF,
  RECOVERY_ROWS,
  longDate,
  percent,
  recoveryRow,
  recoveryShare,
} from "./atlasFacts";
import { findClaims } from "./claimRules";
import {
  EVIDENCE_CARDS,
  EVIDENCE_LABELS,
  inOrder,
  leadingProof,
  partsOf,
  textOf,
  type EvidenceCard,
} from "./evidence";

/**
 * The selected work is the proof the home page offers, so the cards are held
 * to three things: the same five parts in the same order, numbers that come
 * from the facts module and not from a second copy, and plain statements of
 * what cannot be shown.
 */

const card = (id: string): EvidenceCard => {
  const found = EVIDENCE_CARDS.find((item) => item.id === id);
  if (!found) throw new Error(`no card ${id}`);
  return found;
};

/** Everything one card says, as a reader would meet it. */
const everythingIn = (item: EvidenceCard): string[] => [
  item.title,
  item.standing,
  ...partsOf(item).map(({ part }) => textOf(part)),
  ...item.links.map((link) => link.label),
  ...(item.proof ? [item.proof.text, item.proof.link.label] : []),
];

/** A card that exists only in this file, for checking order. */
const fixture = (id: string, order: number, proof?: string): EvidenceCard => ({
  id,
  order,
  title: id,
  provenance: "independent",
  standing: "A fixture.",
  decision: "d",
  role: "r",
  evidence: { text: "e" },
  finding: { text: "f" },
  limit: "l",
  links: [],
  ...(proof ? { proof: { text: proof, link: { label: "See it", to: `/${id}` } } } : {}),
});

describe("the five parts", () => {
  it("are Decision, My role, Evidence, Finding and Limit, in that order", () => {
    expect([...EVIDENCE_LABELS]).toEqual(["Decision", "My role", "Evidence", "Finding", "Limit"]);
  });

  it("are all present on every card, in that order, and none is empty", () => {
    expect(EVIDENCE_CARDS.length).toBeGreaterThanOrEqual(2);
    for (const item of EVIDENCE_CARDS) {
      const parts = partsOf(item);
      expect(parts.map((part) => part.label), item.id).toEqual([...EVIDENCE_LABELS]);
      for (const { label, part } of parts) {
        expect(textOf(part).trim().length, `${item.id} ${label}`).toBeGreaterThan(20);
      }
    }
  });

  it("can hold back only the evidence and the finding, and always with a reason", () => {
    for (const item of EVIDENCE_CARDS) {
      for (const { label, part } of partsOf(item)) {
        if ("withheld" in part) {
          expect(["Evidence", "Finding"], `${item.id} holds back ${label}`).toContain(label);
          expect(part.withheld).toMatch(/\bnot\b|\bno\b/i);
        }
      }
    }
  });
});

describe("the order of the cards", () => {
  it("is lowest number first, whatever order they were written in", () => {
    const three = [fixture("c", 30), fixture("a", 5), fixture("b", 20)];
    expect(inOrder(three).map((item) => item.id)).toEqual(["a", "b", "c"]);
    // The list passed in is left as it was.
    expect(three.map((item) => item.id)).toEqual(["c", "a", "b"]);
  });

  it("leads the site's own list with the transit atlas, then the Tanzania work", () => {
    expect(EVIDENCE_CARDS.map((item) => item.id)).toEqual(["transit-atlas", "tanzania-retention"]);
    expect(new Set(EVIDENCE_CARDS.map((item) => item.order)).size).toBe(EVIDENCE_CARDS.length);
  });

  it("takes the line under the headline from whichever card is first", () => {
    expect(leadingProof(EVIDENCE_CARDS)).toBe(card("transit-atlas").proof);
    // A later piece goes first by taking a lower number, and its line goes with it.
    const withLater = [...EVIDENCE_CARDS, fixture("later-piece", 1, "A later piece in one line.")];
    expect(leadingProof(withLater)?.text).toBe("A later piece in one line.");
    // A first card with no line of its own leaves the hero without one.
    expect(leadingProof([fixture("quiet", 1), ...EVIDENCE_CARDS])).toBeNull();
    expect(leadingProof([])).toBeNull();
  });
});

describe("the transit atlas card", () => {
  const atlas = card("transit-atlas");
  const page = ROUTE_META.transitAtlas.path;

  it("is marked as independent work that no agency asked for", () => {
    expect(atlas.provenance).toBe("independent");
    expect(atlas.standing).toContain("No agency asked for it.");
  });

  it("states the finding and the role in the facts module's own words", () => {
    expect(textOf(atlas.finding)).toBe(RECOVERY_FINDING);
    expect(atlas.role).toBe(ATLAS_ROLE);
  });

  it("names the source, the systems, both years and the day the figures were taken", () => {
    const evidence = textOf(atlas.evidence);
    expect(evidence).toContain("National Transit Database");
    expect(evidence).toContain(NTD.measure);
    expect(evidence).toContain(`${RECOVERY_ROWS.length} US systems`);
    expect(evidence).toContain(String(NTD.baseYear));
    expect(evidence).toContain(String(NTD.compareYear));
    expect(evidence).toContain(longDate(NTD.retrieved));
  });

  it("says in its limit that it describes and does not explain", () => {
    expect(atlas.limit).toMatch(/^A description, not an explanation\./);
    expect(atlas.limit).toContain("compare shares, not totals");
  });

  it("links to the comparison and to the finding that did not survive", () => {
    expect(atlas.links).toEqual([
      { label: "Comparison, method and limits", to: `${page}#${ATLAS_SECTIONS.comparison}` },
      { label: "The finding that did not survive", to: `${page}#${ATLAS_SECTIONS.didNotSurvive}` },
    ]);
  });

  it("gives the hero one line with the median and BART's share, linked to the comparison", () => {
    const bart = recoveryRow("san-francisco-bart");
    expect(atlas.proof?.text).toBe(RECOVERY_PROOF);
    expect(RECOVERY_PROOF).toContain(percent(RECOVERY_MEDIAN));
    expect(RECOVERY_PROOF).toContain(percent(recoveryShare(bart)));
    expect(RECOVERY_PROOF).toContain(`${RECOVERY_ROWS.length} US rail systems`);
    expect(atlas.proof?.link.to).toBe(`${page}#${ATLAS_SECTIONS.comparison}`);
  });
});

describe("the Tanzania card", () => {
  const tanzania = card("tanzania-retention");

  it("is marked as work for an employer, and names the employer and the client", () => {
    expect(tanzania.provenance).toBe("employment");
    expect(tanzania.standing).toContain("NORC");
    expect(tanzania.standing).toContain("USAID");
  });

  it("says plainly that nothing on it can be checked online", () => {
    expect(tanzania.evidence).toEqual({
      withheld: expect.stringContaining("No public artifact."),
    });
    expect(textOf(tanzania.evidence)).toContain("nothing on this card can be checked online");
  });

  it("shows the finding as not published, with the reason", () => {
    // Replacing this with a finding is a decision, so the reason is held here
    // and nowhere else: the component test reads it from the card.
    expect("withheld" in tanzania.finding).toBe(true);
    expect(textOf(tanzania.finding)).toMatch(/^Not published: .*not mine to publish\.$/);
  });

  it("claims the scrapers and the records, and says nothing about the rates", () => {
    // The role is what was written and assembled. Who turned the records into
    // rates is not stated on this card, so the role may not mention rates at
    // all, whatever verb would come before the word.
    expect(tanzania.role).toMatch(/scrapers/i);
    expect(tanzania.role).toMatch(/(?:six|6) million exam records/i);
    expect(tanzania.role).not.toMatch(/\brates?\b/i);
    expect(tanzania.role).not.toMatch(/\bcomput|\bcalculat|\bestimat|\bderiv/i);
  });

  it("links only to the CV, because there is nothing else to link to", () => {
    expect(tanzania.links).toEqual([{ label: "Role and dates on the CV", to: ROUTE_META.cv.path }]);
    expect(tanzania.proof).toBeUndefined();
  });
});

describe("what no card may say", () => {
  it("holds no placeholder or promise of work to come", () => {
    for (const item of EVIDENCE_CARDS) {
      for (const text of everythingIn(item)) {
        expect(text, item.id).not.toMatch(
          /coming soon|to be (?:confirmed|added|announced)|\bTBD\b|\bTBC\b|\bTODO\b|placeholder|lorem ipsum|in progress|forthcoming|\?\?\?/i,
        );
      }
    }
  });

  it("makes none of the claims on the never-claim list", () => {
    // claims.test.ts reads this file as source, where each sentence is cut up
    // by the code that builds it. This reads the finished sentences.
    const hits = EVIDENCE_CARDS.flatMap((item) =>
      findClaims(everythingIn(item).join("\n")).map((hit) => `${item.id} [${hit.forbids}] ${hit.sentence}`),
    );
    expect(hits).toEqual([]);
  });

  it("links only inside the site", () => {
    for (const item of EVIDENCE_CARDS) {
      for (const link of [...item.links, ...(item.proof ? [item.proof.link] : [])]) {
        expect(link.to, `${item.id}: ${link.label}`).toMatch(/^\//);
      }
    }
  });
});
