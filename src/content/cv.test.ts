import { describe, expect, it } from "vitest";

import * as cv from "./cv";
import {
  CAREER_TIMELINE,
  CV_PROFILE,
  EDUCATION,
  ENGAGEMENTS,
  EXPERIENCE,
  METHODS,
  SKILLS,
} from "./cv";
import { findPhoneLinks, findPhoneNumbers, findStreetAddresses, joinLines, stringsIn } from "./surfaceRules";

/**
 * The CV model backs the /cv page and its generated PDF. Some of these tests
 * are publishing safeguards rather than style checks:
 *
 *   - No phone number and no street address, anywhere on the site. Here no
 *     string in the model may hold a phone number, a link that dials or a
 *     street address. The finders are the shared ones in surfaceRules.ts;
 *     surfaceRules.test.ts runs them over every line of the PDF as well, and
 *     tests/e2e/surface.spec.ts over the page as a browser draws it.
 *   - Older résumés and LinkedIn call the Berklee degree "M.A., Music
 *     Technology". The verified credential is "M.M. Music Production,
 *     Technology & Innovation", and the site must not contradict itself.
 */

/** Every string the CV model exports, each on its own and as one line, the way the page draws it. */
const strings = stringsIn(cv).map(joinLines);

/** Everything the CV model would ever render, flattened to one string. */
const serialized = JSON.stringify({
  CV_PROFILE,
  CAREER_TIMELINE,
  EDUCATION,
  ENGAGEMENTS,
  EXPERIENCE,
  METHODS,
  SKILLS,
});

describe("CV publishing safeguards", () => {
  it("contains no phone number", () => {
    // Finished strings, so ten digits in a row count as a number too.
    expect(strings.length).toBeGreaterThan(50);
    expect(strings.flatMap((text) => findPhoneNumbers(text, { unbroken: true }))).toEqual([]);
  });

  it("never states the stale Berklee credential", () => {
    expect(serialized).not.toMatch(/Master of Arts/i);
    expect(serialized).not.toMatch(/\bM\.?A\.?,\s*Music Technology/i);
  });

  it("states the verified Berklee credential exactly once, in full", () => {
    const berklee = EDUCATION.find((entry) => entry.institution.includes("Berklee"));
    expect(berklee).toBeDefined();
    expect(berklee?.credential).toBe("M.M. Music Production, Technology & Innovation");

    const timelineEntry = CAREER_TIMELINE.find((entry) => entry.role.includes("Berklee"));
    expect(timelineEntry?.note).toBe("M.M. Music Production, Technology & Innovation");
  });
});

describe("CAREER_TIMELINE", () => {
  it("is complete and chronologically ordered by start year", () => {
    expect(CAREER_TIMELINE.length).toBeGreaterThan(5);
    const startYears = CAREER_TIMELINE.map((entry) => Number(entry.years.slice(0, 4)));
    for (const year of startYears) {
      expect(Number.isFinite(year)).toBe(true);
    }
    expect([...startYears].sort((a, b) => a - b)).toEqual(startYears);
  });

  it("has a years, role, and note on every entry", () => {
    for (const entry of CAREER_TIMELINE) {
      expect(entry.years.length).toBeGreaterThan(3);
      expect(entry.role.length).toBeGreaterThan(2);
      expect(entry.note.length).toBeGreaterThan(10);
    }
  });
});

describe("EDUCATION", () => {
  it("has complete entries", () => {
    expect(EDUCATION.length).toBeGreaterThan(2);
    for (const entry of EDUCATION) {
      expect(entry.institution.length).toBeGreaterThan(2);
      expect(entry.credential.length).toBeGreaterThan(2);
      expect(entry.location.length).toBeGreaterThan(2);
      expect(entry.years.length).toBeGreaterThan(3);
      expect(entry.detail.length).toBeGreaterThan(10);
    }
  });
});

describe("SKILLS", () => {
  it("has non-empty groups", () => {
    expect(SKILLS.length).toBeGreaterThan(2);
    for (const group of SKILLS) {
      expect(group.label.length).toBeGreaterThan(2);
      expect(group.items.length).toBeGreaterThan(0);
    }
  });
});

