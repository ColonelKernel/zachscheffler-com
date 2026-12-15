/**
 * World Transit Atlas: every number this site quotes about it, in one place.
 *
 * Two sources, kept apart because they have different owners and dates.
 *
 * ATLAS and ATLAS_MODEL describe the atlas repository at one pinned commit.
 * The counts are recounted from its data files and the model figures are what
 * its own scripts print; nothing is copied from its README, which still says
 * "899k vertices" for data that now holds 966,031.
 *
 * RECOVERY_ROWS is not atlas data. It is the US National Transit Database
 * monthly dataset, pulled directly on the date in NTD.retrieved, because the
 * atlas's own loader cannot regenerate its ridership file (the agency map it
 * reads was never committed). Each row was accepted only if its 2019 total
 * equals the atlas's stored 2019 total for that system exactly and it has
 * twelve months for every mode in both years. The agency IDs and modes come
 * from that match; the atlas repository records neither.
 *
 * Two more tables come from the same pull. They exist so the page can say how
 * far its headline depends on its own rules: OTHER_REPORTERS is every agency
 * the atlas does not hold, and EXTRA_RAIL is the commuter rail and streetcar
 * that the five-mode rule leaves out.
 *
 * scripts/reproduce-rail-recovery.mjs sums all three tables again from the
 * federal site, or with --saved from the pull they were summed from, saved as
 * scripts/data/ntd-rail-monthly.json, and prints them beside the ones here.
 * It reads this file as text, so keep each row on one line in the shapes
 * below. atlasFacts.test.ts fails if the script can no longer read them, and
 * holds every row to the saved pull.
 *
 * Outside the tests, only the case page and evidence.ts, for the home page,
 * import this. cv.ts and routeMeta.ts are loaded by the Vite build plugins
 * and must not import it. The sentences there that quote these numbers are
 * literals, and so are the ones in routeStructuredData.ts, projects.ts and
 * WorkPage.tsx. Each is pinned to this module by test: the one in projects.ts
 * by projects.test.ts, the rest by atlasFacts.test.ts.
 */

/** The atlas repository state the counts below were taken from. */
export const ATLAS = {
  repo: "https://github.com/ColonelKernel/world-transit-atlas",
  live: "https://colonelkernel.github.io/world-transit-atlas/",
  /** The title the interactive map is published under. It plays sound. */
  liveName: "Metro Time Machine",
  commit: "0dbb955",
  commitDate: "2026-09-26",
  /** The two scripts whose printed output ATLAS and ATLAS_MODEL record. */
  modelScript: "tools/ridership_model.py",
  comparabilityScript: "tools/comparability.py",
  /** data/networks/*.json: one file per system. */
  systems: 201,
  lines: 1327,
  stations: 23129,
  /** Vertices in the stored geometry, and what tools/tm_gen.py keeps for the page. */
  rawVertices: 966031,
  renderedVertices: 228435,
  /** tools/comparability.py, summary output. */
  withAnnualFigure: 196,
  conventionRecorded: 187,
  modeScopeGraded: 194,
  comparableForRatios: 126,
  /** data/ridership/ridership_long.csv: systems with a monthly series. */
  withMonthlySeries: 33,
  /** data/networks/provenance.csv: refetched from OpenStreetMap, and source unknown. */
  geometryRefetched: 37,
  geometrySourceUnknown: 164,
} as const;

/**
 * What tools/ridership_model.py prints at that commit: specification F, "the
 * specification to defend", and the two rungs the case study quotes beside it.
 */
export const ATLAS_MODEL = {
  /**
   * From the script's own notes: the first result ("density raises trips per
   * capita, p=.0001"), and where clustering the standard errors by country
   * alone left it ("to p=.07").
   */
  firstDensityP: 0.0001,
  densityPAfterClustering: 0.07,
  n: 196,
  adjustedR2: 0.676,
  populationElasticity: 0.376,
  ageElasticity: 0.348,
  /**
   * Specification D, before station count and mode enter as controls. They
   * enter together, in specification F; no specification adds either alone.
   */
  ageElasticityBeforeStations: 0.628,
  /** Specification D with Asia in the sample, and specification E without it. */
  boardingsWithAsia: 1.048,
  boardingsWithoutAsia: -1.015,
  /** Geometric-mean trips per capita by counting convention. */
  tripsPerCapita: { journeys: 52, entries: 47, boardings: 32 },
  countriesOnOneConvention: 49,
  countries: 58,
  /**
   * Specification G: specification F refitted on the systems that pass all
   * four comparability checks (ATLAS.comparableForRatios of them).
   */
  comparable: {
    n: 126,
    adjustedR2: 0.71,
    populationElasticity: 0.268,
    populationP: 0.075,
    ageElasticity: 0.366,
    ageP: 0.034,
  },
} as const;

