#!/usr/bin/env node
/**
 * Reproduces the rail ridership recovery table on /projects/transit-atlas,
 * and the two side tables its Limits section quotes.
 *
 *   node scripts/reproduce-rail-recovery.mjs            asks the federal site now
 *   node scripts/reproduce-rail-recovery.mjs --saved    reads the saved pull instead
 *   node scripts/reproduce-rail-recovery.mjs --save     asks, then replaces the saved pull
 *                                                       if the comparison holds
 *
 * It asks the National Transit Database monthly dataset (public domain,
 * data.transportation.gov, resource 8bui-9xvu, published by the Federal
 * Transit Administration as "Complete Monthly Ridership (with Adjustments and
 * Estimates)") for unlinked passenger trips by agency, mode and month for 2019
 * and 2025, with every type of service added together. It then checks three
 * things against src/content/atlasFacts.ts:
 *
 *   1. The table: each system's rail modes summed, printed as CSV beside the
 *      figures the site shows.
 *   2. The other reporters: every agency with boardings on one of the same
 *      five modes in every month of both years. The site says there are 39 and
 *      that the table holds 24 of them.
 *   3. The left-out modes: the commuter rail and streetcar those 24 agencies
 *      report, which the site adds back to show what the five-mode rule does.
 *
 * The systems, agency ids, modes and totals are read from atlasFacts.ts, so
 * there is one list and this script cannot drift from the page.
 *
 * The saved pull is scripts/data/ntd-rail-monthly.json: the answer to that
 * request on the retrieval date the page gives, one line for each agency,
 * mode and month. With --saved the script checks the page against that file
 * and makes no request, so the published figures can be checked to the trip
 * after the federal series has been revised. The unit tests hold
 * atlasFacts.ts to the same file.
 *
 * What to expect when you ask the federal site later than the retrieval date
 * on the page: totals can differ slightly, because agencies revise what they
 * reported and the federal release fills unreported recent months with
 * estimates. Asking the site, the script reports every difference and exits
 * 0. With --saved it exits 1 on any difference: the saved pull is never
 * revised, so a total that differs from it is a figure on the page that is
 * wrong. It exits 1 when the comparison itself no longer holds: a system in
 * the table lacks boardings in some month, reports one of the five modes that
 * its row does not sum, or the set of agencies that meet the rule has
 * changed. It also exits 1 when it cannot make the comparison at all: no
 * answer, no saved pull to read, or a saved pull that answers a different
 * request from the one the page needs.
 *
 * It reads atlasFacts.ts, so it runs from a copy of this repository, with
 * Node 18 or later and no packages. By default it makes one read-only request
 * and writes nothing. With --saved it makes no request. --save is the only
 * way it writes to disk. It writes only the saved pull, and only when the
 * answer has records and the comparison holds, so an answer that breaks the
 * comparison leaves the saved pull as it was.
 */
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const DATASET = { host: "data.transportation.gov", id: "8bui-9xvu" };
export const BASE_YEAR = 2019;
export const COMPARE_YEAR = 2025;
const YEARS = [BASE_YEAR, COMPARE_YEAR];

const HERE = dirname(fileURLToPath(import.meta.url));
const FACTS_PATH = join(HERE, "..", "src", "content", "atlasFacts.ts");

/** The saved pull: as the page links to it, and as a file on this machine. */
export const SAVED_PULL = "scripts/data/ntd-rail-monthly.json";
const SAVED_PATH = join(HERE, "data", "ntd-rail-monthly.json");

/** The text of one exported table in atlasFacts.ts, from its name to its closing bracket. */
function tableBody(source, name) {
  const start = source.indexOf(`export const ${name}`);
  if (start === -1) throw new Error(`${name} not found in atlasFacts.ts`);
  return source.slice(start, source.indexOf("];", start));
}

