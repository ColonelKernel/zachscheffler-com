import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  rmdirSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";

import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import { TRANSIT_ATLAS_JSONLD } from "@/app/routeStructuredData";
import { CV_PROFILE } from "@/content/cv";

import {
  ALL_REPORTERS,
  ALL_REPORTERS_MEDIAN,
  ATLAS,
  ATLAS_MODEL,
  DENVER_LIGHT_RAIL_ONLY,
  DENVER_WITH_COMMUTER_RAIL,
  EXTRA_MODES,
  EXTRA_RAIL,
  LARGEST_ROW,
  LARGEST_ROW_PART,
  NTD,
  NTD_MODES,
  OTHER_REPORTERS,
  RECOVERY_FINDING,
  RECOVERY_MEDIAN,
  RECOVERY_POOLED,
  RECOVERY_PROOF,
  RECOVERY_RANKED,
  RECOVERY_ROWS,
  REPRODUCE,
  WIDER_MEDIAN,
  WIDER_RANKED,
  allReportersRank,
  coefficient,
  grouped,
  listed,
  longDate,
  percent,
  rankPhrase,
  recoveryRank,
  recoveryRow,
  recoveryShare,
  widerRank,
  widerShare,
  widerTotals,
} from "./atlasFacts";
// The script only runs its request when executed directly, so importing its
// helpers here makes no network call.
import {
  BASE_YEAR,
  COMPARE_YEAR,
  DATASET,
  SAVED_PULL,
  cell,
  checkTables,
  completeReporters,
  formatPull,
  main,
  median,
  packPull,
  parseExtraRail,
  parseOtherReporters,
  parseRows,
  queryUrl,
  readSavedPull,
  totalsFor,
  unpackPull,
} from "../../scripts/reproduce-rail-recovery.mjs";

/**
 * The atlas numbers, held in one module and checked three ways: the derived
 * figures against the rows; the rows and the atlas constants against saved
 * copies of where they came from; and the sentences elsewhere that quote
 * them. The numbers this site used to print and must not print again are
 * checked in TransitAtlasCaseStudy.test.tsx, on the rendered page as well as
 * in the source.
 *
 * The saved copies are under scripts/data: the federal answer the three
 * tables were summed from, and what the atlas's two scripts print. They are
 * what makes a mistyped figure fail: an expectation rebuilt from the module
 * under test passes whatever the module says. scripts/data/README.md says how
 * each copy is refreshed.
 *
 * No test here touches the network. With ATLAS_REPO set to a local copy of
 * the atlas, the last block recounts the atlas's own files and runs its two
 * scripts again, and what they print has to equal the saved copies.
 */

const ROOT = join(__dirname, "..", "..");
const SRC = join(ROOT, "src");