/**
 * The National Transit Database's monthly ridership, as the Federal Transit
 * Administration publishes it on data.transportation.gov. This is the
 * adjusted release: where an agency has not reported a recent month, the FTA
 * fills it with its own estimate, and the dataset has no column that marks
 * which values those are.
 */
export const NTD = {
  /** What the site calls it in a sentence. */
  name: "National Transit Database monthly ridership",
  /** The title the dataset is published under. */
  title: "Complete Monthly Ridership (with Adjustments and Estimates)",
  publisher: "Federal Transit Administration",
  host: "data.transportation.gov",
  datasetId: "8bui-9xvu",
  url: "https://data.transportation.gov/d/8bui-9xvu",
  measure: "unlinked passenger trips",
  retrieved: "2026-11-27",
  baseYear: 2019,
  compareYear: 2025,
} as const;

/**
 * The rail modes summed, the same five the atlas's loader uses. The names are
 * the federal ones, in lower case.
 */
export const NTD_MODES = {
  HR: "heavy rail",
  LR: "light rail",
  MG: "monorail/automated guideway",
  YR: "hybrid rail",
  CC: "cable car",
} as const;

export type NtdMode = keyof typeof NTD_MODES;

/** The two rail modes the rule leaves out that any of these agencies runs. */
export const EXTRA_MODES = {
  CR: "commuter rail",
  SR: "streetcar",
} as const;

export type ExtraMode = keyof typeof EXTRA_MODES;

export interface RecoveryRow {
  /** The atlas's own id for the system. */
  slug: string;
  city: string;
  /** The name a rider would use. */
  operator: string;
  /** The reporting agency's name as the federal dataset gives it. */
  agency: string;
  /** Federal agency id, five digits, leading zeros kept. */
  ntdId: string;
  modes: readonly NtdMode[];
  /** Unlinked passenger trips, twelve months, summed over `modes`. */
  upt2019: number;
  upt2025: number;
}