describe("CV_PROFILE", () => {
  it("lists LinkedIn and GitHub as its profiles, and no music profile", () => {
    expect(Object.keys(CV_PROFILE.profiles).sort()).toEqual(["github", "linkedin"]);
    for (const url of Object.values(CV_PROFILE.profiles)) {
      expect(url).not.toMatch(/spotify|soundcloud|youtube|instagram/i);
    }
  });

  it("states the transit ask, in the headline's own subjects", () => {
    // The headline is "Policy Analyst: Transportation & Data | Bay Area transit
    // service, fares and rider access". The ask has to name the same work, or the page
    // introduces one person and asks for a job for another.
    expect(CV_PROFILE.target).toMatch(/transportation policy and data roles/);
    expect(CV_PROFILE.target).toMatch(/transit fares, rider access, and performance/);
    expect(CV_PROFILE.target).toContain("San Francisco Bay Area");
    // The retired ask.
    expect(CV_PROFILE.target).not.toMatch(/creative technology|software engineering/i);
  });

  it("exposes only https links", () => {
    const urls = [CV_PROFILE.site, CV_PROFILE.research, ...Object.values(CV_PROFILE.profiles)];
    for (const url of urls) {
      expect(new URL(url).protocol).toBe("https:");
    }
  });

  it("routes contact through the site, not a raw phone or address", () => {
    // The way to reach me is the contact section of this site, and nothing in
    // the model gives a number, dials one or names a street.
    expect(CV_PROFILE.contactPath.startsWith("/")).toBe(true);
    expect(strings.flatMap((text) => findPhoneNumbers(text, { unbroken: true }))).toEqual([]);
    expect(strings.flatMap(findPhoneLinks)).toEqual([]);
    expect(strings.flatMap(findStreetAddresses)).toEqual([]);
  });

  it("opens with a summary", () => {
    expect(CV_PROFILE.summary.length).toBeGreaterThan(40);
  });
});

describe("EXPERIENCE", () => {
  it("has a complete entry for every posting", () => {
    expect(EXPERIENCE.length).toBeGreaterThan(3);
    for (const entry of EXPERIENCE) {
      expect(entry.org.length).toBeGreaterThan(2);
      expect(entry.role.length).toBeGreaterThan(2);
      expect(entry.period).toMatch(/\d{4}/);
      expect(entry.summary.length).toBeGreaterThan(30);
      expect(entry.highlights.length).toBeGreaterThan(0);
      for (const highlight of entry.highlights) {
        expect(highlight.length).toBeGreaterThan(20);
      }
    }
  });

  it("runs newest first, the way a résumé is read", () => {
    const endYears = EXPERIENCE.map((entry) => {
      const years = entry.period.match(/\d{4}/g) ?? [];
      return Number(years[years.length - 1]);
    });
    expect([...endYears].sort((a, b) => b - a)).toEqual(endYears);
  });

  it("carries the World Bank as two engagements with their real titles", () => {
    // Source documents disagreed with the site here: it showed a single
    // 2016–2019 "Consultant" row, which both implied tenure the UCLA M.P.P.
    // occupies and gave the Peru fieldwork the junior of the two titles.
    const worldBank = EXPERIENCE.filter((entry) => entry.org === "World Bank");
    expect(worldBank).toHaveLength(2);
    expect(worldBank.map((entry) => entry.role).sort()).toEqual([
      "Consultant",
      "Policy Analyst",
    ]);
    const timelineRows = CAREER_TIMELINE.filter((entry) => entry.role.includes("World Bank"));
    expect(timelineRows).toHaveLength(2);
  });

  it("never re-states the Rios founding claim", () => {
    // "Founded the firm's data strategy team" overstated it: the work existed
    // ad hoc across engagements and was consolidated into a standing practice.
    // This guards the model; the page copy is guarded by positioning.spec.ts.
    expect(serialized).not.toMatch(/founded/i);
    const rios = EXPERIENCE.find((entry) => entry.org === "Rios Partners");
    expect(rios?.summary).toContain("informal group");
  });

  it("agrees with CAREER_TIMELINE on when each posting ran", () => {
    // Two renderings of the same history sit on /cv, a few hundred pixels
    // apart. A reader who spots them disagreeing stops trusting both.
    for (const entry of EXPERIENCE) {
      const years = entry.period.match(/\d{4}/g) ?? [];
      const start = years[0];
      const row = CAREER_TIMELINE.find(
        (t) => t.role.includes(entry.org.split(" at ")[0].split(",")[0]) && t.years.startsWith(start),
      );
      expect(row, `no timeline row starting ${start} for ${entry.org}`).toBeDefined();
      // The end year too: a merge that corrects one list and not the other
      // (as nearly happened with NORC's dates in December 2026) shows up
      // here, not on the page.
      const end = years[years.length - 1];
      const rowYears = row!.years.match(/\d{4}/g) ?? [];
      expect(rowYears[rowYears.length - 1], `timeline row for ${entry.org} ends in another year`).toBe(end);
    }
  });
});

