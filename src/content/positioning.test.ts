import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { ROUTE_META } from "@/app/routeMeta";
import { CV_JSONLD, HOME_JSONLD, ROUTE_JSONLD } from "@/app/routeStructuredData";

import { CV_PROFILE } from "./cv";
import { HEADLINE, HOME_DESCRIPTION, HOME_TITLE, POSITIONING } from "./positioning";

/**
 * One introduction, on every surface.
 *
 * positioning.ts holds the settled wording. Some surfaces import it and
 * some cannot: index.html is hand-written, and the link-preview script is plain
 * JavaScript that must not be imported here (it starts a browser and rewrites
 * the image when it loads). Those are read as text and compared.
 *
 * The first test pins the words themselves, so changing them is a decision
 * made in two files, not a slip in one.
 */

const ROOT = join(__dirname, "..", "..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

const indexHtml = read("index.html");
const ogScript = read("scripts/generate-og-card.mjs");
const ogMeta = JSON.parse(read("public/og-image.meta.json")) as Record<string, string>;

/** The value of one `<meta … content="…">` tag in index.html. */
function metaContent(attribute: "name" | "property", key: string): string | undefined {
  return indexHtml.match(new RegExp(`<meta ${attribute}="${key}" content="([^"]*)"`))?.[1];
}

/** The string fields of the CARD object in the link-preview script, read as text. */
function cardFields(): Record<string, string> {
  const block = ogScript.match(/export const CARD = \{([\s\S]*?)\n\};/)?.[1];
  if (!block) throw new Error("CARD object not found in scripts/generate-og-card.mjs");
  const fields: Record<string, string> = {};
  const withoutComments = block.replace(/^\s*\/\/[^\n]*$/gm, "");
  for (const match of withoutComments.matchAll(/(\w+):\s*"([^"]*)"/g)) {
    fields[match[1]] = match[2];
  }
  return fields;
}

describe("the settled wording", () => {
  it("is the headline and the sentence under it, word for word", () => {
    expect(HEADLINE).toBe("Policy Analyst: Transportation & Data | Bay Area transit service, fares and rider access");
    expect(POSITIONING.supporting).toBe(
      "Transit agencies need to know whether a service or fare change reached the riders it was meant for. I answer that kind of question with field data, GTFS feeds and program evaluation.",
    );
    expect(POSITIONING.location).toBe("San Francisco Bay Area");
  });

  it("names the earlier clients, and how two of them were reached", () => {
    // A decision from the earlier positioning that still holds: the first
    // screen names the World Bank and USAID. USAID and CMS were clients of his
    // employers, and the sentence has to keep saying so.
    expect(POSITIONING.clients).toContain("World Bank");
    expect(POSITIONING.clients).toContain("USAID");
    expect(POSITIONING.clients).toMatch(/through NORC and Rios Partners/);
  });

  it("builds the title and description from those sentences and nothing else", () => {
    expect(HOME_TITLE).toBe(`${POSITIONING.name} — ${HEADLINE}`);
    expect(HOME_DESCRIPTION).toBe(
      `${POSITIONING.supporting} ${POSITIONING.clients} ${POSITIONING.location}.`,
    );
  });
});

describe("surfaces that import it", () => {
  it("the CV carries the same name, headline and location", () => {
    expect(CV_PROFILE.name).toBe(POSITIONING.name);
    expect(CV_PROFILE.headline).toBe(HEADLINE);
    expect(CV_PROFILE.location).toBe(POSITIONING.location);
  });

  it("the home route carries the title and description", () => {
    expect(ROUTE_META.home.title).toBe(HOME_TITLE);
    expect(ROUTE_META.home.description).toBe(HOME_DESCRIPTION);
  });

  it("the structured data gives the headline as the job title, and names no employer", () => {
    expect(HOME_JSONLD.jobTitle).toBe(HEADLINE);
    expect(CV_JSONLD.jobTitle).toBe(HEADLINE);
    expect(HOME_JSONLD.description).toBe(HOME_DESCRIPTION);
    // The headline names work he is pursuing. A worksFor entry beside it would
    // turn that into a statement about a current employer.
    expect(JSON.stringify(ROUTE_JSONLD)).not.toContain("worksFor");
  });
});

describe("surfaces that are copied by hand", () => {
  it("index.html carries the title in all three places", () => {
    expect(indexHtml).toContain(`<title>${HOME_TITLE}</title>`);
    expect(metaContent("property", "og:title")).toBe(HOME_TITLE);
    expect(metaContent("name", "twitter:title")).toBe(HOME_TITLE);
  });

  it("index.html carries the description in all three places", () => {
    expect(metaContent("name", "description")).toBe(HOME_DESCRIPTION);
    expect(metaContent("property", "og:description")).toBe(HOME_DESCRIPTION);
    expect(metaContent("name", "twitter:description")).toBe(HOME_DESCRIPTION);
  });

  it("index.html describes the link-preview image in the same words", () => {
    const alt = metaContent("property", "og:image:alt");
    expect(alt).toContain(POSITIONING.name);
    expect(alt).toContain(HEADLINE);
    expect(alt).toContain(POSITIONING.location);
  });

  it("the link-preview script draws the same words", () => {
    const card = cardFields();
    expect(card).toEqual({
      name: POSITIONING.name,
      title: POSITIONING.role,
      focus: POSITIONING.focus,
      location: POSITIONING.location,
      availability: POSITIONING.availability,
      credentials: POSITIONING.clients,
    });
  });

  it("the committed link-preview image was drawn from the current words", () => {
    // The script records what it drew. If this fails, run `npm run og-card`.
    expect(ogMeta.name).toBe(POSITIONING.name);
    expect(ogMeta.title).toBe(POSITIONING.role);
    expect(ogMeta.focus).toBe(POSITIONING.focus);
    expect(ogMeta.location).toBe(POSITIONING.location);
    expect(ogMeta.availability).toBe(POSITIONING.availability);
    expect(ogMeta.credentials).toBe(POSITIONING.clients);
  });
});

describe("the wording this replaced", () => {
  /**
   * The earlier headline and its tagline, anywhere a reader or a crawler could
   * meet them. Comments are scanned too: the old wording should survive only
   * in git history, not as a note someone might copy back into the page.
   */
  const RETIRED = [/creative systems engineer/i, /creative technology practice/i, /public policy foundations/i];

  function sourceFiles(dir: string): string[] {
    const out: string[] = [];
    for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) out.push(...sourceFiles(path));
      else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) out.push(path);
    }
    return out;
  }

  const FILES = [
    ...sourceFiles("src"),
    ...sourceFiles("build"),
    ...sourceFiles("tests/e2e"),
    "index.html",
    "scripts/generate-og-card.mjs",
    "public/og-image.meta.json",
  ];

  it("scans a tree that exists", () => {
    expect(FILES.length).toBeGreaterThan(80);
    expect(FILES).toContain("src/components/Hero.tsx");
    expect(FILES).toContain("tests/e2e/positioning.spec.ts");
  });

  it("appears nowhere", () => {
    const found: string[] = [];
    for (const path of FILES) {
      const body = read(path);
      for (const pattern of RETIRED) {
        if (pattern.test(body)) found.push(`${path}: ${pattern}`);
      }
    }
    expect(found).toEqual([]);
  });
});