export const RECOVERY_ROWS: readonly RecoveryRow[] = [
  { slug: "atlanta", city: "Atlanta", operator: "MARTA", agency: "Metropolitan Atlanta Rapid Transit Authority", ntdId: "40022", modes: ["HR"], upt2019: 61778142, upt2025: 30791709 },
  { slug: "baltimore", city: "Baltimore", operator: "MTA Maryland", agency: "Maryland Transit Administration", ntdId: "30034", modes: ["HR", "LR"], upt2019: 13826239, upt2025: 10114924 },
  { slug: "boston", city: "Boston", operator: "MBTA", agency: "Massachusetts Bay Transportation Authority", ntdId: "10003", modes: ["HR", "LR"], upt2019: 215486357, upt2025: 151391624 },
  { slug: "charlotte", city: "Charlotte", operator: "CATS", agency: "City of Charlotte North Carolina", ntdId: "40008", modes: ["LR"], upt2019: 8875581, upt2025: 5905738 },
  { slug: "chicago", city: "Chicago", operator: "CTA", agency: "Chicago Transit Authority", ntdId: "50066", modes: ["HR"], upt2019: 218467141, upt2025: 138392897 },
  { slug: "dallas", city: "Dallas", operator: "DART", agency: "Dallas Area Rapid Transit", ntdId: "60056", modes: ["LR"], upt2019: 28069299, upt2025: 21621898 },
  { slug: "denver", city: "Denver", operator: "RTD", agency: "Denver Regional Transportation District", ntdId: "80006", modes: ["LR"], upt2019: 24585300, upt2025: 10568743 },
  { slug: "houston", city: "Houston", operator: "Houston METRO", agency: "Metropolitan Transit Authority of Harris County, Texas", ntdId: "60008", modes: ["LR"], upt2019: 18409049, upt2025: 12487325 },
  { slug: "los-angeles", city: "Los Angeles", operator: "LA Metro", agency: "Los Angeles County Metropolitan Transportation Authority", ntdId: "90154", modes: ["HR", "LR"], upt2019: 93171898, upt2025: 68708781 },
  { slug: "miami", city: "Miami", operator: "Miami-Dade Transit", agency: "County of Miami-Dade", ntdId: "40034", modes: ["HR", "MG"], upt2019: 27124622, upt2025: 22774036 },
  { slug: "minneapolis", city: "Minneapolis–St. Paul", operator: "Metro Transit", agency: "Metro Transit", ntdId: "50027", modes: ["LR"], upt2019: 25299442, upt2025: 13250072 },
  { slug: "new-york", city: "New York City", operator: "MTA New York City Transit", agency: "MTA New York City Transit", ntdId: "20008", modes: ["HR"], upt2019: 2723960145, upt2025: 2315209369 },
  { slug: "philadelphia", city: "Philadelphia", operator: "SEPTA", agency: "Southeastern Pennsylvania Transportation Authority", ntdId: "30019", modes: ["HR"], upt2019: 91253676, upt2025: 60138176 },
  { slug: "phoenix", city: "Phoenix", operator: "Valley Metro Rail", agency: "Valley Metro Rail, Inc.", ntdId: "90209", modes: ["LR"], upt2019: 15060207, upt2025: 10800090 },
  { slug: "portland", city: "Portland", operator: "TriMet", agency: "Tri-County Metropolitan Transportation District of Oregon", ntdId: "00008", modes: ["LR", "YR"], upt2019: 38749682, upt2025: 22190231 },
  { slug: "sacramento", city: "Sacramento", operator: "SacRT", agency: "Sacramento Regional Transit District", ntdId: "90019", modes: ["LR"], upt2019: 10710049, upt2025: 7390622 },
  { slug: "salt-lake-city", city: "Salt Lake City", operator: "UTA", agency: "Utah Transit Authority", ntdId: "80001", modes: ["LR"], upt2019: 17128008, upt2025: 13279002 },
  { slug: "san-diego", city: "San Diego", operator: "San Diego MTS", agency: "San Diego Metropolitan Transit System", ntdId: "90026", modes: ["LR"], upt2019: 38047192, upt2025: 41968404 },
  { slug: "san-francisco-muni", city: "San Francisco", operator: "Muni (SFMTA)", agency: "City and County of San Francisco", ntdId: "90015", modes: ["LR", "CC"], upt2019: 55418052, upt2025: 37802324 },
  { slug: "san-francisco-bart", city: "San Francisco Bay Area", operator: "BART", agency: "San Francisco Bay Area Rapid Transit District", ntdId: "90003", modes: ["HR", "MG", "YR"], upt2019: 127592425, upt2025: 61839909 },
  { slug: "san-jose", city: "San Jose", operator: "VTA", agency: "Santa Clara Valley Transportation Authority", ntdId: "90013", modes: ["LR"], upt2019: 8350771, upt2025: 4469887 },
  { slug: "seattle", city: "Seattle", operator: "Sound Transit", agency: "Central Puget Sound Regional Transit Authority", ntdId: "00040", modes: ["LR"], upt2019: 24761684, upt2025: 37948202 },
  { slug: "st-louis", city: "St. Louis", operator: "Metro (Bi-State)", agency: "Bi-State Development Agency of the Missouri-Illinois Metropolitan District", ntdId: "70006", modes: ["LR"], upt2019: 13087672, upt2025: 8337283 },
  { slug: "washington", city: "Washington, DC", operator: "WMATA", agency: "Washington Metropolitan Area Transit Authority", ntdId: "30030", modes: ["HR"], upt2019: 238248071, upt2025: 188550828 },
];

/**
 * The agencies the atlas does not hold. Together with the 24 above, these are
 * every agency in the federal dataset that reported boardings on one of the
 * five modes in every month of both years. Not part of the table on the page:
 * they are here to say what the median and BART's place would be with them.
 */
export interface OtherReporter {
  /** The reporting agency's name as the federal dataset gives it. */
  agency: string;
  ntdId: string;
  modes: readonly NtdMode[];
  upt2019: number;
  upt2025: number;
}

