/**
 * The selected work on the home page.
 *
 * Each piece is set out the same way, in the same order: the decision it
 * bears on, what I did, what can be checked, what it found, and where it stops.
 * A hiring reader gets the same five answers from every card and can compare
 * them, and a card cannot quietly leave out its limit.
 *
 * Two of the five may be held back, with the reason shown in their place:
 * what can be checked, and what was found. Work done for an employer often
 * cannot be shown, and saying so plainly is better than a card that implies a
 * public artifact exists.
 *
 * The cards are shown lowest `order` first, and the first one also supplies
 * the line under the headline at the top of the page. A new piece goes first
 * by taking a lower number; nothing else has to change.
 *
 * Imported by page components only. The atlas rows come along with this file,
 * so it must stay out of the modules every page loads (routeMeta, cv, the nav).
 * Imports are relative so the browser tests can load it too.
 */
import { ROUTE_META } from "../app/routeMeta";
import {
  ATLAS_ROLE,
  ATLAS_SECTIONS,
  DENVER_LIGHT_RAIL_ONLY,
  DENVER_WITH_COMMUTER_RAIL,
  NTD,
  NTD_MODES,
  RECOVERY_FINDING,
  RECOVERY_PROOF,
  RECOVERY_QUESTION,
  RECOVERY_ROWS,
  longDate,
} from "./atlasFacts";

/** The five parts of every card, in the order they are shown. */
export const EVIDENCE_LABELS = ["Decision", "My role", "Evidence", "Finding", "Limit"] as const;
export type EvidenceLabel = (typeof EVIDENCE_LABELS)[number];

/** A part that is stated, or one that is held back with the reason in its place. */
export type EvidencePart = { text: string } | { withheld: string };

export interface EvidenceLink {
  label: string;
  /** A path inside the site. */
  to: string;
}

export interface EvidenceCard {
  id: string;
  /** Lowest first. */
  order: number;
  title: string;
  /** Whose work this was: my own, or done for an employer. */
  provenance: "independent" | "employment";
  /** Who it was for and on what footing, in one line. */
  standing: string;
  decision: string;
  role: string;
  evidence: EvidencePart;
  finding: EvidencePart;
  limit: string;
  links: readonly EvidenceLink[];
  /** One sentence and one link for the top of the home page. Used when this card is first. */
  proof?: { text: string; link: EvidenceLink };
}

const ATLAS_PAGE = ROUTE_META.transitAtlas.path;
const COMPARISON = `${ATLAS_PAGE}#${ATLAS_SECTIONS.comparison}`;
const RAIL_MODES = Object.values(NTD_MODES).join(", ");
const MODE_COUNT = ["no", "one", "two", "three", "four", "five", "six"][Object.keys(NTD_MODES).length];

const ATLAS_CARD: EvidenceCard = {
  id: "transit-atlas",
  order: 10,
  title: "World Transit Atlas",
  provenance: "independent",
  standing: "Built on public data. No agency asked for it.",
  decision:
    `${RECOVERY_QUESTION} Agencies publish different counts, so this uses the one that every agency in ` +
    "the comparison reports to the National Transit Database under a single federal definition.",
  role: ATLAS_ROLE,
  evidence: {
    text:
      `National Transit Database monthly ${NTD.measure} on ${MODE_COUNT} rail modes (${RAIL_MODES}), for the ` +
      `${RECOVERY_ROWS.length} US systems the atlas holds, in ${NTD.baseYear} and ${NTD.compareYear}, as ` +
      `retrieved on ${longDate(NTD.retrieved)}. The table, the NTD IDs and the limits are on the case page, ` +
      "with a link to a short script that pulls the figures again. The federal figures are public domain; " +
      "the atlas code is public.",
  },
  finding: { text: RECOVERY_FINDING },
  limit:
    `A description, not an explanation. ${MODE_COUNT[0].toUpperCase()}${MODE_COUNT.slice(1)} rail modes only: ` +
    "commuter rail and streetcar are left out, and so is bus, which moves some systems a lot " +
    `(Denver is ${DENVER_LIGHT_RAIL_ONLY} on light rail alone and ${DENVER_WITH_COMMUTER_RAIL} with its ` +
    "commuter rail). The federal count is one for every boarding, so it runs higher than BART's own " +
    "published ridership; compare shares, not totals. Counting methods differ between agencies, even under " +
    "one federal definition. Openings, closures and strikes are not controlled for. Recent months get " +
    `revised. The ${RECOVERY_ROWS.length} are the systems the atlas holds, not every US rail system.`,
  links: [
    { label: "Comparison, method and limits", to: COMPARISON },
    { label: "The finding that did not survive", to: `${ATLAS_PAGE}#${ATLAS_SECTIONS.didNotSurvive}` },
  ],
  proof: { text: RECOVERY_PROOF, link: { label: "See the comparison", to: COMPARISON } },
};

/**
 * Work done at NORC. The role sentence claims the scrapers and the records,
 * and says what they were for; it makes no statement about who computed the
 * rates. Nothing here can be checked online, and the card says so in the two
 * places a reader would look.
 */
const TANZANIA_CARD: EvidenceCard = {
  id: "tanzania-retention",
  order: 20,
  title: "Primary-to-secondary retention in Tanzania",
  provenance: "employment",
  standing: "NORC at the University of Chicago, for a USAID strategy.",
  decision:
    "The retention rates were produced to inform USAID's Country Development Cooperation Strategy for " +
    "Tanzania. The exam council published results with no bulk export.",
  role:
    "I wrote the R scrapers that assembled more than six million exam records from Tanzania's National " +
    "Examinations Council, to map retention from primary to secondary school.",
  evidence: {
    withheld:
      "No public artifact. The code and outputs were NORC project work and are not mine to share, so " +
      "nothing on this card can be checked online.",
  },
  finding: { withheld: "Not published: the figures are not mine to publish." },
  limit: "Descriptive work, not a program evaluation. No claim about how the strategy used the numbers.",
  links: [{ label: "Role and dates on the CV", to: ROUTE_META.cv.path }],
};

/** Lowest `order` first. */
export const inOrder = (cards: readonly EvidenceCard[]): EvidenceCard[] =>
  [...cards].sort((a, b) => a.order - b.order);

export const EVIDENCE_CARDS: readonly EvidenceCard[] = inOrder([TANZANIA_CARD, ATLAS_CARD]);

/** The five parts of one card, labelled, in the order they are shown. */
export const partsOf = (
  card: EvidenceCard,
): ReadonlyArray<{ label: EvidenceLabel; part: EvidencePart }> => [
  { label: "Decision", part: { text: card.decision } },
  { label: "My role", part: { text: card.role } },
  { label: "Evidence", part: card.evidence },
  { label: "Finding", part: card.finding },
  { label: "Limit", part: { text: card.limit } },
];

/** What a part says, whether it is stated or held back. */
export const textOf = (part: EvidencePart): string => ("text" in part ? part.text : part.withheld);

/** The line under the headline: the first card's, or none if it has none. */
export const leadingProof = (cards: readonly EvidenceCard[]): EvidenceCard["proof"] | null =>
  inOrder(cards)[0]?.proof ?? null;
