import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import { ROUTE_JSONLD } from "@/app/routeStructuredData";
import {
  REPO_ROOT,
  importChain,
  importsOf,
  professionalSources,
  resolveImport,
  walkImports,
} from "@/test/importWalk";

import { CV_PDF_PROPERTIES } from "../../build/emitCvPdfPlugin";
import { proseOf } from "./claimRules";
import { CV_PROFILE } from "./cv";
import { drawCvPdf, type CvPdfDoc } from "./cvPdf";
import { PROFESSIONAL_ENTRY_FILES, PROFESSIONAL_EXTRA_FILES, PROFESSIONAL_PAGES } from "./professionalSurfaces";
import {
  SURFACE_RULES,
  describeHit,
  findOnSurface,
  findPhoneLinks,
  findPhoneNumbers,
  findStreetAddresses,
  isWebAddress,
  joinLines,
  stringsIn,
  valuesIn,
  type SurfaceRuleId,
} from "./surfaceRules";

/**
 * No phone number and no street address anywhere, and no placeholder text on
 * the professional pages, checked everywhere this side of a browser.
 *
 * The rules and what they can and cannot catch are in surfaceRules.ts. This
 * file holds each rule to its examples, then runs the rules over the copy of
 * the professional pages (as source and as finished strings), over the
 * structured data of every route, and over every line the CV PDF draws. It
 * reads the text files of the whole repository for phone numbers and the
 * links that dial. tests/e2e/surface.spec.ts reads the pages as a browser
 * draws them. The never-claim checks read the same files and pages, and this
 * file checks that they take them from the same list.
 *
 * A source file wraps a line of copy wherever the code does, so its lines
 * are joined before they are read, and so is each finished string.
 */

const read = (path: string) => readFileSync(join(REPO_ROOT, path), "utf8");
const toRepoPath = (absolute: string) => relative(REPO_ROOT, absolute).split(sep).join("/");

const lines = (hits: Record<string, string[]>) =>
  Object.entries(hits).flatMap(([where, found]) => found.map((hit) => `${where}: ${hit}`));

/** Every hit in each named text, one line per hit, with where it was found. */
function hitsIn(
  texts: Record<string, readonly string[]>,
  options: Parameters<typeof findOnSurface>[1] = {},
): string[] {
  return lines(
    Object.fromEntries(
      Object.entries(texts).map(([where, found]) => [
        where,
        found.flatMap((text) => findOnSurface(text, options).map(describeHit)),
      ]),
    ),
  );
}

/**
 * Whether a snippet is one of the made-up examples: a US number on 555-0100
 * to 555-0199 in the 555 area, a country code followed by zeros, or, for a
 * link with no digits, one to someone called example.
 */
function madeUp(snippet: string): boolean {
  const digits = snippet.replace(/\D/g, "");
  if (!digits) return /example/i.test(snippet);
  return /^1?55555501\d\d$/.test(digits) || /^[1-9]\d{0,2}0{7,}$/.test(digits);
}

/** The named entities a space, a dash or an ampersand can be written as. */
const CODE_POINTS: Record<string, number> = {
  nbsp: 0xa0,
  thinsp: 0x2009,
  hyphen: 0x2010,
  ndash: 0x2013,
  mdash: 0x2014,
  minus: 0x2212,
  amp: 0x26,
};

/**
 * Text with its escapes and entities turned back into the characters they
 * stand for. A dash written as an escape in source is still a dash on the
 * page.
 */