describe("recovery rows", () => {
  it("holds 24 distinct systems, each tied to one federal agency", () => {
    expect(RECOVERY_ROWS).toHaveLength(24);
    expect(new Set(RECOVERY_ROWS.map((row) => row.slug)).size).toBe(24);
    expect(new Set(RECOVERY_ROWS.map((row) => row.ntdId)).size).toBe(24);
    for (const row of RECOVERY_ROWS) {
      // Five digits as text: "00008" and "00040" lose their zeros as numbers.
      expect(row.ntdId, row.slug).toMatch(/^\d{5}$/);
      expect(row.modes.length, row.slug).toBeGreaterThan(0);
      for (const mode of row.modes) expect(Object.keys(NTD_MODES), row.slug).toContain(mode);
      expect(Number.isInteger(row.upt2019) && row.upt2019 > 0, row.slug).toBe(true);
      expect(Number.isInteger(row.upt2025) && row.upt2025 > 0, row.slug).toBe(true);
    }
  });

  it("derives the median and the ranking from the rows", () => {
    const shares = RECOVERY_ROWS.map(recoveryShare).sort((a, b) => a - b);
    expect(RECOVERY_MEDIAN).toBeCloseTo((shares[11] + shares[12]) / 2, 10);
    expect(percent(RECOVERY_MEDIAN)).toBe("68.6%");

    expect(RECOVERY_RANKED[0].slug).toBe("denver");
    expect(recoveryRank("san-francisco-bart")).toBe(2);
    expect(percent(recoveryShare(recoveryRow("san-francisco-bart")))).toBe("48.5%");
  });

  it("states the finding and the first-screen line, from the data", () => {
    // Written out in full on purpose. If a re-pull moves a figure, this fails
    // and the sentence gets re-read by a person before it changes on the site.
    expect(RECOVERY_FINDING).toBe(
      "In 2025 the 24 systems carried a median 68.6% of their 2019 rail boardings. " +
        "BART carried 48.5% (61.84M against 127.59M); VTA light rail 53.5%, " +
        "Muni light rail and cable cars 68.2%, Sacramento light rail 69.0%.",
    );
    expect(RECOVERY_PROOF).toBe(
      "In National Transit Database figures, 24 US rail systems carried a median 68.6% " +
        "of their 2019 boardings in 2025. BART carried 48.5%.",
    );
  });

  it("prints two counts that divide to the share printed beside them", () => {
    // A reader with a calculator checks the lead number first. Rounded to one
    // decimal the two counts gave 48.4%, beside a printed 48.5%.
    const printed = /carried (\d+\.\d)% \((\d+\.\d+)M against (\d+\.\d+)M\)/.exec(RECOVERY_FINDING);
    expect(printed).not.toBeNull();
    const [, share, compare, base] = printed ?? [];
    expect(percent(Number(compare) / Number(base))).toBe(`${share}%`);
  });

  it("sizes the five-mode rule on Denver", () => {
    expect(DENVER_LIGHT_RAIL_ONLY).toBe("43%");
    expect(DENVER_WITH_COMMUTER_RAIL).toBe("56%");
  });

  it("holds the facts the page's sentence about Denver rests on", () => {
    // "Only Denver is lower, and its row is light rail alone. ... with each
    // agency's commuter rail and streetcar added, Denver is at 56.0% and BART
    // is the lowest of the 24."
    const below = RECOVERY_RANKED.slice(0, recoveryRank("san-francisco-bart") - 1);
    expect(below.map((row) => row.slug)).toEqual(["denver"]);
    expect([...recoveryRow("denver").modes]).toEqual(["LR"]);
    expect(percent(widerShare("denver"))).toBe("56.0%");
    expect(widerRank("san-francisco-bart")).toBe(1);
  });

  it("says what the left-out modes do to the comparison", () => {
    expect(EXTRA_RAIL).toHaveLength(15);
    const slugs = new Set(RECOVERY_ROWS.map((row) => row.slug));
    const pairs = new Set<string>();
    for (const extra of EXTRA_RAIL) {
      expect(slugs.has(extra.slug), extra.slug).toBe(true);
      expect(extra.ntdId, extra.slug).toBe(recoveryRow(extra.slug).ntdId);
      expect(Object.keys(EXTRA_MODES), extra.slug).toContain(extra.mode);
      expect(Number.isInteger(extra.upt2019) && extra.upt2019 >= 0, extra.slug).toBe(true);
      expect(Number.isInteger(extra.upt2025) && extra.upt2025 > 0, extra.slug).toBe(true);
      pairs.add(`${extra.slug} ${extra.mode}`);
    }
    expect(pairs.size).toBe(EXTRA_RAIL.length);

    // A system with nothing left out keeps its share; one with something
    // left out has both years' totals grow.
    expect(widerShare("san-francisco-bart")).toBe(recoveryShare(recoveryRow("san-francisco-bart")));
    expect(widerTotals("philadelphia").upt2019).toBe(91253676 + 35114104 + 24898413);

    expect(percent(WIDER_MEDIAN)).toBe("68.4%");
    expect(WIDER_RANKED.slice(0, 5).map((row) => row.slug)).toEqual([
      "san-francisco-bart",
      "atlanta",
      "minneapolis",
      "san-jose",
      "denver",
    ]);
  });

  it("places the 24 among every agency that meets the same rule", () => {
    expect(OTHER_REPORTERS).toHaveLength(15);
    const inTable = new Set(RECOVERY_ROWS.map((row) => row.ntdId));
    for (const other of OTHER_REPORTERS) {
      expect(other.ntdId, other.agency).toMatch(/^\d{5}$/);
      expect(inTable.has(other.ntdId), other.agency).toBe(false);
      for (const mode of other.modes) expect(Object.keys(NTD_MODES), other.agency).toContain(mode);
      expect(Number.isInteger(other.upt2019) && other.upt2019 > 0, other.agency).toBe(true);
      expect(Number.isInteger(other.upt2025) && other.upt2025 > 0, other.agency).toBe(true);
    }
    expect(new Set(OTHER_REPORTERS.map((other) => other.ntdId)).size).toBe(15);

    expect(ALL_REPORTERS).toHaveLength(39);
    expect(ALL_REPORTERS.filter((reporter) => reporter.inTable)).toHaveLength(24);
    expect(percent(ALL_REPORTERS_MEDIAN)).toBe("70.3%");
    expect(allReportersRank(recoveryRow("san-francisco-bart").ntdId)).toBe(4);
    // The sentence in the Limits, as it prints.
    expect(
      listed(ALL_REPORTERS.slice(0, 3).map((reporter) => `${reporter.name} (${percent(reporter.share)})`)),
    ).toBe(
      "Jacksonville Transportation Authority (32.8%), Pittsburgh Regional Transit (41.8%) and Denver RTD (43.0%)",
    );
  });

  it("says how much of the pooled figure is one system", () => {
    // "Taken as one, the 24 carried 79.7% of their 2019 boardings, but New
    // York City is 65.8% of that 2019 total."
    expect(percent(RECOVERY_POOLED)).toBe("79.7%");
    expect(LARGEST_ROW.slug).toBe("new-york");
    expect(percent(LARGEST_ROW_PART)).toBe("65.8%");
    expect(percent(recoveryShare(LARGEST_ROW))).toBe("85.0%");
  });

  it("names the two systems above 100%, which the Limits line is written about", () => {
    // The case page says Seattle and San Diego are above 100% and that both
    // opened extensions after 2019. If a re-pull changes this list, that
    // sentence has to be re-read by a person.
    const above = RECOVERY_RANKED.filter((row) => recoveryShare(row) > 1).map((row) => row.slug);
    expect(above).toEqual(["san-diego", "seattle"]);
  });

  it("formats dates, ranks and coefficients the way the page prints them", () => {
    expect(longDate("2026-11-27")).toBe("27 November 2026");
    expect(longDate(ATLAS.commitDate)).toBe("26 September 2026");
    expect(rankPhrase(1)).toBe("the lowest");
    expect(rankPhrase(2)).toBe("the second-lowest");
    expect(rankPhrase(4)).toBe("the fourth-lowest");
    expect(rankPhrase(7)).toBe("number 7 from the bottom");
    expect(listed([])).toBe("");
    expect(listed(["a"])).toBe("a");
    expect(listed(["a", "b"])).toBe("a and b");
    expect(listed(["a", "b", "c"])).toBe("a, b and c");
    // Three decimals, as the atlas's script prints them, with a true minus sign.
    expect(coefficient(ATLAS_MODEL.boardingsWithAsia)).toBe("+1.048");
    expect(coefficient(ATLAS_MODEL.boardingsWithoutAsia)).toBe("\u22121.015");
    expect(coefficient(ATLAS_MODEL.populationElasticity)).toBe("+0.376");
  });

  it("records where and when the figures came from", () => {
    expect(NTD.datasetId).toBe("8bui-9xvu");
    expect(NTD.url).toContain(NTD.datasetId);
    // The publisher's own title for the dataset, which says it is the
    // adjusted release.
    expect(NTD.title).toBe("Complete Monthly Ridership (with Adjustments and Estimates)");
    expect(NTD.publisher).toBe("Federal Transit Administration");
    expect(NTD.retrieved).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(NTD.compareYear).toBeGreaterThan(NTD.baseYear);
  });

  it("names the modes as the federal dataset does", () => {
    expect(NTD_MODES).toEqual({
      HR: "heavy rail",
      LR: "light rail",
      MG: "monorail/automated guideway",
      YR: "hybrid rail",
      CC: "cable car",
    });
    expect(EXTRA_MODES).toEqual({ CR: "commuter rail", SR: "streetcar" });
  });
});

/**
 * The three federal tables, figure by figure, against the answer the federal
 * site gave on the retrieval date. The checks are the script's own, run on
 * the tables as the page imports them.
 */
