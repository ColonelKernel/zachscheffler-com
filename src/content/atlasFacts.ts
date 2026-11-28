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
 * scripts/reproduce-rail-recovery.mjs re-pulls the same rows and prints them
 * beside the ones here. It reads this file as text, so keep each row on one
 * line in the shape below. atlasFacts.test.ts fails if the script can no
 * longer read them.
 *
 * Imported by page components only. cv.ts and routeMeta.ts are loaded by the
 * Vite build plugins and must not import this; the two sentences there that
 * quote these numbers are literals, pinned to this module by test.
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
  withdrawnDensityP: 0.0001,
  densityPAfterClustering: 0.07,
  n: 196,
  adjustedR2: 0.676,
  populationElasticity: 0.376,
  ageElasticity: 0.348,
  /** Specification D, before station counts enter as a control. */
  ageElasticityBeforeStations: 0.628,
  /** Specification D with Asia in the sample, and specification E without it. */
  boardingsWithAsia: 1.048,
  boardingsWithoutAsia: -1.015,
  /** Geometric-mean trips per capita by counting convention. */
  tripsPerCapita: { journeys: 52, entries: 47, boardings: 32 },
  countriesOnOneConvention: 49,
  countries: 58,
} as const;

/** National Transit Database monthly module, as published on data.transportation.gov. */
export const NTD = {
  name: "National Transit Database, monthly ridership",
  host: "data.transportation.gov",
  datasetId: "8bui-9xvu",
  url: "https://data.transportation.gov/d/8bui-9xvu",
  measure: "unlinked passenger trips",
  retrieved: "2026-11-27",
  baseYear: 2019,
  compareYear: 2025,
} as const;

/** The rail modes summed, the same five the atlas's loader uses. */
export const NTD_MODES = {
  HR: "heavy rail",
  LR: "light rail",
  MG: "automated guideway",
  YR: "hybrid rail",
  CC: "cable car",
} as const;

export type NtdMode = keyof typeof NTD_MODES;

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
 * Denver's commuter rail over the same months, kept only to size how much the
 * rail-modes-only rule moves one system. Not part of the comparison.
 */
export const DENVER_COMMUTER_RAIL = { ntdId: "80006", mode: "CR", upt2019: 9711377, upt2025: 8644691 } as const;

/** 2025 boardings as a share of 2019 boardings. */
export const recoveryShare = (row: Pick<RecoveryRow, "upt2019" | "upt2025">): number =>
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

export const RECOVERY_MEDIAN: number = median(RECOVERY_ROWS.map(recoveryShare));

export function recoveryRow(slug: string): RecoveryRow {
  const row = RECOVERY_ROWS.find((candidate) => candidate.slug === slug);
  if (!row) throw new Error(`atlasFacts: no recovery row for "${slug}"`);
  return row;
}

/** 1 is the lowest share of the set. */
export const recoveryRank = (slug: string): number =>
  RECOVERY_RANKED.findIndex((row) => row.slug === slug) + 1;

/** "48.5%": one decimal, which is all a revised monthly series supports. */
export const percent = (share: number): string => `${(share * 100).toFixed(1)}%`;

/** "43%", for the two round figures in the Limit line. */
export const wholePercent = (share: number): string => `${Math.round(share * 100)}%`;

/** "61.8M". */
export const millions = (count: number): string => `${(count / 1_000_000).toFixed(1)}M`;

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
  const words = ["", "the lowest", "the second-lowest", "the third-lowest"];
  return words[rank] ?? `number ${rank} from the bottom`;
}

/**
 * Where a reader can re-run the comparison. The script lives in this site's
 * repository, so the link resolves once the branch that carries it is public.
 */
export const REPRODUCE = {
  command: "node scripts/reproduce-rail-recovery.mjs",
  script: "scripts/reproduce-rail-recovery.mjs",
  url: "https://github.com/ColonelKernel/zachscheffler-com/blob/portfolio/rebuild/scripts/reproduce-rail-recovery.mjs",
} as const;

/**
 * The two parts of the case page that the home page links to directly. The
 * values are the ids of those sections.
 */
export const ATLAS_SECTIONS = {
  comparison: "comparison",
  withdrawn: "withdrawn",
} as const;

/** A coefficient as the atlas's script prints it: three decimals, signed. */
export const coefficient = (value: number): string =>
  `${value < 0 ? "\u2212" : "+"}${Math.abs(value).toFixed(3)}`;

/**
 * Who did what. The atlas README credits the AI assistant, so the site does
 * too. Draft wording, awaiting Zach's edit.
 */
export const ATLAS_ROLE =
  "I chose the question and the sources, directed the build with an AI coding assistant, and did the checking, " +
  "including withdrawing my own first cross-city result when it failed.";

/** The question the comparison answers, as the first evidence card states it. */
export const RECOVERY_QUESTION =
  "Before an agency sets ridership assumptions for its fare and service plans, how far has its rail ridership " +
  "recovered compared with peer systems?";

const BART = recoveryRow("san-francisco-bart");
const VTA = recoveryRow("san-jose");
const MUNI = recoveryRow("san-francisco-muni");
const SACRAMENTO = recoveryRow("sacramento");
const DENVER = recoveryRow("denver");

/** The Finding line of the first evidence card, built from the rows above. */
export const RECOVERY_FINDING =
  `In ${NTD.compareYear} the median of the ${RECOVERY_ROWS.length} systems carried ${percent(RECOVERY_MEDIAN)} ` +
  `of its ${NTD.baseYear} rail boardings. BART carried ${percent(recoveryShare(BART))} ` +
  `(${millions(BART.upt2025)} against ${millions(BART.upt2019)}); ` +
  `VTA light rail ${percent(recoveryShare(VTA))}, ` +
  `Muni light rail and cable cars ${percent(recoveryShare(MUNI))}, ` +
  `Sacramento light rail ${percent(recoveryShare(SACRAMENTO))}.`;

/**
 * The same comparison in one line, for the first screen of the home page. It
 * keeps the Finding's wording ("the median of the systems"): with an even
 * number of systems there is no single system in the middle to point at.
 */
export const RECOVERY_PROOF =
  `In ${NTD.compareYear} the median of ${RECOVERY_ROWS.length} US rail systems carried ${percent(RECOVERY_MEDIAN)} ` +
  `of its ${NTD.baseYear} boardings, by the federal count. BART carried ${percent(recoveryShare(BART))}.`;

/** Denver with and without its commuter rail, for the Limit line. */
export const DENVER_LIGHT_RAIL_ONLY = wholePercent(recoveryShare(DENVER));
export const DENVER_WITH_COMMUTER_RAIL = wholePercent(
  recoveryShare({
    upt2019: DENVER.upt2019 + DENVER_COMMUTER_RAIL.upt2019,
    upt2025: DENVER.upt2025 + DENVER_COMMUTER_RAIL.upt2025,
  }),
);
