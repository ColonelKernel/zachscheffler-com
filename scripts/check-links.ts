/**
 * Checks every link on the site and reports the ones that are really broken.
 *
 *   npm run build && node scripts/check-links.ts [--json out.json]
 *
 * Needs Node 22.18 or later, which runs TypeScript by stripping its types.
 *
 * Where the links come from:
 *   - dist/: every built HTML file (the shell and the per-route copies that
 *     build/stampRouteHeadsPlugin.ts stamps, with their canonical URLs and
 *     JSON-LD), sitemap.xml and robots.txt;
 *   - src/: every string in every non-test .ts/.tsx file, read through the
 *     TypeScript parser, which covers src/content/*.ts and the links written
 *     into components and pages. claimRules.ts and surfaceRules.ts are left
 *     out: the URLs in them are examples of what the rules forbid, not links.
 *
 * Links to this site are checked against dist/ (and its _redirects) without a
 * request. Everything else gets a HEAD, then a GET if the HEAD is refused,
 * following redirects, with a timeout and one retry. build/linkCheck.ts holds
 * the rules for what counts as broken; only BROKEN sets a failing exit code.
 *
 * The summary goes to stdout and, inside GitHub Actions, to the job summary.
 */
import { appendFileSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

import {
  type Occurrence,
  type Probe,
  type Result,
  type SiteIndex,
  USER_AGENT,
  classify,
  countByClass,
  extractFromHtml,
  extractFromSource,
  formatSummary,
  groupByUrl,
  isCheckable,
  isSiteUrl,
  parseRedirects,
  resolveInternal,
  shouldRetry,
} from "../build/linkCheck.ts";

const root = join(import.meta.dirname, "..");
const dist = join(root, "dist");
const TIMEOUT_MS = 20_000;
const CONCURRENCY = 6;
const SKIPPED_SOURCES = new Set(["src/content/claimRules.ts", "src/content/surfaceRules.ts"]);

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(full, ...walk(full));
    else out.push(full);
  }
  return out;
}

const rel = (path: string) => relative(root, path).split("\\").join("/");

function collect() {
  let distFiles: string[];
  try {
    distFiles = walk(dist);
  } catch {
    throw new Error("dist/ not found: run `npm run build` first");
  }
  const site: SiteIndex = {
    paths: new Set(distFiles.map((file) => `/${relative(dist, file).split("\\").join("/")}`)),
    rewrites: new Set(parseRedirects(readFileSync(join(dist, "_redirects"), "utf8"))),
    ids: new Set(),
  };

  const links: Occurrence[] = [];
  const internal: Occurrence[] = [];
  const add = (found: { links: Occurrence[]; internal: Occurrence[]; ids: string[] }) => {
    links.push(...found.links);
    internal.push(...found.internal);
    for (const id of found.ids) site.ids.add(id);
  };

  for (const file of distFiles) {
    if (!/\.(html|xml)$/.test(file) && !file.endsWith("robots.txt")) continue;
    add(extractFromHtml(readFileSync(file, "utf8"), rel(file)));
  }
  for (const file of walk(join(root, "src"))) {
    const name = rel(file);
    if (!/\.tsx?$/.test(name) || /\.(test|spec)\.tsx?$/.test(name) || name.endsWith(".d.ts")) continue;
    if (name.startsWith("src/test/") || SKIPPED_SOURCES.has(name)) continue;
    add(extractFromSource(readFileSync(file, "utf8"), name));
  }

  const external: Occurrence[] = [];
  for (const occurrence of links) {
    if (!isCheckable(occurrence.url)) continue;
    (isSiteUrl(occurrence.url) ? internal : external).push(occurrence);
  }
  return { site, external: groupByUrl(external), internal: groupByUrl(internal) };
}

function errorProbe(error: unknown): Probe {
  const probe: Probe = {};
  let current: unknown = error;
  for (let depth = 0; current && depth < 5; depth += 1) {
    const value = current as { code?: unknown; name?: unknown; message?: unknown; cause?: unknown };
    if (!probe.errorCode && typeof value.code === "string") probe.errorCode = value.code;
    if (!probe.errorName && typeof value.name === "string" && value.name !== "TypeError" && value.name !== "Error") {
      probe.errorName = value.name;
    }
    // The outermost message is undici's generic "fetch failed"; keep the innermost.
    if (typeof value.message === "string") probe.errorMessage = value.message;
    current = value.cause;
  }
  return probe;
}

async function request(url: string, method: "HEAD" | "GET"): Promise<Probe> {
  try {
    const response = await fetch(url, {
      method,
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "user-agent": USER_AGENT, accept: "text/html,*/*;q=0.8" },
    });
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });
    let body = "";
    if (method === "GET" && response.body) {
      // Enough to recognise a challenge page; the rest is never read.
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (body.length < 16_384) {
        const chunk = await reader.read();
        if (chunk.done) break;
        body += decoder.decode(chunk.value, { stream: true });
      }
      await reader.cancel().catch(() => undefined);
    }
    return { status: response.status, headers, body };
  } catch (error) {
    return errorProbe(error);
  }
}

async function probeOnce(url: string) {
  const head = await request(url, "HEAD");
  // Plenty of servers answer HEAD with 403, 404 or 405 and GET with the page.
  if (head.status !== undefined && head.status < 400) return classify(url, head);
  return classify(url, await request(url, "GET"));
}

async function check(url: string) {
  const first = await probeOnce(url);
  if (!shouldRetry(first)) return first;
  await new Promise((resolve) => setTimeout(resolve, 3_000));
  return probeOnce(url);
}

async function main() {
  const jsonIndex = process.argv.indexOf("--json");
  const jsonPath = jsonIndex > -1 ? process.argv[jsonIndex + 1] : undefined;

  const { site, external, internal } = collect();
  const results: Result[] = [];

  for (const [url, where] of internal) {
    results.push({ url, where, internal: true, ...resolveInternal(url, site) });
  }

  const queue = [...external];
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [url, where] = next;
      results.push({ url, where, internal: false, ...(await check(url)) });
    }
  });
  await Promise.all(workers);

  results.sort((a, b) => a.url.localeCompare(b.url));
  const summary = formatSummary(results);
  process.stdout.write(summary);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  if (jsonPath) writeFileSync(jsonPath, `${JSON.stringify(results, null, 2)}\n`);

  const counts = countByClass(results);
  process.stdout.write(
    `\n${results.length} links (${internal.size} internal, ${external.size} external): ` +
      `${counts.OK} OK, ${counts.BROKEN} BROKEN, ${counts.BLOCKED} BLOCKED, ${counts.UNKNOWN} UNKNOWN\n`,
  );
  if (counts.BROKEN > 0) process.exitCode = 1;
}

await main();