function decoded(text: string): string {
  // A number past the last code point is not a character; it stays as written.
  const char = (code: number, written: string) => (code <= 0x10ffff ? String.fromCodePoint(code) : written);
  return text
    .replace(/\\u\{([0-9a-fA-F]+)\}/g, (written, hex: string) => char(Number.parseInt(hex, 16), written))
    .replace(/\\u([0-9a-fA-F]{4})/g, (written, hex: string) => char(Number.parseInt(hex, 16), written))
    .replace(/\\x([0-9a-fA-F]{2})/g, (written, hex: string) => char(Number.parseInt(hex, 16), written))
    .replace(/&#x([0-9a-fA-F]+);/g, (written, hex: string) => char(Number.parseInt(hex, 16), written))
    .replace(/&#(\d+);/g, (written, decimal: string) => char(Number(decimal), written))
    .replace(/&([a-z]+);/g, (written, name: string) =>
      name in CODE_POINTS ? String.fromCodePoint(CODE_POINTS[name]) : written,
    );
}

/**
 * The words in an HTML file: what sits between its tags, and the attributes
 * a reader or a crawler is given. Its comments and scripts are not words.
 */
function htmlProse(html: string): string {
  const page = html.replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ");
  const attributes = [...page.matchAll(/\s(?:content|alt|title|aria-label)="([^"]*)"/g)].map((match) => match[1]);
  return [...attributes, page.replace(/<[^>]*>/g, "\n")].join("\n");
}

/**
 * What a reader can get from a source file: its copy without its comments,
 * with its wrapped lines joined. A stylesheet's words are the strings it
 * draws with `content`. The strings of a JSON file and of a stylesheet are
 * read one by one, so two of them are never joined into one number.
 */
function proseFor(path: string, source = read(path)): string[] {
  const texts = (): string[] => {
    if (/\.[cm]?[jt]sx?$/.test(path)) return [decoded(proseOf(source))];
    if (/\.(?:html|svg)$/.test(path)) return [decoded(htmlProse(source))];
    if (path.endsWith(".json")) return stringsIn(JSON.parse(source));
    if (path.endsWith(".css")) return [...source.matchAll(/content:\s*(["'])(.*?)\1/g)].map((match) => match[2]);
    if (/\.(?:md|txt|csv)$/.test(path)) return [source];
    throw new Error(`${path}: this test has no way to read the words in this kind of file`);
  };
  return texts().map(joinLines);
}

/**
 * An example as a source file can wrap it: the line breaks at its last space
 * or hyphen, and the next line is indented.
 */
const wrapped = (text: string) => text.replace(/[ -](?=[^ -]*$)/, "\n            ");

/** The first example a rule has to catch. */
const exampleOf = (id: SurfaceRuleId) => SURFACE_RULES.find((rule) => rule.id === id)!.mustCatch[0];

const digitsOf = (text: string) => text.replace(/\D/g, "");

// ---------------------------------------------------------------------------

describe("surface rules", () => {
  it("cover the phone number, the links that dial, the street address and placeholder text", () => {
    expect(SURFACE_RULES.map((rule) => rule.id)).toEqual([
      "phone-number",
      "phone-link",
      "street-address",
      "placeholder",
    ]);
  });

  for (const rule of SURFACE_RULES) {
    it(`${rule.id}: catches its examples`, () => {
      expect(rule.mustCatch.length).toBeGreaterThanOrEqual(3);
      expect(rule.mustCatch.filter((text) => rule.find(text).length === 0)).toEqual([]);
    });

    it(`${rule.id}: lets the near misses through`, () => {
      expect(rule.mustPass.length).toBeGreaterThanOrEqual(3);
      // No rule may fire, not just this one, and with the strictest options:
      // these are things the site wants to be able to say.
      const flagged = rule.mustPass.flatMap((text) =>
        findOnSurface(text, { unbroken: true }).map((hit) => `${JSON.stringify(text)} ${describeHit(hit)}`),
      );
      expect(flagged).toEqual([]);
    });
  }

  it("phone-number: lets a signed figure with its years or its error in brackets through", () => {
    // INTERNATIONAL_JOIN lets a bracket into a number only round a short
    // group of digits that closes, as round the "0" in "+44 (0)20". Nothing
    // else keeps these two out, so they hold that part of the pattern. As
    // with the near misses above, no rule may fire.
    const flagged = ["+4 (2019-2025)", "+123 (0.2123)"].flatMap((text) =>
      findOnSurface(text, { unbroken: true }).map((hit) => `${JSON.stringify(text)} ${describeHit(hit)}`),
    );
    expect(flagged).toEqual([]);
  });

  it("reports unbroken digits only when asked to", () => {
    const unbroken = SURFACE_RULES.find((rule) => rule.id === "phone-number")?.unbroken ?? [];
    expect(unbroken.length).toBeGreaterThanOrEqual(3);
    expect(unbroken.filter((text) => findPhoneNumbers(text, { unbroken: true }).length === 0)).toEqual([]);
    expect(unbroken.flatMap((text) => findPhoneNumbers(text))).toEqual([]);
  });

  it("returns the four common US spellings as whole numbers", () => {
    for (const number of ["(555) 555-0142", "555-555-0142", "555.555.0142", "+1 555 555 0142"]) {
      expect(findPhoneNumbers(`Call ${number} today.`)).toEqual([number]);
    }
  });

  it("reads a dash written as an escape or an entity as a dash", () => {
    expect(findPhoneNumbers(decoded("555\\u2013555\\u20130143"))).toHaveLength(1);
    expect(findPhoneNumbers(decoded("555&ndash;555&#8211;0144"))).toHaveLength(1);
    expect(findPhoneNumbers(decoded("555&nbsp;555&#x2011;0145"))).toHaveLength(1);
  });

  it("reads a number or an address that wraps onto the next line, once the lines are joined", () => {
    // In copy, in a comment, in Markdown and in a configuration file, and
    // across the blocks and the table cells of a page.
    for (const text of [
      "My number is (555)\n            555-0146, and",
      " * Call 555 555\n * 0147 after six.",
      "// Call +1 555\n// 555 0148",
      "call +1 555\n555 0149 or write",
      "# Call 555-555-\n# 0150",
      "Phone\n(555)\n\n555-0151",
      "555\t555\t0152",
    ]) {
      expect(findPhoneNumbers(text), JSON.stringify(text)).toEqual([]);
      expect(findPhoneNumbers(joinLines(text)), JSON.stringify(text)).toHaveLength(1);
    }
    expect(findStreetAddresses("at 12 Example\n            Street.")).toEqual([]);
    expect(findStreetAddresses(joinLines("at 12 Example\n            Street."))).toEqual(["12 Example Street"]);
  });

  it("keeps every example made up", () => {
    // These lists are the one place a number or an address may be written
    // down, so each one has to be obviously not a real one.
    const numbers = SURFACE_RULES.filter((rule) => rule.id === "phone-number" || rule.id === "phone-link")
      .flatMap((rule) => [...rule.mustCatch, ...(rule.unbroken ?? [])]);
    expect(numbers.filter((text) => !madeUp(text))).toEqual([]);

    const streets = SURFACE_RULES.find((rule) => rule.id === "street-address")?.mustCatch ?? [];
    const notMadeUp = streets.filter((text) => {
      const named = /exampl|ejempl|exempl/i.test(text);
      const numberedWithZeros = /^0+ /.test(text);
      // A flat, a suite or a box on its own locates no one.
      const unitOrBox = /^(?:Apt|Suite|Unit|P\.?O\.? ?Box)\b/.test(text);
      const stateAndZip = /^[A-Z]{2} 0{5}\b/.test(text);
      return !(named || numberedWithZeros || unitOrBox || stateAndZip);
    });
    expect(notMadeUp).toEqual([]);
    expect(streets.flatMap((text) => text.match(/\b\d{5}\b/g) ?? []).filter((zip) => zip !== "00000")).toEqual([]);
  });
});

// ---------------------------------------------------------------------------

/** The music side of the site: its pages, what only they draw, and the audio engine. */
const MUSIC = [
  "src/pages/WorkPage.tsx",
  "src/pages/MusicAnalyticsPage.tsx",
  "src/pages/tools/",
  "src/features/",
  "src/components/MusicAnalytics/",
  "src/components/Blipblox/",
  "src/components/DrumMachine/",
  "src/components/ModeVisualizer/",
  "src/components/tools/",
  "src/components/AudioPlaylist.tsx",
  "src/content/work.ts",
  // The audio engine, and the state that drives it.
  "src/music-core/",
  "src/state/",
];

/**
 * The two tables that hold every route. Only their entries for the
 * professional pages are read with the pages' copy. The structured data of
 * every route is read further down, and tests/e2e/surface.spec.ts reads
 * every route's page.
 */
const ROUTE_TABLES: Record<string, Record<string, unknown>> = {
  "src/app/routeMeta.ts": ROUTE_META,
  "src/app/routeStructuredData.ts": ROUTE_JSONLD,
};

/**
 * Every string the pages' data modules export, by file, as the pages finish
 * them: each content module the walk reaches, whole, and the route tables'
 * entries for the professional pages. Each string is read as one line, the
 * way a page draws it.
 */
async function finishedStrings(sources: readonly string[]): Promise<Record<string, string[]>> {
  const finished: Record<string, string[]> = {};
  for (const [path, table] of Object.entries(ROUTE_TABLES)) {
    finished[path] = stringsIn(PROFESSIONAL_PAGES.map((page) => table[page.key])).map(joinLines);
  }
  for (const path of sources.filter((source) => /^src\/content\/[^/]+\.ts$/.test(source))) {
    finished[path] = stringsIn(await import(/* @vite-ignore */ join(REPO_ROOT, path))).map(joinLines);
  }
  return finished;
}

/**
 * The never-claim check of the source, and the two browser tests that read
 * the professional pages. A test file is never imported, so each is read as
 * text.
 */
const NEVER_CLAIM_TEST = "src/content/claims.test.ts";
const BROWSER_TESTS = ["tests/e2e/claims.spec.ts", "tests/e2e/surface.spec.ts"];

/** The repository files that the file at `path` imports for their values. */
const importedFiles = (path: string): string[] =>
  importsOf(read(path), path).flatMap((specifier) => resolveImport(path, specifier) ?? []);

/**
 * What a list of files or pages would name: a file the walk reads, a route's
 * key or a route's path.
 */
const namesFrom = (sources: readonly string[]): ReadonlySet<string> =>
  new Set([...sources, ...Object.keys(ROUTE_META), ...Object.values(ROUTE_META).map((route) => route.path)]);

/**
 * Each place `text` writes two names in a row, the way a list does: two
 * quoted strings with nothing but a comma, white space or a line comment
 * between them, each one of `names`.
 */
function listsIn(text: string, names: ReadonlySet<string>): string[] {
  const pairs = text.matchAll(/(["'`])([^"'`\n]*)\1(?=\s*,(?:\s|\/\/[^\n]*)*(["'`])([^"'`\n]*)\3)/g);
  return [...pairs]
    .filter(([, , first, , second]) => names.has(first) && names.has(second))
    .map(([, , first, , second]) => `${first}, ${second}`);
}

/** Each professional page's path, in quotes, and each ready selector that `text` writes out. */
const pagesWrittenIn = (text: string): string[] =>
  PROFESSIONAL_PAGES.flatMap(({ key, ready }) => {
    const { path } = ROUTE_META[key];
    return [`"${path}"`, `'${path}'`, `\`${path}\``, ready].filter((written) => text.includes(written));
  });

describe("the professional pages' sources", () => {
  const sources = professionalSources();

  it("are found by reading the imports the build follows, and no others", () => {
    const source = [
      'import A from "./a";',
      'import { b, type C } from "@/b";',
      'import type { D } from "./d";',
      'import "./e.css";',
      'export { f } from "../f";',
      'export * from "./g";',
      'export type { H } from "./h";',
      'const I = lazy(() => import("./i"));',
      '// import J from "./j";',
      '/* import K from "./k"; */',
      // Code and copy that hold the word "from" before a path are not imports.
      'export const ROWS = Array.from("./rows");',
      '  The counts come from "./notes" in the atlas.',
      'import React from "react";',
    ].join("\n");
    expect(importsOf(source).sort()).toEqual(["../f", "./a", "./e.css", "./g", "./i", "@/b", "react"]);
    // A module named when the code runs cannot be followed, so it stops the walk.
    expect(() => importsOf("const Page = lazy(() => import(`./pages/${name}`));", "Pages.tsx")).toThrow(
      /Pages\.tsx names a module with something other than a plain string/,
    );
    expect(() => importsOf("const load = (path: string) => import(path);")).toThrow(/plain string/);

    expect(resolveImport("src/pages/CVPage.tsx", "@/content/cv")).toBe("src/content/cv.ts");
    expect(resolveImport("src/content/cv.ts", "./positioning")).toBe("src/content/positioning.ts");
    expect(resolveImport("src/content/cv.ts", "react")).toBeNull();
    expect(() => resolveImport("src/content/cv.ts", "./no-such-module")).toThrow(/names no file/);
  });

  it("name each page by its route and by the component App.tsx loads for it", () => {
    const app = read("src/App.tsx");
    for (const page of PROFESSIONAL_PAGES) {
      expect(ROUTE_META[page.key], page.key).toBeDefined();
      const loaded = app.match(new RegExp(`\\b${page.key}: lazy\\(\\(\\) => import\\("([^"]+)"\\)\\)`))?.[1];
      expect(loaded, `App.tsx loads no page for ${page.key}`).toBeDefined();
      expect(resolveImport("src/App.tsx", loaded!)).toBe(page.source);
    }
  });

  it("list, beside the pages, only files that exist, that no page imports, and that say why", () => {
    const imported = walkImports(PROFESSIONAL_ENTRY_FILES).files;
    for (const { path, why } of PROFESSIONAL_EXTRA_FILES) {
      expect(existsSync(join(REPO_ROOT, path)), `${path} is listed but missing`).toBe(true);
      expect(imported, `${path} is imported by a page, so the walk finds it`).not.toContain(path);
      expect(why.length, path).toBeGreaterThan(30);
    }
  });

  it("are listed, like the rules, in a module with no imports", () => {
    // The browser tests load the list and both sets of rules in Node, outside
    // Vite, and anything these modules imported would load there too: a module
    // that needs Vite or a browser to load would stop the suite.
    for (const path of [
      "src/content/professionalSurfaces.ts",
      "src/content/surfaceRules.ts",
      "src/content/claimRules.ts",
    ]) {
      expect(importsOf(read(path), path), path).toEqual([]);
    }
  });

  it("start from the shell, the pages and the files beside them, and go further", () => {
    for (const path of [...PROFESSIONAL_ENTRY_FILES, ...PROFESSIONAL_EXTRA_FILES.map((extra) => extra.path)]) {
      expect(sources).toContain(path);
    }
    // Two imports in: the home page imports the cards, and the cards import
    // their content.
    expect(sources).toContain("src/content/evidence.ts");
    expect(sources).toEqual([...sources].sort());
  });

  it("are what the never-claim checks read too, from the same list", () => {
    // The never-claim check of the source takes its files from the walk, as
    // this file does, and both browser tests take their pages from the list
    // in professionalSurfaces.ts. None writes down a file or a page of its
    // own, so a module a page starts to import, or a page added to the list,
    // is read by every check from that day on.
    const names = namesFrom(sources);

    expect(importedFiles(NEVER_CLAIM_TEST)).toEqual(
      expect.arrayContaining(["src/test/importWalk.ts", "src/content/professionalSurfaces.ts"]),
    );
    expect(read(NEVER_CLAIM_TEST)).toMatch(/=\s*professionalSources\(\)/);
    expect(listsIn(read(NEVER_CLAIM_TEST), names)).toEqual([]);

    for (const path of BROWSER_TESTS) {
      expect(importedFiles(path), path).toContain("src/content/professionalSurfaces.ts");
      expect(read(path), path).toMatch(/\bof\s+PROFESSIONAL_PAGES\b/);
      expect(listsIn(read(path), names), path).toEqual([]);
      expect(pagesWrittenIn(read(path)), path).toEqual([]);
    }
  });

  it("would notice a check that keeps a list of files or pages of its own", () => {
    // Without this, a reading that found nothing would make the test above
    // pass forever. Each plant is a list of the kind it looks for: files,
    // route keys, and pages with their ready selectors.
    const names = namesFrom(sources);
    const [first, second] = sources;
    const files = `const SOURCES = [\n  "${first}",\n  // the next one\n  "${second}",\n];`;
    expect(listsIn(files, names)).toEqual([`${first}, ${second}`]);

    const keys = PROFESSIONAL_PAGES.map((page) => page.key);
    const routes = `const ROUTES = [${keys.map((key) => `"${key}"`).join(", ")}] as const;`;
    expect(listsIn(routes, names)).toEqual(keys.slice(1).map((key, index) => `${keys[index]}, ${key}`));

    const pages = PROFESSIONAL_PAGES.map(({ key, ready }) => `  { path: "${ROUTE_META[key].path}", ready: '${ready}' },`);
    expect(pagesWrittenIn(`const PAGES = [\n${pages.join("\n")}\n];`)).toEqual(
      PROFESSIONAL_PAGES.flatMap(({ key, ready }) => [`"${ROUTE_META[key].path}"`, ready]),
    );
  });

  it("do not reach the music pages", () => {
    // Each entry names something that exists, so a folder that moves cannot
    // leave this check looking at nothing.
    expect(MUSIC.filter((path) => !existsSync(join(REPO_ROOT, path)))).toEqual([]);
    const walk = walkImports([...PROFESSIONAL_ENTRY_FILES, ...PROFESSIONAL_EXTRA_FILES.map((extra) => extra.path)]);
    const reached = walk.files.filter((path) => MUSIC.some((music) => path === music || path.startsWith(music)));
    // Each one as the chain of imports that reaches it, so a failure says
    // which import to look at.
    expect(reached.map((path) => importChain(walk, path).join(" -> "))).toEqual([]);
  });

  it("would notice each kind of hit planted in a real file, on one line or wrapped onto the next", () => {
    // Without this, a reader that returned no words would make the next test
    // pass forever. The paragraph in About wraps at about a hundred columns,
    // and a plant can wrap with it.
    const path = "src/components/About.tsx";
    const about = read(path);
    for (const rule of SURFACE_RULES) {
      for (const example of [rule.mustCatch[0], wrapped(rule.mustCatch[0])]) {
        const planted = about.replace("</p>", ` ${example}</p>`);
        expect(planted, path).not.toBe(about);
        const found = proseFor(path, planted).flatMap((text) => findOnSurface(text));
        expect(found.map((hit) => hit.rule), JSON.stringify(example)).toContain(rule.id);
      }
    }
  });

  it("hold no phone number, phone link, street address or placeholder in their prose", () => {
    // Source code, so ten digits in a row are a count: atlasFacts.ts holds
    // ridership as plain integers. The finished strings below and the pages
    // in the browser are read for those as well.
    const texts = Object.fromEntries(sources.map((path) => [path, proseFor(path)]));
    expect(hitsIn(texts)).toEqual([]);
  });

  it("hold none in the finished strings their modules export", async () => {
    // A sentence built by joining pieces exists whole only here and on the
    // page, so the source scan above cannot see it. These are finished
    // strings, so ten digits in a row count as a number too.
    const finished = await finishedStrings(sources);
    // The CV, the cards, the positioning lines and the professional pages'
    // entries in the route tables at the least, each with its copy in it.
    for (const path of [
      "src/content/cv.ts",
      "src/content/evidence.ts",
      "src/content/positioning.ts",
      "src/app/routeMeta.ts",
      "src/app/routeStructuredData.ts",
    ]) {
      expect(sources, path).toContain(path);
      expect(finished[path]?.length ?? 0, `${path} exports its copy`).toBeGreaterThan(3);
    }
    expect(hitsIn(finished, { unbroken: true })).toEqual([]);
  });
});

// ---------------------------------------------------------------------------

/**
 * The repository is public, so all of it is read: the site and the code
 * around it, the documents and specs, the Supabase functions and migrations,
 * the CI workflows, and the files at the top.
 */
const SCANNED = ["src", "public", "tests", "build", "scripts", "docs", "specs", "supabase", ".github"];
/** Files of text by their extension, Netlify's "_headers" and "_redirects", and names in capitals such as LICENSE. */
const TEXT_FILE = /\.(?:[cm]?[jt]sx?|css|html|json|md|txt|xml|svg|csv|toml|ya?ml|vtt|sql)$|^_[a-z]+$|^[A-Z]+$/;

/**
 * The two files allowed to hold a phone number or a link that dials, as long
 * as every one is a made-up example.
 */
const EXAMPLE_FILES = ["src/content/surfaceRules.ts", "src/content/surfaceRules.test.ts"];

function textFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return textFiles(path);
    return TEXT_FILE.test(name) ? [toRepoPath(path)] : [];
  });
}

const siteFiles = () => [
  ...SCANNED.flatMap((dir) => textFiles(join(REPO_ROOT, dir))),
  ...readdirSync(REPO_ROOT).filter((name) => TEXT_FILE.test(name) && statSync(join(REPO_ROOT, name)).isFile()),
];

/**
 * Every link that dials and every phone number written with something
 * between its groups, in the text of one file, with its lines joined: a
 * comment and a Markdown paragraph wrap wherever their writer did. Unbroken
 * digits are left out: this is source, and atlasFacts.ts holds ten-digit
 * counts.
 */
function phoneHitsIn(text: string): string[] {
  const joined = joinLines(decoded(text));
  return [...findPhoneLinks(joined), ...findPhoneNumbers(joined)];
}

let siteHitsOnce: Record<string, string[]> | undefined;

/** phoneHitsIn() for every file the scan reads, by file. */
function siteHits(): Record<string, string[]> {
  if (siteHitsOnce) return siteHitsOnce;
  const found: Record<string, string[]> = {};
  for (const path of siteFiles()) {
    const hits = phoneHitsIn(read(path));
    if (hits.length > 0) found[path] = hits;
  }
  siteHitsOnce = found;
  return found;
}

describe("the repository", () => {
  it("is read where it is meant to be", () => {
    const files = siteFiles();
    // Something from every folder, so a renamed folder cannot leave the scan
    // empty, and by name a file of each kind the pattern has to take in.
    for (const dir of SCANNED) {
      expect(files.some((path) => path.startsWith(`${dir}/`)), dir).toBe(true);
    }
    for (const expected of [
      "src/components/Footer.tsx",
      "public/og-image.meta.json",
      "public/_headers",
      "scripts/generate-og-card.mjs",
      "supabase/config.toml",
      ".github/workflows/ci.yml",
      "index.html",
      "README.md",
      "package.json",
      "netlify.toml",
      "LICENSE",
      ...EXAMPLE_FILES,
    ]) {
      expect(files, expected).toContain(expected);
    }
  });

  it("would notice a number or a link that dials planted in a file, on one line or wrapped", () => {
    // Without this, a scan that read nothing would pass forever. README.md is
    // wrapped by hand, and a comment wraps with the code around it.
    const number = exampleOf("phone-number");
    const readme = read("README.md");
    for (const planted of [number, wrapped(number), exampleOf("phone-link")]) {
      const found = phoneHitsIn(`${readme}\nCall ${planted} today.\n`);
      expect(found.map(digitsOf), JSON.stringify(planted)).toContain(digitsOf(planted));
    }
    const comment = `/**\n * Call ${wrapped(number).replace(/\n\s*/, "\n * ")} today.\n */\n`;
    const footer = read("src/components/Footer.tsx");
    expect(phoneHitsIn(comment + footer).map(digitsOf)).toContain(digitsOf(number));
  });

  it("holds no phone number and no link that dials, outside the made-up examples", () => {
    const outside = Object.fromEntries(Object.entries(siteHits()).filter(([path]) => !EXAMPLE_FILES.includes(path)));
    expect(outside).toEqual({});
  });

  it("holds only made-up examples in the rules and in this test", () => {
    const hits = siteHits();
    for (const path of EXAMPLE_FILES) {
      // A file with nothing to allow has no place on the list.
      expect(hits[path]?.length ?? 0, path).toBeGreaterThan(0);
      expect(hits[path].filter((snippet) => !madeUp(snippet)), path).toEqual([]);
    }
  });
});

// ---------------------------------------------------------------------------

/** schema.org fields that hold a way to call or a place to find someone. */
const CONTACT_FIELDS = ["telephone", "faxNumber", "address", "streetAddress", "postalCode"];

function keysIn(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(keysIn);
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, inner]) => [key, ...keysIn(inner)]);
  }
  return [];
}

