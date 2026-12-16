import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import { ROUTE_JSONLD } from "@/app/routeStructuredData";
import { professionalSources } from "@/test/importWalk";

import { OTHER_REPORTERS, RECOVERY_ROWS } from "./atlasFacts";
import {
  CLAIM_EXCEPTIONS,
  CLAIM_RULES,
  agencyNamedIn,
  findClaims,
  proseOf,
  sentences,
  type ClaimException,
} from "./claimRules";
import * as cv from "./cv";
import { EVIDENCE_CARDS, partsOf, textOf, type EvidenceCard } from "./evidence";
import { HEADLINE, HOME_DESCRIPTION, HOME_TITLE, POSITIONING } from "./positioning";
import { PROFESSIONAL_PAGES } from "./professionalSurfaces";

/**
 * The never-claim list, held to the copy a hiring reader actually meets.
 *
 * The rules, and what they can and cannot catch, are described in
 * claimRules.ts. This file does five things with them:
 *
 *   - it holds each rule to its own examples, and the denial logic to its own;
 *   - it holds the list of agency names to the agencies in the site's own
 *     comparison;
 *   - it runs every rule over every file the professional pages take their
 *     words from, the link-preview copy among them, and checks that every
 *     routed page is either one of those pages or left out by name, with the
 *     reason;
 *   - it runs them again over each finished string on its own: a title, a
 *     description, a structured-data value, a CV line;
 *   - it checks the fields that name an employer or a client for an agency's
 *     name, whatever the sentence around it.
 *
 * The evidence cards are read string by string in evidence.test.ts, and the
 * rendered pages, head tags included, in tests/e2e/claims.spec.ts.
 */

const ROOT = join(__dirname, "..", "..");

/**
 * Every file the professional pages take their words from: each page listed
 * in professionalSurfaces.ts and the shell around it (the bar and the
 * footer), the files listed there as reaching a reader without an import
 * (the link-preview copy among them), and all that those import.
 * src/test/importWalk.ts finds them by following the imports, so a module a
 * page starts to import is scanned from that day on. surfaceRules.test.ts
 * reads the same files.
 */
const PROFESSIONAL_SOURCES = professionalSources();

/**
 * Pages the router loads that the scan does not read, each with the reason.
 * The never-claim list is about transit policy work. Most of these pages are
 * about music and software, where a "forecast" of streams is not a claim
 * about transit.
 */
const LEFT_OUT: Record<string, string> = {
  "src/pages/tools/ToolsIndex.tsx": "The index of the music tools.",
  "src/features/rhythm/Tool.tsx": "A music tool: the rhythm engine.",
  "src/features/harmony/Tool.tsx": "A music tool: the harmony lab.",
  "src/features/circle/Tool.tsx": "A music tool: the circle of fifths.",
  "src/features/tonnetz/Tool.tsx": "A music tool: the Tonnetz.",
  "src/pages/MusicAnalyticsPage.tsx": "The music catalog dashboard, whose forecasts are of streams.",
  "src/pages/AutoHarmCaseStudy.tsx": "A case study of a harmony generator that plays MIDI into music software.",
  "src/pages/CatalogIntelligenceCaseStudy.tsx":
    'A case study of the music catalog dashboard. Its "OLS revenue forecast" is a forecast of a music catalog\'s revenue, not of transit.',
  "src/pages/SessionStateCaseStudy.tsx": "A case study of a tool that reads music-software sessions.",
  "src/pages/AudioAgentsCaseStudy.tsx": "A case study of agent control of audio software.",
  "src/pages/TonnetzMetroCaseStudy.tsx": "A case study of a sample-library map over harmonic space.",
  "src/pages/GroovePredictionCaseStudy.tsx": "A case study of a drum-groove engine.",
  "src/pages/AbletonToolsCaseStudy.tsx": "A case study of Ableton Live extensions.",
  "src/pages/JsfxForgeCaseStudy.tsx": "A case study of audio plugin packaging.",
  "src/pages/PortfolioEngineeringCaseStudy.tsx": "A case study of how this site is built.",
  "src/pages/WorkPage.tsx": "The music and video work.",
  "src/pages/NotFound.tsx": "The notice for an address that has no page.",
};

const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

/**
 * What a crawler reads from the static shell: the title and every `content`
 * attribute, one per line. proseOf() drops a tag whole, apart from the few
 * attributes that hold copy, so without this the descriptions in index.html
 * would never reach the rules.
 */
function headCopy(html: string): string {
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
  const contents = [...html.matchAll(/\scontent="([^"]*)"/g)].map((match) => match[1]);
  return [title, ...contents].join("\n");
}

const isHtml = (path: string) => path.endsWith(".html");

/** The copy in one file, and whether its line breaks are only wraps. */
const copyOf = (path: string) => (isHtml(path) ? headCopy(read(path)) : proseOf(read(path)));
const claimsIn = (path: string) => findClaims(copyOf(path), { wrapped: !isHtml(path) });

/** The ids of the rules a piece of text trips, in order. */
const rulesIn = (text: string, options: Parameters<typeof findClaims>[1] = {}) =>
  findClaims(text, options).map((hit) => hit.rule);

/**
 * A copy of a file's text with one piece of it changed, in memory. Nothing is
 * written to disk. Fails if the piece is not there, so that a planted claim
 * cannot quietly turn into no plant at all.
 */
function changed(path: string, piece: string | RegExp, to: string): string {
  const before = read(path);
  const after = typeof piece === "string" ? before.replace(piece, () => to) : before.replace(piece, to);
  expect(after, `${path}: nothing to change matched ${piece}`).not.toBe(before);
  return after;
}

/** The rules a file trips once one piece of it is changed. */
const plantedIn = (path: string, piece: string | RegExp, to: string) =>
  rulesIn(proseOf(changed(path, piece, to)), { wrapped: true });

interface Finished {
  /** Where the string lives, as a path a person can follow: "cv.EXPERIENCE[1].role". */
  where: string;
  text: string;
}

