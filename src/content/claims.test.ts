import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { CLAIM_EXCEPTIONS, CLAIM_RULES, findClaims, proseOf, sentences } from "./claimRules";

/**
 * The never-claim list, enforced on the copy a hiring reader actually meets.
 *
 * The rules and what they can and cannot catch are documented in
 * claimRules.ts. This file does two things with them: it holds each rule to
 * its own examples, and it runs all of them over the source of the home page,
 * the CV, the atlas case study and the link-preview copy.
 *
 * The music pages are not scanned. A "6-month forecast" of streams on the
 * catalog dashboard is not a claim about transit policy.
 */

const ROOT = join(__dirname, "..", "..");

/**
 * Listed by hand so that a new professional surface has to be added on
 * purpose, and a deleted one has to be removed in the same commit: the first
 * test below fails on a path that no longer exists.
 */
const PROFESSIONAL_SOURCES = [
  "index.html",
  "public/og-image.meta.json",
  "scripts/generate-og-card.mjs",
  "src/app/routeMeta.ts",
  "src/app/routeStructuredData.ts",
  "src/components/About.tsx",
  "src/components/Contact.tsx",
  "src/components/Footer.tsx",
  "src/components/Hero.tsx",
  "src/components/Navbar.tsx",
  "src/components/Services.tsx",
  "src/content/atlasFacts.ts",
  "src/content/cv.ts",
  "src/pages/CVPage.tsx",
  "src/pages/Index.tsx",
  "src/pages/TransitAtlasCaseStudy.tsx",
];

const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

describe("never-claim rules", () => {
  it("covers every item on the owner's list", () => {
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

  it("treats a denial as a denial", () => {
    expect(findClaims("No agency asked for it.")).toEqual([]);
    expect(findClaims("An agency asked for it.").map((hit) => hit.rule)).toEqual(["agency-commissioning"]);
  });

  it("reads rendered blocks and wrapped source differently", () => {
    // Two headings on two lines are two sentences when rendered...
    expect(sentences("Selected work\nContact")).toEqual(["Selected work", "Contact"]);
    // ...and one sentence when a source file merely wraps the line.
    expect(sentences("commissioned\n  by BART.", { wrapped: true })).toEqual(["commissioned by BART."]);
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
});

describe("professional surfaces", () => {
  it("scans files that exist and contain prose", () => {
    for (const path of PROFESSIONAL_SOURCES) {
      expect(existsSync(join(ROOT, path)), `${path} is listed but missing`).toBe(true);
      expect(sentences(proseOf(read(path)), { wrapped: true }).length, path).toBeGreaterThan(0);
    }
  });

  it("would notice a claim planted in a real file", () => {
    // Without this, an extraction bug that returned no prose would make the
    // next test pass forever.
    const planted = `${read("src/content/cv.ts")}\nexport const X = "This comparison was commissioned by BART.";`;
    expect(findClaims(proseOf(planted), { wrapped: true }).map((hit) => hit.rule)).toContain(
      "agency-commissioning",
    );
  });

  it("make none of the claims on the list", () => {
    const hits = PROFESSIONAL_SOURCES.flatMap((path) =>
      findClaims(proseOf(read(path)), { wrapped: true }).map(
        (hit) => `${path} [${hit.forbids}] ${hit.sentence.slice(0, 200)}`,
      ),
    );
    // Listed rather than counted, so a failure names the file and the sentence.
    expect(hits).toEqual([]);
  });

  it("keeps no exception past the sentence it was written for", () => {
    const corpus = PROFESSIONAL_SOURCES.map((path) => proseOf(read(path)).replace(/\s+/g, " ")).join("\n");
    const stale = CLAIM_EXCEPTIONS.filter((exception) => !corpus.includes(exception.text));
    expect(stale).toEqual([]);
    for (const exception of CLAIM_EXCEPTIONS) {
      expect(CLAIM_RULES.some((rule) => rule.id === exception.rule), exception.rule).toBe(true);
      expect(exception.why.length).toBeGreaterThan(20);
    }
  });
});