/**
 * Every value shaped like a phone number, a link that dials or an address in
 * the structured data of each route, one line per hit. A web address is read
 * for numbers written in groups, not for unbroken digits: on the music page
 * one can name an album or an artist by a catalogue number ten digits long.
 * The professional pages' entries are read for unbroken digits too, with the
 * pages' finished strings.
 */
function structuredDataHits(routes: ReadonlyArray<readonly [string, unknown]>): string[] {
  const only: SurfaceRuleId[] = ["phone-number", "phone-link", "street-address"];
  const valuesWhere = (keep: (value: string) => boolean) =>
    Object.fromEntries(routes.map(([key, data]) => [key, valuesIn(data).filter(keep).map(joinLines)]));
  return [
    ...hitsIn(valuesWhere((value) => !isWebAddress(value)), { only, unbroken: true }),
    ...hitsIn(valuesWhere(isWebAddress), { only }),
  ];
}

describe("the structured data of every route", () => {
  const routes = Object.entries(ROUTE_JSONLD);

  it("is read for every route that has it", () => {
    expect(routes.length).toBeGreaterThan(10);
    expect(routes.map(([key]) => key)).toContain("cv");
  });

  it("has no field for a phone number or an address", () => {
    const found = routes.flatMap(([key, data]) =>
      keysIn(data)
        .filter((field) => CONTACT_FIELDS.includes(field))
        .map((field) => `${key}: ${field}`),
    );
    expect(found).toEqual([]);
  });

  it("holds no value shaped like a phone number, a link that dials or an address", () => {
    expect(structuredDataHits(routes)).toEqual([]);
  });

  it("would notice a number planted in it, with quotes or without", () => {
    // Without this, a reading that skipped a kind of value would make the
    // test above pass forever.
    const number = SURFACE_RULES.find((rule) => rule.id === "phone-number")!.unbroken![0];
    const entry = { "@context": "https://schema.org", "@type": "MusicGroup", name: "Example" };
    expect(
      structuredDataHits([
        ["as a string", { ...entry, identifier: number }],
        ["as a number", { ...entry, identifier: Number(number) }],
      ]),
    ).toEqual([`as a string: [a phone number] ${number}`, `as a number: [a phone number] ${number}`]);
  });

  it("tells a web address from words", () => {
    expect(isWebAddress("https://music.apple.com/us/artist/example/1000000000")).toBe(true);
    expect(isWebAddress(" https://example.com/ ")).toBe(true);
    for (const text of ["Call 5555550153", "/cv", "see https://example.com/", "mailto:someone@example.com"]) {
      expect(isWebAddress(text), text).toBe(false);
    }
  });
});

// ---------------------------------------------------------------------------

/** Every line drawCvPdf puts on the page, in order. */
function linesOfTheCvPdf(): string[] {
  const drawn: string[] = [];
  const doc: CvPdfDoc = {
    setFontSize: () => undefined,
    setTextColor: () => undefined,
    setDrawColor: () => undefined,
    line: () => undefined,
    addPage: () => undefined,
    text: (value) => {
      drawn.push(value);
    },
    // No wrapping, so a number is never split across two recorded lines.
    splitTextToSize: (value) => [value],
  };
  drawCvPdf(doc);
  return drawn;
}

describe("the CV PDF", () => {
  const drawn = linesOfTheCvPdf();

  it("is read line by line", () => {
    expect(drawn.length).toBeGreaterThan(50);
    expect(drawn).toContain(CV_PROFILE.summary);
  });

  it("draws no phone number, no link that dials and no street address", () => {
    const only: SurfaceRuleId[] = ["phone-number", "phone-link", "street-address"];
    const texts = {
      "drawn line": drawn.map(joinLines),
      "document property": Object.values(CV_PDF_PROPERTIES).map(joinLines),
    };
    expect(hitsIn(texts, { only, unbroken: true })).toEqual([]);
  });
});