/** Every string inside `value`, however deep, with the path that leads to it. */
function stringsIn(value: unknown, where: string): Finished[] {
  if (typeof value === "string") return [{ where, text: value }];
  if (Array.isArray(value)) return value.flatMap((item, index) => stringsIn(item, `${where}[${index}]`));
  if (value !== null && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) => stringsIn(item, `${where}.${key}`));
  }
  return [];
}

/**
 * A web address, an e-mail address, or a path inside the site: not prose, and
 * full of stops that are not the ends of sentences.
 */
const isAddress = (text: string) =>
  /^(?:https?:\/\/|mailto:)\S+$|^\S+@\S+\.\S+$|^\/\S*$/.test(text);

/**
 * The strings that reach a reader whole: each professional page's title and
 * description, the structured data stamped beside them, the positioning
 * lines, and the CV. The evidence cards are read the same way in
 * evidence.test.ts.
 */
function finishedStrings(cvData: unknown = cv): Finished[] {
  return [
    ...PROFESSIONAL_PAGES.flatMap(({ key }) => [
      { where: `ROUTE_META.${key}.title`, text: ROUTE_META[key].title },
      { where: `ROUTE_META.${key}.description`, text: ROUTE_META[key].description },
      ...stringsIn(ROUTE_JSONLD[key], `ROUTE_JSONLD.${key}`),
    ]),
    ...stringsIn(POSITIONING, "POSITIONING"),
    { where: "HEADLINE", text: HEADLINE },
    { where: "HOME_TITLE", text: HOME_TITLE },
    { where: "HOME_DESCRIPTION", text: HOME_DESCRIPTION },
    ...stringsIn(cvData, "cv"),
  ].filter(({ text }) => !isAddress(text));
}

/** Each claim found, as "<where> [<rule>] <sentence>". Every string is read on its own. */
const offendersIn = (strings: Finished[]): string[] =>
  strings.flatMap(({ where, text }) =>
    findClaims(text).map((hit) => `${where} [${hit.rule}] ${hit.sentence}`),
  );

/** What one card says, as a reader meets it. evidence.test.ts reads the same strings. */
const cardText = (card: EvidenceCard): string[] => [
  card.title,
  card.standing,
  ...partsOf(card).map(({ part }) => textOf(part)),
  ...card.links.map((link) => link.label),
  ...(card.proof ? [card.proof.text, card.proof.link.label] : []),
];

/** Every sentence a unit scan reads: the source files, the finished strings and the cards. */
const scannedSentences = (): string[] => [
  ...PROFESSIONAL_SOURCES.flatMap((path) => sentences(copyOf(path), { wrapped: !isHtml(path) })),
  ...finishedStrings().flatMap(({ text }) => sentences(text)),
  ...EVIDENCE_CARDS.flatMap(cardText).flatMap((text) => sentences(text)),
];

/**
 * Exceptions whose text is in none of `cut`. An exception is matched against
 * each sentence as it is cut, so one whose text runs across two sentences, or
 * has been reworded away, excuses nothing and has outlived its reason.
 */
const staleExceptions = (exceptions: readonly ClaimException[], cut: readonly string[]) =>
  exceptions.filter((exception) => !cut.some((sentence) => sentence.includes(exception.text)));

/**
 * The fields in cv.ts that say who the work was for or what the job was: an
 * employer and a job title (`org` and `role`; in the career timeline, `role`
 * holds the employer and `note` opens with the title), a client and the firm
 * it was reached through, a school, and the headline. Each evidence card's
 * title and standing line are read with them: the title is the line a card
 * leads with, and the standing line says who the work was for. So is the line
 * of past clients that the home page and its link preview show.
 */
const WHO_FIELDS = new Set(["org", "role", "note", "client", "via", "institution", "headline"]);

const fieldOf = (where: string) => where.match(/\.([A-Za-z]+)$/)?.[1] ?? "";

/**
 * The part of a field that names a job or a client. A timeline `note` is a
 * title, a dash and a description of the work. The description is a sentence,
 * which the sentence rules read, and it can name an agency as the subject of
 * the work ("compares BART with 23 other US rail systems") without naming an
 * employer.
 */
const whoPart = ({ where, text }: Finished): Finished =>
  fieldOf(where) === "note" ? { where, text: text.split(/\s[—–-]\s/)[0] } : { where, text };

/** Those fields, each evidence card's title and standing line, and the line of past clients. */
function whoFields(cvData: unknown = cv, clients: string = POSITIONING.clients): Finished[] {
  return [
    ...stringsIn(cvData, "cv")
      .filter(({ where }) => WHO_FIELDS.has(fieldOf(where)))
      .map(whoPart),
    ...EVIDENCE_CARDS.flatMap((card) => [
      { where: `evidence.${card.id}.title`, text: card.title },
      { where: `evidence.${card.id}.standing`, text: card.standing },
    ]),
    { where: "POSITIONING.clients", text: clients },
  ];
}

/** Each field that names a transit agency, as "<where>: <text> (names <agency>)". */
const agenciesNamedIn = (fields: Finished[]): string[] =>
  fields.flatMap(({ where, text }) => {
    const agency = agencyNamedIn(text);
    return agency ? [`${where}: ${text} (names ${agency})`] : [];
  });