const modesIn = (list) => list.split(",").map((mode) => mode.trim().replace(/"/g, "")).filter(Boolean);

/** One row of RECOVERY_ROWS, as written in atlasFacts.ts. */
const ROW =
  /\{\s*slug:\s*"([^"]+)",\s*city:\s*"([^"]+)",[^{}]*?ntdId:\s*"(\d{5})",\s*modes:\s*\[([^\]]*)\],\s*upt2019:\s*(\d+),\s*upt2025:\s*(\d+)\s*,?\s*\}/g;

/** Reads the systems to compare, and the figures the site shows, out of the facts module's text. */
export function parseRows(source) {
  return [...tableBody(source, "RECOVERY_ROWS").matchAll(ROW)].map((match) => ({
    slug: match[1],
    city: match[2],
    ntdId: match[3],
    modes: modesIn(match[4]),
    upt2019: Number(match[5]),
    upt2025: Number(match[6]),
  }));
}

/** One row of OTHER_REPORTERS. */
const OTHER =
  /\{\s*agency:\s*"([^"]+)",\s*ntdId:\s*"(\d{5})",\s*modes:\s*\[([^\]]*)\],\s*upt2019:\s*(\d+),\s*upt2025:\s*(\d+)\s*,?\s*\}/g;

/** Reads the agencies the atlas does not hold. */
export function parseOtherReporters(source) {
  return [...tableBody(source, "OTHER_REPORTERS").matchAll(OTHER)].map((match) => ({
    agency: match[1],
    ntdId: match[2],
    modes: modesIn(match[3]),
    upt2019: Number(match[4]),
    upt2025: Number(match[5]),
  }));
}

/** One row of EXTRA_RAIL. */
const EXTRA =
  /\{\s*slug:\s*"([^"]+)",\s*ntdId:\s*"(\d{5})",\s*mode:\s*"([A-Z]{2})",\s*upt2019:\s*(\d+),\s*upt2025:\s*(\d+)\s*,?\s*\}/g;

/** Reads the commuter rail and streetcar totals the five-mode rule leaves out. */
export function parseExtraRail(source) {
  return [...tableBody(source, "EXTRA_RAIL").matchAll(EXTRA)].map((match) => ({
    slug: match[1],
    ntdId: match[2],
    mode: match[3],
    upt2019: Number(match[4]),
    upt2025: Number(match[5]),
  }));
}

/** The three tables, and the modes they need: the five the rows sum and the two the rule leaves out. */
function readFacts(source) {
  const rows = parseRows(source);
  const others = parseOtherReporters(source);
  const extras = parseExtraRail(source);
  if (rows.length === 0) throw new Error("No rows parsed from atlasFacts.ts");
  const fiveModes = [...new Set(rows.flatMap((row) => row.modes))].sort();
  const extraModes = [...new Set(extras.map((extra) => extra.mode))].sort();
  return { rows, others, extras, fiveModes, extraModes };
}

/** The one request this script makes: every reporter of the modes given, by month, for both years. */
export function queryUrl(modes) {
  const params = new URLSearchParams({
    $select: "ntd_id,agency,mode,date_extract_y(date) AS y,date_extract_m(date) AS m,sum(upt) AS upt",
    $where: `mode in (${[...modes].sort().map((mode) => `'${mode}'`).join(",")}) AND date_extract_y(date) in (${YEARS.join(",")})`,
    $group: "ntd_id,agency,mode,y,m",
    $limit: "50000",
  });
  return `https://${DATASET.host}/resource/${DATASET.id}.json?${params}`;
}

/**
 * One agency's boardings on one mode in one year: the total, and how many
 * months have any. A month whose record carries no value adds nothing and is
 * not counted, the same as a month with no record.
 */