describe("the saved federal pull", () => {
  const saved = readSavedPull();
  const records = saved.records;
  const fiveModes = Object.keys(NTD_MODES);
  const extraModes = Object.keys(EXTRA_MODES);
  const years = [NTD.baseYear, NTD.compareYear];
  /** One agency's boardings on one mode, as [base year, compare year]. */
  const boardings = (ntdId: string, mode: string) => years.map((year) => cell(records, ntdId, mode, year).sum);

  it("is the pull the page names and dates", () => {
    expect(saved.datasetId).toBe(NTD.datasetId);
    expect(saved.host).toBe(NTD.host);
    expect(saved.retrieved).toBe(NTD.retrieved);
    expect(saved.years).toEqual(years);
    expect(saved.modes).toEqual([...fiveModes, ...extraModes].sort());
    // The script asks the same dataset for the same years, and the file
    // holds the answer to the request the script makes.
    expect(DATASET).toEqual({ host: NTD.host, id: NTD.datasetId });
    expect([BASE_YEAR, COMPARE_YEAR]).toEqual(years);
    expect(saved.query).toBe(queryUrl(saved.modes));
  });

  it("is where the page's link says it is", () => {
    for (const path of [REPRODUCE.script, REPRODUCE.savedPull]) expect(existsSync(join(ROOT, path)), path).toBe(true);
    expect(REPRODUCE.command).toBe(`node ${REPRODUCE.script}`);
    expect(SAVED_PULL).toBe(REPRODUCE.savedPull);
    // The two links are one address with a different file on the end.
    expect(REPRODUCE.url.endsWith(`/${REPRODUCE.script}`)).toBe(true);
    expect(REPRODUCE.savedPullUrl).toBe(REPRODUCE.url.replace(REPRODUCE.script, REPRODUCE.savedPull));
  });

  it("is written the way the script writes it, one record to a line", () => {
    const text = readFileSync(join(ROOT, REPRODUCE.savedPull), "utf8");
    expect(formatPull(packPull(records, saved))).toBe(text);
    expect(text.split("\n").filter((line) => line.startsWith("    [")).length).toBe(records.length);
    // Five digits as text, so the zeros at the front of "00008" survive.
    for (const id of Object.keys(saved.agencies)) expect(id).toMatch(/^\d{5}$/);
    expect(records.length).toBeGreaterThan(2000);
    expect(text).not.toMatch(/\/Users\/|\/Volumes\/|\/private\/|\/tmp\//);
  });

  it("has boardings for each of the 24 systems in all twelve months of both years, and gives its two totals", () => {
    for (const row of RECOVERY_ROWS) {
      expect(totalsFor(row, records), row.slug).toEqual({
        [NTD.baseYear]: { sum: row.upt2019, months: 12 },
        [NTD.compareYear]: { sum: row.upt2025, months: 12 },
      });
    }
  });

  it("shows no system in the table reporting one of the five modes that its row leaves out", () => {
    for (const row of RECOVERY_ROWS) {
      const summed: readonly string[] = row.modes;
      for (const mode of fiveModes.filter((candidate) => !summed.includes(candidate))) {
        for (const year of years) {
          expect(cell(records, row.ntdId, mode, year), `${row.slug} ${mode} ${year}`).toEqual({ sum: 0, months: 0 });
        }
      }
    }
  });

  it("finds the 24 and the 15 others meeting the rule, and nobody else, with the same names, modes and totals", () => {
    const listed = [...RECOVERY_ROWS, ...OTHER_REPORTERS].map((row) => ({
      ntdId: row.ntdId,
      agency: row.agency,
      modes: [...row.modes].sort(),
      upt2019: row.upt2019,
      upt2025: row.upt2025,
    }));
    const byId = (a: { ntdId: string }, b: { ntdId: string }) => (a.ntdId < b.ntdId ? -1 : 1);
    const complete: typeof listed = completeReporters(records, fiveModes);
    expect([...complete].sort(byId)).toEqual(listed.sort(byId));
  });

  it("gives every commuter rail and streetcar total, and shows none that the table of them lacks", () => {
    for (const extra of EXTRA_RAIL) {
      expect(boardings(extra.ntdId, extra.mode), `${extra.slug} ${extra.mode}`).toEqual([extra.upt2019, extra.upt2025]);
    }
    for (const row of RECOVERY_ROWS) {
      for (const mode of extraModes) {
        if (EXTRA_RAIL.some((extra) => extra.slug === row.slug && extra.mode === mode)) continue;
        expect(boardings(row.ntdId, mode), `${row.slug} ${mode}`).toEqual([0, 0]);
      }
    }
  });
});

describe("the reproduce script", () => {
  const source = readFileSync(join(SRC, "content", "atlasFacts.ts"), "utf8");

  it("reads all three tables out of the facts module", () => {
    expect(parseRows(source)).toEqual(
      RECOVERY_ROWS.map((row) => ({
        slug: row.slug,
        city: row.city,
        ntdId: row.ntdId,
        modes: [...row.modes],
        upt2019: row.upt2019,
        upt2025: row.upt2025,
      })),
    );
    expect(parseOtherReporters(source)).toEqual(
      OTHER_REPORTERS.map((row) => ({ ...row, modes: [...row.modes] })),
    );
    expect(parseExtraRail(source)).toEqual(EXTRA_RAIL.map((row) => ({ ...row })));
  });

  /** Twelve months of one agency's boardings on one mode, as the dataset returns them. */
  const year = (ntdId: string, mode: string, y: number, monthly: number[]) =>
    monthly.map((upt, index) => ({ ntd_id: ntdId, agency: `Agency ${ntdId}`, mode, y: String(y), m: String(index + 1), upt: String(upt) }));
  const flat = (upt: number) => Array.from({ length: 12 }, () => upt);

  it("counts a month only when it has boardings", () => {
    const records = [...year("00001", "LR", 2019, [5, 0, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5])];
    expect(cell(records, "00001", "LR", 2019)).toEqual({ sum: 55, months: 11 });
    expect(cell(records, "00001", "LR", 2025)).toEqual({ sum: 0, months: 0 });
  });

  it("adds a system's modes together and reports its thinnest year", () => {
    const records = [
      ...year("00001", "HR", 2019, flat(10)),
      ...year("00001", "HR", 2025, flat(6)),
      ...year("00001", "LR", 2019, flat(1)),
      ...year("00001", "LR", 2025, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0]),
    ];
    expect(totalsFor({ ntdId: "00001", modes: ["HR", "LR"] }, records)).toEqual({
      2019: { sum: 132, months: 12 },
      2025: { sum: 83, months: 11 },
    });
  });

  it("applies the table's rule to every reporter, and drops the ones that miss a month", () => {
    const records = [
      // Complete on its one mode.
      ...year("00001", "LR", 2019, flat(10)),
      ...year("00001", "LR", 2025, flat(5)),
      // Complete on one mode, a month short on another: out.
      ...year("00002", "HR", 2019, flat(10)),
      ...year("00002", "HR", 2025, flat(10)),
      ...year("00002", "MG", 2019, flat(1)),
      ...year("00002", "MG", 2025, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0]),
      // Opened after the base year: out.
      ...year("00003", "HR", 2025, flat(10)),
      // A mode outside the rule is ignored, not counted against the agency.
      ...year("00001", "CR", 2025, flat(100)),
    ];
    expect(completeReporters(records, ["HR", "LR", "MG"])).toEqual([
      { ntdId: "00001", agency: "Agency 00001", modes: ["LR"], upt2019: 120, upt2025: 60 },
    ]);
    expect(median([0.5, 0.7, 0.9])).toBe(0.7);
    expect(median([0.5, 0.7])).toBeCloseTo(0.6, 10);
  });

  /** The facts module cut down to one system, in the shapes the script reads. */
  const ONE_SYSTEM = [
    "export const RECOVERY_ROWS = [",
    '  { slug: "one", city: "One", operator: "One Transit", agency: "Agency 00001", ntdId: "00001", modes: ["LR"], upt2019: 120, upt2025: 60 },',
    "];",
    "export const OTHER_REPORTERS = [",
    "];",
    "export const EXTRA_RAIL = [",
    "];",
  ].join("\n");

  it("counts a month whose record carries no value as a month without boardings", () => {
    const whole = [...year("00001", "LR", 2019, flat(10)), ...year("00001", "LR", 2025, flat(5))];
    expect(checkTables(ONE_SYSTEM, whole)).toMatchObject({ notes: [], broken: false });

    // July of the second year with no value, both ways a record can say so:
    // the dataset leaves `upt` out, and a parsed file can hold a null.
    const leftOut = whole.map(({ upt, ...rest }) => (rest.y === "2025" && rest.m === "7" ? rest : { ...rest, upt }));
    const asNull = whole.map((record) => (record.y === "2025" && record.m === "7" ? { ...record, upt: null } : record));
    expect(leftOut.filter((record) => !("upt" in record))).toHaveLength(1);

    for (const records of [leftOut, asNull]) {
      expect(cell(records, "00001", "LR", 2025)).toEqual({ sum: 55, months: 11 });
      expect(totalsFor({ ntdId: "00001", modes: ["LR"] }, records)[2025]).toEqual({ sum: 55, months: 11 });
      // Eleven months is not every month: the agency no longer meets the rule,
      // and the script calls the comparison broken, which is its exit code 1.
      expect(completeReporters(records, ["LR"])).toEqual([]);
      const checked = checkTables(ONE_SYSTEM, records);
      expect(checked.notes).toContain("one: boardings in 12 months of 2019 and 11 of 2025");
      expect(checked.broken).toBe(true);
    }
  });

  it("saves an answer in a form that reads back as the same records", () => {
    const answer = [
      ...year("10003", "HR", 2025, flat(7)),
      // As the dataset can give them: out of order, a stray space after a
      // name, and a month with no value.
      { ntd_id: "00008", agency: "Agency 00008 ", mode: "LR", y: "2019", m: "2", upt: "40" },
      { ntd_id: "00008", agency: "Agency 00008 ", mode: "LR", y: "2019", m: "1" },
    ];
    const pull = packPull(answer, { modes: ["LR", "HR"], retrieved: "2026-01-02" });
    expect(pull.records.slice(0, 2)).toEqual([
      ["00008", "LR", 2019, 1, null],
      ["00008", "LR", 2019, 2, 40],
    ]);
    expect(pull.agencies).toEqual({ "00008": "Agency 00008", "10003": "Agency 10003" });
    expect(pull.modes).toEqual(["HR", "LR"]);
    expect(pull.query).toBe(queryUrl(["HR", "LR"]));

    const text = formatPull(pull);
    expect(JSON.parse(text)).toEqual(pull);
    // Agencies in id order in the file, zeros first.
    expect(text.indexOf('"00008": ')).toBeLessThan(text.indexOf('"10003": '));
    expect(unpackPull(JSON.parse(text))).toEqual([
      { ntd_id: "00008", agency: "Agency 00008", mode: "LR", y: "2019", m: "1" },
      { ntd_id: "00008", agency: "Agency 00008", mode: "LR", y: "2019", m: "2", upt: "40" },
      ...year("10003", "HR", 2025, flat(7)),
    ]);
  });

  it("refuses to save an answer its form cannot hold exactly", () => {
    const one = { ntd_id: "00008", agency: "Agency 00008", mode: "LR", y: "2019", m: "1", upt: "40" };
    const packing = (records: object[]) => () => packPull(records, { modes: ["LR"], retrieved: "2026-01-02" });
    expect(packing([one])).not.toThrow();
    // An id that has lost its zeros, one id under two names, one month twice,
    // and a value that is not a number.
    expect(packing([{ ...one, ntd_id: "8" }])).toThrow("not five digits");
    expect(packing([one, { ...one, m: "2", agency: "Another name" }])).toThrow("two names");
    expect(packing([one, { ...one }])).toThrow("two records");
    expect(packing([{ ...one, upt: "about forty" }])).toThrow("cannot hold");
  });

  /** Runs the script in this process. Returns what it printed and its exit code. */
  async function run(args: string[], options?: { savedPath: string }) {
    const out: string[] = [];
    const err: string[] = [];
    const log = vi.spyOn(console, "log").mockImplementation((text) => void out.push(String(text)));
    const error = vi.spyOn(console, "error").mockImplementation((text) => void err.push(String(text)));
    try {
      const code: number = await main(args, options);
      return { code, out: out.join("\n"), err: err.join("\n") };
    } finally {
      log.mockRestore();
      error.mockRestore();
    }
  }

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  /** A fetch that fails the test if the script calls it. */
  const noRequest = () =>
    vi.fn((_url: string) => {
      throw new Error("this test allows no request");
    });

  /** The federal site, answering with these records. */
  const answering = (records: object[], lastModified: string | null = null) =>
    vi.fn(async (_url: string) => ({
      ok: true,
      status: 200,
      json: async () => records,
      headers: { get: (name: string) => (name === "last-modified" ? lastModified : null) },
    }));

  /** Runs `body` with a new temporary folder, and removes the folder after. */
  async function inTempDir(body: (dir: string) => Promise<void>) {
    const dir = mkdtempSync(join(tmpdir(), "saved-pull-"));
    try {
      await body(dir);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  type DatasetRecord = { ntd_id: string; mode: string; y: string; m: string; upt?: string };

  /** Picks out the record of one system's mode in one month. */
  const isMonth = (slug: string, mode: string, year: number, month: number) => (record: DatasetRecord) =>
    record.ntd_id === recoveryRow(slug).ntdId && record.mode === mode && record.y === String(year) && record.m === String(month);

  /** The records with that one month moved by `by` trips. */
  function revised(records: DatasetRecord[], month: (record: DatasetRecord) => boolean, by: number): DatasetRecord[] {
    expect(records.filter(month)).toHaveLength(1);
    return records.map((record) => (month(record) ? { ...record, upt: String(Number(record.upt) + by) } : record));
  }

  it("checks the page against the saved pull, to the trip, without touching the network", async () => {
    const asked = noRequest();
    vi.stubGlobal("fetch", asked);

    const { code, out, err } = await run([REPRODUCE.savedOption]);
    const said = err.split("\n");
    expect(said[said.length - 1]).toBe("Every total matches the figures on the site.");
    expect(code).toBe(0);
    expect(err).toContain(`the saved pull of ${NTD.retrieved} (${REPRODUCE.savedPull}). No request made.`);
    // One line for each system under the heading line, none marked as differing.
    const lines = out.split("\n");
    expect(lines).toHaveLength(RECOVERY_ROWS.length + 1);
    for (const line of lines.slice(1)) expect(line.endsWith(",no"), line).toBe(true);
    expect(asked).not.toHaveBeenCalled();

    // Without the option the script does ask, so the stub is in its way.
    await expect(run([])).rejects.toThrow("this test allows no request");
    expect(asked).toHaveBeenCalledTimes(1);
  });

  it("fails under --saved when one total differs from the saved pull by one trip", async () => {
    // The saved pull is never revised, so a difference from it can only be a
    // figure on the page typed wrong. Asked live, the same difference can be
    // a revision: it is reported and the run passes.
    const pull = readSavedPull();
    const bart = recoveryRow("san-francisco-bart");
    const records = revised(pull.records, isMonth(bart.slug, "HR", NTD.baseYear, 1), 1);
    const note = `${bart.slug}: differs from the site (${NTD.baseYear} +1)`;

    await inTempDir(async (dir) => {
      const savedPath = join(dir, "pull.json");
      writeFileSync(savedPath, formatPull(packPull(records, pull)));
      vi.stubGlobal("fetch", noRequest());
      const saved = await run([REPRODUCE.savedOption], { savedPath });
      expect(saved.err.split("\n")).toContain(note);
      expect(saved.code).toBe(1);
    });

    vi.stubGlobal("fetch", answering(records));
    const live = await run([]);
    expect(live.err.split("\n")).toContain(note);
    expect(live.code).toBe(0);
  });

  it("takes one option at a time, and no option it does not know", async () => {
    await expect(run([REPRODUCE.savedOption, "--save"])).rejects.toThrow("Usage:");
    await expect(run(["--offline"])).rejects.toThrow("Usage:");
  });

  it("refuses a saved pull that is not in the form it writes", async () => {
    await inTempDir(async (dir) => {
      const savedPath = join(dir, "pull.json");
      await expect(run([REPRODUCE.savedOption], { savedPath })).rejects.toThrow("No saved pull");
      const { columns: _columns, ...rest } = JSON.parse(readFileSync(join(ROOT, REPRODUCE.savedPull), "utf8"));
      writeFileSync(savedPath, JSON.stringify(rest));
      await expect(run([REPRODUCE.savedOption], { savedPath })).rejects.toThrow("not in the form");
    });
  });

  it("refuses a saved pull that answers a different request from the one the page needs", async () => {
    // A pull made when the tables needed only the five modes: it holds no
    // commuter rail or streetcar, so it cannot check the side table of them.
    const pull = readSavedPull();
    const fiveModes = Object.keys(NTD_MODES);
    const narrower = packPull(
      pull.records.filter((record: DatasetRecord) => fiveModes.includes(record.mode)),
      { ...pull, modes: fiveModes },
    );
    expect(narrower.query).not.toBe(pull.query);
    vi.stubGlobal("fetch", noRequest());
    await inTempDir(async (dir) => {
      const savedPath = join(dir, "pull.json");
      writeFileSync(savedPath, formatPull(narrower));
      await expect(run([REPRODUCE.savedOption], { savedPath })).rejects.toThrow("answers a different request");
    });
  });

  it("asks once and saves the answer it gets, in the form of the file in this repository", async () => {
    const pull = readSavedPull();
    const repository = readFileSync(join(ROOT, REPRODUCE.savedPull), "utf8");
    // The federal site, answering with the records the saved pull holds, in
    // another order, with one month revised by one trip.
    const bart = recoveryRow("san-francisco-bart");
    const month = isMonth(bart.slug, "HR", NTD.compareYear, 12);
    const asked = answering(revised([...pull.records].reverse(), month, 1), pull.lastModified);
    vi.stubGlobal("fetch", asked);
    // Late in the evening of the day of the pull. The date saved is the one
    // on the clock where the script runs, which is the day the page states.
    const [y, m, d] = pull.retrieved.split("-").map(Number);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(y, m - 1, d, 23, 30));

    await inTempDir(async (dir) => {
      const savedPath = join(dir, "data", "pull.json");
      const { code, err } = await run(["--save"], { savedPath });
      expect(asked).toHaveBeenCalledTimes(1);
      expect(asked).toHaveBeenCalledWith(pull.query);
      // The file written is this repository's with that one line changed.
      const before = Number(pull.records.find(month).upt);
      const line = (upt: number) => `    ${JSON.stringify([bart.ntdId, "HR", NTD.compareYear, 12, upt])},`;
      expect(repository).toContain(line(before));
      expect(readFileSync(savedPath, "utf8")).toBe(repository.replace(line(before), line(before + 1)));
      // A revision is reported, and is not a failure.
      expect(err.split("\n")).toContain(`${bart.slug}: differs from the site (${NTD.compareYear} +1)`);
      expect(err).toContain(`saved to ${REPRODUCE.savedPull}.`);
      expect(code).toBe(0);
    });
  });

  it("leaves the saved pull as it was when the answer is empty or breaks the comparison", async () => {
    const pull = readSavedPull();
    const bart = recoveryRow("san-francisco-bart");
    // July of the second year gone from one system in the table.
    const gap = pull.records.filter((record: DatasetRecord) => !isMonth(bart.slug, "HR", NTD.compareYear, 7)(record));
    expect(gap).toHaveLength(pull.records.length - 1);

    await inTempDir(async (dir) => {
      const savedPath = join(dir, "pull.json");
      writeFileSync(savedPath, "the pull saved before");

      vi.stubGlobal("fetch", answering([]));
      const empty = await run(["--save"], { savedPath });
      expect(empty.err).toContain(`The answer has no records, so ${REPRODUCE.savedPull} is left as it was.`);
      expect(empty.code).toBe(1);
      expect(readFileSync(savedPath, "utf8")).toBe("the pull saved before");

      vi.stubGlobal("fetch", answering(gap));
      const broken = await run(["--save"], { savedPath });
      expect(broken.err.split("\n")).toContain(`${bart.slug}: boardings in 12 months of ${NTD.baseYear} and 11 of ${NTD.compareYear}`);
      expect(broken.err).toContain(`The comparison no longer holds, so ${REPRODUCE.savedPull} is left as it was.`);
      expect(broken.code).toBe(1);
      expect(readFileSync(savedPath, "utf8")).toBe("the pull saved before");
    });
  });

  /** A preload that makes any request the script tries throw. */
  const NO_REQUESTS = "data:text/javascript,globalThis.fetch=()=>{throw new Error('this test allows no request')}";

  /** Starts the script in its own Node process, from the top of this repository. */
  const start = (script: string, ...args: string[]) =>
    spawnSync(process.execPath, ["--import", NO_REQUESTS, script, ...args], {
      cwd: ROOT,
      encoding: "utf8",
      timeout: 60_000,
    });

  /** The last line the script wrote to stderr. */
  const lastLine = (stderr: string) => stderr.trim().split("\n").pop();

  it("prints that every total matches and exits 0 when run as the page says, with --saved", () => {
    // The command the page prints, with the option the page names.
    const [program, script] = REPRODUCE.command.split(" ");
    expect(program).toBe("node");
    const run = start(script, REPRODUCE.savedOption);
    expect(lastLine(run.stderr)).toBe("Every total matches the figures on the site.");
    expect(run.status).toBe(0);
    expect(run.stdout.trim().split("\n")).toHaveLength(RECOVERY_ROWS.length + 1);
  });

  it("runs when it is started through a linked folder", () => {
    // /tmp on a Mac is a link. Node knows the script by its real address and
    // the command line by the path as typed, and the script has to see that
    // the two are one file. When it does not, it does nothing and exits 0.
    const dir = mkdtempSync(join(tmpdir(), "linked-site-"));
    const link = join(dir, "site");
    symlinkSync(ROOT, link);
    try {
      const run = start(join(link, REPRODUCE.script), REPRODUCE.savedOption);
      expect(lastLine(run.stderr)).toBe("Every total matches the figures on the site.");
      expect(run.status).toBe(0);
      expect(run.stdout.trim().split("\n")).toHaveLength(RECOVERY_ROWS.length + 1);

      // Started the same way without the option, it reaches for the network
      // and the preload stops it: so the run above made no request.
      const live = start(join(link, REPRODUCE.script));
      expect(live.stderr).toContain("this test allows no request");
      expect(live.status).toBe(1);
    } finally {
      // The link, then the empty folder. Nothing here follows the link.
      unlinkSync(link);
      rmdirSync(dir);
    }
  });

  it("does nothing when another program imports it, even with a first argument that names no file", () => {
    // `node -e` hands its first argument on as the path Node was started
    // with. A path that does not resolve must leave the import quiet, not
    // stop it with an error.
    expect(existsSync(join(ROOT, "no-such-file"))).toBe(false);
    const url = pathToFileURL(join(ROOT, REPRODUCE.script)).href;
    const imported = spawnSync(
      process.execPath,
      ["--import", NO_REQUESTS, "--input-type=module", "-e", `await import(${JSON.stringify(url)})`, "no-such-file"],
      { cwd: ROOT, encoding: "utf8", timeout: 60_000 },
    );
    expect(imported.stderr).toBe("");
    expect(imported.stdout).toBe("");
    expect(imported.status).toBe(0);
  });
});