export const OTHER_REPORTERS: readonly OtherReporter[] = [
  { agency: "Jacksonville Transportation Authority", ntdId: "40040", modes: ["MG"], upt2019: 770189, upt2025: 252996 },
  { agency: "Pittsburgh Regional Transit", ntdId: "30022", modes: ["LR"], upt2019: 7423997, upt2025: 3104412 },
  { agency: "The Greater Cleveland Regional Transit Authority", ntdId: "50015", modes: ["HR", "LR"], upt2019: 7151569, upt2025: 3618173 },
  { agency: "Port Authority Transit Corporation", ntdId: "20075", modes: ["HR"], upt2019: 11107474, upt2025: 5865870 },
  { agency: "Niagara Frontier Transportation Authority", ntdId: "20004", modes: ["LR"], upt2019: 4404283, upt2025: 2453472 },
  { agency: "Transportation District Commission of Hampton Roads", ntdId: "30083", modes: ["LR"], upt2019: 1345122, upt2025: 876433 },
  { agency: "Staten Island Rapid Transit Operating Authority", ntdId: "20099", modes: ["HR"], upt2019: 7731849, upt2025: 5436672 },
  { agency: "Port Authority Trans-Hudson Corporation", ntdId: "20098", modes: ["HR"], upt2019: 90275181, upt2025: 64279458 },
  { agency: "Denton County Transportation Authority", ntdId: "60101", modes: ["YR"], upt2019: 387467, upt2025: 277263 },
  { agency: "North County Transit District", ntdId: "90030", modes: ["YR"], upt2019: 2475849, upt2025: 1777028 },
  { agency: "Detroit Transportation Corporation", ntdId: "50141", modes: ["MG"], upt2019: 1605583, upt2025: 1323589 },
  { agency: "Capital Metropolitan Transportation Authority", ntdId: "60048", modes: ["YR"], upt2019: 671133, upt2025: 621168 },
  { agency: "New Jersey Transit Corporation", ntdId: "20080", modes: ["LR", "YR"], upt2019: 23983330, upt2025: 22789286 },
  { agency: "Alternativa de Transporte Integrado", ntdId: "40094", modes: ["HR"], upt2019: 5234509, upt2025: 5156088 },
  { agency: "City of Seattle", ntdId: "00023", modes: ["MG"], upt2019: 1939224, upt2025: 2292743 },
];

/**
 * Commuter rail and streetcar boardings reported by the 24 agencies above, as
 * reported, whatever months each mode ran: Phoenix had no streetcar in 2019,
 * and Charlotte's and Atlanta's each have months with none. Not part of the
 * table on the page: they are here to say what the five-mode rule leaves out.
 */
export interface ExtraRail {
  /** The slug of the row in RECOVERY_ROWS this belongs to. */
  slug: string;
  ntdId: string;
  mode: ExtraMode;
  upt2019: number;
  upt2025: number;
}

export const EXTRA_RAIL: readonly ExtraRail[] = [
  { slug: "atlanta", ntdId: "40022", mode: "SR", upt2019: 298374, upt2025: 216966 },
  { slug: "baltimore", ntdId: "30034", mode: "CR", upt2019: 9187058, upt2025: 5298189 },
  { slug: "boston", ntdId: "10003", mode: "CR", upt2019: 31883589, upt2025: 29801677 },
  { slug: "charlotte", ntdId: "40008", mode: "SR", upt2019: 111603, upt2025: 689637 },
  { slug: "dallas", ntdId: "60056", mode: "CR", upt2019: 1987803, upt2025: 1478638 },
  { slug: "dallas", ntdId: "60056", mode: "SR", upt2019: 237680, upt2025: 165144 },
  { slug: "denver", ntdId: "80006", mode: "CR", upt2019: 9711377, upt2025: 8644691 },
  { slug: "minneapolis", ntdId: "50027", mode: "CR", upt2019: 767768, upt2025: 121754 },
  { slug: "philadelphia", ntdId: "30019", mode: "CR", upt2019: 35114104, upt2025: 27356050 },
  { slug: "philadelphia", ntdId: "30019", mode: "SR", upt2019: 24898413, upt2025: 14613651 },
  { slug: "phoenix", ntdId: "90209", mode: "SR", upt2019: 0, upt2025: 677417 },
  { slug: "salt-lake-city", ntdId: "80001", mode: "CR", upt2019: 5193879, upt2025: 4146976 },
  { slug: "san-francisco-muni", ntdId: "90015", mode: "SR", upt2019: 6741614, upt2025: 3571885 },
  { slug: "seattle", ntdId: "00040", mode: "CR", upt2019: 4612415, upt2025: 2029247 },
  { slug: "seattle", ntdId: "00040", mode: "SR", upt2019: 936957, upt2025: 1147409 },
];

/** 2025 boardings as a share of 2019 boardings. */
export const recoveryShare = (row: { upt2019: number; upt2025: number }): number =>
  row.upt2025 / row.upt2019;