describe("ENGAGEMENTS", () => {
  const flat = ENGAGEMENTS.flatMap((group) => group.items);

  it("has complete entries under non-empty sectors", () => {
    expect(ENGAGEMENTS.length).toBeGreaterThan(2);
    for (const group of ENGAGEMENTS) {
      expect(group.sector.length).toBeGreaterThan(5);
      expect(group.items.length).toBeGreaterThan(0);
    }
    for (const item of flat) {
      expect(item.client.length).toBeGreaterThan(3);
      expect(item.period).toMatch(/\d{4}/);
      expect(item.work.length).toBeGreaterThan(40);
    }
  });

  it("only claims clients that EXPERIENCE already substantiates", () => {
    // This block is a re-index of work described elsewhere in this file, not a
    // second inventory of it. Anything here that cannot be traced to an
    // EXPERIENCE entry — either as the employer or inside a highlight — is an
    // invented client, which is the exact failure mode this file exists to
    // prevent.
    const experienceText = JSON.stringify(EXPERIENCE);
    const traceable = [
      "World Bank",
      "USAID",
      "Centers for Medicare and Medicaid Services",
      "Robert Wood Johnson Foundation",
      "NSHAP",
    ];
    for (const needle of traceable) {
      expect(experienceText, `${needle} is not in EXPERIENCE`).toContain(needle);
    }
    // Every engagement's client must be one of those, or the employer itself.
    for (const item of flat) {
      const key = item.client.split(" (")[0].replace(" & ", " and ");
      expect(experienceText, `no EXPERIENCE trace for ${item.client}`).toContain(key);
    }
  });

  it("dates every engagement inside its employer's tenure", () => {
    // An engagement is work done while employed somewhere: through `via`, or
    // for the employer itself. Its years cannot start before that employment
    // or run past it.
    const yearsOf = (text: string) => (text.match(/\d{4}/g) ?? []).map(Number);
    for (const item of flat) {
      const employer = item.via ?? item.client;
      const tenures = EXPERIENCE.filter((entry) => entry.org === employer).map((entry) => yearsOf(entry.period));
      expect(tenures.length, `${item.client}: no EXPERIENCE entry for ${employer}`).toBeGreaterThan(0);
      for (const year of yearsOf(item.period)) {
        const inside = tenures.some((t) => year >= Math.min(...t) && year <= Math.max(...t));
        expect(inside, `${item.client} lists ${year}, outside ${employer}'s tenure`).toBe(true);
      }
    }
  });

  it("routes every intermediated engagement through a real employer", () => {
    const employers = new Set(EXPERIENCE.map((entry) => entry.org));
    for (const item of flat) {
      if (!item.via) continue;
      expect(employers.has(item.via), `${item.via} is not an employer`).toBe(true);
    }
  });

  it("keeps the student project out of the commissioned work", () => {
    // The Kyrgyz Republic hospital-financing analysis was a five-person
    // Applied Policy Project for the M.P.P. It is a real line and it stays —
    // under EDUCATION, where a reader can see what it was. Promoting it to a
    // World Bank engagement would read as three years of multilateral
    // evaluation experience that did not happen.
    expect(JSON.stringify(ENGAGEMENTS)).not.toMatch(/kyrgyz/i);
    expect(JSON.stringify(EDUCATION)).toMatch(/Kyrgyz Republic/);
  });
});

describe("METHODS", () => {
  it("states a method and where it was practised", () => {
    expect(METHODS.length).toBeGreaterThan(3);
    for (const method of METHODS) {
      expect(method.label.length).toBeGreaterThan(5);
      // Long enough to carry its evidence rather than being a second set of
      // skill chips. SKILLS already answers "what tools"; this answers "what
      // method, and where did you do it", which is useless as a bare noun.
      expect(method.detail.length).toBeGreaterThan(60);
    }
  });

  it("does not claim a method the rest of the CV never evidences", () => {
    const body = JSON.stringify({ EXPERIENCE, ENGAGEMENTS });
    expect(body).toContain("difference-in-differences");
    expect(body).toMatch(/semiparametric/i);
    expect(body).toMatch(/exam records/);
  });
});