export function cell(records, ntdId, mode, year) {
  const mine = records.filter(
    (record) => String(record.ntd_id) === ntdId && record.mode === mode && Number(record.y) === year,
  );
  const byMonth = new Map();
  for (const record of mine) {
    const month = Number(record.m);
    byMonth.set(month, (byMonth.get(month) ?? 0) + Number(record.upt ?? 0));
  }
  return {
    sum: Math.round([...byMonth.values()].reduce((total, value) => total + value, 0)),
    months: [...byMonth.values()].filter((value) => value > 0).length,
  };
}

/** Sums the fetched months for one system. `months` is the fewest months with boardings any of its modes has. */
export function totalsFor(row, records) {
  const result = {};
  for (const year of YEARS) {
    const cells = row.modes.map((mode) => cell(records, row.ntdId, mode, year));
    result[year] = {
      sum: cells.reduce((total, one) => total + one.sum, 0),
      months: Math.min(12, ...cells.map((one) => one.months)),
    };
  }
  return result;
}

/**
 * Every agency with boardings on one of `modes` in every month of both years,
 * each with all of those modes it reports summed. This is the rule the table
 * on the page applies; here it is applied to every reporter.
 */
export function completeReporters(records, modes) {
  const wanted = new Set(modes);
  const reporters = new Map();
  for (const record of records) {
    if (!wanted.has(record.mode)) continue;
    const id = String(record.ntd_id);
    const entry = reporters.get(id) ?? { ntdId: id, agency: String(record.agency ?? "").trim(), modes: new Set() };
    entry.modes.add(record.mode);
    reporters.set(id, entry);
  }
  const complete = [];
  for (const entry of reporters.values()) {
    const row = { ntdId: entry.ntdId, agency: entry.agency, modes: [...entry.modes].sort() };
    const totals = totalsFor(row, records);
    if (YEARS.every((year) => totals[year].months === 12)) {
      complete.push({ ...row, upt2019: totals[BASE_YEAR].sum, upt2025: totals[COMPARE_YEAR].sum });
    }
  }
  return complete;
}

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

const percent = (share) => `${(share * 100).toFixed(1)}%`;
const signed = (difference) => `${difference >= 0 ? "+" : ""}${difference}`;
/** 1 is the lowest. */
const rankOf = (shares, mine) => shares.filter((share) => share < mine).length + 1;

/** What each saved record holds, in order. */
const COLUMNS = ["ntd_id", "mode", "year", "month", "upt"];

const byText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * The answer in the form it is saved in: each agency's name once, then one
 * [ntd_id, mode, year, month, upt] for each record, in order. Text becomes
 * numbers and the spaces the dataset leaves at the end of a few names go.
 * Nothing else changes: unpackPull() gives the same records back.
 *
 * The ids stay text, because "00008" as a number is 8. An answer this form
 * cannot hold exactly is refused: an id that is not five digits, one id under
 * two names, the same month twice, a mode that is not text, a year or month
 * that is not a whole number, or a value that is not a number. That is all
 * this guards. Whether the answer is complete is the comparison's question,
 * and main() saves an answer only when that comparison holds.
 */
export function packPull(records, { modes, retrieved, lastModified = null }) {
  const agencies = {};
  const seen = new Set();
  const packed = [];
  for (const record of records) {
    const id = String(record.ntd_id);
    if (!/^\d{5}$/.test(id)) throw new Error(`The answer has an agency id that is not five digits: "${id}"`);
    const name = String(record.agency ?? "").trim();
    if (id in agencies && agencies[id] !== name) {
      throw new Error(`The answer gives agency ${id} two names: "${agencies[id]}" and "${name}"`);
    }
    agencies[id] = name;
    const year = Number(record.y);
    const month = Number(record.m);
    const upt = record.upt == null ? null : Number(record.upt);
    if (typeof record.mode !== "string" || !Number.isInteger(year) || !Number.isInteger(month) || (upt !== null && !Number.isFinite(upt))) {
      throw new Error(`The answer has a record this form cannot hold: ${JSON.stringify(record)}`);
    }
    const key = [id, record.mode, year, month].join(" ");
    if (seen.has(key)) throw new Error(`The answer has two records for ${key}`);
    seen.add(key);
    packed.push([id, record.mode, year, month, upt]);
  }
  packed.sort((a, b) => byText(a[0], b[0]) || byText(a[1], b[1]) || a[2] - b[2] || a[3] - b[3]);
  return {
    datasetId: DATASET.id,
    host: DATASET.host,
    retrieved,
    lastModified,
    years: YEARS,
    modes: [...modes].sort(),
    query: queryUrl(modes),
    columns: COLUMNS,
    agencies,
    records: packed,
  };
}

