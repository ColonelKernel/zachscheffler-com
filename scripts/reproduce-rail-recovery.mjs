#!/usr/bin/env node
/**
 * Reproduces the rail ridership recovery table on /projects/transit-atlas.
 *
 *   node scripts/reproduce-rail-recovery.mjs
 *
 * It asks the National Transit Database monthly dataset (public domain,
 * data.transportation.gov, resource 8bui-9xvu) for unlinked passenger trips by
 * agency, mode and month for 2019 and 2025, sums the rail modes listed for
 * each system, and prints the result as CSV beside the figures the site shows.
 *
 * The systems, agency ids and modes are read from src/content/atlasFacts.ts,
 * so there is one list and this script cannot drift from the page.
 *
 * What to expect when you run it later than the retrieval date on the page:
 * the 2019 totals should match exactly, because that year is final. The 2025
 * totals may differ slightly, because agencies revise recent months. The
 * script reports every difference and exits 0; it exits 1 only if a system no
 * longer has twelve months for every mode in both years, which would mean the
 * comparison itself no longer holds.
 *
 * Node 18 or later, no dependencies. Makes one read-only request and writes
 * nothing to disk.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const DATASET = { host: "data.transportation.gov", id: "8bui-9xvu" };
export const BASE_YEAR = 2019;
export const COMPARE_YEAR = 2025;

const FACTS_PATH = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "content", "atlasFacts.ts");

/** One row of RECOVERY_ROWS, as written in atlasFacts.ts. */
const ROW =
  /\{\s*slug:\s*"([^"]+)",\s*city:\s*"([^"]+)",[^{}]*?ntdId:\s*"(\d{5})",\s*modes:\s*\[([^\]]*)\],\s*upt2019:\s*(\d+),\s*upt2025:\s*(\d+)\s*,?\s*\}/g;

/** Reads the systems to compare, and the figures the site shows, out of the facts module's text. */
export function parseRows(source) {
  const start = source.indexOf("export const RECOVERY_ROWS");
  if (start === -1) throw new Error("RECOVERY_ROWS not found in atlasFacts.ts");
  const body = source.slice(start, source.indexOf("];", start));
  return [...body.matchAll(ROW)].map((match) => ({
    slug: match[1],
    city: match[2],
    ntdId: match[3],
    modes: match[4].split(",").map((mode) => mode.trim().replace(/"/g, "")).filter(Boolean),
    upt2019: Number(match[5]),
    upt2025: Number(match[6]),
  }));
}

/** The request this script makes, exposed so the page can show the same query. */
export function queryUrl(rows) {
  const modes = [...new Set(rows.flatMap((row) => row.modes))].sort();
  const params = new URLSearchParams({
    $select: "ntd_id,mode,date_extract_y(date) AS y,date_extract_m(date) AS m,sum(upt) AS upt",
    $where: `mode in (${modes.map((mode) => `'${mode}'`).join(",")}) AND date_extract_y(date) in (${BASE_YEAR},${COMPARE_YEAR})`,
    $group: "ntd_id,mode,y,m",
    $limit: "50000",
  });
  return `https://${DATASET.host}/resource/${DATASET.id}.json?${params}`;
}

/** Sums the fetched months for one system. `months` is the fewest months any of its modes has in a year. */
export function totalsFor(row, records) {
  const result = {};
  for (const year of [BASE_YEAR, COMPARE_YEAR]) {
    let sum = 0;
    let months = 12;
    for (const mode of row.modes) {
      const mine = records.filter(
        (record) => String(record.ntd_id) === row.ntdId && record.mode === mode && Number(record.y) === year,
      );
      sum += mine.reduce((total, record) => total + Number(record.upt ?? 0), 0);
      months = Math.min(months, new Set(mine.map((record) => Number(record.m))).size);
    }
    result[year] = { sum: Math.round(sum), months };
  }
  return result;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

async function main() {
  const rows = parseRows(readFileSync(FACTS_PATH, "utf8"));
  if (rows.length === 0) throw new Error("No rows parsed from atlasFacts.ts");

  const response = await fetch(queryUrl(rows));
  if (!response.ok) throw new Error(`${DATASET.host} answered ${response.status}`);
  const records = await response.json();

  const lines = ["system,ntd_id,modes,months_2019,months_2025,upt_2019,upt_2025,share_2025_of_2019,site_upt_2019,site_upt_2025,differs_from_site"];
  const shares = [];
  const notes = [];
  let incomplete = false;

  for (const row of rows) {
    const totals = totalsFor(row, records);
    const base = totals[BASE_YEAR];
    const compare = totals[COMPARE_YEAR];
    const share = compare.sum / base.sum;
    shares.push(share);
    if (base.months !== 12 || compare.months !== 12) {
      incomplete = true;
      notes.push(`${row.slug}: ${base.months} months in ${BASE_YEAR}, ${compare.months} in ${COMPARE_YEAR}`);
    }
    const differs = [];
    if (base.sum !== row.upt2019) differs.push(`${BASE_YEAR} ${base.sum - row.upt2019 >= 0 ? "+" : ""}${base.sum - row.upt2019}`);
    if (compare.sum !== row.upt2025) differs.push(`${COMPARE_YEAR} ${compare.sum - row.upt2025 >= 0 ? "+" : ""}${compare.sum - row.upt2025}`);
    if (differs.length) notes.push(`${row.slug}: differs from the site (${differs.join(", ")})`);
    lines.push(
      [row.slug, row.ntdId, row.modes.join("+"), base.months, compare.months, base.sum, compare.sum, share.toFixed(4), row.upt2019, row.upt2025, differs.length ? "yes" : "no"].join(","),
    );
  }

  console.log(lines.join("\n"));
  console.error(`\n${rows.length} systems; median share ${(median(shares) * 100).toFixed(1)}%`);
  console.error(notes.length ? notes.join("\n") : "Every total matches the figures on the site.");
  if (incomplete) process.exitCode = 1;
}

// Run only when executed directly, so a test can import the helpers above
// without making a network request.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
