import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Nothing in the site's source names a folder on the machine it was written on.
 *
 * The rhythm data carried one for months. Every lesson held the full path of a
 * file in the author's own downloads folder. Nothing read the field, so nothing
 * broke, and the path went out to every visitor inside the rhythm tool's
 * script, account name included. The repository is public and so is the bundle.
 *
 * This reads the files as text, tests and comments included: a path in a
 * comment never reaches a browser, but it is published in the repository just
 * the same.
 */

const ROOT = join(__dirname, "..", "..");

/** What gets built into the site, and the code around it. */
const SCANNED = ["src", "public", "tests", "build", "scripts"];
const TEXT_FILE = /\.(tsx?|[cm]?js|css|html|json|md|txt|xml|svg|csv|toml|ya?ml)$|^_[a-z]+$/;

// Assembled from parts, so this file does not contain what it looks for.
const VOLUME_ROOTS = ["Users", "Volumes"];
const LOCAL_PATH = new RegExp(`/(?:${VOLUME_ROOTS.join("|")})/[A-Za-z0-9._-]+/`, "g");

function textFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return textFiles(path);
    return TEXT_FILE.test(name) ? [path] : [];
  });
}

/** Every local path in the scanned files, by file. */
function localPaths(): Record<string, string[]> {
  const files = [...SCANNED.flatMap((dir) => textFiles(join(ROOT, dir))), join(ROOT, "index.html")];
  const found: Record<string, string[]> = {};
  for (const path of files) {
    const hits = readFileSync(path, "utf8").match(LOCAL_PATH);
    if (hits) found[relative(ROOT, path)] = [...new Set(hits)];
  }
  return found;
}

describe("paths on the author's machine", () => {
  it("recognises one when it sees it", () => {
    const sample = (root: string) => ["", root, "someone", "Downloads", "notes.pdf"].join("/");
    for (const root of VOLUME_ROOTS) expect(sample(root)).toMatch(new RegExp(LOCAL_PATH.source));
    // A web address with a similar word in it is not one.
    expect("https://example.com/users/someone/").not.toMatch(new RegExp(LOCAL_PATH.source));
  });

  it("reads the files it is meant to", () => {
    const files = SCANNED.flatMap((dir) => textFiles(join(ROOT, dir))).map((path) =>
      relative(ROOT, path),
    );
    // One from each place, so a renamed folder cannot leave the scan empty.
    for (const expected of [
      "src/components/DrumMachine/rhythmResearch.ts",
      "public/_headers",
      "tests/e2e/navigation.spec.ts",
      "build/stampRouteHeadsPlugin.ts",
      "scripts/generate-og-card.mjs",
    ]) {
      expect(files, expected).toContain(expected);
    }
  });

  it("appear nowhere in the site's source", () => {
    expect(localPaths()).toEqual({});
  });
});