/** Lowest share first. */
export const RECOVERY_RANKED: readonly RecoveryRow[] = [...RECOVERY_ROWS].sort(
  (a, b) => recoveryShare(a) - recoveryShare(b),
);

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

const sum = (values: readonly number[]): number =>
  values.reduce((total, value) => total + value, 0);

export const RECOVERY_MEDIAN: number = median(RECOVERY_ROWS.map(recoveryShare));

export function recoveryRow(slug: string): RecoveryRow {
  const row = RECOVERY_ROWS.find((candidate) => candidate.slug === slug);
  if (!row) throw new Error(`atlasFacts: no recovery row for "${slug}"`);
  return row;
}

/** 1 is the lowest share of the set. */
export const recoveryRank = (slug: string): number =>
  RECOVERY_RANKED.findIndex((row) => row.slug === slug) + 1;

/**
 * The 24 taken as one: all their 2025 boardings over all their 2019
 * boardings. The largest row is most of both totals, so this figure is mostly
 * that one system. It is why the page leads with the median, where every
 * agency counts once.
 */
export const RECOVERY_POOLED: number =
  sum(RECOVERY_ROWS.map((row) => row.upt2025)) / sum(RECOVERY_ROWS.map((row) => row.upt2019));

/** The row with the most 2019 boardings, and its part of all of them. */
export const LARGEST_ROW: RecoveryRow = [...RECOVERY_ROWS].sort((a, b) => b.upt2019 - a.upt2019)[0];
export const LARGEST_ROW_PART: number =
  LARGEST_ROW.upt2019 / sum(RECOVERY_ROWS.map((row) => row.upt2019));

/**
 * The wider mode rule: a row with its agency's commuter rail and streetcar
 * added. For these 24 agencies that is every rail mode they report.
 */
export function widerTotals(slug: string): { upt2019: number; upt2025: number } {
  const row = recoveryRow(slug);
  const extra = EXTRA_RAIL.filter((entry) => entry.slug === slug);
  return {
    upt2019: row.upt2019 + sum(extra.map((entry) => entry.upt2019)),
    upt2025: row.upt2025 + sum(extra.map((entry) => entry.upt2025)),
  };
}

export const widerShare = (slug: string): number => recoveryShare(widerTotals(slug));

/** Lowest share first, under the wider rule. */
export const WIDER_RANKED: readonly RecoveryRow[] = [...RECOVERY_ROWS].sort(
  (a, b) => widerShare(a.slug) - widerShare(b.slug),
);

export const WIDER_MEDIAN: number = median(RECOVERY_ROWS.map((row) => widerShare(row.slug)));

export const widerRank = (slug: string): number =>
  WIDER_RANKED.findIndex((row) => row.slug === slug) + 1;

/** One agency among all the federal reporters, whether or not the atlas holds it. */
export interface Reporter {
  /** City and operator for the 24 in the table; the federal agency name for the rest. */
  name: string;
  ntdId: string;
  modes: readonly NtdMode[];
  share: number;
  inTable: boolean;
}

/**
 * Every agency in the federal dataset that reported boardings on one of the
 * five modes in every month of both years: the 24 in the table and the
 * others, lowest share first.
 */
export const ALL_REPORTERS: readonly Reporter[] = [
  ...RECOVERY_ROWS.map((row) => ({
    name: `${row.city} ${row.operator}`,
    ntdId: row.ntdId,
    modes: row.modes,
    share: recoveryShare(row),
    inTable: true,
  })),
  ...OTHER_REPORTERS.map((row) => ({
    name: row.agency,
    ntdId: row.ntdId,
    modes: row.modes,
    share: recoveryShare(row),
    inTable: false,
  })),
].sort((a, b) => a.share - b.share);

export const ALL_REPORTERS_MEDIAN: number = median(ALL_REPORTERS.map((reporter) => reporter.share));

/** 1 is the lowest share of all the reporters. */
export const allReportersRank = (ntdId: string): number =>
  ALL_REPORTERS.findIndex((reporter) => reporter.ntdId === ntdId) + 1;

/** "48.5%": one decimal, which is all a revised monthly series supports. */
export const percent = (share: number): string => `${(share * 100).toFixed(1)}%`;

/** "43%", for the two round figures in the Limit line. */
export const wholePercent = (share: number): string => `${Math.round(share * 100)}%`;