/** The saved form back into records shaped as the dataset returns them: every value as text. */
export function unpackPull(pull) {
  return pull.records.map(([id, mode, year, month, upt]) => {
    const record = { ntd_id: id, agency: pull.agencies[id], mode, y: String(year), m: String(month) };
    if (upt !== null) record.upt = String(upt);
    return record;
  });
}

/**
 * The saved pull as text: a short header, then one agency and one record to
 * a line, so a later pull shows in a diff as the lines that moved.
 */
export function formatPull(pull) {
  const { agencies, records, ...header } = pull;
  // Written out by hand: an object's keys come back with "10003" ahead of
  // "00008", because a key that reads as a whole number sorts first.
  const ids = Object.keys(agencies).sort();
  const comma = (list, index) => (index === list.length - 1 ? "" : ",");
  return [
    "{",
    ...Object.entries(header).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`),
    '  "agencies": {',
    ...ids.map((id, index) => `    ${JSON.stringify(id)}: ${JSON.stringify(agencies[id])}${comma(ids, index)}`),
    "  },",
    '  "records": [',
    ...records.map((record, index) => `    ${JSON.stringify(record)}${comma(records, index)}`),
    "  ]",
    "}",
    "",
  ].join("\n");
}

/** Reads a saved pull: its header, and its records shaped as the dataset returns them. */
export function readSavedPull(path = SAVED_PATH) {
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
    throw new Error(`No saved pull at ${SAVED_PULL}. Run with --save to make one.`);
  }
  const pull = JSON.parse(text);
  if (JSON.stringify(pull.columns) !== JSON.stringify(COLUMNS)) {
    throw new Error(`The saved pull at ${path} is not in the form this script writes.`);
  }
  return { ...pull, records: unpackPull(pull) };
}

/**
 * The day a request is made, as "2026-11-27", by the clock of the machine
 * that makes it. Not the UTC date: an evening on the US west coast is already
 * the next day in UTC, and the page states the day I asked.
 */
function today() {
  const now = new Date();
  const two = (value) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/**
 * Checks the three tables in the facts module against one pull. Returns what
 * the script prints (the CSV lines, the summary, a note for every difference)
 * and whether the comparison itself no longer holds.
 */
export function checkTables(source, records) {
  const { rows, others, extras, fiveModes, extraModes } = readFacts(source);
  const notes = [];
  let broken = false;

  // 1. The table.
  const lines = ["system,ntd_id,modes,months_2019,months_2025,upt_2019,upt_2025,share_2025_of_2019,site_upt_2019,site_upt_2025,differs_from_site"];
  const shares = new Map();
  for (const row of rows) {
    const totals = totalsFor(row, records);
    const base = totals[BASE_YEAR];
    const compare = totals[COMPARE_YEAR];
    shares.set(row.slug, compare.sum / base.sum);
    if (base.months !== 12 || compare.months !== 12) {
      broken = true;
      notes.push(`${row.slug}: boardings in ${base.months} months of ${BASE_YEAR} and ${compare.months} of ${COMPARE_YEAR}`);
    }
    const unsummed = fiveModes.filter(
      (mode) => !row.modes.includes(mode) && YEARS.some((year) => cell(records, row.ntdId, mode, year).sum > 0),
    );
    if (unsummed.length) {
      broken = true;
      notes.push(`${row.slug}: the agency also reports ${unsummed.join(", ")}, which its row does not sum`);
    }
    const differs = [];
    if (base.sum !== row.upt2019) differs.push(`${BASE_YEAR} ${signed(base.sum - row.upt2019)}`);
    if (compare.sum !== row.upt2025) differs.push(`${COMPARE_YEAR} ${signed(compare.sum - row.upt2025)}`);
    if (differs.length) notes.push(`${row.slug}: differs from the site (${differs.join(", ")})`);
    lines.push(
      [row.slug, row.ntdId, row.modes.join("+"), base.months, compare.months, base.sum, compare.sum, (compare.sum / base.sum).toFixed(4), row.upt2019, row.upt2025, differs.length ? "yes" : "no"].join(","),
    );
  }

  // 2. Every reporter that meets the same rule.
  const complete = completeReporters(records, fiveModes);
  const listed = new Map([...rows, ...others].map((row) => [row.ntdId, row]));
  for (const reporter of complete) {
    const mine = listed.get(reporter.ntdId);
    if (!mine) {
      broken = true;
      notes.push(`${reporter.ntdId} ${reporter.agency} (${reporter.modes.join("+")}) now meets the rule and is not on the site`);
      continue;
    }
    const summed = [...mine.modes].sort().join("+");
    if (summed !== reporter.modes.join("+")) {
      broken = true;
      notes.push(`${reporter.ntdId} ${reporter.agency}: reports ${reporter.modes.join("+")}, the site sums ${summed}`);
    }
    if ("agency" in mine && (reporter.upt2019 !== mine.upt2019 || reporter.upt2025 !== mine.upt2025)) {
      notes.push(
        `${reporter.ntdId} ${reporter.agency}: differs from the site (${BASE_YEAR} ${signed(reporter.upt2019 - mine.upt2019)}, ${COMPARE_YEAR} ${signed(reporter.upt2025 - mine.upt2025)})`,
      );
    }
  }
  const stillComplete = new Set(complete.map((reporter) => reporter.ntdId));
  for (const other of others) {
    if (!stillComplete.has(other.ntdId)) {
      broken = true;
      notes.push(`${other.ntdId} ${other.agency}: no longer has boardings in every month of both years`);
    }
  }

  // 3. The modes the rule leaves out, for the agencies in the table.
  const widerShares = new Map();
  for (const row of rows) {
    let base = totalsFor(row, records)[BASE_YEAR].sum;
    let compare = totalsFor(row, records)[COMPARE_YEAR].sum;
    for (const mode of extraModes) {
      const now = { upt2019: cell(records, row.ntdId, mode, BASE_YEAR).sum, upt2025: cell(records, row.ntdId, mode, COMPARE_YEAR).sum };
      const mine = extras.find((extra) => extra.slug === row.slug && extra.mode === mode);
      base += now.upt2019;
      compare += now.upt2025;
      if (!mine && (now.upt2019 > 0 || now.upt2025 > 0)) {
        notes.push(`${row.slug} ${mode}: ${now.upt2019} and ${now.upt2025} boardings, not on the site`);
      } else if (mine && (mine.upt2019 !== now.upt2019 || mine.upt2025 !== now.upt2025)) {
        notes.push(
          `${row.slug} ${mode}: differs from the site (${BASE_YEAR} ${signed(now.upt2019 - mine.upt2019)}, ${COMPARE_YEAR} ${signed(now.upt2025 - mine.upt2025)})`,
        );
      }
    }
    widerShares.set(row.slug, compare / base);
  }

  const bart = rows.find((row) => row.slug === "san-francisco-bart");
  const tableShares = [...shares.values()];
  const allShares = complete.map((reporter) => reporter.upt2025 / reporter.upt2019);
  const summary = [
    `${rows.length} systems in the table; median share ${percent(median(tableShares))}`,
    `${complete.length} agencies meet the same rule; median share ${percent(median(allShares))}`,
    `with commuter rail and streetcar added, the ${rows.length} have a median share of ${percent(median([...widerShares.values()]))}`,
  ];
  if (bart) {
    const mine = shares.get(bart.slug);
    summary.push(
      `BART ${percent(mine)}: number ${rankOf(tableShares, mine)} from the bottom of the ${rows.length}, ` +
        `number ${rankOf([...widerShares.values()], widerShares.get(bart.slug))} with the left-out modes added, ` +
        `number ${rankOf(allShares, mine)} of the ${complete.length}`,
    );
  }
  return { lines, summary, notes, broken };
}

const USAGE = "Usage: node scripts/reproduce-rail-recovery.mjs [--saved | --save]";

/**
 * Runs the comparison and prints it. Returns the exit code instead of setting
 * it, so a test can call this in its own process. `savedPath` is where the
 * saved pull is read and written; a test passes its own so that --save never
 * replaces the real one.
 */
export async function main(args = [], { savedPath = SAVED_PATH } = {}) {
  const saved = args.includes("--saved");
  const save = args.includes("--save");
  if ((saved && save) || args.some((arg) => arg !== "--saved" && arg !== "--save")) throw new Error(USAGE);

  const source = readFileSync(FACTS_PATH, "utf8");
  const { fiveModes, extraModes } = readFacts(source);
  const modes = [...fiveModes, ...extraModes];

  let records;
  let from;
  /** With --save, the answer in the form it would be saved in. */
  let toSave;
  if (saved) {
    const pull = readSavedPull(savedPath);
    if (pull.query !== queryUrl(modes)) {
      throw new Error(`${SAVED_PULL} answers a different request from the one atlasFacts.ts needs now. Run with --save to replace it.`);
    }
    records = pull.records;
    from = `Checked against the saved pull of ${pull.retrieved} (${SAVED_PULL}). No request made.`;
  } else {
    const response = await fetch(queryUrl(modes));
    if (!response.ok) throw new Error(`${DATASET.host} answered ${response.status}`);
    records = await response.json();
    from = `Checked against ${DATASET.host}, asked just now.`;
    if (save) {
      toSave = packPull(records, { modes, retrieved: today(), lastModified: response.headers.get("last-modified") });
      // What is compared below is what the file would hold.
      records = unpackPull(toSave);
    }
  }

  const { lines, summary, notes, broken } = checkTables(source, records);
  if (toSave) {
    // Checked before anything is written, so an empty or broken answer never
    // replaces the saved pull.
    if (records.length > 0 && !broken) {
      mkdirSync(dirname(savedPath), { recursive: true });
      writeFileSync(savedPath, formatPull(toSave));
      from = `Checked against ${DATASET.host}, asked just now and saved to ${SAVED_PULL}.`;
    } else {
      const why = records.length > 0 ? "The comparison no longer holds" : "The answer has no records";
      from = `${from} ${why}, so ${SAVED_PULL} is left as it was.`;
    }
  }
  console.log(lines.join("\n"));
  console.error(["", from, ...summary].join("\n"));
  console.error(notes.length ? notes.join("\n") : "Every total matches the figures on the site.");
  // The saved pull is never revised, so there a difference is a wrong figure
  // on the page, not a revision to report.
  return broken || (saved && notes.length > 0) ? 1 : 0;
}

/**
 * True when this file is the one Node was started with. Both paths are
 * resolved first: Node follows links for the module's own address and not
 * for the path it was given, so under /tmp on a Mac, which is a link, the two
 * differ as written and the script would do nothing and report success. A
 * first argument that names no file, as when another program imports this
 * one, gives false rather than an error that stops the import.
 */
function startedDirectly() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

// Run only when executed directly, so a test can import the helpers above
// without making a network request.
if (startedDirectly()) {
  main(process.argv.slice(2)).then(
    (code) => {
      process.exitCode = code;
    },
    (error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    },
  );
}