/** What the atlas's two scripts printed at the pinned commit, saved in a folder named for it. */
const ATLAS_OUTPUT = join(ROOT, "scripts", "data", `atlas-${ATLAS.commit}`);

/** The saved output of one of the atlas's scripts, by its path in the atlas. */
const savedOutput = (script: string) => readFileSync(join(ATLAS_OUTPUT, `${basename(script, ".py")}.txt`), "utf8");

/** The text of one rung of the model's printed ladder, from its letter to the next rung. */
function rung(output: string, letter: string): string {
  const start = output.indexOf(`\n${letter}. `);
  if (start === -1) throw new Error(`no rung ${letter} in the model's output`);
  const rest = output.slice(start + 1);
  const end = rest.search(/\n\n[A-Z]\. |\n=====/);
  return end === -1 ? rest : rest.slice(0, end);
}

/** One term of one rung: its coefficient and p-value, as printed. */
function term(block: string, name: string): { coefficient: number; p: number } {
  const match = new RegExp(`^\\s+${name}\\s+([+-]\\d+\\.\\d+)\\s+se\\s+[\\d.]+\\s+p=([\\d.]+)`, "m").exec(block);
  if (!match) throw new Error(`no term ${name} in:\n${block}`);
  return { coefficient: Number(match[1]), p: Number(match[2]) };
}