/**
 * "61.84M". Two decimals, so that the two counts printed beside a share
 * divide to that share: 61.8 over 127.6 is 48.4%, not the 48.5% the full
 * counts give.
 */
export const millions = (count: number): string => `${(count / 1_000_000).toFixed(2)}M`;

/** "23,129". */
export const grouped = (count: number): string => count.toLocaleString("en-US");

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

/** "2026-11-27" to "27 November 2026", without a Date and its time zone. */
export function longDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** 1 to "the lowest", 2 to "the second-lowest". */
export function rankPhrase(rank: number): string {
  const words = ["", "the lowest", "the second-lowest", "the third-lowest", "the fourth-lowest", "the fifth-lowest"];
  return words[rank] ?? `number ${rank} from the bottom`;
}

/** "a", "a and b", "a, b and c". */
export function listed(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/**
 * Where a reader can re-run the comparison. Both links name portfolio/rebuild,
 * the branch the site is built from, so they lead to the script and the saved
 * pull that shipped with the page.
 */
export const REPRODUCE = {
  command: "node scripts/reproduce-rail-recovery.mjs",
  script: "scripts/reproduce-rail-recovery.mjs",
  url: "https://github.com/ColonelKernel/zachscheffler-com/blob/portfolio/rebuild/scripts/reproduce-rail-recovery.mjs",
  /**
   * The federal answer on the date in NTD.retrieved, saved beside the script,
   * and the option that makes the script read it instead of asking again.
   */
  savedPull: "scripts/data/ntd-rail-monthly.json",
  savedPullUrl: "https://github.com/ColonelKernel/zachscheffler-com/blob/portfolio/rebuild/scripts/data/ntd-rail-monthly.json",
  savedOption: "--saved",
} as const;

/**
 * The two parts of the case page that the home page links to directly. The
 * values are the ids of those sections, and so the ends of two addresses.
 */
export const ATLAS_SECTIONS = {
  comparison: "comparison",
  didNotSurvive: "did-not-survive",
} as const;

/** A coefficient as the atlas's script prints it: three decimals, signed. */
export const coefficient = (value: number): string =>
  `${value < 0 ? "−" : "+"}${Math.abs(value).toFixed(3)}`;

/**
 * Who did what. The atlas README credits the AI assistant, so the site does
 * too. The first result was dropped before it was published: the model
 * script's own header says the question "stopped it being published".
 */
export const ATLAS_ROLE =
  "I chose the question and the sources, directed the build with an AI coding assistant, and did the checking, " +
  "which included dropping my first cross-city result before it was published.";

/** The question the comparison answers, as the first evidence card states it. */
export const RECOVERY_QUESTION =
  "Before an agency sets ridership assumptions for its fare and service plans, how far has its rail ridership " +
  "recovered compared with other US rail systems?";

const BART = recoveryRow("san-francisco-bart");
const VTA = recoveryRow("san-jose");
const MUNI = recoveryRow("san-francisco-muni");
const SACRAMENTO = recoveryRow("sacramento");
const DENVER = recoveryRow("denver");

/** The Finding line of the first evidence card, built from the rows above. */
export const RECOVERY_FINDING =
  `In ${NTD.compareYear} the ${RECOVERY_ROWS.length} systems carried a median ${percent(RECOVERY_MEDIAN)} ` +
  `of their ${NTD.baseYear} rail boardings. BART carried ${percent(recoveryShare(BART))} ` +
  `(${millions(BART.upt2025)} against ${millions(BART.upt2019)}); ` +
  `VTA light rail ${percent(recoveryShare(VTA))}, ` +
  `Muni light rail and cable cars ${percent(recoveryShare(MUNI))}, ` +
  `Sacramento light rail ${percent(recoveryShare(SACRAMENTO))}.`;

/**
 * The same comparison in one line, for the first screen of the home page. It
 * names the source, because "the federal count" could be anyone's.
 */
export const RECOVERY_PROOF =
  `In National Transit Database figures, ${RECOVERY_ROWS.length} US rail systems carried a median ` +
  `${percent(RECOVERY_MEDIAN)} of their ${NTD.baseYear} boardings in ${NTD.compareYear}. ` +
  `BART carried ${percent(recoveryShare(BART))}.`;

/** Denver with and without its commuter rail, for the Limit line. */
export const DENVER_LIGHT_RAIL_ONLY = wholePercent(recoveryShare(DENVER));
export const DENVER_WITH_COMMUTER_RAIL = wholePercent(widerShare(DENVER.slug));