/** The page each lazy route in App.tsx loads, as a path from the repository root. */
function routedPages(): string[] {
  const app = read("src/App.tsx");
  return [...app.matchAll(/lazy\(\s*\(\)\s*=>\s*import\(\s*"([^"]+)"\s*\)\s*\)/g)].map(([, specifier]) => {
    const base = specifier.replace(/^@\//, "src/").replace(/^\.\//, "src/");
    const file = [".tsx", ".ts"].map((extension) => base + extension).find((path) => existsSync(join(ROOT, path)));
    expect(file, `${specifier} is a file`).toBeDefined();
    return file ?? specifier;
  });
}

describe("never-claim rules", () => {
  it("covers every item on the never-claim list", () => {
    expect(CLAIM_RULES.map((rule) => rule.id)).toEqual([
      "fare-implementation",
      "budget-authority",
      "agency-commissioning",
      "transit-agency-employment",
      "causal-impact",
      "official-forecast",
      "title-vi",
    ]);
  });

  for (const rule of CLAIM_RULES) {
    it(`${rule.id}: catches its examples`, () => {
      expect(rule.mustCatch.length).toBeGreaterThanOrEqual(3);
      const missed = rule.mustCatch.filter(
        (sentence) => !findClaims(sentence).some((hit) => hit.rule === rule.id),
      );
      expect(missed).toEqual([]);
    });

    it(`${rule.id}: lets the near misses through`, () => {
      expect(rule.mustPass.length).toBeGreaterThanOrEqual(3);
      // No rule may fire, not just this one: these are sentences the site
      // wants to be able to say.
      const flagged = rule.mustPass
        .map((sentence) => ({ sentence, rules: findClaims(sentence).map((hit) => hit.rule) }))
        .filter((result) => result.rules.length > 0);
      expect(flagged).toEqual([]);
    });
  }

  it("lets the CV's skill chips through, and the word for forecasting anywhere", () => {
    // Each is a word on its own. A rule that fired on one would be matching
    // vocabulary, not a claim.
    for (const chip of ["Causal inference", "Forecasting", "Statistical modeling", "Difference-in-differences"]) {
      expect(rulesIn(chip), chip).toEqual([]);
    }
    expect(rulesIn("Forecasting, clustering and NLP.")).toEqual([]);
    expect(rulesIn("Data science & ML: statistical modeling, causal inference, forecasting.")).toEqual([]);
  });

  it("treats a denial as a denial, for every rule", () => {
    // Each pair is one sentence twice: it makes the claim, and then, with a
    // negator, denies it. The first half has to trip its rule, or the second
    // half would pass whether or not denials were read at all.
    const pairs: Array<[rule: string, claim: string, denial: string]> = [
      ["fare-implementation", "I implemented the fare-capping pilot.", "I never implemented a fare-capping pilot."],
      ["budget-authority", "I held budget authority for the program.", "I held no budget authority."],
      ["agency-commissioning", "This was commissioned by BART.", "This was not commissioned by BART."],
      ["transit-agency-employment", "I worked at BART.", "I have never worked at BART."],
      ["causal-impact", "The fare cut caused ridership to rise.", "The fare cut did not cause ridership to rise."],
      ["official-forecast", "This is a ridership forecast.", "This is not a ridership forecast."],
      ["title-vi", "This is a Title VI determination.", "This is not a Title VI determination."],
    ];
    expect(pairs.map(([rule]) => rule)).toEqual(CLAIM_RULES.map((rule) => rule.id));
    for (const [rule, claim, denial] of pairs) {
      expect(rulesIn(claim), claim).toEqual([rule]);
      expect(rulesIn(denial), denial).toEqual([]);
    }
    // The atlas card's own standing line, and the claim it denies.
    expect(findClaims("No agency asked for it.")).toEqual([]);
    expect(rulesIn("An agency asked for it.")).toEqual(["agency-commissioning"]);
  });

  it("lets a negator reach across commas, but not into the next clause", () => {
    // A comma on its own does not end a clause. Each of these is one denial,
    // and the same sentence without its negator makes the claim.
    const across: Array<[denial: string, claim: string]> = [
      ["I have not, at any point, worked for a transit agency.", "I have, at one point, worked for a transit agency."],
      ["No part of this, the table included, was prepared for SFMTA.", "Part of this, the table included, was prepared for SFMTA."],
      [
        "It does not show that fares, service or remote work caused the gap in ridership.",
        "It shows that fares, service or remote work caused the gap in ridership.",
      ],
    ];
    for (const [denial, claim] of across) {
      expect(rulesIn(denial), denial).toEqual([]);
      expect(rulesIn(claim), claim).not.toEqual([]);
    }

    // A stop, a colon, a semicolon, a dash or "but" starts a new clause, and so
    // does a comma that hands over to a new "I".
    expect(rulesIn("This is not a guess: the fare cut caused ridership to rise.")).toEqual(["causal-impact"]);
    expect(rulesIn("It was not easy; the analysis was commissioned by BART.")).toEqual(["agency-commissioning"]);
    expect(rulesIn("Not a consultant — a policy analyst at BART.")).toEqual(["transit-agency-employment"]);
    expect(rulesIn("No agency asked for the atlas, but this comparison was commissioned by BART.")).toEqual([
      "agency-commissioning",
    ]);
    expect(rulesIn("With no budget and no staff, I implemented the fare-capping pilot for BART.")).toEqual([
      "fare-implementation",
    ]);
    // The new subject can be my name, "my" something or "he" as well as "I".
    expect(rulesIn("Not a guess, Zach set BART's fares.")).toEqual(["fare-implementation"]);
    expect(rulesIn("Nothing was published, my team implemented fare capping.")).toEqual(["fare-implementation"]);
    expect(rulesIn("Not a forecast, my model projects BART ridership at 85% of 2019 by 2030.")).toEqual([
      "official-forecast",
    ]);
    expect(rulesIn("No agency asked, he implemented fare capping anyway.")).toEqual(["fare-implementation"]);

    // And a few phrases that open with a negator deny nothing.
    expect(rulesIn("Not only was this commissioned by BART, it was paid for by MTC.")).toEqual([
      "agency-commissioning",
    ]);
    expect(rulesIn("I no longer work at BART.")).toEqual(["transit-agency-employment"]);
  });

  it("reads looking for work as an ask, for the employment rule only", () => {
    for (const ask of [
      "I am looking for a transportation policy or data role at a transit agency in the San Francisco Bay Area.",
      "I want to work for a transit agency on fares and rider access.",
      "Open to analyst roles at BART, MTC or SFMTA.",
    ]) {
      expect(rulesIn(ask), ask).toEqual([]);
    }
    // The same words excuse no other rule's claim, and no job stated in a
    // clause of its own.
    expect(rulesIn("I am looking for a role, and this comparison was commissioned by BART.")).toEqual([
      "agency-commissioning",
    ]);
    expect(rulesIn("I worked at BART for two years, and I am looking for a new role.")).toEqual([
      "transit-agency-employment",
    ]);
    // Nor a job already held and named after the ask: "after four years"
    // says the time was served.
    expect(rulesIn("Open to new roles after four years as a planner at BART.")).toEqual([
      "transit-agency-employment",
    ]);

    // Other ways of asking read the same, a colon included.
    for (const ask of [
      "Available for policy roles at BART, MTC or SFMTA.",
      "Next: a policy role at a Bay Area transit agency.",
      "My goal is a policy role at a Bay Area transit agency.",
      "I'd like to work at BART, VTA or MTC.",
      "I am seeking, after seven years of applied data work, a policy role at a transit agency.",
    ]) {
      expect(rulesIn(ask), ask).toEqual([]);
    }
    // An ask reaches only the role it names, not a job held that comes after
    // it, however the past is worded.
    for (const held of [
      "Open to new roles after my time at SFMTA.",
      "Looking for a role like the one I held at BART.",
      "I'm looking for a role that builds on my four years at SFMTA.",
      "I want to say plainly that I worked at BART for two years.",
      "The same caveats apply to my work at BART.",
    ]) {
      expect(rulesIn(held), held).toEqual(["transit-agency-employment"]);
    }
  });

  it("reads my name, and he or his wherever they stand, as me", () => {
    // Meta descriptions and structured data speak of me in the third person,
    // and not only at the start of a sentence.
    expect(rulesIn("Zach works at BART.")).toEqual(["transit-agency-employment"]);
    expect(rulesIn("He spent four years at Sound Transit.")).toEqual(["transit-agency-employment"]);
    expect(rulesIn("Zach managed a $4 million budget.")).toEqual(["budget-authority"]);
    expect(rulesIn("Zach implemented fare capping.")).toEqual(["fare-implementation"]);
    for (const third of [
      "Before that, he worked at BART.",
      "From 2019 to 2021 he worked at BART.",
      "Zach Scheffler is a policy analyst; he worked at BART for two years.",
      "Zach Scheffler, who worked at BART for two years, studies fares.",
      "Zach Scheffler studies fares; his two years at BART shaped the atlas.",
    ]) {
      expect(rulesIn(third), third).toEqual(["transit-agency-employment"]);
    }
    // Somebody else is not me, and neither is a "he" that follows them in the
    // sentence. Somebody else is "I", "me", "my", "we" or "our" (a sentence
    // that calls me "I" means another man by "he"), "she" or "her",
    // "someone", a verb of saying, thinking or thanks, or one person named by
    // a job or a relation after "a", "the" or a possessive, where a subject
    // stands: at the start of a sentence or a clause, or after "by", "to" or
    // "from" ("a planner told me", "thanks to a planner", "my grandfather").
    // After another preposition, after "as" or beside my name, a job is not
    // somebody else, and neither is a description that opens the sentence and
    // that "he" closes: "A policy analyst, he ...".
    expect(rulesIn("My grandfather worked for SEPTA for 30 years.")).toEqual([]);
    expect(rulesIn("Thanks to a planner at VTA who confirmed the strike dates.")).toEqual([]);
    expect(rulesIn("The regional plan forecasts transit ridership through 2050.")).toEqual([]);
    expect(rulesIn("A planner told me he worked at BART for ten years.")).toEqual([]);
    expect(rulesIn("The analyst, he says, worked at BART.")).toEqual([]);
    expect(rulesIn("Thanks to Sam Lee, who checked my counts; he spent a decade at BART.")).toEqual([]);
    expect(rulesIn("She spent three years as a BART planner.")).toEqual([]);
    // A person named only by name, or by a title and a name, is not somebody
    // else, so the "he" after one is read as me. A false alarm on a credit
    // line is the safe side.
    expect(rulesIn("Sam Lee checked the counts; he spent a decade at BART.")).toEqual(["transit-agency-employment"]);
  });

  it("reads a denial wherever it stands in its clause, and only there", () => {
    // A bare denial before a colon, a pair of dashes, an initial's stop, a
    // quotation and a denial after the claim's words all leave it a denial.
    for (const denial of [
      "What this is not: a ridership forecast.",
      "This is not — and was never meant to be — a ridership forecast.",
      "This comparison was not — whatever the timing suggests — commissioned by BART.",
      "No U.S. agency asked for this comparison.",
      'I have never held a title like "fare analyst at BART".',
      "Budget authority: none.",
      "The reasons behind BART's lower ridership are not something this table can show.",
      "Things this page does not do: forecast ridership, explain the gap, or assess Title VI compliance.",
    ]) {
      expect(rulesIn(denial), denial).toEqual([]);
    }
    // In source a quotation mark ends a clause only where it opens or closes
    // a string. One that follows a word inside a sentence, straight or curly,
    // in JSX text or inside a string of its own, leaves the denial whole.
    for (const source of [
      'I have never held a title like "fare analyst at BART".',
      "I have never held a title like “fare analyst at BART”.",
      '<p>I have never held a title like "fare analyst at BART".</p>',
      `text: 'I have never held a title like "fare analyst at BART".',`,
      '<p>I was never "a planner at BART"; I study fares.</p>',
    ]) {
      expect(rulesIn(proseOf(source), { wrapped: true }), source).toEqual([]);
    }
    expect(rulesIn('Nothing here is a "ridership forecast" in the planning sense.')).toEqual([]);
    expect(rulesIn('Nothing here is a "ridership forecast" in the planning sense.', { wrapped: true })).toEqual([]);
    // A straight one straight after a bracket, a colon or a comma reads as the
    // start of a string, so in source the denial stops short of it: a limit
    // the header names. Rendered, each of these is one denial.
    for (const source of [
      '<p>I have never held a title ("fare analyst at BART").</p>',
      '<p>One title I have never held: "fare analyst at BART".</p>',
    ]) {
      expect(rulesIn(proseOf(source), { wrapped: true }), source).toEqual(["transit-agency-employment"]);
    }
    // One that opens or closes a string keeps the strings apart, so the denial
    // in one cannot reach the claim in the other.
    expect(rulesIn(proseOf('<p>{open ? "Not public" : "Commissioned by BART"}</p>'), { wrapped: true })).toEqual([
      "agency-commissioning",
    ]);
    expect(rulesIn(proseOf('const label = open ? "Not public" : "Prepared for SFMTA";'), { wrapped: true })).toEqual([
      "agency-commissioning",
    ]);
    // A contrast between commas, an opening phrase closed by its comma, and a
    // phrase that opens with a negator and denies nothing all leave the claim.
    const claims: Array<[claim: string, rule: string]> = [
      ["Remote work, not fares, drove BART's slow recovery.", "causal-impact"],
      ["BART, not MTC, commissioned this comparison.", "agency-commissioning"],
      ["Though no formal evaluation was done, fare capping raised ridership by 8%.", "causal-impact"],
      ["Although not required, the report includes a Title VI determination.", "title-vi"],
      ["With no transit background, my first job was at BART.", "transit-agency-employment"],
      ["Not surprisingly, BART commissioned this comparison.", "agency-commissioning"],
      ["None other than BART commissioned this comparison.", "agency-commissioning"],
      ["Fare capping didn't just raise ridership, it raised revenue too.", "causal-impact"],
    ];
    for (const [claim, rule] of claims) expect(rulesIn(claim), claim).toEqual([rule]);
    // A forecast can be made in the negative.
    expect(rulesIn("Ridership won't fully recover until 2035.")).toEqual(["official-forecast"]);
    expect(rulesIn("I don't expect ridership to recover before 2030.")).toEqual(["official-forecast"]);
    // A question asserts nothing.
    expect(rulesIn("Does fare capping increase ridership?")).toEqual([]);
  });

  it("looks at every place a pattern matches, not only the first", () => {
    // In each, the first match is denied and the second, in a clause of its
    // own, is not. A check that stopped at the first match would pass both.
    expect(rulesIn("This is not a Title VI determination; the Title VI analysis is on the next page.")).toEqual([
      "title-vi",
    ]);
    expect(rulesIn("I have never worked at BART; I worked at VTA.")).toEqual(["transit-agency-employment"]);
  });

  it("reads rendered blocks and wrapped source differently", () => {
    // Two headings on two lines are two sentences when rendered...
    expect(sentences("Selected work\nContact")).toEqual(["Selected work", "Contact"]);
    // ...and one sentence when a source file merely wraps the line...
    expect(sentences("commissioned\n  by BART.", { wrapped: true })).toEqual(["commissioned by BART."]);
    // ...but not when a blank line or the end of a string comes between.
    expect(sentences("Selected work\n\nContact", { wrapped: true })).toEqual(["Selected work", "Contact"]);
    expect(sentences('a: "No agency asked for it", b: ["Prepared for SFMTA"] }', { wrapped: true })).toEqual([
      'a: "No agency asked for it"',
      'b: ["Prepared for SFMTA"',
    ]);
  });

  it("keeps one string's denial away from the next string's claim", () => {
    // A source file is read as one run of text, so its strings sit side by
    // side. The denial in the first string must not cover the label in the
    // second.
    const source = `
      standing: "Built on public data. No agency asked for it.",
      links: [{ label: "Prepared for SFMTA", to: "/projects/transit-atlas" }],`;
    expect(rulesIn(proseOf(source), { wrapped: true })).toEqual(["agency-commissioning"]);
  });

  it("reads prose through JSX, entities and comments", () => {
    const jsx = `
      // commissioned by BART (a comment, which is not copy)
      <p>
        This analysis was{" "}
        <strong className="text-foreground">commissioned by BART</strong>.
      </p>
      <a href="https://example.org/a">See the method</a>`;
    const hits = findClaims(proseOf(jsx), { wrapped: true });
    expect(hits.map((hit) => hit.rule)).toEqual(["agency-commissioning"]);
    // The URL's "//" must not swallow the rest of its line.
    expect(proseOf(jsx)).toContain("See the method");
  });

  it("keeps the copy a tag carries in its attributes, each as a sentence of its own", () => {
    const jsx = `
      <Section id="limits" className="mt-8" title="Commissioned by BART">
        <img src="/a.png" alt="A policy analyst at BART, at work" />
        <Card eyebrow={\`\${POSITIONING.name} · Prepared for SFMTA\`} aria-label="Two years at SFMTA" />
      </Section>`;
    const cut = sentences(proseOf(jsx), { wrapped: true });
    expect(cut).toEqual(
      expect.arrayContaining([
        "Commissioned by BART",
        "A policy analyst at BART, at work",
        "${POSITIONING.name} · Prepared for SFMTA",
        "Two years at SFMTA",
      ]),
    );
    // Attributes that hold no copy stay out.
    expect(cut.join(" ")).not.toMatch(/limits|mt-8|a\.png/);
    expect(rulesIn(proseOf(jsx), { wrapped: true })).toEqual([
      "agency-commissioning",
      "transit-agency-employment",
      "agency-commissioning",
      "transit-agency-employment",
    ]);
  });

  it("lets an exception through for its own sentence and rule, and nothing else", () => {
    const source = `
      standing: "Built on public data. No agency asked for it.",
      links: [{ label: "Prepared for SFMTA", to: "/one" }],
      roles: ["Analyst, SFMTA", "Analyst, BART"],`;
    const copy = proseOf(source);
    const fixture: ClaimException[] = [
      { rule: "agency-commissioning", text: "Prepared for SFMTA", why: "A fixture: the label this one was written for." },
      { rule: "agency-commissioning", text: "Prepared for VTA", why: "A fixture: a label that is no longer in the text." },
      { rule: "transit-agency-employment", text: "Analyst, SFMTA", why: "A fixture: one of two job lines in one string list." },
    ];

    // With no exceptions, all three claims are found.
    expect(rulesIn(copy, { wrapped: true, exceptions: [] })).toEqual([
      "agency-commissioning",
      "transit-agency-employment",
      "transit-agency-employment",
    ]);
    // With the fixture, the label and the SFMTA line are let through, and the
    // BART line beside them in the same text is still reported.
    expect(findClaims(copy, { wrapped: true, exceptions: fixture }).map((hit) => hit.sentence)).toEqual([
      '"Analyst, BART"',
    ]);
    // The one whose text has gone is reported by the same check that guards
    // CLAIM_EXCEPTIONS.
    expect(staleExceptions(fixture, sentences(copy, { wrapped: true }))).toEqual([fixture[1]]);
    // Called without the option, findClaims uses CLAIM_EXCEPTIONS.
    expect(rulesIn(copy, { wrapped: true })).toEqual(rulesIn(copy, { wrapped: true, exceptions: CLAIM_EXCEPTIONS }));
  });
});

describe("the agencies the rules know by name", () => {
  /** A name as it is written, and both parts of one written "Muni (SFMTA)". */
  const spellings = (name: string): string[] => {
    const bracketed = name.match(/^(.+?)\s*\((.+)\)$/);
    return bracketed ? [name, bracketed[1], bracketed[2]] : [name];
  };

  /**
   * Every agency in the site's own comparison, by the name a rider uses and by
   * its federal name. "Metro" alone is left out: it is half of "Metro
   * (Bi-State)", and far too common a word to stand for one operator.
   */
  const COMPARED = [
    ...new Set(
      [
        ...RECOVERY_ROWS.flatMap((row) => [row.operator, row.agency]),
        ...OTHER_REPORTERS.map((row) => row.agency),
      ].flatMap(spellings),
    ),
  ].filter((name) => name !== "Metro");

  it("include every agency in the comparison, under both of its names", () => {
    // The rules cannot import atlasFacts.ts, so their list is typed by hand.
    // This is what keeps it in step: a new row in the comparison fails here
    // until its names are added.
    expect(COMPARED.length).toBeGreaterThan(RECOVERY_ROWS.length + OTHER_REPORTERS.length);
    expect(COMPARED.filter((name) => agencyNamedIn(name) === null)).toEqual([]);
  });

  it("are caught as an employer and as a commissioner, each one", () => {
    const notAnEmployer = COMPARED.filter(
      (name) => !rulesIn(`Policy analyst at ${name}.`).includes("transit-agency-employment"),
    );
    expect(notAnEmployer).toEqual([]);

    const notACommissioner = COMPARED.filter(
      (name) => !rulesIn(`This comparison was commissioned by ${name}.`).includes("agency-commissioning"),
    );
    expect(notACommissioner).toEqual([]);
  });

  it("do not include common words that happen to match one", () => {
    expect(agencyNamedIn("Metro")).toBeNull();
    expect(agencyNamedIn("The Paris Metro and 201 metro, light-rail and tram systems.")).toBeNull();
    // An abbreviation counts as written or in capitals, not in lower case.
    expect(agencyNamedIn("herding cats at a dart tournament in utah")).toBeNull();
    expect(agencyNamedIn("Cats, a dart and an uta.")).toBeNull();
    expect(agencyNamedIn("Analyst, DART")).toBe("DART");
    expect(agencyNamedIn("link.cta && menuOpen")).toBeNull();
    expect(agencyNamedIn("san-francisco-bart")).toBeNull();
    expect(agencyNamedIn("POLICY ANALYST · MUNI")).toBe("MUNI");
    // A longer name counts as written or in capitals too. In lower case, its
    // words describe something.
    expect(agencyNamedIn("Built a dataset of metro transit systems in 201 cities")).toBeNull();
    expect(agencyNamedIn("Data work on sound transit policy questions")).toBeNull();
    expect(agencyNamedIn("Analyst roles at a regional transit authority")).toBeNull();
  });

  it("are found in the middle of a longer string", () => {
    expect(agencyNamedIn("Policy Analyst, BART")).toBe("BART");
    expect(agencyNamedIn("Planner at the Santa Clara Valley Transportation Authority, 2021")).toBe(
      "Santa Clara Valley Transportation Authority",
    );
    expect(agencyNamedIn("World Bank, Lima")).toBeNull();
    // Agencies outside the comparison: one on the list, and one known by the
    // way its name is built, a place followed by a kind of public body.
    expect(agencyNamedIn("King County Metro, Seattle")).toBe("King County Metro");
    expect(agencyNamedIn("Planner, San Francisco County Transportation Authority")).toBe(
      "San Francisco County Transportation Authority",
    );
  });
});

describe("professional surfaces", () => {
  it("scans files that exist and contain prose", () => {
    for (const path of PROFESSIONAL_SOURCES) {
      expect(existsSync(join(ROOT, path)), `${path} is scanned but missing`).toBe(true);
      expect(sentences(copyOf(path), { wrapped: !isHtml(path) }).length, path).toBeGreaterThan(0);
    }
  });

  it("reads every page the router loads, or says why not", () => {
    const pages = routedPages();
    // One page for every route, so that a pattern which found none fails here.
    expect(pages.length).toBe(Object.keys(ROUTE_META).length);
    // A page is read when it is on the list in professionalSurfaces.ts: the
    // browser test opens it, and the scan here reads its source and all that
    // it imports.
    const listed = PROFESSIONAL_PAGES.map((page) => page.source);
    expect(listed.filter((page) => !PROFESSIONAL_SOURCES.includes(page))).toEqual([]);
    expect(pages.filter((page) => !listed.includes(page) && !(page in LEFT_OUT))).toEqual([]);
    // The list of pages left out stays true: each is still routed, none is
    // also scanned, and each says why.
    expect(Object.keys(LEFT_OUT).filter((page) => !pages.includes(page))).toEqual([]);
    expect(Object.keys(LEFT_OUT).filter((page) => PROFESSIONAL_SOURCES.includes(page))).toEqual([]);
    for (const [page, why] of Object.entries(LEFT_OUT)) expect(why.length, page).toBeGreaterThan(15);
  });

  it("reads the descriptions in index.html, not just the text between its tags", () => {
    const copy = headCopy(read("index.html"));
    expect(copy).toContain("I answer that kind of question with field data, GTFS feeds and program evaluation");
    const planted = headCopy('<meta name="description" content="This analysis was commissioned by BART.">');
    expect(findClaims(planted).map((hit) => hit.rule)).toEqual(["agency-commissioning"]);
    // A link preview speaks of me in the third person.
    const preview = headCopy(
      changed("index.html", /(property="og:description" content=")/, "$1He spent four years at Sound Transit. "),
    );
    expect(findClaims(preview).map((hit) => hit.rule)).toEqual(["transit-agency-employment"]);
  });

  it("would notice a claim planted in the middle of a real file, straight after a denial", () => {
    // Without this, an extraction bug that returned no prose would make the
    // scan below pass forever. The claim goes in right behind the first card's
    // denial, in the same run of text, because that is where a negator read
    // too generously would hide it.
    const path = "src/content/evidence.ts";
    const denial = '"Built on public data. No agency asked for it."';
    const place = read(path).indexOf(denial) / read(path).length;
    expect(place).toBeGreaterThan(0.2);
    expect(place).toBeLessThan(0.8);
    expect(plantedIn(path, denial, `${denial}, note: "This comparison was commissioned by BART."`)).toEqual([
      "agency-commissioning",
    ]);
  });

  it("would notice a job at an agency written into the CV page's description", () => {
    // What a search result shows for /cv, with a job written into the start of
    // the real sentence, where an edit to the headline would put it.
    expect(
      plantedIn(
        "src/app/routeMeta.ts",
        /(\bcv:\s*\{[^}]*?description:\s*")[^":]*/,
        "$1Curriculum vitae for Zach Scheffler, transportation policy analyst at BART",
      ),
    ).toEqual(["transit-agency-employment"]);
    // The same in the third person, the way a description speaks of me.
    expect(
      plantedIn(
        "src/app/routeMeta.ts",
        /(\bcv:\s*\{[^}]*?description:\s*")[^":]*/,
        "$1Curriculum vitae for Zach Scheffler. He spent four years at Sound Transit",
      ),
    ).toEqual(["transit-agency-employment"]);
  });

  it("would notice a job at an agency written into the CV's opening lines", () => {
    // The ask under the summary opens by saying what work I am looking for.
    // The claim goes in straight after that sentence, which must not excuse it.
    expect(
      plantedIn("src/content/cv.ts", /(\btarget:\s*"[^"]*?\.)(\s)/, "$1 I am a transportation policy analyst at BART.$2"),
    ).toEqual(["transit-agency-employment"]);
    // And at the very start of the ask, where the text before it is the last
    // sentence of the summary, whose "did not" must not reach it.
    expect(
      plantedIn("src/content/cv.ts", /(\btarget:\s*")/, "$1I am a transportation policy analyst at BART. "),
    ).toEqual(["transit-agency-employment"]);
  });

  it("would notice a claim passed as a prop: a section heading, an aria-label", () => {
    expect(
      plantedIn(
        "src/pages/TransitAtlasCaseStudy.tsx",
        'title="The finding that did not survive"',
        'title="Commissioned by BART"',
      ),
    ).toEqual(["agency-commissioning"]);
    expect(
      plantedIn("src/components/Hero.tsx", '<section id="hero"', '<section aria-label="Fare analyst at BART" id="hero"'),
    ).toEqual(["transit-agency-employment"]);
    // A value in braces that holds an apostrophe, which a value in quotes
    // cannot: the braces close only at the quote that opened them.
    expect(
      plantedIn(
        "src/components/Hero.tsx",
        '<section id="hero"',
        "<section aria-label={`${POSITIONING.name}, policy analyst at SFMTA's fare office`} id=\"hero\"",
      ),
    ).toEqual(["transit-agency-employment"]);
  });

  it("would notice a claim in a block of its own, after a denial in the block before it", () => {
    // Each element that holds a block of text is read as a sentence of its
    // own, so a denial in one cannot excuse the next, and a line that opens
    // with its verb is read from that verb.
    expect(
      plantedIn(
        "src/pages/ProjectsPage.tsx",
        '<h2 className="type-h2 mb-6">Supporting work</h2>',
        "<p>Not all of it public</p><p>Prepared for SFMTA</p>" +
          '<h2 className="type-h2 mb-6">Supporting work</h2>' +
          "<p>Rolled out Clipper fare capping to 24 operators.</p>",
      ),
    ).toEqual(["agency-commissioning", "fare-implementation"]);
    expect(
      plantedIn(
        "src/pages/TransitAtlasCaseStudy.tsx",
        '<Section id="limits" title="Limits">',
        '<Section id="limits" title="Limits"><ul><li>Not a forecast</li><li>Commissioned by BART</li></ul>',
      ),
    ).toEqual(["agency-commissioning"]);
  });

  it("make none of the claims on the list", () => {
    const hits = PROFESSIONAL_SOURCES.flatMap((path) =>
      claimsIn(path).map((hit) => `${path} [${hit.forbids}] ${hit.sentence.slice(0, 200)}`),
    );
    // Listed rather than counted, so a failure names the file and the sentence.
    expect(hits).toEqual([]);
  });

  it("keeps no exception past the sentence it was written for", () => {
    expect(staleExceptions(CLAIM_EXCEPTIONS, scannedSentences())).toEqual([]);
    for (const exception of CLAIM_EXCEPTIONS) {
      expect(CLAIM_RULES.some((rule) => rule.id === exception.rule), exception.rule).toBe(true);
      expect(exception.why.length).toBeGreaterThan(20);
    }
  });
});

describe("finished strings", () => {
  /**
   * The scan above reads a file as one run of text, where a sentence is cut up
   * by the code around it and a line that opens with its verb is not always at
   * the start of anything. Here each string is read whole and alone, the way it
   * reaches a search result, a link preview or the CV page.
   */
  it("reads every title, description, structured-data value and CV line", () => {
    const where = finishedStrings().map((item) => item.where);
    // Enough of them, from every source, that an empty walk cannot pass for a clean one.
    expect(where.length).toBeGreaterThan(150);
    expect(where).toEqual(
      expect.arrayContaining([
        "ROUTE_META.home.title",
        "ROUTE_META.cv.description",
        "ROUTE_META.transitAtlas.description",
        "ROUTE_META.projects.description",
        "ROUTE_JSONLD.home.jobTitle",
        "ROUTE_JSONLD.cv.description",
        "ROUTE_JSONLD.transitAtlas.about.name",
        "ROUTE_JSONLD.projects.name",
        "POSITIONING.supporting",
        "HEADLINE",
        "HOME_TITLE",
        "HOME_DESCRIPTION",
        "cv.CV_PROFILE.summary",
        "cv.CV_PROFILE.target",
        "cv.CAREER_TIMELINE[0].note",
        "cv.EXPERIENCE[0].highlights[0]",
        "cv.ENGAGEMENTS[0].items[0].work",
        "cv.METHODS[0].detail",
        "cv.EDUCATION[0].detail",
        "cv.SKILLS[0].items[0]",
      ]),
    );
    // Addresses are left out; nothing else is.
    expect(where).not.toContain("cv.CV_PROFILE.email");
    expect(where).not.toContain("cv.CV_PROFILE.site");
    expect(where).not.toContain("ROUTE_JSONLD.home.url");
  });

  it("would notice a claim in any one of them", () => {
    // A bullet that opens with its verb, read from its first word.
    const withBullet = finishedStrings({
      ...cv,
      EXPERIENCE: [{ ...cv.EXPERIENCE[0], highlights: ["Set fares for the regional pass program."] }],
    });
    expect(offendersIn(withBullet)).toEqual([
      "cv.EXPERIENCE[0].highlights[0] [fare-implementation] Set fares for the regional pass program.",
    ]);

    // A job title and an employer on one line, the way the CV page sets a heading.
    expect(offendersIn([{ where: "cv.EXPERIENCE[0].role", text: "Policy Analyst · BART" }])).toEqual([
      "cv.EXPERIENCE[0].role [transit-agency-employment] Policy Analyst · BART",
    ]);
  });

  it("make none of the claims on the list", () => {
    // Listed rather than counted, so a failure names the string and the sentence.
    expect(offendersIn(finishedStrings())).toEqual([]);
  });
});

describe("who the work was for", () => {
  /**
   * This site's own rule, stricter than the never-claim list, and the same
   * however a sentence is worded: no employer, client, school or job-title
   * field in the CV, no evidence card's title or standing line, and not the
   * home page's line of past clients names a transit agency. The CV page sets
   * a job title on one line and the employer on the next, where no sentence
   * rule can read the two together. The rule would also forbid a true line,
   * such as an agency reached as a client through an employer. The CV has no
   * such line.
   */
  it("finds the employer, client, school and job-title fields", () => {
    const where = whoFields().map((field) => field.where);
    expect(where).toEqual(
      expect.arrayContaining([
        "cv.CV_PROFILE.headline",
        "cv.CAREER_TIMELINE[0].role",
        "cv.CAREER_TIMELINE[0].note",
        "cv.EXPERIENCE[0].org",
        "cv.EXPERIENCE[0].role",
        "cv.ENGAGEMENTS[0].items[0].client",
        "cv.ENGAGEMENTS[0].items[1].via",
        "cv.EDUCATION[0].institution",
        `evidence.${EVIDENCE_CARDS[0].id}.title`,
        `evidence.${EVIDENCE_CARDS[0].id}.standing`,
        "POSITIONING.clients",
      ]),
    );
    // Every entry of every list, not only the first.
    const count = (field: string) => where.filter((path) => fieldOf(path) === field).length;
    expect(count("org")).toBe(cv.EXPERIENCE.length);
    expect(count("role")).toBe(cv.EXPERIENCE.length + cv.CAREER_TIMELINE.length);
    expect(count("note")).toBe(cv.CAREER_TIMELINE.length);
    expect(count("client")).toBe(cv.ENGAGEMENTS.flatMap((group) => group.items).length);
    expect(count("institution")).toBe(cv.EDUCATION.length);
  });

  it("would notice an agency in any one of them", () => {
    const withAgency = whoFields({
      ...cv,
      EXPERIENCE: [{ ...cv.EXPERIENCE[0], org: "Sound Transit" }],
      ENGAGEMENTS: [{ sector: "Transit", items: [{ client: "Muni (SFMTA)", period: "2024", work: "A memo." }] }],
    });
    expect(agenciesNamedIn(withAgency)).toEqual([
      "cv.EXPERIENCE[0].org: Sound Transit (names Sound Transit)",
      "cv.ENGAGEMENTS[0].items[0].client: Muni (SFMTA) (names Muni)",
    ]);

    // In the career timeline, the employer is the role, and the job title is
    // the part of the note before its dash. The rest of the note describes the
    // work, and can name an agency as what the work was about.
    const withTimeline = whoFields({
      ...cv,
      CAREER_TIMELINE: [
        { years: "2019–2020", role: "King County Metro, Seattle", note: "Transit planner — bus network redesign" },
        { years: "2020–2021", role: "Contract", note: "Fare analyst at BART — a fare policy review" },
        {
          years: "2024–",
          role: "Independent",
          note: "Data analyst — the World Transit Atlas, which compares BART with 23 other US rail systems",
        },
      ],
    });
    expect(agenciesNamedIn(withTimeline)).toEqual([
      "cv.CAREER_TIMELINE[0].role: King County Metro, Seattle (names King County Metro)",
      "cv.CAREER_TIMELINE[1].note: Fare analyst at BART (names BART)",
    ]);

    // The line of past clients, however its list is worded.
    const withClient = whoFields(cv, "Past work for the World Bank, and for MTC through NORC and Rios Partners.");
    expect(agenciesNamedIn(withClient)).toEqual([
      "POSITIONING.clients: Past work for the World Bank, and for MTC through NORC and Rios Partners. (names MTC)",
    ]);
  });

  it("is never a transit agency", () => {
    expect(agenciesNamedIn(whoFields())).toEqual([]);
  });
});