/**
 * The names of the terms one rung prints, in order. The script prints a
 * region term only when it is significant, so those come and go.
 */
const termsOf = (block: string): string[] =>
  [...block.matchAll(/^ {5}(\S.*?)\s+[+-]\d+\.\d+\s+se\s/gm)].map((match) => match[1]);

/** "n=196  adj R2=0.676" at the head of a rung. */
function fit(block: string): { n: number; adjustedR2: number } {
  const match = /n=(\d+)\s+adj R2=([\d.]+)/.exec(block);
  if (!match) throw new Error(`no fit line in:\n${block}`);
  return { n: Number(match[1]), adjustedR2: Number(match[2]) };
}

/** One line of the comparability check's coverage table, "187/196", as [187, 196]. */
function coverage(output: string, label: string): [number, number] {
  const match = new RegExp(`^\\s+${label}\\s+(\\d+)/(\\d+)`, "m").exec(output);
  if (!match) throw new Error(`no line "${label}" in the comparability output`);
  return [Number(match[1]), Number(match[2])];
}

/**
 * The atlas constants against what the atlas's own scripts print, as saved in
 * this repository. The opt-in block at the end runs the scripts again and
 * holds their output to the same files.
 */
describe("what the atlas's two scripts print", () => {
  const model = savedOutput(ATLAS.modelScript);
  const comparability = savedOutput(ATLAS.comparabilityScript);

  it("is saved for the commit the page names, with nothing from this machine in it", () => {
    expect(readdirSync(ATLAS_OUTPUT).sort()).toEqual(
      [ATLAS.comparabilityScript, ATLAS.modelScript].map((script) => `${basename(script, ".py")}.txt`).sort(),
    );
    for (const output of [model, comparability]) {
      expect(output).not.toMatch(/\/Users\/|\/Volumes\/|\/private\/|\/tmp\//);
    }
  });

  it("gives every model figure the page quotes", () => {
    const [D, E, F, G] = ["D", "E", "F", "G"].map((letter) => rung(model, letter));
    const means = /^ALL\s+(\d+) \[\d+\]\s+(\d+) \[\d+\]\s+(\d+) \[\d+\]/m.exec(model);
    const countries = /(\d+) of (\d+) countries use exactly one convention/.exec(model);
    expect(means).not.toBeNull();
    expect(countries).not.toBeNull();
    const [, journeys, entries, boardings] = (means ?? []).map(Number);
    const [, onOneConvention, inAll] = (countries ?? []).map(Number);

    // The two density p-values are not printed by any run; they are below.
    const { firstDensityP: _first, densityPAfterClustering: _after, ...printed } = ATLAS_MODEL;
    expect(printed).toEqual({
      n: fit(F).n,
      adjustedR2: fit(F).adjustedR2,
      populationElasticity: term(F, "log_pop").coefficient,
      ageElasticity: term(F, "log_age").coefficient,
      ageElasticityBeforeStations: term(D, "log_age").coefficient,
      boardingsWithAsia: term(D, "is_boarding").coefficient,
      boardingsWithoutAsia: term(E, "is_boarding").coefficient,
      tripsPerCapita: { journeys, entries, boardings },
      countriesOnOneConvention: onOneConvention,
      countries: inAll,
      comparable: {
        n: fit(G).n,
        adjustedR2: fit(G).adjustedR2,
        populationElasticity: term(G, "log_pop").coefficient,
        // The page gives these to three places.
        populationP: Number(term(G, "log_pop").p.toFixed(3)),
        ageElasticity: term(G, "log_age").coefficient,
        ageP: Number(term(G, "log_age").p.toFixed(3)),
      },
    });
    // The refit is on the systems that pass all four checks of the other script.
    expect(fit(G).n).toBe(coverage(comparability, "all four hold")[0]);
  });

  it("marks the specification the page reports, and holds fixed what the page says it holds", () => {
    const F = rung(model, "F");
    expect(F.split("\n")[0]).toContain("<- the specification to defend");
    // "holding stations, mode, region, counting convention and gasoline price fixed"
    for (const control of ["log_stations", "gas_price", "is_boarding", "mode_metro"]) {
      expect(termsOf(F), control).toContain(control);
    }
    expect(F).toMatch(/^ {5}reg_/m);
  });

  it("adds station count and mode together, between the two rungs the page compares", () => {
    // The page: adding station count and mode as controls took the network-age
    // coefficient from rung D's figure to rung F's. Region terms are left out,
    // because the script prints them only when they are significant.
    const shown = (letter: string) => termsOf(rung(model, letter)).filter((name) => !name.startsWith("reg_"));
    const added = shown("F").filter((name) => !shown("D").includes(name));
    expect(added.filter((name) => !name.startsWith("mode_"))).toEqual(["log_stations"]);
    expect(added.filter((name) => name.startsWith("mode_")).length).toBeGreaterThan(0);
    expect(shown("D").filter((name) => !shown("F").includes(name))).toEqual([]);
    // No rung has one of the two without the other, so neither can be credited alone.
    for (const letter of "ABCDEFGH") {
      const names = shown(letter);
      expect(names.includes("log_stations"), letter).toBe(names.some((name) => name.startsWith("mode_")));
    }
  });

  it("takes the two density p-values from the script's notes, which no run prints", () => {
    // Density is no longer one of the model's terms. The opt-in block finds
    // both values in the script's notes.
    expect(ATLAS_MODEL.firstDensityP).toBe(0.0001);
    expect(ATLAS_MODEL.densityPAfterClustering).toBe(0.07);
    expect(model).not.toMatch(/density/i);
  });

  it("gives every count the comparability check prints", () => {
    const head = /^(\d+) systems; (\d+) carry an annual ridership figure$/m.exec(comparability);
    expect(head).not.toBeNull();
    const [, systems, withFigure] = (head ?? []).map(Number);
    /** A coverage line's count, after checking that it is out of the systems with a figure. */
    const outOfAll = (label: string) => {
      const [count, total] = coverage(comparability, label);
      expect(total, label).toBe(withFigure);
      return count;
    };
    expect({
      systems: ATLAS.systems,
      withAnnualFigure: ATLAS.withAnnualFigure,
      conventionRecorded: ATLAS.conventionRecorded,
      modeScopeGraded: ATLAS.modeScopeGraded,
      comparableForRatios: ATLAS.comparableForRatios,
    }).toEqual({
      systems,
      withAnnualFigure: withFigure,
      conventionRecorded: outOfAll("counting convention recorded"),
      modeScopeGraded: outOfAll("numerator mode scope established"),
      comparableForRatios: outOfAll("all four hold"),
    });
  });
});

describe("sentences that quote the atlas", () => {
  // cv.ts and routeMeta.ts are loaded by the build plugins and cannot import
  // the facts module, so they hold literals. These hold the literals to it.

  /**
   * Every whole number printed just before `words`. A whole number, so that
   * "1201 rail systems" does not pass for 201 the way a substring would.
   */
  const countsBefore = (text: string, words: string): string[] =>
    [...text.matchAll(new RegExp(`[\\d,]+(?= ${words})`, "g"))].map((match) => match[0]);

  it("the CV summary uses the current counts", () => {
    expect(countsBefore(CV_PROFILE.summary, "rail systems")).toEqual([grouped(ATLAS.systems)]);
    expect(countsBefore(CV_PROFILE.summary, "stations")).toEqual([grouped(ATLAS.stations)]);
  });

  it("the atlas route description uses the current counts", () => {
    const description = ROUTE_META.transitAtlas.description;
    expect(countsBefore(description, "metro")).toEqual([grouped(ATLAS.systems)]);
    expect(countsBefore(description, "US systems")).toEqual([grouped(RECOVERY_ROWS.length)]);
    expect(description).toContain(`${NTD.compareYear} against ${NTD.baseYear}`);
  });

  it("the atlas structured data names the same comparison", () => {
    expect(countsBefore(TRANSIT_ATLAS_JSONLD.name, "US systems")).toEqual([grouped(RECOVERY_ROWS.length)]);
    expect(TRANSIT_ATLAS_JSONLD.name).toContain(`${NTD.compareYear} against ${NTD.baseYear}`);
    expect(TRANSIT_ATLAS_JSONLD.description).toBe(ROUTE_META.transitAtlas.description);
  });

  it("the work page's sentence about the atlas uses the current system count", () => {
    // WorkPage.tsx types the count into its copy, so its text is read here.
    // The whole number is compared, so "1201" does not pass for 201.
    const text = readFileSync(join(SRC, "pages", "WorkPage.tsx"), "utf8").replace(/\s+/g, " ");
    const counts = [...text.matchAll(/transit atlas across ([\d,]+) rail systems/g)].map((match) => match[1]);
    expect(counts).toEqual([grouped(ATLAS.systems)]);
  });
});

/** One CSV record into cells. Handles quoted cells, which this file uses for "Washington, DC". */
function csvCells(record: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < record.length; i += 1) {
    const char = record[i];
    if (quoted) {
      if (char === '"' && record[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      cells.push(cell);
      cell = "";
    } else {
      cell += char;
    }
  }
  cells.push(cell);
  return cells;
}

/**
 * Opt-in: recount the atlas's own files and run its two scripts.
 *
 *   ATLAS_REPO=/path/to/world-transit-atlas npx vitest run src/content/atlasFacts
 *
 * Skipped without the variable, so the suite never depends on a second
 * repository being present. Nothing here writes into that folder. When it is
 * a git repository, the commit the page names is exported from it with git
 * archive into a new temporary folder, and every check reads and runs that
 * export, so a checkout that has moved past the commit still passes. A folder
 * that is not a git repository is read as it is, and the block's name says
 * so. The two scripts run with bytecode caching off, and are skipped when
 * python3 with numpy is not there.
 */
const ATLAS_REPO = process.env.ATLAS_REPO;

/** True when the folder is the top of a git repository, not a folder inside another one. */
function isGitRepository(dir: string): boolean {
  const top = spawnSync("git", ["-C", dir, "rev-parse", "--show-toplevel"], { encoding: "utf8" });
  if (top.status !== 0) return false;
  try {
    return realpathSync(top.stdout.trim()) === realpathSync(dir);
  } catch {
    return false;
  }
}

/** Asked only when the opt-in block will run, so a normal run never starts git. */
const ATLAS_IS_GIT = ATLAS_REPO ? isGitRepository(ATLAS_REPO) : false;

/**
 * The files of the pinned commit, in a new temporary folder: the same as
 * `git -C "$ATLAS_REPO" archive <commit> | tar -x -C <folder>`. git archive
 * only reads the repository, so nothing there is checked out or changed.
 */
function exportPinnedCommit(repo: string): string {
  const archive = spawnSync("git", ["-C", repo, "archive", ATLAS.commit], { maxBuffer: 2 ** 30 });
  if (archive.status !== 0) {
    // A shallow clone made after the atlas moved on does not hold the commit.
    throw new Error(
      `${repo} does not give commit ${ATLAS.commit} to git archive, so the page's figures cannot be ` +
        `checked against it. A full clone of the atlas does. ${String(archive.stderr).trim()}`,
    );
  }
  const dir = mkdtempSync(join(tmpdir(), `atlas-${ATLAS.commit}-`));
  const untar = spawnSync("tar", ["-x", "-f", "-", "-C", dir], { input: archive.stdout });
  if (untar.status !== 0) {
    rmSync(dir, { recursive: true, force: true });
    throw new Error(`tar could not unpack the export of ${ATLAS.commit}: ${String(untar.stderr)}`);
  }
  return dir;
}

const python = (args: string[], cwd?: string) =>
  spawnSync("python3", ["-B", ...args], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
  });
/** Asked only when the opt-in block will run, so a normal run never starts Python. */
const PYTHON_READY = ATLAS_REPO ? python(["-c", "import numpy"]).status === 0 : false;

const OPT_IN = !ATLAS_REPO
  ? "against a local copy of the atlas (set ATLAS_REPO to run)"
  : ATLAS_IS_GIT
    ? `against the atlas repository, at commit ${ATLAS.commit} exported read-only`
    : "against a local atlas folder that is not a git repository, read as it is, so its commit is not checked";

describe.skipIf(!ATLAS_REPO)(OPT_IN, () => {
  /** Where the checks read and run: the export of the pinned commit, or the folder as it is. */
  let repo = ATLAS_REPO ?? "";
  let exported: string | undefined;

  beforeAll(() => {
    if (ATLAS_REPO && ATLAS_IS_GIT) {
      exported = exportPinnedCommit(ATLAS_REPO);
      repo = exported;
    }
  });

  afterAll(() => {
    if (exported) rmSync(exported, { recursive: true, force: true });
  });

  it("recounts systems, lines, stations and vertices from data/networks", () => {
    const dir = join(repo, "data", "networks");
    const names = readdirSync(dir).filter((name) => name.endsWith(".json"));
    let lines = 0;
    let stations = 0;
    let vertices = 0;
    for (const name of names) {
      const network = JSON.parse(readFileSync(join(dir, name), "utf8")) as {
        stations?: unknown[];
        lines?: Array<{ paths?: unknown[][] }>;
      };
      stations += network.stations?.length ?? 0;
      lines += network.lines?.length ?? 0;
      for (const line of network.lines ?? []) {
        for (const path of line.paths ?? []) vertices += path.length;
      }
    }
    expect(names.length).toBe(ATLAS.systems);
    expect(lines).toBe(ATLAS.lines);
    expect(stations).toBe(ATLAS.stations);
    expect(vertices).toBe(ATLAS.rawVertices);
  });

  it("finds each row's 2019 total in the atlas's stored federal series", () => {
    const csv = join(repo, "data", "ridership", "ridership_long.csv");
    expect(existsSync(csv)).toBe(true);
    const [header, ...records] = readFileSync(csv, "utf8").trim().split(/\r?\n/);
    const columns = header.split(",");
    const at = (name: string) => columns.indexOf(name);
    const totals = new Map<string, { sum: number; months: number }>();
    for (const record of records) {
      const cells = csvCells(record);
      if (!cells[at("source_id")].endsWith("-ntd")) continue;
      if (!cells[at("period_start")].startsWith(`${NTD.baseYear}`)) continue;
      const slug = cells[at("system_id")];
      const entry = totals.get(slug) ?? { sum: 0, months: 0 };
      entry.sum += Number(cells[at("value")]);
      entry.months += 1;
      totals.set(slug, entry);
    }
    for (const row of RECOVERY_ROWS) {
      const stored = totals.get(row.slug);
      expect(stored, row.slug).toBeDefined();
      expect(stored?.months, row.slug).toBe(12);
      expect(Math.round(stored?.sum ?? 0), row.slug).toBe(row.upt2019);
    }
  });

  it("finds the first result and what clustering did to it in the model's notes", () => {
    const script = readFileSync(join(repo, ATLAS.modelScript), "utf8");
    // As the notes write them, "p=.0001" and "to p=.07".
    const noted = (p: number) => `p=${String(p).replace(/^0/, "")}`;
    expect(script).toContain(`density raises trips per capita, ${noted(ATLAS_MODEL.firstDensityP)}`);
    expect(script).toContain(`to ${noted(ATLAS_MODEL.densityPAfterClustering)}`);
    expect(existsSync(join(repo, ATLAS.comparabilityScript))).toBe(true);
  });

  it("finds no recorded source for the Northern California geometries", () => {
    // The case page says so under Coverage and date.
    const [header, ...records] = readFileSync(join(repo, "data", "networks", "provenance.csv"), "utf8")
      .trim()
      .split(/\r?\n/);
    const columns = header.split(",");
    const basis = new Map(
      records.map((record) => {
        const cells = csvCells(record);
        return [cells[columns.indexOf("slug")], cells[columns.indexOf("basis")]] as const;
      }),
    );
    expect(basis.size).toBe(ATLAS.systems);
    expect([...basis.values()].filter((value) => value === "initial_import")).toHaveLength(
      ATLAS.geometrySourceUnknown,
    );
    expect([...basis.values()].filter((value) => value === "fetch_commit")).toHaveLength(
      ATLAS.geometryRefetched,
    );
    for (const slug of ["san-francisco-bart", "san-francisco-muni", "san-jose", "sacramento"]) {
      expect(basis.get(slug), slug).toBe("initial_import");
    }
  });

  it("finds the name the interactive map is published under", () => {
    expect(readFileSync(join(repo, "index.html"), "utf8")).toContain(`<title>${ATLAS.liveName}</title>`);
  });

  it("counts the systems that have a monthly series", () => {
    const [header, ...records] = readFileSync(join(repo, "data", "ridership", "ridership_long.csv"), "utf8")
      .trim()
      .split(/\r?\n/);
    const columns = header.split(",");
    const monthly = records
      .map(csvCells)
      .filter((cells) => cells[columns.indexOf("granularity")] === "monthly")
      .map((cells) => cells[columns.indexOf("system_id")]);
    expect(new Set(monthly).size).toBe(ATLAS.withMonthlySeries);
  });

  it("finds in the model script the two things the page says about how it is written", () => {
    const script = readFileSync(join(repo, ATLAS.modelScript), "utf8");
    // "I did not publish it."
    expect(script).toContain("the question stopped\nit being published");
    // "fitted on annual ridership ... the same regression as trips per person"
    expect(script).toContain("SPECIFIED ON log(annual_riders), NOT log(trips_per_capita)");
    // "the price of gasoline is a single figure for each country"
    expect(script).toContain("gasoline price is a pure country-level regressor");
  });

  it.skipIf(!PYTHON_READY)("prints what is saved here when the atlas's own comparability check runs", () => {
    const run = python([join(repo, ATLAS.comparabilityScript)], repo);
    expect(run.status, run.stderr).toBe(0);
    expect(run.stdout).toBe(savedOutput(ATLAS.comparabilityScript));
  });

  it.skipIf(!PYTHON_READY)("prints what is saved here when the atlas's own model runs", () => {
    const run = python([join(repo, ATLAS.modelScript)], repo);
    expect(run.status, run.stderr).toBe(0);
    expect(run.stdout).toBe(savedOutput(ATLAS.modelScript));
  });
});
