import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";

import { PROFESSIONAL_ENTRY_FILES, PROFESSIONAL_EXTRA_FILES } from "../content/professionalSurfaces";

/**
 * Which files a page is made from, found by following its imports.
 *
 * A list of a page's files kept by hand is out of date the first time a
 * component moves its words into a new module. Following the imports finds
 * that module on its own, so a test that reads a page's files reads all of
 * them.
 *
 * Only local imports are followed: "./", "../", and "@/", which is src/. A
 * package holds none of this site's words. Test files are not followed, and
 * neither are images, fonts, sound or anything else that is not text.
 *
 * A type-only import ("import type ...") is not followed either. The build
 * erases it, so nothing in that file reaches the page through it.
 *
 * Imports are read with patterns, not with a parser, so comments are taken
 * out first: an import that is commented out is not followed. A local import
 * that names no file is an error rather than a gap in the walk, and so is an
 * import whose module is named by anything but a plain string, which no
 * pattern can follow.
 */

/** The repository, which every path here is relative to. */
export const REPO_ROOT = join(__dirname, "..", "..");

/** Files whose imports are followed. */
const CODE_FILE = /\.[cm]?[jt]sx?$/;
/** Files a page can take words from. Anything else imported is an asset. */
const TEXT_FILE = /\.(?:[cm]?[jt]sx?|json|css|html|md|txt|csv|svg)$/;
const TEST_FILE = /\.(?:test|spec)\.[cm]?[jt]sx?$/;

/** What an import without an extension can name, in the order Vite tries them. */
const EXTENSIONS = [".mjs", ".js", ".mts", ".ts", ".jsx", ".tsx", ".json"];

/**
 * `import ... from "x"` and `export ... from "x"`. The clause between the
 * keyword and `from` may only hold names, braces, commas and stars, so a
 * sentence that happens to contain the word "from" is not read as an import.
 */
const FROM_CLAUSE = /^[ \t]*(?:import|export)(\s+type)?(?=[\s{*])[\w\s{},*$]*?\bfrom\s*(["'])([^"'\n]+)\2/gm;
/** `import "x"`, which runs a module for its effect. */
const BARE_IMPORT = /^[ \t]*import\s*(["'])([^"'\n]+)\1/gm;
/** `import("x")`, which loads a module later, as App.tsx does for every page. */
const DYNAMIC_IMPORT = /\bimport\s*\(\s*(["'])([^"'\n]+)\1\s*\)/g;
/** `import(` with anything else inside: a variable, or a template that is filled in when the code runs. */
const COMPUTED_IMPORT = /\bimport\s*\(\s*(?!(["'])[^"'\n]+\1\s*\))/;

/**
 * Source with its comments taken out. A "//" after a colon, a quote, a slash
 * or a letter is part of an address or a string, not the start of a comment.
 */
const withoutComments = (source: string): string =>
  source.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:\\/'"`\w])\/\/[^\n]*/gm, "$1");

/**
 * Every module `source` imports for its values, as written. Throws on an
 * import it cannot read, rather than leave that module out; `from` names the
 * file in the message.
 */
export function importsOf(source: string, from = "the source"): string[] {
  const code = withoutComments(source);
  const computed = code.match(COMPUTED_IMPORT);
  if (computed) {
    const line = code.slice(computed.index).split("\n")[0].trim();
    throw new Error(`${from} names a module with something other than a plain string: ${line}`);
  }
  const found: string[] = [];
  for (const match of code.matchAll(FROM_CLAUSE)) {
    if (!match[1]) found.push(match[3]);
  }
  for (const match of code.matchAll(BARE_IMPORT)) found.push(match[2]);
  for (const match of code.matchAll(DYNAMIC_IMPORT)) found.push(match[2]);
  return found;
}

const toRepoPath = (absolute: string) => relative(REPO_ROOT, absolute).split(sep).join("/");
const isFile = (absolute: string) => existsSync(absolute) && statSync(absolute).isFile();

/**
 * The file a local import names, repo-relative, or null for a package.
 * Throws when a local import names nothing.
 */
export function resolveImport(importer: string, specifier: string): string | null {
  const target = specifier.replace(/[?#].*$/, "");
  let base: string;
  if (target.startsWith("@/")) base = join(REPO_ROOT, "src", target.slice(2));
  else if (target.startsWith("./") || target.startsWith("../")) base = join(REPO_ROOT, dirname(importer), target);
  else return null;

  const candidates = [
    base,
    ...EXTENSIONS.map((extension) => base + extension),
    ...EXTENSIONS.map((extension) => join(base, `index${extension}`)),
  ];
  const found = candidates.find(isFile);
  if (!found) throw new Error(`${importer} imports "${specifier}", which names no file`);
  return toRepoPath(found);
}

export interface ImportWalk {
  /** Every file reached, the entries included: repo-relative and sorted. */
  files: string[];
  /** For each file reached through an import, the file the walk reached it from. */
  importedBy: ReadonlyMap<string, string>;
}

/** Follows the local imports of `entries`, and of what they import, to the end. */
export function walkImports(entries: readonly string[]): ImportWalk {
  const importedBy = new Map<string, string>();
  const seen = new Set<string>();
  const queue = [...entries];

  for (const entry of entries) {
    if (!isFile(join(REPO_ROOT, entry))) throw new Error(`${entry} is not a file`);
  }

  while (queue.length > 0) {
    const file = queue.shift()!;
    if (seen.has(file)) continue;
    seen.add(file);
    if (!CODE_FILE.test(file)) continue;

    for (const specifier of importsOf(readFileSync(join(REPO_ROOT, file), "utf8"), file)) {
      const target = resolveImport(file, specifier);
      if (!target || TEST_FILE.test(target) || !TEXT_FILE.test(target) || seen.has(target)) continue;
      if (!importedBy.has(target) && !entries.includes(target)) importedBy.set(target, file);
      queue.push(target);
    }
  }

  return { files: [...seen].sort(), importedBy };
}

/** The imports that lead from an entry to `file`, the entry first. */
export function importChain(walk: ImportWalk, file: string): string[] {
  const chain = [file];
  for (let at = walk.importedBy.get(file); at; at = walk.importedBy.get(at)) chain.unshift(at);
  return chain;
}

/**
 * Every file the professional pages take words from: the walk from the shell
 * and the pages listed in professionalSurfaces.ts, the files listed there as
 * reaching a reader without an import, and whatever those import.
 * Repo-relative, sorted.
 */
export function professionalSources(): string[] {
  return walkImports([...PROFESSIONAL_ENTRY_FILES, ...PROFESSIONAL_EXTRA_FILES.map((extra) => extra.path)])
    .files;
}
