import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import { TRANSIT_ATLAS_JSONLD } from "@/app/routeStructuredData";
import { CV_PROFILE } from "@/content/cv";

import {
  ATLAS,
  ATLAS_MODEL,
  DENVER_LIGHT_RAIL_ONLY,
  DENVER_WITH_COMMUTER_RAIL,
  NTD,
  NTD_MODES,
  RECOVERY_FINDING,
  RECOVERY_MEDIAN,
  RECOVERY_RANKED,
  RECOVERY_ROWS,
  coefficient,
  grouped,
  longDate,
  percent,
  rankPhrase,
  recoveryRank,
  recoveryRow,
  recoveryShare,
} from "./atlasFacts";
// The script only runs its request when executed directly, so importing its
// helpers here makes no network call.
import { parseRows } from "../../scripts/reproduce-rail-recovery.mjs";

/**
 * The atlas numbers, held in one module and checked three ways: the derived
 * figures against the rows, the sentences elsewhere that quote them, and the
 * numbers this site used to print and must not print again.
 *
 * No test here touches the network. The rows are re-pulled by hand with
 * `node scripts/reproduce-rail-recovery.mjs`. With ATLAS_REPO set to a local
 * checkout of the atlas, the last block recounts the atlas's own files.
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

  it("states the finding the owner approved, from the data", () => {
    // Written out in full on purpose. If a re-pull moves a figure, this fails
    // and the sentence gets re-read by a person before it changes on the site.
    expect(RECOVERY_FINDING).toBe(
      "In 2025 the median of the 24 systems carried 68.6% of its 2019 rail boardings. " +
        "BART carried 48.5% (61.8M against 127.6M); VTA light rail 53.5%, " +
        "Muni light rail and cable cars 68.2%, Sacramento light rail 69.0%.",
    );
  });

  it("sizes the rail-only rule on Denver", () => {
    expect(DENVER_LIGHT_RAIL_ONLY).toBe("43%");
    expect(DENVER_WITH_COMMUTER_RAIL).toBe("56%");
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
    expect(rankPhrase(7)).toBe("number 7 from the bottom");
    // Three decimals, as the atlas's script prints them, with a true minus sign.
    expect(coefficient(ATLAS_MODEL.boardingsWithAsia)).toBe("+1.048");
    expect(coefficient(ATLAS_MODEL.boardingsWithoutAsia)).toBe("\u22121.015");
    expect(coefficient(ATLAS_MODEL.populationElasticity)).toBe("+0.376");
  });

  it("records where and when the figures came from", () => {
    expect(NTD.datasetId).toBe("8bui-9xvu");
    expect(NTD.retrieved).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(NTD.compareYear).toBeGreaterThan(NTD.baseYear);
  });

  it("stays readable by the reproduce script", () => {
    const parsed = parseRows(readFileSync(join(SRC, "content", "atlasFacts.ts"), "utf8"));
    expect(parsed).toEqual(
      RECOVERY_ROWS.map((row) => ({
        slug: row.slug,
        city: row.city,
        ntdId: row.ntdId,
        modes: [...row.modes],
        upt2019: row.upt2019,
        upt2025: row.upt2025,
      })),
    );
  });
});

describe("sentences that quote the atlas", () => {
  // cv.ts and routeMeta.ts are loaded by the build plugins and cannot import
  // the facts module, so they hold literals. These hold the literals to it.
  it("the CV summary uses the current counts", () => {
    expect(CV_PROFILE.summary).toContain(`${ATLAS.systems} rail systems`);
    expect(CV_PROFILE.summary).toContain(`${grouped(ATLAS.stations)} stations`);
  });

  it("the atlas route description uses the current counts", () => {
    const description = ROUTE_META.transitAtlas.description;
    expect(description).toContain(`${ATLAS.systems} metro`);
    expect(description).toContain(`${RECOVERY_ROWS.length} US systems`);
    expect(description).toContain(`${NTD.compareYear} against ${NTD.baseYear}`);
  });

  it("the atlas structured data names the same comparison", () => {
    expect(TRANSIT_ATLAS_JSONLD.name).toContain(`${RECOVERY_ROWS.length} US systems`);
    expect(TRANSIT_ATLAS_JSONLD.name).toContain(`${NTD.compareYear} against ${NTD.baseYear}`);
    expect(TRANSIT_ATLAS_JSONLD.description).toBe(ROUTE_META.transitAtlas.description);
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
 * Opt-in: recount the atlas's own files.
 *
 *   ATLAS_REPO=/path/to/world-transit-atlas npx vitest run src/content/atlasFacts
 *
 * Skipped without the variable, so the suite never depends on a second
 * repository being present. Reads only.
 */
const ATLAS_REPO = process.env.ATLAS_REPO;

describe.skipIf(!ATLAS_REPO)("against a local atlas checkout", () => {
  const repo = ATLAS_REPO ?? "";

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

  it("finds the withdrawn result and what clustering did to it in the model's notes", () => {
    const script = readFileSync(join(repo, ATLAS.modelScript), "utf8");
    expect(script).toContain("density raises trips per capita, p=.0001");
    expect(script).toContain("to p=.07");
    expect(ATLAS_MODEL.withdrawnDensityP).toBe(0.0001);
    expect(ATLAS_MODEL.densityPAfterClustering).toBe(0.07);
    expect(existsSync(join(repo, ATLAS.comparabilityScript))).toBe(true);
  });

  it("finds no recorded source for the Northern California geometries", () => {
    // The case page gives this as the reason it shows a table and not a map.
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
});
